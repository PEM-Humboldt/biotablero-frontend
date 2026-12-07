import { useEffect, useReducer, useRef, useState } from "react";

import InfoIcon from "@mui/icons-material/Info";
import { ShortInfo } from "@composites/ShortInfo";
import { IconTooltip } from "@ui/Tooltips";

import {
  useSearchDispatchCTX,
  useSearchStateCTX,
} from "pages/search/hooks/SearchContext";

import type { MessageWrapperType } from "@composites/charts/withMessageWrapper";
import { EcosystemsController } from "pages/search/dashboard/EcosystemsController";
import type { RasterLayer } from "pages/search/types/layers";

import { Coverage } from "pages/search/dashboard/ecosystems/Coverage";
import { ProtectedAreas } from "pages/search/dashboard/ecosystems/ProtectedAreas";
import { StrategicEcosystems } from "pages/search/dashboard/ecosystems/StrategicEcosystems";
import type { SmallStackedBarData } from "@composites/charts/SmallStackedBar";

import type { TextsObject } from "pages/search/types/texts";
import { getMetricTexts } from "pages/search/utils/texts";
import { SearchUpdated } from "pages/search/hooks/SearchReducer";

type EcosystemsState = {
  showInfoMain: boolean;
  infoShown: Set<string>;

  coverageData: SmallStackedBarData[];

  PAAreas: Array<{
    area: number;
    label: string;
    key: string;
    percentage: number;
  }>;
  PATotalArea: number;
  PADivergentData: boolean;

  layers: RasterLayer[];

  messages: {
    cov: MessageWrapperType;
    pa: MessageWrapperType;
    se: MessageWrapperType;
  };

  texts: {
    coverage: TextsObject;
    protectedAreas: TextsObject;
    paramo: TextsObject;
  };
};

type TextSection = keyof EcosystemsState["texts"];

const initialState: EcosystemsState = {
  showInfoMain: false,
  infoShown: new Set(),

  coverageData: [],

  PAAreas: [],
  PATotalArea: 0,
  PADivergentData: false,

  layers: [],

  messages: {
    cov: "loading",
    pa: "loading",
    se: "loading",
  },

  texts: {
    coverage: { info: "", cons: "", meto: "", quote: "", helper: "" },
    protectedAreas: { info: "", cons: "", meto: "", quote: "" },
    paramo: { info: "", cons: "", meto: "", quote: "" },
  },
};

type EcosystemsAction =
  | { type: "TOGGLE_MAIN_INFO" }
  | { type: "TOGGLE_SECTION_INFO"; payload: string }
  | { type: "COVERAGE_LOADING" }
  | { type: "COVERAGE_VALUES_SUCCEEDED"; payload: SmallStackedBarData[] }
  | { type: "COVERAGE_LAYERS_SUCCEEDED"; payload: RasterLayer[] }
  | { type: "COVERAGE_VALUES_FAILED" }
  | { type: "PROTECTED_AREAS_VALUES_SUCCEEDED"; payload: SmallStackedBarData[] }
  | { type: "PROTECTED_AREAS_VALUES_FAILED" }
  | {
      type: "SET_TEXTS";
      payload: { section: keyof EcosystemsState["texts"]; value: TextsObject };
    };

const isNoProtected = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s|_/g, "") === "noprotegida";

function ecosystemsReducer(
  state: EcosystemsState,
  action: EcosystemsAction,
): EcosystemsState {
  switch (action.type) {
    case "TOGGLE_MAIN_INFO":
      return { ...state, showInfoMain: !state.showInfoMain };

    case "TOGGLE_SECTION_INFO": {
      const newSet = new Set(state.infoShown);
      newSet.has(action.payload)
        ? newSet.delete(action.payload)
        : newSet.add(action.payload);

      return { ...state, infoShown: newSet };
    }

    case "COVERAGE_LOADING":
      return {
        ...state,
        coverageData: [],
        layers: [],
        messages: {
          ...state.messages,
          cov: "loading",
        },
      };

    case "COVERAGE_VALUES_SUCCEEDED":
      return {
        ...state,
        coverageData: action.payload,
        messages: {
          ...state.messages,
          cov: null,
        },
      };

    case "COVERAGE_LAYERS_SUCCEEDED":
      return {
        ...state,
        layers: action.payload,
      };

    case "COVERAGE_VALUES_FAILED":
      return {
        ...state,
        messages: {
          ...state.messages,
          cov: "no-data",
        },
      };

    case "PROTECTED_AREAS_VALUES_SUCCEEDED":
      return {
        ...state,
        PAAreas: action.payload,
        PATotalArea: action.payload.reduce(
          (acc, item) => (isNoProtected(item.key) ? acc : acc + item.area),
          0,
        ),
        PADivergentData: action.payload.some(
          (item) => item.percentage > 0 && item.percentage < 0.01,
        ),
        messages: {
          ...state.messages,
          pa: null,
        },
      };

    case "PROTECTED_AREAS_VALUES_FAILED":
      return {
        ...state,
        messages: {
          ...state.messages,
          pa: "no-data",
        },
      };

    case "SET_TEXTS":
      return {
        ...state,
        texts: {
          ...state.texts,
          [action.payload.section]: action.payload.value,
        },
      };

    default:
      return state;
  }
}

export function Ecosystems() {
  const { areaType, areaId, areaHa } = useSearchStateCTX();
  const dispatchSearchMap = useSearchDispatchCTX();
  const controllerRef = useRef(new EcosystemsController());
  const [activeSE, setActiveSE] = useState<string | null>(null);

  const [state, dispatch] = useReducer(ecosystemsReducer, initialState);

  const {
    showInfoMain,
    infoShown,
    coverageData,
    PAAreas,
    PATotalArea,
    PADivergentData,
    layers,
    messages,
    texts,
  } = state;

  const areaTypeId = areaType?.id;
  const areaIdId = areaId?.id;

  useEffect(() => {
    let isCurrent = true;

    if (!areaTypeId || !areaIdId) {
      dispatchSearchMap({
        type: SearchUpdated.LOADING_LAYER,
        loadingLayer: false,
      });
      return;
    }

    const controller = controllerRef.current;
    dispatch({ type: "COVERAGE_LOADING" });
    controller.setArea(areaTypeId, areaIdId);

    dispatchSearchMap({
      type: SearchUpdated.LOADING_LAYER,
      loadingLayer: true,
    });

    controller
      .getCoverageValues()
      .then((coverageDataRes) => {
        if (!isCurrent) {
          return;
        }
        controller
          .getCoveragesLayers()
          .then((layersRes) => {
            if (!isCurrent) {
              return;
            }
            dispatch({ type: "COVERAGE_LAYERS_SUCCEEDED", payload: layersRes });

            dispatchSearchMap({
              type: SearchUpdated.RASTER_LAYERS,
              payload: {
                rasterLayers: layersRes,
                mapTitle: { name: "Coberturas" },
              },
            });
          })
          .catch((e) => {
            if (!isCurrent) {
              return;
            }
            const errorMessage = String(e);
            if (errorMessage.includes("request canceled")) {
              return;
            }
            dispatchSearchMap({
              type: SearchUpdated.LAYER_ERROR,
              layerError: errorMessage,
            });
          });
        dispatch({
          type: "COVERAGE_VALUES_SUCCEEDED",
          payload: coverageDataRes,
        });
      })
      .catch((e) => {
        if (!isCurrent) {
          return;
        }
        const errorMessage = e?.toString?.() ?? String(e);
        if (errorMessage.includes("request canceled")) {
          return;
        }
        dispatch({ type: "COVERAGE_VALUES_FAILED" });
        dispatchSearchMap({
          type: SearchUpdated.LOADING_LAYER,
          loadingLayer: false,
        });
      });

    controller
      .getProtectedAreasValues(areaHa ?? 0)
      .then((PAAreas) => {
        if (!isCurrent) {
          return;
        }
        dispatch({
          type: "PROTECTED_AREAS_VALUES_SUCCEEDED",
          payload: PAAreas,
        });
      })
      .catch(() => {
        if (!isCurrent) {
          return;
        }
        dispatch({ type: "PROTECTED_AREAS_VALUES_FAILED" });
      });

    const TEXT_SECTIONS: TextSection[] = [
      "coverage",
      "protectedAreas",
      "paramo",
    ];

    TEXT_SECTIONS.forEach((section) => {
      getMetricTexts(section)
        .then((res) => {
          dispatch({
            type: "SET_TEXTS",
            payload: { section, value: res },
          });
        })
        .catch(() => {
          dispatch({
            type: "SET_TEXTS",
            payload: {
              section,
              value: { info: "", cons: "", meto: "", quote: "", helper: "" },
            },
          });
        });
    });

    return () => {
      isCurrent = false;
      dispatchSearchMap({ type: SearchUpdated.CLEAR_LAYERS });
      controller.cancelActiveRequests();
    };
  }, [areaTypeId, areaIdId, areaHa, dispatchSearchMap]);

  if (!areaType || !areaId) {
    return null;
  }

  /**
   * Toggles the visibility state of the main tooltip.
   */
  const toggleInfoGeneral = () => dispatch({ type: "TOGGLE_MAIN_INFO" });

  /**
   * Toggles the display of a specific help section.
   *
   * @param {TextSection} value - Section id
   */
  const toggleInfo = (value: TextSection) =>
    dispatch({ type: "TOGGLE_SECTION_INFO", payload: value });

  /**
   * Set the selected layer to highlight
   *  @param {string} selectedKey Special Ecosystem type
   */
  const clickOnGraph = (selectedKey: string) => {
    setActiveSE(null);

    dispatchSearchMap({
      type: SearchUpdated.RASTER_LAYERS,
      payload: {
        rasterLayers: layers.map((layer) => ({
          ...layer,
          selected: layer.id === selectedKey,
        })),
        mapTitle: { name: "Coberturas" },
      },
    });
  };

  const restoreCoverageLayers = () => {
    setActiveSE(null);
    dispatchSearchMap({
      type: SearchUpdated.RASTER_LAYERS,
      payload: {
        rasterLayers: layers,
        mapTitle: { name: "Coberturas" },
      },
    });
  };

  const toggleSEDetail = (type: string) => {
    setActiveSE((current) => (current === type ? null : type));
  };

  return (
    <div className="graphcard">
      <h2>
        <IconTooltip title="¿Cómo interpretar las gráficas?">
          <InfoIcon className="graphinfo" onClick={toggleInfoGeneral} />
        </IconTooltip>
      </h2>

      {showInfoMain && (
        <ShortInfo description={texts.coverage.helper} className="graphinfo2" />
      )}

      <div className="graphcontainer pt5">
        <Coverage
          coverage={coverageData}
          infoOpen={infoShown.has("coverage")}
          toggleInfo={() => toggleInfo("coverage")}
          isLoading={messages.cov !== null}
          texts={texts.coverage}
          messages={messages.cov}
          areaIdStr={`${areaIdId}`}
          onClickGraph={clickOnGraph}
          resetActiveSE={restoreCoverageLayers}
        />

        <ProtectedAreas
          PAAreas={PAAreas}
          PATotalArea={PATotalArea}
          PADivergentData={PADivergentData}
          areaHa={areaHa!}
          infoOpen={infoShown.has("protectedAreas")}
          toggleInfo={() => toggleInfo("protectedAreas")}
          texts={texts.protectedAreas}
          isLoading={messages.pa !== null}
          messages={messages.pa}
          areaIdStr={`${areaIdId}`}
        />

        <StrategicEcosystems
          areaTypeId={areaTypeId!}
          areaIdId={areaIdId!}
          areaHa={areaHa!}
          texts={texts.paramo}
          activeSE={activeSE}
          onToggleSEDetail={toggleSEDetail}
          onSEDetailClose={restoreCoverageLayers}
        />
      </div>
    </div>
  );
}
