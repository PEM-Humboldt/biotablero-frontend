import { type TableMimeType } from "@appTypes/formats";
import {
  TOPICS_UPLOAD_FILE_MAX_SIZE_MEGABYTES,
  TOPICS_UPLOAD_FILE_ALLOWED_FORMATS,
} from "@config/monitoring";
import { UNIT_MEGABYTE } from "@config/global";

import { getTopics } from "pages/monitoring/api/services/topics";
import { isMonitoringAPIError } from "pages/monitoring/api/types/guards";

/**
 * Creates a validation function to check if a topic with the same name already exists for a given initiative.
 *
 * @param initiativeId - The ID of the initiative to check against.
 * @returns An async function that takes a `topicName` and returns `true` if the topic name does not exist; otherwise, `false`.
 */
export function topicNameNotExist(initiativeId: number) {
  return async (topicName: string) => {
    const existingInitiative = await getTopics({
      filter: `initiativeId eq ${initiativeId} and name eq '${topicName}'`,
    });

    if (isMonitoringAPIError(existingInitiative)) {
      return false;
    }

    return existingInitiative["@odata.count"] === 0;
  };
}

/*
 * Checks if the given file porperties match the basic spreadsheet requirements
 *
 * @params file - The file to check
 * @returns an string array with the found errors
 */
export function validateSpreadsheetFile(file: File): string[] {
  const fileValidation: string[] = [];

  if (file.size > TOPICS_UPLOAD_FILE_MAX_SIZE_MEGABYTES * UNIT_MEGABYTE) {
    fileValidation.push(
      `El archivo excede el tamaño máximo permitido de ${TOPICS_UPLOAD_FILE_MAX_SIZE_MEGABYTES} megabytes`,
    );
  }

  if (
    !TOPICS_UPLOAD_FILE_ALLOWED_FORMATS.includes(file.type as TableMimeType)
  ) {
    fileValidation.push(`El archivo no es un excel valido`);
  }

  return fileValidation;
}
