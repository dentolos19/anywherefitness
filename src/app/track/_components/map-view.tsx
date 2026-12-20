"use client";

import { Alert, Box } from "@mui/material";
import { useEffect, useRef, useState } from "react";

const center: [number, number] = [103.849472, 1.3791139];
const style = "https://tiles.openfreemap.org/styles/liberty";

export default function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let active = true;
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
          center,
          container,
          style,
          zoom: 16,
        });
        map.addControl(new maplibre.NavigationControl(), "top-right");
        map.on("error", (event) => {
          if (active) setError(event.error.message || "Unable to load the map.");
        });
      } catch (loadError) {
        console.error("Unable to initialize MapLibre.", loadError);
        if (active) setError("Unable to load the map.");
      }
    };

    void load();
    return () => {
      active = false;
      map?.remove();
    };
  }, []);

  return (
    <Box sx={{ height: "100%", position: "relative", width: "100%" }}>
      <Box ref={containerRef} sx={{ height: "100%", width: "100%" }} />
      {error && (
        <Alert severity="error" sx={{ left: "50%", position: "absolute", top: 16, transform: "translateX(-50%)" }}>
          {error}
        </Alert>
      )}
    </Box>
  );
}
