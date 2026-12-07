import type * as geojson from "geojson";
import type { CancelTokenSource } from "axios";

export interface ShapeAPIObject {
  request: Promise<geojson.GeoJsonObject>;
  source: CancelTokenSource;
}

export interface RasterAPIObject {
  request: Promise<{ layer: string; bbox?: [number, number, number, number] }>;
  source: CancelTokenSource;
}

export interface BlobAPIObject {
  request: Promise<Blob | string>;
  source: CancelTokenSource;
}

export interface RequestAPIObject<T> {
  request: Promise<T>;
  source: CancelTokenSource;
}
