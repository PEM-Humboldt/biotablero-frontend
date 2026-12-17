import { useState, type FormEvent, type ChangeEvent } from "react";
import type { InitiativeByLocation } from "pages/monitoring/types/initiative";
import { Button } from "@ui/shadCN/component/button";
import { uploadTopics } from "pages/monitoring/api/services/topics";
import {
  isMonitoringAPIError,
  isUploadTopicError,
} from "pages/monitoring/api/types/guards";
import type { UploadTopicResume } from "pages/monitoring/api/types/definitions";
import { type ApiRequestError } from "@appTypes/api";
import { ErrorsList } from "@ui/LabelingWithErrors";

const getUploadTopicsErrors = (res: ApiRequestError): string[] => {
  const errorsList: string[] = [];

  res.data.forEach((errObj) => {
    const responseRaw = errObj.responseRaw;
    if (isUploadTopicError(responseRaw)) {
      errorsList.push(...responseRaw.errors);
    } else {
      errorsList.push(errObj.msg);
    }
  });

  return errorsList;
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

  const handleXslxTopicsSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!xlsx) {
      return;
    }

    setErrors([]);
    setUploadSummary(null);
    setIsLoading(true);

    const validation = await uploadTopics(toInitiative.id, xlsx, true);
    setIsLoading(false);

    if (isMonitoringAPIError(validation)) {
      setErrors(getUploadTopicsErrors(validation));
      setXlsx(null);
      return;
    }

    const uploadResume = (validation as UploadTopicResume).description;

    setUploadSummary({
      new: uploadResume.newTopics,
      update: uploadResume.editedTopics,
    });
  };

  const handleUploadTopicsConfirmation = async (): Promise<boolean> => {
    if (!xlsx || !uploadSummary || errors.length > 0) {
      return false;
    }

    setIsLoading(true);
    const validation = await uploadTopics(toInitiative.id, xlsx, false);

    setIsLoading(false);
    if (isMonitoringAPIError(validation)) {
      setErrors(getUploadTopicsErrors(validation));
      setXlsx(null);
      return false;
    }

    return true;
  };

  const handleOnFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setXlsx(file);
  };

  return (
    <form onSubmit={(e) => void handleXslxTopicsSubmit(e)}>
      Agregar nuevos indicadores
      <div>
        Recuerda que si ya existe un indicador del tipo del que vas a agregar,
        se crea una nueva versión del indicador
      </div>
      <label htmlFor="topicsFile">Cargar xlsx</label>
      <input
        id="topicsFile"
        type="file"
        onChange={(e) => handleOnFileChange(e)}
        accept="application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      />
      <ErrorsList
        errorItems={errors}
        className="bg-accent/10 p-4 rounded-lg border border-accent flex-col"
      />
      {uploadSummary && (
        <>
          <div>
            Crea indicadores:
            {uploadSummary.new.map((n) => n)}
          </div>
          <div>
            Agrega versiones a:
            {uploadSummary.update.map((n) => n)}
          </div>
        </>
      )}
      <Button>cargar</Button>
    </form>
  );
}
