import type { ApiRequestError } from "@appTypes/api";
import { type YoutubeVideoMetadata } from "pages/monitoring/api/services/youtube";
import { type UploadTopicResume } from "pages/monitoring/api/types/definitions";

/**
 * Type guard to determine whether a response object is a `RequestError`.
 *
 * Useful for distinguishing between successful API responses and normalized
 * error objects returned by `monitoringAPI`.
 *
 * @param response - The value to check.
 * @returns `true` if the value is a `RequestError`, otherwise `false`.
 */
export function isMonitoringAPIError(
  response: unknown,
): response is ApiRequestError {
  return (
    typeof response === "object" &&
    response !== null &&
    !("then" in response) &&
    "status" in response &&
    "message" in response &&
    "data" in response &&
    Array.isArray(response.data)
  );
}

/**
 * Type guard to determine if a response object is a Youtube video metadata.
 *
 * @param response - The value to check.
 * @returns `true` if the value is a `YoutubeVideoMetadata`, otherwise `false`.
 */
export function isYoutubeVideoMetadata(
  data: unknown,
): data is YoutubeVideoMetadata {
  return (
    typeof data === "object" &&
    data !== null &&
    "youtubeId" in data &&
    "title" in data &&
    "author" in data &&
    "thumbnail" in data &&
    "url" in data
  );
}

/**
 * Type guard to determine if a response object is a upload topic resume data.
 *
 * @param response - The value to check.
 * @returns `true` if the value is a `UploadTopicResume`, otherwise `false`.
 */
export function isUploadTopicResume(
  response: unknown,
): response is UploadTopicResume {
  return (
    typeof response === "object" &&
    response !== null &&
    "description" in response &&
    typeof response.description === "object" &&
    response.description !== null &&
    "newTopics" in response.description &&
    "editedTopics" in response.description
  );
}
