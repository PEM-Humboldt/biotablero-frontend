import axios from "axios";
import type { FeatureCollection, GeoJsonProperties, Geometry } from "geojson";

export class GeoServerAPI {
  static requestProjectLayersByCompany<
    P extends GeoJsonProperties = GeoJsonProperties,
  >(
    companyName: string,
    projectName?: string,
  ): Promise<FeatureCollection<Geometry, P>> | null {
    if (companyName === "GEB") {
      if (projectName) {
        return GeoServerAPI.requestWFSBiotablero<
          FeatureCollection<Geometry, P>
        >("User_GEB_projects", `CQL_FILTER=NOM_GEN='${projectName}'`);
      }
      return GeoServerAPI.requestWFSBiotablero<FeatureCollection<Geometry, P>>(
        "User_GEB_projects",
      );
    }
    return null;
  }

  static requestEnvironmentalEntities<
    P extends GeoJsonProperties = GeoJsonProperties,
  >(envEntity?: string): Promise<FeatureCollection<Geometry, P>> {
    if (envEntity) {
      return GeoServerAPI.requestWFSBiotablero<FeatureCollection<Geometry, P>>(
        "BIOMAS_BY_CAR_MP",
        `CQL_FILTER=GroupByCar%20like%20"%'${envEntity}'"`,
      );
    }
    return GeoServerAPI.requestWFSBiotablero<FeatureCollection<Geometry, P>>(
      "BIOMAS_BY_CAR_MP",
    );
  }

  static requestSogamoso<
    P extends GeoJsonProperties = GeoJsonProperties,
  >(): Promise<FeatureCollection<Geometry, P>> {
    return GeoServerAPI.requestWFSBiotablero<FeatureCollection<Geometry, P>>(
      "Sogamoso_84",
    );
  }

  static requestCorpoboyaca<
    P extends GeoJsonProperties = GeoJsonProperties,
  >(): Promise<FeatureCollection<Geometry, P>> {
    return GeoServerAPI.requestWFSBiotablero<FeatureCollection<Geometry, P>>(
      "Corpoboyaca-Biomas-IaVH-1",
    );
  }

  static requestJurisdicciones<
    P extends GeoJsonProperties = GeoJsonProperties,
  >(): Promise<FeatureCollection<Geometry, P>> {
    return GeoServerAPI.requestWFSBiotablero<FeatureCollection<Geometry, P>>(
      "jurisdicciones_low",
    );
  }

  static requestBiomasSogamoso<
    P extends GeoJsonProperties = GeoJsonProperties,
  >(): Promise<FeatureCollection<Geometry, P>> {
    return GeoServerAPI.requestWFSBiotablero<FeatureCollection<Geometry, P>>(
      "Sogamoso_Biomas",
    );
  }

  static requestWFSBiotablero<T = FeatureCollection>(
    subType: string,
    params?: string,
  ): Promise<T> {
    if (params) {
      return GeoServerAPI.makeRequest<T>(
        `geoserver/Biotablero/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=Biotablero:${subType}&${params}&outputFormat=application%2Fjson`,
      );
    }
    return GeoServerAPI.makeRequest<T>(
      `geoserver/Biotablero/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=Biotablero:${subType}&outputFormat=application%2Fjson`,
    );
  }

  static getRequestURL(): string {
    return `${window._env_?.VITE_GEOSERVER_URL ?? import.meta.env.VITE_GEOSERVER_URL ?? ""}`;
  }

  static makeRequest<T = unknown>(endpoint: string): Promise<T> {
    return axios
      .get<T>(`${this.getRequestURL()}/${endpoint}`)
      .then((res) => res.data);
  }

  static makeRequestTest<T = unknown>(endpoint: string): Promise<T> {
    return axios.get<T>(`${endpoint}`).then((res) => res.data);
  }
}
