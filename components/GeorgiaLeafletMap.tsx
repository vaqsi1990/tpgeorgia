"use client";

import {
  GEORGIA_BOUNDS,
  GEORGIA_CENTER,
  georgiaMapRegions,
  type GeorgiaMapRegionId,
} from "@/data/georgia-map";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

type GeorgiaLeafletMapProps = {
  selectedId: GeorgiaMapRegionId;
  labels: Record<GeorgiaMapRegionId, string>;
  onSelect: (id: GeorgiaMapRegionId) => void;
};

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function createRegionIcon(label: string, isSelected: boolean): L.DivIcon {
  const shortLabel = escapeHtml(label.split(/[&—(]/)[0].trim());
  const bg = isSelected ? "#DC2626" : "#0f4f4f";
  const ring = isSelected
    ? "box-shadow:0 0 0 5px rgba(220,38,38,0.28),0 6px 16px rgba(15,79,79,0.25);"
    : "box-shadow:0 3px 10px rgba(15,79,79,0.22);";

  return L.divIcon({
    className: "",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `<div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;pointer-events:auto;">
      <span style="white-space:nowrap;padding:3px 9px;border-radius:9999px;background:${bg};color:#fff;font-size:11px;font-weight:700;border:2px solid #fff;${ring}">${shortLabel}</span>
      <span style="width:9px;height:9px;margin-top:2px;border-radius:9999px;background:${bg};border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></span>
    </div>`,
  });
}

export default function GeorgiaLeafletMap({
  selectedId,
  labels,
  onSelect,
}: GeorgiaLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<GeorgiaMapRegionId, L.Marker>>(new Map());
  const routeLineRef = useRef<L.Polyline | null>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: GEORGIA_CENTER,
      zoom: 7,
      minZoom: 6,
      maxZoom: 11,
      scrollWheelZoom: false,
      maxBounds: L.latLngBounds(GEORGIA_BOUNDS).pad(0.25),
    });

    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      {
        attribution:
          "Tiles &copy; Esri &mdash; Source: Esri, Garmin, USGS, NPS",
        maxZoom: 18,
      },
    ).addTo(map);

    map.fitBounds(L.latLngBounds(GEORGIA_BOUNDS), { padding: [18, 18] });

    const markers = new Map<GeorgiaMapRegionId, L.Marker>();
    for (const region of georgiaMapRegions) {
      const marker = L.marker([region.lat, region.lng], {
        icon: createRegionIcon(labels[region.id], region.id === selectedId),
        zIndexOffset: region.id === selectedId ? 500 : 100,
        title: labels[region.id],
      }).addTo(map);

      marker.on("click", () => {
        onSelectRef.current(region.id);
      });

      markers.set(region.id, marker);
    }

    mapRef.current = map;
    markersRef.current = markers;

    return () => {
      markers.clear();
      if (routeLineRef.current) {
        routeLineRef.current.remove();
        routeLineRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
    // Initial map lifecycle only; updates handled in dedicated sync effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    for (const region of georgiaMapRegions) {
      const marker = markersRef.current.get(region.id);
      if (!marker) continue;
      const isSelected = region.id === selectedId;
      marker.setIcon(createRegionIcon(labels[region.id], isSelected));
      marker.setZIndexOffset(isSelected ? 500 : 100);
    }

    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }

    const active = georgiaMapRegions.find((r) => r.id === selectedId);
    if (!active) return;

    const sameHub =
      Math.abs(active.lat - active.hubLat) < 0.01 &&
      Math.abs(active.lng - active.hubLng) < 0.01;

    if (!sameHub) {
      routeLineRef.current = L.polyline(
        [
          [active.hubLat, active.hubLng],
          [active.lat, active.lng],
        ],
        {
          color: "#0f4f4f",
          weight: 2.5,
          opacity: 0.75,
          dashArray: "6 6",
        },
      ).addTo(map);
    }
  }, [selectedId, labels]);

  return (
    <div
      ref={containerRef}
      className="relative isolate z-0 h-[340px] w-full overflow-hidden rounded-2xl border border-[#0f4f4f]/15 bg-[#e6f2ef] sm:h-[420px]"
    />
  );
}
