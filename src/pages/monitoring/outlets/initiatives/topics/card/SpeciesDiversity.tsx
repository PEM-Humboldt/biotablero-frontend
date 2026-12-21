import { useEffect, useMemo, useState } from "react";

import { ResponsiveLine, type SliceTooltipProps } from "@nivo/line";
import { hashStringToRange } from "@utils/format";
import { GRAPHS_CONTRAST_COLOR_PALETTE } from "@config/color";
import { GRAPH_ANIMATION_CONFIG } from "@config/global";
import { GetTopicInfo } from "@hooks/useReport/GetTopicInfo";

import { useTopicsCTX } from "pages/monitoring/hooks/useTopicsCTX";
import { ConfidenceIntervalLayer } from "pages/monitoring/outlets/initiatives/topics/card/utils/ConfidenceIntervalLayer";
import type { LineData } from "pages/monitoring/types/topics";
import { getSeriesColor } from "pages/monitoring/outlets/initiatives/topics/card/utils/colors";
import { uiText } from "pages/monitoring/outlets/initiatives/topics/layout/uiText";
import { GraphInfoSelector } from "pages/monitoring/outlets/initiatives/topics/card/ui/GraphInfoSelector";
import { GraphLegend } from "@ui/GraphLegend";
import { cn } from "@ui/shadCN/lib/utils";

const customColorMap: Record<string, string> = {
  ["Diversidad de especies en el área de estudio (d0)"]:
    GRAPHS_CONTRAST_COLOR_PALETTE[1],
  ["Diversidad de especies en el área de estudio (d1)"]:
    GRAPHS_CONTRAST_COLOR_PALETTE[5],
  ["Diversidad de especies en el área de estudio (d2)"]:
    GRAPHS_CONTRAST_COLOR_PALETTE[8],
};

export function SpeciesDiversity() {
  const { currentTopic } = useTopicsCTX();
  const [selectedSpecie, setSelectedSpecie] = useState("");

  const speciesList = useMemo(() => {
    if (!currentTopic) {
      return [];
    }
    const uniqueSpecies = new Set<string>();

    currentTopic.groups.map((group) => {
      uniqueSpecies.add(group.category.name);
    });

    return [...uniqueSpecies];
  }, [currentTopic]);

  useEffect(() => {
    if (speciesList.length === 0) {
      return;
    }
    setSelectedSpecie(speciesList[0]);
  }, [speciesList]);

  const { filteredData, minY, maxY } = useMemo<{
    filteredData: LineData[];
    minY: number | "auto";
    maxY: number | "auto";
  }>(() => {
    if (!currentTopic?.cleanData) {
      return { filteredData: [], minY: "auto", maxY: "auto" };
    }

    const result = (currentTopic.cleanData as LineData[]).reduce(
      (acc, pointData) => {
        if (pointData.scientificName !== selectedSpecie) {
          return acc;
        }

        acc.filteredData.push(pointData);
        acc.maxYval.push(
          Math.max(...pointData.data.map((d) => d.upperLimit ?? d.y)) + 1,
        );

        acc.minYval.push(
          Math.min(...pointData.data.map((d) => d.lowerLimit ?? d.y)),
        );

        return acc;
      },
      {
        filteredData: [] as LineData[],
        minYval: [] as number[],
        maxYval: [] as number[],
      },
    );

    return {
      filteredData: result.filteredData,
      minY: result.minYval.length > 0 ? Math.min(...result.minYval) : "auto",
      maxY: result.maxYval.length > 0 ? Math.max(...result.maxYval) : "auto",
    };
  }, [currentTopic?.cleanData, selectedSpecie]);

  return (
    <>
      <div className="p-4 shrink-0 space-y-4 border border-muted mb-0 rounded-lg hover:border-primary/50 transition-colors duration-300">
        <GraphInfoSelector
          uiText={uiText.topicCard.speciesDiversity.groupSelector}
          options={speciesList}
          currentSelection={selectedSpecie}
          updateCurrent={(s: unknown) => {
            if (typeof s === "string") {
              setSelectedSpecie(s);
            }
          }}
        />
      </div>

      <GetTopicInfo
        graphId={`${selectedSpecie}`}
        mapElementId={null}
        mapUrl={null}
      >
        <>
          <div className="w-full h-full aspect-video">
            <ResponsiveLine
              data={filteredData}
              margin={{ top: 20, right: 40, bottom: 30, left: 60 }}
              xScale={{ type: "point" }}
              yScale={{
                type: "linear",
                min: minY,
                max: maxY,
              }}
              axisLeft={{
                legend: uiText.topicCard.speciesDiversity.leftAxisLegend,
                legendOffset: -40,
              }}
              motionConfig={GRAPH_ANIMATION_CONFIG}
              colors={(series) =>
                customColorMap[series.metricName] ??
                getSeriesColor(
                  hashStringToRange(series.metricName),
                  GRAPHS_CONTRAST_COLOR_PALETTE,
                )
              }
              pointSize={8}
              pointColor={{ theme: "background" }}
              pointBorderWidth={2}
              pointBorderColor={{ from: "serieColor" }}
              layers={[
                "grid",
                "markers",
                "axes",
                "areas",
                ConfidenceIntervalLayer,
                "crosshair",
                "lines",
                "points",
                "slices",
              ]}
              enableSlices="x"
              sliceTooltip={SliceTooltip}
            />
          </div>

          <GraphLegend
            keys={filteredData.map((f) => f.metricName)}
            customColorMap={customColorMap}
            customColorList={GRAPHS_CONTRAST_COLOR_PALETTE}
            isBar={false}
          />
        </>
      </GetTopicInfo>
    </>
  );
}

function SliceTooltip({ slice }: SliceTooltipProps<LineData>) {
  return (
    <div
      className="bg-background p-2 shadow-lg rounded flex flex-col gap-2"
      style={{ pointerEvents: "none", whiteSpace: "nowrap" }}
    >
      <div className="text-right border-b border-b-grey">
        {slice.points[0]?.data.xFormatted}
      </div>

      <div className="flex flex-col gap-4">
        {slice.points.map((point) => {
          const { lowerLimit, upperLimit, yFormatted } = point.data;

          return (
            <div
              key={point.id}
              className="flex flex-col items-end justify-between text-sm"
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "relative inline-block w-6 shrink-0 rounded-sm h-0.5",
                    "before:absolute before:top-1/2 before:left-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:w-2.5 before:h-2.5 before:rounded-full before:bg-inherit",
                    "after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-white",
                  )}
                  style={{ backgroundColor: point.seriesColor }}
                />
                <span className="italic">{point.seriesId}</span>
              </div>

              <div className="flex items-center gap-2 tabular-nums">
                {lowerLimit !== undefined && (
                  <span className="text-muted-foreground">
                    {uiText.topicCard.speciesDiversity.tooltip.lowerLimit(
                      lowerLimit.toFixed(2),
                    )}
                  </span>
                )}
                <span>{yFormatted}</span>
                {upperLimit !== undefined && (
                  <span className="text-muted-foreground">
                    {uiText.topicCard.speciesDiversity.tooltip.upperLimit(
                      upperLimit.toFixed(2),
                    )}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
