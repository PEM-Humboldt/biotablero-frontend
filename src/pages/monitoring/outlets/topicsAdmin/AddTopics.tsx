import { useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { ChartBar, Sheet, ClipboardCheck, FileUp } from "lucide-react";

import { Button } from "@ui/shadCN/component/button";
import { type ApiRequestError } from "@appTypes/api";
import { ErrorsList } from "@ui/LabelingWithErrors";
import { TOPICS_UPLOAD_FILE_ALLOWED_FORMATS } from "@config/monitoring";
import { toast } from "sonner";
import { validateSpreadsheetFile } from "pages/monitoring/outlets/topicsAdmin/utils/topicValidations";
import { LoadingDiv } from "@ui/LoadingDiv";

import type { InitiativeByLocation } from "pages/monitoring/types/initiative";
import { uploadTopics } from "pages/monitoring/api/services/topics";
import {
  isMonitoringAPIError,
  isUploadTopicError,
} from "pages/monitoring/api/types/guards";
import type { UploadTopicResume } from "pages/monitoring/api/types/definitions";
import { validationErrorsTranslation } from "pages/monitoring/api/errorsDictionary";

function getTopicsFileValidationErrors(res: ApiRequestError): string[] {
  const errorsList: string[] = [];

  res.data.forEach((errObj) => {
    const responseRaw = errObj.responseRaw;
    if (isUploadTopicError(responseRaw)) {
      errorsList.push(...responseRaw.errors.map(translateUploadTopicError));
    } else {
      errorsList.push(errObj.msg);
    }
  });

  return errorsList;
}

function translateUploadTopicError(error: string) {
  const matched = error.match(
    /Row (\d+), Column '([a-zA-Z]+)': ([a-zA-Z\s]+)/m,
  );

  if (matched) {
    const [, row, col, err] = matched;
    return `En la fila ${row} y columna '${col}': ${validationErrorsTranslation[err]}.`;
  } else {
    return error;
  }
}

export function AddTopics({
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

    const isFileOk = validateSpreadsheetFile(xlsx);
    if (isFileOk.length > 0) {
      setErrors(isFileOk);
      return;
    }

    const isInfoInFileOk = await uploadTopics(toInitiative.id, xlsx, true);
    setIsLoading(false);
    if (isMonitoringAPIError(isInfoInFileOk)) {
      setErrors(getTopicsFileValidationErrors(isInfoInFileOk));
      return;
    }

    const uploadResume = (isInfoInFileOk as UploadTopicResume).description;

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

    const creationStr =
      uploadSummary.new.length > 0
        ? `Se crearon ${uploadSummary.new.length} temáticas correctamente.`
        : null;
    const updateStr =
      uploadSummary.update.length > 0
        ? `Se agregaron ${uploadSummary.update.length} versiones de temáticas.`
        : null;
    const description = [creationStr, updateStr].filter(Boolean).join("\n");

    toast("Indicadores cargados correctamente", {
      position: "bottom-right",
      description: description,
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
    <div className="border border-muted p-4 rounded-lg">
      <h4 className="text-primary mb-0">Agregar nuevos indicadores</h4>
      <div className="">
        Recuerda que si ya existe un indicador del tipo del que vas a agregar,
        se crea una nueva versión del indicador
      </div>

      <form onSubmit={handleFormSubmit} onReset={handleFormReset}>
        {isLoading ? (
          <LoadingDiv />
        ) : (
          <>
            <label
              className="flex items-center justify-center gap-2 font-normal border border-dashed border-primary rounded-xl p-8 m-8 text-primary text-xl bg-primary/10"
              htmlFor="topicsFile"
            >
              <Sheet className="size-8" strokeWidth={1} />{" "}
              {xlsx?.name || "Clic para cargar el archivo"}
            </label>

            <input
              id="topicsFile"
              type="file"
              className="sr-only"
              ref={inputFileRef}
              onChange={(e) => handleOnFileChange(e)}
              accept={TOPICS_UPLOAD_FILE_ALLOWED_FORMATS.join(", ")}
            />
          </>
        )}

        <ErrorsList
          errorItems={errors}
          className="bg-accent/10 p-4 my-2 rounded-lg border border-accent flex flex-col"
        />

        {uploadSummary && (
          <>
            <UploadTopicResults
              title="Se crearán los siguientes indicadores:"
              items={uploadSummary.new}
              keyPrefix="newTopic"
            />
            <UploadTopicResults
              title="Se anexarán nuevas versiones a los siguientes indicadores:"
              items={uploadSummary.update}
              keyPrefix="newVersion"
            />
          </>
        )}

        <div className="flex flex-wrap flex-row-reverse py-2 gap-2 justify-between">
          <Button disabled={isLoading || xlsx === null || errors.length > 0}>
            {isValidation ? <ClipboardCheck /> : <FileUp />}
            {isValidation ? "Validar archivo" : "Subir"}
          </Button>
          <Button type="reset" variant="outline_destructive">
            Reiniciar
          </Button>
        </div>
      </form>
    </div>
  );
}

function UploadTopicResults({
  title,
  items,
  keyPrefix,
}: {
  title: string;
  items: string[];
  keyPrefix: string;
}) {
  return (
    items.length > 0 && (
      <div className="my-4">
        {title}
        <ul className="list-disc">
          {items.map((item) => (
            <li key={`${keyPrefix}_${item}`} className="ml-12">
              {item}
            </li>
          ))}
        </ul>
      </div>
    )
  );
}
