import axios from "axios";
import type { BlobAPIObject } from "pages/search/types/api";

export class LayerAPI {
  /**
   * Get layer image data
   * @param response Object containing the layer image url
   * @returns Blob image data
   */
  static getLayerData(response: { layer: string }): BlobAPIObject {
    const source = axios.CancelToken.source();
    return {
      request: axios
        .get<Blob>(response.layer, {
          responseType: "blob",
          cancelToken: source.token,
        })
        .then((res) => res.data)
        .catch((error: unknown) => {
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
          return Promise.reject(new Error(String(message)));
        }),
      source,
    };
  }
}
