import { useState, type FormEvent } from "react";
import type { InitiativeByLocation } from "pages/monitoring/types/initiative";
import { Button } from "@ui/shadCN/component/button";
import { uploadTopics } from "pages/monitoring/api/services/topics";
import {
  isMonitoringAPIError,
  isUploadTopicResume,
} from "pages/monitoring/api/types/guards";
import type {
  UploadTopicResume,
  UploadTopicError,
} from "pages/monitoring/api/types/definitions";
import { type ApiRequestError } from "@appTypes/api";

const catchUploadTopicsErrors = (
  res: ApiRequestError | UploadTopicResume | UploadTopicError,
): string[] => {
  if (isMonitoringAPIError(res)) {
    return res.data.map((err) => err.msg);
  }

  if (!isUploadTopicResume(res)) {
    return "error" in res
      ? [`${res.error}: ${res.data.map((err) => err.description).join(", ")}`]
      : res.data.errors;
  }

  return res.errors;
};

export function AddNewTopics({
  toInitiative,
}: {
  toInitiative: InitiativeByLocation;
}) {
  const [xlsx, setXlsx] = useState<null | File>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [uploadSummary, setUploadSummary] = useState<{
    new: string[];
    update: string[];
  } | null>(null);

  const handleTopicsSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!xlsx) {
      return;
    }

    setErrors([]);
    setUploadSummary(null);
    setIsLoading(true);

    const validation = await uploadTopics(toInitiative.id, xlsx, true);
    setIsLoading(false);
    const validationErrors = catchUploadTopicsErrors(validation);

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      setXlsx(null);
      return;
    }

    const uploadResume = (validation as UploadTopicResume).description;

    setUploadSummary({
      new: uploadResume.newTopics,
      update: uploadResume.editedTopics,
    });
  };

  const uploadTopicsConfirmation = async (): Promise<boolean> => {
    if (!xlsx || !uploadSummary || errors.length > 0) {
      return false;
    }

    setIsLoading(true);
    const validation = await uploadTopics(toInitiative.id, xlsx, false);

    setIsLoading(false);
    if (isMonitoringAPIError(validation)) {
      setErrors(validation.data.map((err) => err.msg));
      setXlsx(null);
      return false;
    }

    return true;
  };

  return (
    <form onSubmit={(e) => void handleTopicsSubmit(e)}>
      Agregar nuevos indicadores
      <div>
        Recuerda que si ya existe un indicador del tipo del que vas a agregar,
        se crea una nueva versión del indicador
      </div>
      <div>"carajo"</div>
      <label htmlFor="topicsFile">Cargar xlsx</label>
      <input id="topicsFile" type="file" />
      <Button>cargar</Button>
    </form>
  );
}
