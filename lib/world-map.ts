import "server-only";

import { geoArea, geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldData from "@/data/world-50m-india.json";

export const MAP_W = 960;
const TOP_LAT = 80;
const BOTTOM_LAT = -58;
const mercY = (lat: number) =>
  Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const K = MAP_W / (2 * Math.PI);
export const MAP_H = Math.round(K * (mercY(TOP_LAT) - mercY(BOTTOM_LAT)));

const topology = worldData as unknown as Topology<{
  countries: GeometryCollection;
}>;
const allCountries = feature(
  topology,
  topology.objects.countries,
) as FeatureCollection<Geometry>;

const land: FeatureCollection<Geometry> = {
  type: "FeatureCollection",
  features: allCountries.features.filter((f) => String(f.id) !== "AQ"),
};

const projection = geoMercator()
  .scale(K)
  .translate([MAP_W / 2, K * mercY(TOP_LAT)]);
const pathGen = geoPath(projection).digits(1);

function mainShape(f: Feature<Geometry>): Feature<Geometry> {
  const g = f.geometry;
  if (g.type !== "MultiPolygon") return f;
  const areas = g.coordinates.map((coordinates) =>
    geoArea({ type: "Polygon" as const, coordinates }),
  );
  const max = Math.max(...areas);
  const kept = g.coordinates.filter((_, i) => areas[i] >= max * 0.1);
  return { ...f, geometry: { type: "MultiPolygon", coordinates: kept } };
}

export type PrecomputedCountryShape = {
  id: string;
  d: string;
  bounds: [[number, number], [number, number]] | null;
};

export const PRECOMPUTED_SHAPES: PrecomputedCountryShape[] = land.features.map(
  (f) => {
    const id = f.id == null ? "" : String(f.id);
    const d = pathGen(f) ?? "";
    const b = d ? pathGen.bounds(mainShape(f)) : null;
    const bounds: [[number, number], [number, number]] | null =
      b && Number.isFinite(b[0][0])
        ? [
            [Math.round(b[0][0] * 10) / 10, Math.round(b[0][1] * 10) / 10],
            [Math.round(b[1][0] * 10) / 10, Math.round(b[1][1] * 10) / 10],
          ]
        : null;
    return { id, d, bounds };
  },
);