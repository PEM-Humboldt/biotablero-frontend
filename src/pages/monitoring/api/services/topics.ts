import type { ODataTopics } from "pages/monitoring/types/odataResponse";
import { createODataGetter } from "pages/monitoring/api/oDataGetter";
import { monitoringAPI } from "pages/monitoring/api/core";
import type { TopicData, TopicMetadata } from "pages/monitoring/types/topics";
import type {
  UploadTopicResume,
  UploadTopicError,
} from "pages/monitoring/api/types/definitions";

/**
 * Fetches the topics metadata from the "Topic" endpoint using odataParams.
 *
 * @param odataParams Optional OData query parameters
 *
 * @returns A `Promise` resolving to:
 * - On success: An `ODataTopics` object.
 * - On failure: A `ApiRequestError` object.
 */
export const getTopics = createODataGetter<ODataTopics>("Topic");

/**
 * Retrieves all the topics metadata associated with a specific initiative.
 *
 * @param initiativeId - The initiative identifier in db
 *
 * @returns A `Promise` resolving to:
 * - On success: An array of `TopicMetadata` objects
 * - On failure: A `ApiRequestError` object.
 */
export async function getTopicsByInitiative(initiativeId: number) {
  const res = await monitoringAPI<TopicMetadata[]>({
    type: "get",
    endpoint: `Topic/GetByInitiative/${initiativeId}`,
  });

  return res;
}

/**
 * Retrieves the data values of the specified topic needed for rendering.
 *
 * @param topicId - The number of the topic in DB
 *
 * @returns A `Promise` resolving to:
 * - On success: A `TopicData` object
 * - On failure: A `ApiRequestError` object.
 */
export async function getTopicData(topicId: number) {
  const res = await monitoringAPI<TopicData>({
    type: "get",
    endpoint: `TopicVersion/${topicId}`,
  });

  return res;
}

/**
 * Updates the descriptions and explanations of the specified topic.
 *
 * @param topicId - The number of the topic in DB
 * @param payload - An object containing the topic's description, methodology, interpretation, considerations, and authorship
 *
 * @returns A `Promise` resolving to:
 * - On success: A `TopicData` object
 * - On failure: A `ApiRequestError` object.
 */
export async function updateTopicData(
  topicId: number,
  payload: Record<
    | "description"
    | "methodology"
    | "interpretation"
    | "considerations"
    | "authorship",
    string
  >,
) {
  const res = await monitoringAPI<TopicData>({
    type: "put",
    endpoint: `TopicVersion/${topicId}`,
    options: {
      data: payload,
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
      },
    },
  });

  return res;
}

/**
 * Retrieves all the metadata from the specified topic.
 *
 * @param topicId - The number of the topic in DB
 *
 * @returns A `Promise` resolving to:
 * - On success: A `TopicMetadata` object
 * - On failure: A `ApiRequestError` object.
 */
export async function getTopicMetadata(topicId: number) {
  const res = await monitoringAPI<TopicMetadata>({
    type: "get",
    endpoint: `Topic/${topicId}`,
  });

  return res;
}

/**
 * Updates the name of the specified topic.
 *
 * @param topicId - The number of the topic in DB
 * @param name - The new name for the topic
 *
 * @returns A `Promise` resolving to:
 * - On success: A `TopicMetadata` object
 * - On failure: A `ApiRequestError` object.
 */
export async function updateTopicName(topicId: number, name: string) {
  const res = await monitoringAPI<TopicMetadata>({
    type: "put",
    endpoint: `Topic/${topicId}`,
    options: {
      data: { Name: name },
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
      },
    },
  });

  return res;
}

/*
 * Uploads the xlsx with the new topics to an initiative
 *
 * @param toInitiativeId - The id of the initiative that created the topics
 * @param topicsFile - The xlsx containing the topics data
 * @param dryRun - if true: validates the xlsx but doesn save the topics
 *			       if false: it validates and saves if the xlsx is ok
 *
 * @returns A `Promise` resolving to:
 * - On success: A `UploadTopicResume` object if it was succesfull
 *				 A `UploadTopicError` object if there was an xlsx validation error
 * - On failure: A `ApiRequestError` object.
 */
export async function uploadTopics(
  toInitiativeId: number,
  topicsFile: File,
  dryRun: boolean,
) {
  const formData = new FormData();
  formData.append("InitiativeId", String(toInitiativeId));
  formData.append("File", topicsFile);
  formData.append("DoNotModifyDatabase", String(dryRun));

  const res = await monitoringAPI<UploadTopicResume | UploadTopicError>({
    type: "post",
    endpoint: "Topic/Import",
    options: { data: formData },
  });

  return res;
}
