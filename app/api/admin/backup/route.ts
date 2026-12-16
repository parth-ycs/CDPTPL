import { NextResponse } from "next/server";
import Database from "better-sqlite3";
import { Pool } from "pg";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import crypto from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const INCLUDE_PRISMA_MIGRATIONS = false;

function quoteIdent(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

function mapPgTypeToSqlite(dataType: string, udtName: string): string {
  const t = dataType.toLowerCase();
  if (
    t.includes("int") ||
    t === "boolean" ||
    t === "smallserial" ||
    t === "serial" ||
    t === "bigserial"
  ) {
    return "INTEGER";
  }
  if (
    t === "real" ||
    t === "double precision" ||
    t === "numeric" ||
    t === "decimal"
  ) {
    return "REAL";
  }
  if (t === "bytea") {
    return "BLOB";
  }
  if (udtName.startsWith("_")) {
    return "TEXT";
  }
  return "TEXT";
}

function normalizeDefault(colDefault: string | null, sqliteType: string): string {
  if (!colDefault) return "";
  if (colDefault.startsWith("nextval(")) return "";

  const lower = colDefault.toLowerCase();
  if (lower.startsWith("now()") || lower.startsWith("current_timestamp")) {
    return "DEFAULT CURRENT_TIMESTAMP";
  }
  if (sqliteType === "INTEGER" && (lower === "true" || lower === "false")) {
    return `DEFAULT ${lower === "true" ? 1 : 0}`;
  }

  const stripped = colDefault.replace(/::[a-zA-Z0-9_.\s[\]"]+$/g, "").trim();
  if (
    /^'.*'$/.test(stripped) ||
    /^-?\d+(\.\d+)?$/.test(stripped) ||
    stripped.toUpperCase() === "NULL"
  ) {
    return `DEFAULT ${stripped}`;
  }
  return "";
}

function sortTablesByDependencies(
  tables: string[],
  fks: Array<{ table_name: string; foreign_table_name: string }>
): string[] {
  const deps = new Map<string, Set<string>>();
  for (const t of tables) deps.set(t, new Set());
  for (const fk of fks) {
    if (
      fk.table_name !== fk.foreign_table_name &&
      deps.has(fk.table_name) &&
      deps.has(fk.foreign_table_name)
    ) {
      deps.get(fk.table_name)!.add(fk.foreign_table_name);
    }
  }

  const visited = new Set<string>();
  const visiting = new Set<string>();
  const sorted: string[] = [];

  function visit(node: string) {
    if (visited.has(node) || visiting.has(node)) return;
    visiting.add(node);
    for (const parent of deps.get(node) || []) {
      visit(parent);
    }
    visiting.delete(node);
    visited.add(node);
    sorted.push(node);
  }

  for (const t of tables) visit(t);
  return sorted;
}

export async function GET() {
  const databaseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!databaseUrl) {
    return NextResponse.json(
      { error: "Missing DIRECT_URL / DATABASE_URL" },
      { status: 500 }
    );
  }

  const connUrl = databaseUrl.replace(
    /sslmode=require/g,
    "sslmode=verify-full"
  );

  const tempFile = path.join(
    os.tmpdir(),
    `cdptpl_backup_${crypto.randomUUID()}.db`
  );

  const pool = new Pool({ connectionString: connUrl });
  const client = await pool.connect();
  const sqlite = new Database(tempFile);

  try {
    const tablesRes = await client.query<{ table_name: string }>(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
       ORDER BY table_name;`
    );

    let tables = tablesRes.rows.map((r) => r.table_name);
    if (!INCLUDE_PRISMA_MIGRATIONS) {
      tables = tables.filter((t) => t !== "_prisma_migrations");
    }

    if (tables.length === 0) {
      throw new Error("No tables found in Neon public schema to back up.");
    }

    const fkRes = await client.query<{
      table_name: string;
      column_name: string;
      foreign_table_name: string;
      foreign_column_name: string;
      delete_rule: string;
    }>(`
      SELECT
        tc.table_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name,
        rc.delete_rule
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
      JOIN information_schema.referential_constraints AS rc
        ON rc.constraint_name = tc.constraint_name AND rc.constraint_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'public';
    `);

    const orderedTables = sortTablesByDependencies(tables, fkRes.rows);

    const pkRes = await client.query<{
      table_name: string;
      column_name: string;
      ordinal_position: number;
    }>(`
      SELECT tc.table_name, kcu.column_name, kcu.ordinal_position
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
      WHERE tc.constraint_type = 'PRIMARY KEY' AND tc.table_schema = 'public'
      ORDER BY tc.table_name, kcu.ordinal_position;
    `);

    const pkMap = new Map<string, string[]>();
    for (const row of pkRes.rows) {
      if (!pkMap.has(row.table_name)) pkMap.set(row.table_name, []);
      pkMap.get(row.table_name)!.push(row.column_name);
    }

    sqlite.pragma("foreign_keys = OFF");
    sqlite.exec("BEGIN TRANSACTION;");

    for (const table of orderedTables) {
      const colsRes = await client.query<{
        column_name: string;
        data_type: string;
        udt_name: string;
        is_nullable: string;
        column_default: string | null;
        is_identity: string;
      }>(
        `SELECT column_name, data_type, udt_name, is_nullable, column_default, is_identity
         FROM information_schema.columns
         WHERE table_schema = 'public' AND table_name = $1
         ORDER BY ordinal_position;`,
        [table]
      );

      const cols = colsRes.rows;
      const pks = pkMap.get(table) || [];
      const tableFks = fkRes.rows.filter((f) => f.table_name === table);

      const colDefs: string[] = cols.map((col) => {
        const sqliteType = mapPgTypeToSqlite(col.data_type, col.udt_name);
        const parts = [quoteIdent(col.column_name), sqliteType];
        if (col.is_nullable === "NO") parts.push("NOT NULL");
        const defClause = normalizeDefault(col.column_default, sqliteType);
        if (defClause) parts.push(defClause);
        return parts.join(" ");
      });

      if (pks.length > 0) {
        colDefs.push(`PRIMARY KEY (${pks.map(quoteIdent).join(", ")})`);
      }

      for (const fk of tableFks) {
        const onDelete =
          fk.delete_rule && fk.delete_rule !== "NO ACTION"
            ? ` ON DELETE ${fk.delete_rule}`
            : "";
        colDefs.push(
          `FOREIGN KEY (${quoteIdent(fk.column_name)}) REFERENCES ${quoteIdent(
            fk.foreign_table_name
          )} (${quoteIdent(fk.foreign_column_name)})${onDelete}`
        );
      }

      sqlite.exec(
        `CREATE TABLE ${quoteIdent(table)} (\n  ${colDefs.join(",\n  ")}\n);`
      );

      const dataRes = await client.query(`SELECT * FROM ${quoteIdent(table)};`);
      const rows = dataRes.rows;

      if (rows.length > 0) {
        const colNames = cols.map((c) => c.column_name);
        const colMeta = new Map(cols.map((c) => [c.column_name, c]));
        const placeholders = colNames.map(() => "?").join(", ");
        const insertStmt = sqlite.prepare(
          `INSERT INTO ${quoteIdent(table)} (${colNames
            .map(quoteIdent)
            .join(", ")}) VALUES (${placeholders});`
        );

        for (const row of rows) {
          const values = colNames.map((colName) => {
            const val = row[colName];
            if (val === null || val === undefined) return null;

            const meta = colMeta.get(colName)!;
            if (typeof val === "boolean") return val ? 1 : 0;
            if (val instanceof Date) return val.toISOString();
            if (Buffer.isBuffer(val)) return val;
            if (
              typeof val === "object" ||
              meta.data_type === "json" ||
              meta.data_type === "jsonb" ||
              meta.udt_name.startsWith("_")
            ) {
              return JSON.stringify(val);
            }
            return val;
          });

          insertStmt.run(...values);
        }
      }
    }

    const idxRes = await client.query<{
      table_name: string;
      index_name: string;
      is_unique: boolean;
      columns: string[] | string;
    }>(`
      SELECT
        t.relname::text AS table_name,
        i.relname::text AS index_name,
        ix.indisunique AS is_unique,
        array_agg(a.attname::text ORDER BY array_position(ix.indkey, a.attnum)) AS columns
      FROM pg_class t
      JOIN pg_index ix ON t.oid = ix.indrelid
      JOIN pg_class i ON i.oid = ix.indexrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace
      JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = ANY(ix.indkey)
      WHERE n.nspname = 'public'
        AND t.relkind = 'r'
        AND NOT ix.indisprimary
      GROUP BY t.relname, i.relname, ix.indisunique;
    `);

    for (const idx of idxRes.rows) {
      if (!orderedTables.includes(idx.table_name)) continue;

      const colsArray = Array.isArray(idx.columns)
        ? idx.columns
        : idx.columns.replace(/^\{|\}$/g, "").split(",").filter(Boolean);

      const quotedCols = colsArray.map(quoteIdent).join(", ");
      sqlite.exec(
        `CREATE ${idx.is_unique ? "UNIQUE " : ""}INDEX IF NOT EXISTS ${quoteIdent(
          idx.index_name
        )} ON ${quoteIdent(idx.table_name)} (${quotedCols});`
      );
    }

    sqlite.exec("COMMIT;");
    sqlite.pragma("foreign_keys = ON");

    sqlite.close();
    const fileBuffer = await fs.promises.readFile(tempFile);
    const dateStamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/x-sqlite3",
        "Content-Disposition": `attachment; filename="cdptpl_backup_${dateStamp}.db"`,
        "Content-Length": String(fileBuffer.byteLength),
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    try {
      sqlite.exec("ROLLBACK;");
    } catch {
      // ignore if transaction was not active
    }
    console.error("Admin DB backup failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to generate backup.",
      },
      { status: 500 }
    );
  } finally {
    try {
      sqlite.close();
    } catch {
      // already closed before readFile
    }
    client.release();
    await pool.end();
    if (fs.existsSync(tempFile)) {
      await fs.promises.unlink(tempFile).catch(() => {});
    }
  }
}