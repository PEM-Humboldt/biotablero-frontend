import type { FeatureCollection } from "geojson";
import type { ShapeLayer } from "pages/search/types/layers";

/**
 * Check if layers list has at least one invalid object
 *
 * @param {Array<ShapeLayer>} layers Layers list
 * @returns True if has at least one invalid layer. False otherwise
 */
export const hasInvalidGeoJson = (layers: Array<ShapeLayer>): boolean => {
  const listHasInvalidObject = layers.some(
    (l) =>
      l.json && typeof l.json === "object" && Object.keys(l.json).length === 0,
  );

  if (listHasInvalidObject) {
    return true;
  }

  const listHasInvalidFeature = layers.some(
    (l) =>
      l.json &&
      l.json.type === "FeatureCollection" &&
      ((l.json as FeatureCollection).features === null ||
        (l.json as FeatureCollection).features === undefined),
  );

  return listHasInvalidFeature;
};

/**
 * Validate if a GeoJSON Object is not empty
 * @param geojson GeoJSON to be validated
 * @returns True if the GeoJSON contains information, false if it's empty
 */
export const hasValidGeoJSONData = (
  geojson: unknown,
): geojson is FeatureCollection => {
  return (
    typeof geojson === "object" &&
    geojson !== null &&
    "type" in geojson &&
    geojson.type === "FeatureCollection" &&
    "features" in geojson &&
    Array.isArray(geojson.features) &&
    geojson.features.length > 0
  );
};
