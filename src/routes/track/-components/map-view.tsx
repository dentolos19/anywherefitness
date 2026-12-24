import { Box } from "@mui/material";
import { useEffect, useRef, useState } from "react";

import { LoadError } from "#/components/ui/data-states";

const center: [number, number] = [103.849472, 1.3791139];
const style = "https://tiles.openfreemap.org/styles/liberty";

export default function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let active = true;
    let loaded = false;
    let map: import("maplibre-gl").Map | undefined;

    const load = async () => {
      try {
        const [maplibre, worker] = await Promise.all([
          import("maplibre-gl"),
          import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url"),
        ]);
        if (!active) return;

        maplibre.setWorkerUrl(worker.default);
        map = new maplibre.Map({
          // Stays open at every width. By default it folds away on phones once the map moves.
          attributionControl: {
            compact: false,
            customAttribution: '<a href="https://maplibre.org/" target="_blank" rel="noopener">MapLibre</a>',
          },
          center,
          container,
          style,
          zoom: 16,
        });
        map.addControl(new maplibre.NavigationControl(), "top-right");
        map.once("load", () => {
          loaded = true;
          if (active) setFailed(false);
        });
        // A single tile that fails later leaves the rest of the map usable.
        map.on("error", () => {
          if (active && !loaded) setFailed(true);
        });
      } catch {
        if (active) setFailed(true);
      }
    };

    void load();
    return () => {
      active = false;
      map?.remove();
    };
  }, [attempt]);

  const handleRetry = () => {
    setFailed(false);
    setAttempt((attempt) => attempt + 1);
  };

  return (
    <Box sx={{ height: "100%", position: "relative", width: "100%" }}>
      <Box ref={containerRef} sx={{ height: "100%", width: "100%" }} />
      {failed && (
        <Box // Beside the panel that covers the map's left side on larger screens.
          sx={{
            left: { xs: 0, sm: 372 },
            maxWidth: 420,
            position: "absolute",
            right: { xs: 56, sm: 72 },
            top: 16,
          }}
        >
          <LoadError onRetry={handleRetry}>The map could not be loaded.</LoadError>
        </Box>
      )}
    </Box>
  );
}
