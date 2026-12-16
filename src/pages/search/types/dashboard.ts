import type { LatLngExpression, LatLngBounds } from "leaflet";
import type { Geometry } from "geojson";

export interface geofenceDetails {
  total_area: string;
}

export interface AreaType {
  id: string;
  label: string;
}

export interface AreaIdBasic {
  id: number;
  area: number;
  name: string;
  area_type: AreaType;
}

export interface AreaId extends AreaIdBasic {
  geometry: Geometry;
  area: number;
}

export interface polygonFeature {
  type: "Feature";
  geometry: {
    type: "Polygon";
    coordinates: number[][][];
    bbox?: number[];
  };
  properties: Record<string, unknown> | null;
}

export interface Polygon {
  coordinates: LatLngExpression[];
  bounds: LatLngBounds;
  area: number;
  color: string;
  fill: boolean;
  geojson?: polygonFeature;
}
