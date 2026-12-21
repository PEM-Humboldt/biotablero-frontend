import { domToBlob, type Options } from "modern-screenshot";

import { uiText } from "@hooks/useReport/layout/uiText";
import { waitForAnimations } from "@hooks/useReport/utils/waitForAnimations";

export async function makeMapImg(
  leafletElementId: string,
  screenshotOptions: Options,
): Promise<{
  map: string | null;
  errors: string[];
}> {
  const mapElement = document.getElementById(leafletElementId);
  if (!mapElement) {
    return {
      map: null,
      errors: ["Cannot get the map from the DOM"],
    };
  }

  try {
    await waitForAnimations(mapElement);

    const tileCanvasUrl = new Map<string, string>();
    const tiles =
      mapElement.querySelectorAll<HTMLImageElement>("img.leaflet-tile");

    tiles.forEach((tile) => {
      if (
        !tile.complete ||
        tile.naturalWidth === 0 ||
        tileCanvasUrl.has(tile.src)
      ) {
        return;
      }

      try {
        const mapCanvas = document.createElement("canvas");
        mapCanvas.width = tile.naturalWidth;
        mapCanvas.height = tile.naturalHeight;

        const ctx = mapCanvas.getContext("2d");
        if (!ctx) {
          return;
        }

        ctx.drawImage(tile, 0, 0);
        tileCanvasUrl.set(tile.src, mapCanvas.toDataURL("image/png"));
      } catch (err) {
        console.warn("Blocked tile:", tile.src, err);
      }
    });

    const mapBlob = await domToBlob(mapElement, {
      ...screenshotOptions,
      workerUrl: undefined,
      onCloneNode: (node) => {
        if (node instanceof HTMLImageElement && tileCanvasUrl.has(node.src)) {
          node.src = tileCanvasUrl.get(node.src)!;
        } else if (node instanceof HTMLElement) {
          node
            .querySelectorAll<HTMLImageElement>("img.leaflet-tile")
            .forEach((tile) => {
              const dataUrl = tileCanvasUrl.get(tile.src);
              if (dataUrl) {
                tile.src = dataUrl;
              }
            });
        }

        void screenshotOptions.onCloneNode?.(node);
      },
    });

    return {
      map: URL.createObjectURL(mapBlob),
      errors: [],
    };
  } catch (error) {
    console.error("Error while serializing map element:", error);
    return {
      map: null,
      errors: [uiText.context.utils.mapErrorSerialize],
    };
  }
}
