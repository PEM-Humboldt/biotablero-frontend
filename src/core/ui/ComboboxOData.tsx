import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ODataParams, ODataResponse } from "@appTypes/odata";
import { debouncer } from "@utils/debouncer";
import { Combobox } from "@ui/ComboBox";
import { monitoringAPI } from "pages/monitoring/api/core";
import { isMonitoringAPIError } from "pages/monitoring/api/types/guards";
import { ErrorsList } from "@ui/LabelingWithErrors";
import { Ellipsis, Search } from "lucide-react";
import { typedMemo } from "@utils/typedMemo";
import { useDeepStable } from "@hooks/useDeepStable";
import { type QueryParams } from "@appTypes/htmlRequest";

type ComboboxODataProps<T> = {
  id?: string;
  endpoint: string;
  value: string;
  setValue: React.Dispatch<React.SetStateAction<string>>;
  sources: (keyof T)[];
  oDataEntity?: string;
  endpointQueryParams?: QueryParams;
  loadOnEmpty?: boolean;
  sourceProcess: (oDataResponse: T[]) => { value: string; label: string }[];
  fixedSearchParams?: ODataParams;
  fixedFilter?: string;
  maxItems: number;
  shownItems?: number;
  disabled?: boolean;
  uiText: {
    itemNotFound: string;
    trigger: string;
    inputPlaceholder: string;
    onEmptySearch?: string;
    isLoading?: string;
  };
  className?: string;
};

/**
 * A specialized Combobox wrapper that performs debounced server-side searching
 * against OData-compliant endpoints. It populates itself by sending a GET request
 * to the provided endpoint and builds the OData query parameters according to the props.
 *
 * @template T - The expected entity type returned by the OData service.
 *
 * @param id - Unique identifier for the DOM element.
 * @param value - The currently selected key/ID.
 * @param setValue - State dispatcher to update the selection.
 * @param endpoint - The API path for the OData service.
 * @param sources - Entity fields used to build the case-insensitive `contains` filter logic.
 * @param oDataEntity - Optional collection name for nested `any()` lambda queries.
 * @param endpointQueryParams - Optional query params object to pass into the request.
 * @param loadOnEmpty - Optional. If `true`, fetches items when the search input is empty (applying `fixedFilter` if provided). Defaults to `true`.
 * @param sourceProcess - Callback to transform OData items into `{ value, label }` format.
 * @param fixedSearchParams - Static OData parameters (like `$expand`) merged into every request.
 * @param fixedFilter - OData filter string prepended with precedence to all queries.
 * @param maxItems - The `$top` limit for API results (effective `$top` is `Math.max(maxItems, shownItems)`).
 * @param shownItems - Maximum number of items displayed by the Combobox. Defaults to `4`.
 * @param disabled - Disables user interaction (also disabled automatically while loading).
 * @param uiText - I18n object for `itemNotFound`, `trigger`, `inputPlaceholder`, and optional `isLoading` / `onEmptySearch` messages.
 * @param className - Custom CSS classes for the container.
 *
 * @remarks
 * - **Search Logic**: Automatically constructs case-insensitive OData `contains` filters using the provided `sources`.
 * - **Debouncing**: Search execution is delayed by 500ms to optimize API usage.
 * - **Conditional Fetching**: Skips requests when `loadOnEmpty` is `false` and no active filter is present.
 * - **Selection Persistence**: Keeps the currently selected item in the list even if it is not present in the latest API results.
 * - **Error Handling**: Integrates with `monitoringAPI` and renders service errors via `ErrorsList`.
 */
export function ComboboxOData<T>({
  id,
  value,
  setValue,
  endpoint,
  sources,
  oDataEntity,
  endpointQueryParams,
  loadOnEmpty = true,
  sourceProcess,
  fixedSearchParams,
  fixedFilter,
  maxItems,
  shownItems = 4,
  disabled,
  uiText,
  className,
}: ComboboxODataProps<T>) {
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [items, setItems] = useState<{ value: string; label: string }[]>([]);
  const [writing, setWriting] = useState(false);
  const [selectedItem, setSelectedItem] = useState<{
    value: string;
    label: string;
  } | null>();
  const effectiveTop = Math.max(maxItems, shownItems);
  const [searchParams, setSearchParams] = useState<ODataParams>({
    ...(fixedSearchParams ?? {}),
    ...(fixedFilter ? { filter: fixedFilter } : {}),
    top: effectiveTop,
  });

  const makeODataSearchString = useCallback(
    (searchValue: string) => {
      if (searchValue === "") {
        return fixedFilter ? fixedFilter : "";
      }

      const alias = "l";
      const prefix = oDataEntity ? `${alias}/` : "";
      const filterStrings: string[] = [];

      for (const source of sources) {
        const normalizaedSource = `tolower(${prefix}${source as string})`;
        const base = `contains(${normalizaedSource}, '${searchValue.toLowerCase()}')`;
        filterStrings.push(base);
      }

      let lookFor: string = "";

      if (filterStrings.length > 0) {
        lookFor = prefix
          ? `${oDataEntity}/any(${alias}: ${filterStrings.join(" or ")})`
          : filterStrings.join(" or ");
      }

      return fixedFilter
        ? `${fixedFilter} and ${!oDataEntity ? `(${lookFor})` : lookFor}`
        : lookFor;
    },
    [fixedFilter, oDataEntity, sources],
  );

  useEffect(() => {
    setSearchParams((prev) => ({
      ...prev,
      filter: makeODataSearchString(""),
    }));
  }, [makeODataSearchString]);

  useEffect(() => {
    if (value) {
      const found = items.find((i) => i.value === value);
      if (found) {
        setSelectedItem(found);
      }
    } else {
      setSelectedItem(null);
    }
  }, [value, items]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      if (!loadOnEmpty && !searchParams.filter) {
        setItems([]);
        return;
      }

      setIsLoading(true);
      setErrors([]);

      const res = await monitoringAPI<ODataResponse<T>>({
        type: "get",
        endpoint: endpoint,
        options: {
          data: endpointQueryParams,
          oData: searchParams,
          signal: controller.signal,
        },
      });

      setWriting(false);
      if (isMonitoringAPIError(res)) {
        setErrors(res.data.map((err) => err.msg));
        setIsLoading(false);
        setItems([]);
        return;
      }

      setIsLoading(false);
      setItems(sourceProcess(res.value));
    };

    void fetchData();

    return () => {
      controller.abort();
    };
  }, [endpoint, loadOnEmpty, searchParams, sourceProcess, endpointQueryParams]);

  const displayItems = useMemo(() => {
    if (!selectedItem) {
      return items;
    }

    const exists = items.some((i) => i.value === selectedItem.value);
    return exists ? items : [selectedItem, ...items];
  }, [items, selectedItem]);

  const handleSearch = useRef(
    debouncer((searchString: string) => {
      if (!loadOnEmpty && searchString.trim() === "") {
        setItems([]);
        setSearchParams((prev) => {
          const { filter: _, ...rest } = prev;
          return rest;
        });
        return;
      }

      setSearchParams((oldParams) => ({
        ...oldParams,
        top: effectiveTop,
        filter: makeODataSearchString(searchString),
      }));
    }, 0.5),
  ).current;

  return (
    <>
      <ErrorsList
        errorItems={errors}
        className="bg-accent/10 p-4 border border-accent rounded-lg"
      />
      <Combobox
        id={id}
        items={displayItems}
        value={value}
        setValue={setValue}
        maxItems={shownItems}
        onSearchChange={(w) => {
          setWriting(true);
          handleSearch(w);
        }}
        keys={{ forValue: "value", forLabel: "label" }}
        uiText={{
          itemNotFound: (() => {
            if (isLoading) {
              return uiText?.isLoading ?? "Cargando...";
            }
            if (!loadOnEmpty && !searchParams.filter) {
              return uiText?.onEmptySearch ?? "";
            }
            return uiText.itemNotFound;
          })(),
          trigger: uiText.trigger,
          inputPlaceholder: uiText.inputPlaceholder,
        }}
        disabled={disabled || isLoading}
        className={className}
        icon={writing ? Ellipsis : Search}
      />
    </>
  );
}

const MemoizedComboboxOData = typedMemo(ComboboxOData);

export function StableComboboxOData<T>(props: ComboboxODataProps<T>) {
  const stableSetValue = useDeepStable(props.setValue);
  const stableSources = useDeepStable(props.sources);
  const stableSourcProcess = useDeepStable(props.sourceProcess);
  const stableFixedSearchParams = useDeepStable(props.fixedSearchParams);
  const stableUiText = useDeepStable(props.uiText);
  const stableEndpointQueryParams = useDeepStable(props.endpointQueryParams);

  return (
    <MemoizedComboboxOData<T>
      {...props}
      setValue={stableSetValue}
      sources={stableSources}
      sourceProcess={stableSourcProcess}
      fixedSearchParams={stableFixedSearchParams}
      uiText={stableUiText}
      endpointQueryParams={stableEndpointQueryParams}
    />
  );
}
