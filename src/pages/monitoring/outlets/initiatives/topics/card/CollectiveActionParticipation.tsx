import { useMemo, useState } from "react";

import { hashStringToRange } from "@utils/format";
import { GRAPHS_EXTENDED_COLOR_PALETTE } from "@config/color";
import { GRAPH_ANIMATION_CONFIG } from "@config/global";
import { ResponsiveBar } from "@nivo/bar";

import { useTopicsCTX } from "pages/monitoring/hooks/useTopicsCTX";
import type { BarsData } from "pages/monitoring/types/topics";
import {
  getContrastColor,
  getSeriesColor,
} from "pages/monitoring/outlets/initiatives/topics/card/utils/colors";
import { GraphLegend } from "@ui/GraphLegend";
import { GraphInfoSelector } from "pages/monitoring/outlets/initiatives/topics/card/ui/GraphInfoSelector";
import { uiText } from "pages/monitoring/outlets/initiatives/topics/layout/uiText";
import { GetTopicInfo } from "@hooks/useReport/GetTopicInfo";

const graphSettings: { group: string; key: string; color: string }[] = [
  {
    group: "Género",
    key: "Mujeres",
    color: GRAPHS_EXTENDED_COLOR_PALETTE[10],
  },
  {
    group: "Género",
    key: "Hombres",
    color: GRAPHS_EXTENDED_COLOR_PALETTE[8],
  },
  {
    group: "Género",
    key: "Otras identidades",
    color: GRAPHS_EXTENDED_COLOR_PALETTE[13],
  },
  {
    group: "Grupo etario",
    key: "Jóvenes (14-28 años)",
    color: GRAPHS_EXTENDED_COLOR_PALETTE[0],
  },
  {
    group: "Grupo etario",
    key: "Adultos jóvenes (29-40 años)",
    color: GRAPHS_EXTENDED_COLOR_PALETTE[15],
  },
  {
    group: "Grupo etario",
    key: "Adultos (41-59 años)",
    color: GRAPHS_EXTENDED_COLOR_PALETTE[7],
  },
  {
    group: "Grupo etario",
    key: "Adultos mayores (60 años o más)",
    color: GRAPHS_EXTENDED_COLOR_PALETTE[20],
  },
];

export function CollectiveActionParticipation() {
  const { currentTopic } = useTopicsCTX();
  const data = currentTopic?.cleanData as BarsData;

  const { groups, dataByDateByGroup } = useMemo(() => {
    const keysByGroup = new Map<string, Set<string>>();
    const dataByDateByGroup = new Map<
      string,
      Map<string, Record<string, string | number>>
    >();

    if (!data) {
      return { groups: [], keysByGroup, dataByDateByGroup };
    }

    for (const value of data.values) {
      const keyGroup = keysByGroup.get(value.parent) ?? new Set<string>();
      keyGroup.add(value.name);
      keysByGroup.set(value.parent, keyGroup);

      const datesMap =
        dataByDateByGroup.get(value.parent) ??
        new Map<string, Record<string, string | number>>();
      const dataMap = datesMap.get(value.date) ?? {};

      dataMap[value.name] = value.value;
      if (dataMap["total"] === undefined) {
        dataMap["total"] = 0;
      }
      dataMap["total"] = (dataMap["total"] as number) + value.value;
      dataMap["date"] = value.date;

      datesMap.set(value.date, dataMap);
      dataByDateByGroup.set(value.parent, datesMap);
    }

    dataByDateByGroup.forEach((datesMap, parentKey) => {
      datesMap.forEach((dataMap) => {
        const amountKey =
          uiText.topicCard.collectiveActionParticipation.amountKey;
        const total = dataMap[amountKey] as number;

        if (total > 0) {
          const actorKeys = keysByGroup.get(parentKey);

          if (actorKeys) {
            actorKeys.forEach((name) => {
              if (
                name !== amountKey &&
                dataMap[name] !== undefined &&
                typeof dataMap[name] === "number"
              ) {
                const currentValue = dataMap[name];
                dataMap[name] = Number(
                  ((currentValue / total) * 100).toFixed(2),
                );
              }
            });
          }
        }
      });
    });

    return { groups: [...keysByGroup.keys()], dataByDateByGroup };
  }, [data]);

  const [currentGroup, setCurrentGroup] = useState(groups[0]);

  const { displayData, displayKeys, displayColors } = useMemo(() => {
    return {
      displayData: [
        ...(
          dataByDateByGroup.get(currentGroup) ??
          new Map<string, Record<string, string | number>>()
        ).values(),
      ],
      ...graphSettings.reduce<{
        displayKeys: string[];
        displayColors: Record<string, string>;
      }>(
        (all, cur) => {
          if (cur.group === currentGroup) {
            all.displayKeys.push(cur.key);
            all.displayColors[cur.key] = cur.color;
          }

          return all;
        },
        { displayKeys: [], displayColors: {} },
      ),
    };
  }, [currentGroup, dataByDateByGroup]);

  return (
    <>
      <div className="p-4 shrink-0 space-y-4 border border-muted mb-0 rounded-lg hover:border-primary/50 transition-colors duration-300">
        <GraphInfoSelector
          uiText={uiText.topicCard.collectiveActionParticipation.selector}
          options={groups}
          currentSelection={currentGroup}
          updateCurrent={(val: string | string[]) => {
            if (typeof val === "string") {
              setCurrentGroup(val);
            }
          }}
        />
      </div>

      <GetTopicInfo graphId={currentGroup} mapElementId={null} mapUrl={null}>
        <>
          <div className="w-full h-full aspect-video">
            <ResponsiveBar
              data={displayData}
              keys={displayKeys}
              indexBy="date"
              layout="horizontal"
              margin={{ top: 0, right: 10, bottom: 30, left: 150 }}
              motionConfig={GRAPH_ANIMATION_CONFIG}
              padding={0.4}
              valueScale={{ type: "linear", min: 0, max: 100 }}
              indexScale={{ type: "band", round: true }}
              enableGridX={true}
              enableGridY={false}
              theme={{ grid: { line: { strokeDasharray: "1 1" } } }}
              axisBottom={{
                tickValues: [0, 20, 40, 60, 80, 100],
                format: (v) => `${v}%`,
              }}
              colors={(bar) =>
                displayColors[bar.id] ??
                getSeriesColor(
                  hashStringToRange(
                    String(bar.id),
                    GRAPHS_EXTENDED_COLOR_PALETTE.length,
                  ),
                  GRAPHS_EXTENDED_COLOR_PALETTE,
                )
              }
              labelTextColor={(bar) => getContrastColor(bar.color)}
              axisLeft={{
                renderTick: (tick) => {
                  const item = displayData.find((d) => d.date === tick.value);
                  const total = item ? item.total : 0;

                  return (
                    <g transform={`translate(0,${tick.y})`}>
                      <text
                        textAnchor="end"
                        dominantBaseline="middle"
                        style={{ fontSize: 12, fontWeight: "bold" }}
                        x={-5}
                        y={-8}
                      >
                        {tick.value}
                      </text>
                      <text
                        textAnchor="end"
                        dominantBaseline="middle"
                        style={{ fontSize: 11 }}
                        x={-5}
                        y={8}
                      >
                        {uiText.topicCard.collectiveActionParticipation.amountLabel(
                          Number(total),
                        )}
                      </text>
                    </g>
                  );
                },
              }}
              labelSkipWidth={16}
              labelSkipHeight={16}
              valueFormat={(v) => `${Number(v.toFixed(1))}%`}
              tooltip={({ id, value, indexValue, color }) => {
                return (
                  <div
                    className="bg-background px-4 py-2 shadow-md rounded flex flex-col items-center"
                    style={{ pointerEvents: "none", whiteSpace: "nowrap" }}
                  >
                    <div className="flex flex-col text-center text-sm mb-1 *:m-0!">
                      <span className="font-normal">
                        <span
                          className="inline-block w-3 h-3 mr-1 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        {id}
                      </span>
                      <span className="text-lg font-normal">{value}%</span>
                      <span className="italic">{indexValue}</span>
                    </div>
                  </div>
                );
              }}
            />
          </div>

          <GraphLegend keys={displayKeys} customColorMap={displayColors} />
        </>
      </GetTopicInfo>
    </>
  );
}
