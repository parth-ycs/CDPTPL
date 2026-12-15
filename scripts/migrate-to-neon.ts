import Database from "better-sqlite3";
import { Pool } from "pg";
import * as dotenv from "dotenv";

// Loads DATABASE_URL from your Next.js .env or .env.local
dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

// --- CONFIGURATION ---
const SQLITE_DB_PATH = "./data/cdptpl.db";
const NEON_DATABASE_URL = process.env.DATABASE_URL!;

// List tables in dependency order (parent tables first, child tables second)
const TABLES_TO_MIGRATE = [
  "sbus",                  // Parent table
  "global_countries",      // Parent table (referenced by projects, etc.)
  "sbu_navigation_groups", // Depends on sbus
  "solutions",             // Depends on sbus
  "projects",              // Depends on global_countries
  "offices",
  "events",
  "contact_settings",
  "facilities",
  "patents",
];

// Set to true to wipe existing rows in these Neon tables before inserting
const TRUNCATE_BEFORE_INSERT = false;

function quoteIdent(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

async function migrate() {
  if (!NEON_DATABASE_URL) {
    throw new Error("Missing DATABASE_URL in .env / .env.local");
  }

  // Normalize sslmode to avoid pg v8 deprecation warning
  const connUrl = NEON_DATABASE_URL.replace(
    /sslmode=require/g,
    "sslmode=verify-full"
  );

  const sqlite = new Database(SQLITE_DB_PATH, { readonly: true });
  const pool = new Pool({ connectionString: connUrl });
  const client = await pool.connect();

  try {
    // 1. Inspect all existing tables in Neon's public schema
    const existingTablesRes = await client.query<{ table_name: string }>(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
       ORDER BY table_name;`
    );
    const existingTables = existingTablesRes.rows.map((r) => r.table_name);

    if (existingTables.length === 0) {
      throw new Error(
        "No tables exist in Neon's public schema yet. Run your schema push/migrations against Neon first."
      );
    }

    const pgTableLookup = new Map(
      existingTables.map((t) => [t.toLowerCase(), t])
    );

    await client.query("BEGIN");

    if (TRUNCATE_BEFORE_INSERT) {
      for (const rawTable of [...TABLES_TO_MIGRATE].reverse()) {
        const pgTable = pgTableLookup.get(rawTable.toLowerCase());
        if (pgTable) {
          console.log(`Truncating ${pgTable}...`);
          await client.query(`TRUNCATE TABLE ${quoteIdent(pgTable)} CASCADE;`);
        }
      }
    }

    for (const sqliteTable of TABLES_TO_MIGRATE) {
      const pgTable = pgTableLookup.get(sqliteTable.toLowerCase());

      if (!pgTable) {
        throw new Error(
          `Table "${sqliteTable}" does not exist in Neon.\nExisting Neon tables: [${existingTables.join(", ")}]`
        );
      }

      // 2. Get SQLite columns
      const sqliteInfo = sqlite
        .prepare(`PRAGMA table_info(${quoteIdent(sqliteTable)})`)
        .all() as Array<{ name: string }>;
      const sqliteCols = sqliteInfo.map((c) => c.name);

      // 3. Get Neon (PostgreSQL) columns & data types
      const pgColsRes = await client.query<{
        column_name: string;
        data_type: string;
      }>(
        `SELECT column_name, data_type
         FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = $1;`,
        [pgTable]
      );

      // Map lowercase column name -> { exactPgName, dataType }
      const pgColLookup = new Map(
        pgColsRes.rows.map((r) => [
          r.column_name.toLowerCase(),
          { name: r.column_name, type: r.data_type },
        ])
      );

      // 4. Match columns present in both schemas
      const matchedCols = sqliteCols
        .map((sqliteCol) => {
          const pgCol = pgColLookup.get(sqliteCol.toLowerCase());
          return pgCol
            ? { sqliteName: sqliteCol, pgName: pgCol.name, pgType: pgCol.type }
            : null;
        })
        .filter((c): c is NonNullable<typeof c> => c !== null);

      if (matchedCols.length === 0) {
        console.log(`Skipping "${sqliteTable}": no matching columns.`);
        continue;
      }

      // 5. Read rows from SQLite
      const selectSql = `SELECT ${matchedCols
        .map((c) => quoteIdent(c.sqliteName))
        .join(", ")} FROM ${quoteIdent(sqliteTable)};`;
      const rows = sqlite.prepare(selectSql).all() as Record<string, unknown>[];

      if (rows.length === 0) {
        console.log(`Table "${pgTable}": 0 rows to migrate.`);
        continue;
      }

      // 6. Batch insert into Neon (chunks of 500 rows to stay well under PG's 65,535 parameter limit)
      const CHUNK_SIZE = 500;
      const quotedPgCols = matchedCols.map((c) => quoteIdent(c.pgName)).join(", ");

      for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
        const chunk = rows.slice(i, i + CHUNK_SIZE);
        const values: unknown[] = [];
        const valuePlaceholders: string[] = [];

        chunk.forEach((row, rowIdx) => {
          const rowPlaceholders: string[] = [];
          matchedCols.forEach((col, colIdx) => {
            const paramIndex = rowIdx * matchedCols.length + colIdx + 1;
            rowPlaceholders.push(`$${paramIndex}`);

            let val = row[col.sqliteName];

            if (val !== null && val !== undefined) {
              // Convert SQLite 0/1 integers to boolean when Neon expects boolean
              if (col.pgType === "boolean") {
                val = Boolean(val);
              }
              // Validate JSON/JSONB strings
              else if (
                (col.pgType === "json" || col.pgType === "jsonb") &&
                typeof val === "string"
              ) {
                JSON.parse(val);
              }
              // Parse JSON-encoded arrays from SQLite into JS arrays for PG ARRAY columns
              else if (col.pgType === "ARRAY" && typeof val === "string") {
                val = JSON.parse(val);
              }
              // Convert numeric Unix timestamps (ms or s) to Date for PG timestamp columns
              else if (
                col.pgType.startsWith("timestamp") &&
                typeof val === "number"
              ) {
                val = new Date(val < 1e12 ? val * 1000 : val);
              }
            }

            values.push(val ?? null);
          });
          valuePlaceholders.push(`(${rowPlaceholders.join(", ")})`);
        });

        const insertSql = `
          INSERT INTO ${quoteIdent(pgTable)} (${quotedPgCols})
          VALUES ${valuePlaceholders.join(", ")}
          ON CONFLICT DO NOTHING;
        `;

        await client.query(insertSql, values);
      }

      // 7. Reset SERIAL / IDENTITY sequences so future Next.js inserts don't collide on IDs
      for (const col of matchedCols) {
        const seqRes = await client.query<{ seq: string | null }>(
          `SELECT pg_get_serial_sequence($1, $2) AS seq;`,
          [`public.${quoteIdent(pgTable)}`, col.pgName]
        );
        const seq = seqRes.rows[0]?.seq;
        if (seq) {
          await client.query(
            `SELECT setval(
              $1,
              COALESCE((SELECT MAX(${quoteIdent(col.pgName)}) FROM ${quoteIdent(pgTable)}), 1),
              (SELECT MAX(${quoteIdent(col.pgName)}) IS NOT NULL FROM ${quoteIdent(pgTable)})
            );`,
            [seq]
          );
        }
      }

      console.log(`Table "${pgTable}": migrated ${rows.length} rows.`);
    }

    await client.query("COMMIT");
    console.log("\nMigration completed successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("\nMigration failed! Rolled back all changes.\n", err);
    process.exitCode = 1;
  } finally {
    client.release();
    sqlite.close();
    await pool.end();
  }
}

migrate();