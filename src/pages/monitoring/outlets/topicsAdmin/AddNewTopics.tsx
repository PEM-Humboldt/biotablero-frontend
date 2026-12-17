import { useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { ChartBar } from "lucide-react";

import { Button } from "@ui/shadCN/component/button";
import { type ApiRequestError } from "@appTypes/api";
import { type TableMimeType } from "@appTypes/formats";
import { ErrorsList } from "@ui/LabelingWithErrors";
import {
  TOPICS_UPLOAD_FILE_MAX_SIZE_MEGABYTES,
  TOPICS_UPLOAD_FILE_ALLOWED_FORMATS,
} from "@config/monitoring";
import { UNIT_MEGABYTE } from "@config/global";
import { toast } from "sonner";

import type { InitiativeByLocation } from "pages/monitoring/types/initiative";
import { uploadTopics } from "pages/monitoring/api/services/topics";
import {
  isMonitoringAPIError,
  isUploadTopicError,
} from "pages/monitoring/api/types/guards";
import type { UploadTopicResume } from "pages/monitoring/api/types/definitions";

function getTopicsFileValidationErrors(res: ApiRequestError): string[] {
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
}

function validateFile(file: File): string[] {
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
  const inputFileRef = useRef<HTMLInputElement>(null);

  const validateXlsxFile = async () => {
    if (!xlsx) {
      return;
    }

    setErrors([]);
    setUploadSummary(null);
    setIsLoading(true);

    const isFileOk = validateFile(xlsx);
    if (isFileOk.length > 0) {
      setErrors(isFileOk);
      return;
    }

    const isInfoOk = await uploadTopics(toInitiative.id, xlsx, true);
    setIsLoading(false);
    if (isMonitoringAPIError(isInfoOk)) {
      setErrors(getTopicsFileValidationErrors(isInfoOk));
      return;
    }

    const uploadResume = (isInfoOk as UploadTopicResume).description;

    setUploadSummary({
      new: uploadResume.newTopics,
      update: uploadResume.editedTopics,
    });
  };

  const uploadXlsxFile = async () => {
    if (!xlsx || !uploadSummary || errors.length > 0) {
      return;
    }

    setIsLoading(true);
    const res = await uploadTopics(toInitiative.id, xlsx, false);

    setIsLoading(false);
    if (isMonitoringAPIError(res)) {
      setErrors(getTopicsFileValidationErrors(res));
      setXlsx(null);
      return;
    }

    toast("Indicadores cargados correctamente", {
      position: "bottom-right",
      description: "1234",
      icon: <ChartBar className="size-8 text-primary" />,
      className: "px-6! gap-6! border-2! border-primary!",
      duration: 4 * 1000,
    });

    reset();
  };

  const handleOnFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setErrors([]);
    setXlsx(file);
  };

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isValidation) {
      void validateXlsxFile();
    } else {
      void uploadXlsxFile();
    }
  };

  const reset = () => {
    setXlsx(null);
    if (inputFileRef.current) {
      inputFileRef.current.value = "";
    }
    setErrors([]);
    setUploadSummary(null);
  };

  const handleFormReset = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    reset();
  };

  const isValidation = uploadSummary === null || errors.length > 0;

  return (
    <form onSubmit={handleFormSubmit} onReset={handleFormReset}>
      Agregar nuevos indicadores
      <div>
        Recuerda que si ya existe un indicador del tipo del que vas a agregar,
        se crea una nueva versión del indicador
      </div>
      <label htmlFor="topicsFile">Cargar xlsx</label>
      <input
        id="topicsFile"
        type="file"
        ref={inputFileRef}
        onChange={(e) => handleOnFileChange(e)}
        accept={TOPICS_UPLOAD_FILE_ALLOWED_FORMATS.join(", ")}
      />
      <ErrorsList
        errorItems={errors}
        className="bg-accent/10 p-4 my-2 rounded-lg border border-accent flex flex-col"
      />
      {uploadSummary && (
        <div>
          Crea los indicadores:
          <ul>
            {uploadSummary.new.map((topicName) => (
              <li key={`newTopic_${topicName}`}>{topicName}</li>
            ))}
          </ul>
          Crea nuevas versiones de los indicadores:
          <ul>
            {uploadSummary.update.map((topicName) => (
              <li key={`newVersion_${topicName}`}>{topicName}</li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <Button type="reset">Cancelar</Button>
        <Button>
          {isValidation ? "Validar archivo" : "Subir indicadores"}
        </Button>
      </div>
    </form>
  );
}
