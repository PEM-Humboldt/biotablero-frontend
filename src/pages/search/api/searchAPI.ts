import type { AxiosRequestConfig, AxiosResponse } from "axios";
import axios from "axios";
import { getKeycloak } from "@api/auth";
import type { RequestAPIObject, RasterAPIObject } from "pages/search/types/api";
import type {
  AreaIdBasic,
  AreaType,
  AreaId,
} from "pages/search/types/dashboard";
import type {
  MetricInfoResponse,
  MetricTypesMap,
  MetricsTypes,
} from "pages/search/types/metrics";
import type * as geojson from "geojson";

export class SearchAPI {
  static readonly backEndUrl =
    window._env_?.VITE_SEARCH_BACKEND_URL ||
    import.meta.env.VITE_SEARCH_BACKEND_URL;

  /**
   * Check if search backend is up
   */
  static requestTestBackend(): Promise<Array<string>> {
    return SearchAPI.makeGetRequest<Array<string>>("health");
  }

  /** ****** */
  /** SEARCH */
  /** ****** */

  /**
   * Get complete information about an area
   *
   * @param {string | number} areaId Area identifier
   *
   * @returns {Promise<AreaId>} Object with area information
   */
  static requestAreaInfo(areaId: string | number): Promise<AreaId> {
    return SearchAPI.makeGetRequest(`areas/${areaId}`);
  }

  /** *************** */
  /** SEARCH SELECTOR */
  /** *************** */

  /**
   * Get the list of area types
   *
   * @return {Promise<Array<AreaType>>} array of area types
   */
  static requestAreaTypes(): Promise<Array<AreaType>> {
    return SearchAPI.makeGetRequest("areas/types");
  }

  /**
   * Get the list of areaIds for a given area type
   *
   * @param {areaType} areaType areaType to filter areas ids
   *
   * @return {Promise<Array<AreaIdBasic>>} array of area types
   */
  static requestAreaIds(areaType: string): Promise<Array<AreaIdBasic>> {
    return SearchAPI.makeGetRequest(`areas?type=${areaType}`);
  }

  /**
   * Returns the identifier of a polygon
   * @param polygon Polygon search data
   * @returns Polygon identifier
   */
  static requestAreaPolygon(
    polygon: geojson.Feature<geojson.Polygon>,
  ): Promise<{ polygon_id: number }> {
    const requestBody = {
      polygon: polygon,
    };

    return SearchAPI.makePostRequest("areas/polygon", requestBody, {
      responseType: "json",
    });
  }

  /** ******* */
  /** METRICS */
  /** ******* */

  static requestMetricGroups<Metric extends MetricsTypes>(
    metricId: Metric,
  ): RequestAPIObject<string[]> {
    const source = axios.CancelToken.source();
    return {
      request: SearchAPI.makeGetRequest(`metrics/${metricId}/groups`, {
        cancelToken: source.token,
      }),
      source,
    };
  }

  /**
   * Get metrics values
   * @param metricId Metric identifier
   * @param polygonId Polygon identifier
   * @returns List of metrics values
   */
  static requestMetricsValues<Metric extends MetricsTypes>(
    metricId: Metric,
    polygonId: number,
    options: AxiosRequestConfig = {},
  ): RequestAPIObject<MetricTypesMap[Metric]> {
    const source = axios.CancelToken.source();
    return {
      request: SearchAPI.makeGetRequest(
        `metrics/${metricId}/values/${polygonId}`,
        {
          ...options,
          cancelToken: source.token,
        },
      ),
      source,
    };
  }

  /**
   * Get metrics layers
   * @param metricId Metric identifier
   * @param item_id Item identifier
   * @param category Category identifier
   * @param polygon_id Polygon identifier
   * @returns URL with layer image
   */
  static requestMetricsLayer(
    metricId: MetricsTypes,
    itemId: string,
    classId: string,
    polygonId: number,
    group?: string,
  ): RasterAPIObject {
    const source = axios.CancelToken.source();

    return {
      request: SearchAPI.makeGetRequest<{ layer: string }>(
        `metrics/${metricId}/layer`,
        {
          params: {
            item_id: itemId,
            polygon_id: polygonId,
            class_id: classId,
            ...(group && { group }),
          },
        },
      ),
      source,
    };
  }

  /**
   * Gets metrics info.
   *
   * @param metricId - Metric identifier.
   * @returns List of metric info.
   */
  static requestMetricsInfo(
    metricId: MetricsTypes,
  ): Promise<Array<MetricInfoResponse>> {
    return SearchAPI.makeGetRequest(`metrics/${metricId}/info`);
  }

  /** *********** */
  /** COLLECTIONS */
  /** *********** */

  /**
   * Get the list of available collections
   *
   * @returns Collections list
   */
  static reqestCollections(): Promise<Array<{ id: number; name: string }>> {
    return SearchAPI.makeGetRequest("collections");
  }

  /**
   * Get the layer for a given value on the collection
   *
   * @param collectionId Collection id
   * @param value selected value
   *
   * @returns Object with the image url and associated bbox
   */
  static requestCollectionLayer(
    collectionId: number,
    value: number,
  ): RasterAPIObject {
    const source = axios.CancelToken.source();

    return {
      request: SearchAPI.makeGetRequest<{
        layer: string;
        bbox: [number, number, number, number];
      }>(`collections/${collectionId}/layer`, {
        params: {
          value,
        },
      }),
      source,
    };
  }

  /** ******* */
  /** REPORTS */
  /** ******* */

  /**
   * Send a report download with its reason
   *
   * @param description description associated to the download
   */
  static sendReportDownloadReason(description: string) {
    return SearchAPI.makeAuthPostRequest(
      "reports",
      { description },
      {
        responseType: "json",
      },
    );
  }

  /** ************** */
  /** BASE FUNCTIONS */
  /** ************** */

  /**
   * Request an endpoint through a GET request
   *
   * @param {String} endpoint endpoint to attach to url
   * @param {Array} options config params to the request
   * @param {Boolean} completeRes define if get all the response or only data part
   */
  static makeGetRequest<T = unknown>(
    endpoint: string,
    options?: AxiosRequestConfig,
    completeRes?: false,
  ): Promise<T>;
  static makeGetRequest<T = unknown>(
    endpoint: string,
    options: AxiosRequestConfig,
    completeRes: true,
  ): Promise<AxiosResponse<T>>;
  static async makeGetRequest<T = unknown>(
    endpoint: string,
    options: AxiosRequestConfig = {},
    completeRes = false,
  ): Promise<AxiosResponse<T> | T | string> {
    try {
      const res = await axios.get<T>(`${this.backEndUrl}/${endpoint}`, options);
      if (completeRes) {
        return res;
      }
      return res.data;
    } catch (error: unknown) {
      if (axios.isCancel(error)) {
        return "request canceled";
      }
      let message: string | number = "Bad GET response. Try later";
      if (axios.isAxiosError(error)) {
        if (error.response) {
          message = error.response.status;
        }
        if (
          error.request instanceof XMLHttpRequest &&
          error.request.statusText === ""
        ) {
          message = "no-data-available";
        }
      }
      throw new Error(String(message));
    }
  }

  /**
   * Request an endpoint through a POST request
   *
   * @param endpoint endpoint to attach to url
   * @param requestBody JSON object with the request body
   * @param options config params to the request
   */
  static async makePostRequest<T = unknown>(
    endpoint: string,
    requestBody: unknown,
    options: AxiosRequestConfig = {},
  ): Promise<T> {
    const config: AxiosRequestConfig = {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    };

    try {
      const res = await axios.post<T>(
        `${this.backEndUrl}/${endpoint}`,
        requestBody,
        config,
      );
      return res.data;
    } catch (error: unknown) {
      let message: string | number = "Bad POST response. Try later";
      if (axios.isAxiosError(error)) {
        if (error.response) {
          message = error.response.status;
        }
        if (
          error.request instanceof XMLHttpRequest &&
          error.request.statusText === ""
        ) {
          message = "no-data-available";
        }
      }
      throw new Error(String(message));
    }
  }

  /**
   * Request an endpoint through a POST request
   *
   * @param endpoint endpoint to attach to url
   * @param requestBody JSON object with the request body
   * @param options config params to the request
   */
  static async makeAuthPostRequest<T = unknown>(
    endpoint: string,
    requestBody: unknown,
    options: AxiosRequestConfig = {},
  ): Promise<T> {
    const keycloak = await getKeycloak().catch(() => {
      throw new Error("Failed to get keycloak instance");
    });

    if (!keycloak.authenticated) {
      throw new Error("Not authenticated");
    }

    await keycloak.updateToken(30).catch((error: unknown) => {
      console.error("Failed to refresh Keycloak token during request", error);
      throw new Error("Failed to refresh Keycloak token");
    });

    const config: AxiosRequestConfig = {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${keycloak.token ?? ""}`,
      },
    };

    return SearchAPI.makePostRequest<T>(endpoint, requestBody, config);
  }
}
