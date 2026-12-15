import { SERIE_SINGLE_VALUE_INTERVAL_RENDER_WIDTH } from "@config/monitoring";
import type { InferX, InferY, LineCustomSvgLayerProps } from "@nivo/line";
import { area, curveLinear } from "d3-shape";
import type { LineData, LineDataValues } from "pages/monitoring/types/topics";

interface ComputedPoint {
  data: LineDataValues;
}

/**
 * A custom SVG layer for Nivo's Line chart that renders a confidence interval area
 * (shaded region) beneath the main line.
 *
 * @param props - The properties injected by the Nivo ResponsiveLine component.
 * @param props.series - The computed line series data, typed strictly using the `LineData` schema.
 * @param props.xScale - The D3 scale function to map data X-values to coordinate pixels.
 * @param props.yScale - The D3 scale function to map data Y-values to coordinate pixels.
 *
 * @returns if the seria has a single value, an SVG rect, otherwise an array of
 * SVG `path` elements representing the confidence intervals for
 * active series, or `null` for series where no limits are defined.
 */
export const ConfidenceIntervalLayer = <T extends LineData>({
  series,
  xScale,
  yScale,
}: LineCustomSvgLayerProps<T>) => {
  return series.map((s) => {
    const hasLimits = s.data.some((d) => d.data.hasLimits);
    if (!hasLimits) {
      return null;
    }

    if (s.data.length === 1) {
      const point = s.data[0];

      const centerX = xScale(point.data.x as InferX<T>);
      const yLower = yScale(
        (point.data.lowerLimit !== undefined
          ? point.data.lowerLimit
          : point.data.y) as InferY<T>,
      );
      const yUpper = yScale(
        (point.data.upperLimit !== undefined
          ? point.data.upperLimit
          : point.data.y) as InferY<T>,
      );

      if (
        typeof centerX !== "number" ||
        typeof yLower !== "number" ||
        typeof yUpper !== "number"
      ) {
        return null;
      }

      const stripWidth = SERIE_SINGLE_VALUE_INTERVAL_RENDER_WIDTH;

      return (
        <rect
          key={`${s.id}-ci`}
          x={centerX - stripWidth / 2}
          y={Math.min(yUpper, yLower)}
          width={stripWidth}
          height={Math.abs(yLower - yUpper)}
          fill={s.color}
          fillOpacity={0.2}
          rx={2}
        />
      );
    }

    const areaGenerator = area<ComputedPoint>()
      .x((d) => xScale(d.data.x as InferX<T>))
      .y0((d) =>
        yScale(
          (d.data.lowerLimit !== undefined
            ? d.data.lowerLimit
            : d.data.y) as InferY<T>,
        ),
      )
      .y1((d) =>
        yScale(
          (d.data.upperLimit !== undefined
            ? d.data.upperLimit
            : d.data.y) as InferY<T>,
        ),
      )
      .curve(curveLinear);

    return (
      <path
        key={`${s.id}-ci`}
        d={areaGenerator(s.data) || undefined}
        fill={s.color}
        fillOpacity={0.2}
      />
    );
  });
};
