"use client";

import { GEORGIA_BOUNDS, GEORGIA_CENTER } from "@/data/georgia-map";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

type SuggestionPinMapProps = {
  lat: number | null;
  lng: number | null;
  onPick: (lat: number, lng: number) => void;
};

function createPinIcon(): L.DivIcon {
  return L.divIcon({
    className: "",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    html: `<div style="width:20px;height:20px;border-radius:9999px;background:#DC2626;border:3px solid #fff;box-shadow:0 0 0 4px rgba(220,38,38,0.28),0 4px 10px rgba(0,0,0,0.3);"></div>`,
  });
}

export default function SuggestionPinMap({
  lat,
  lng,
  onPick,
}: SuggestionPinMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onPickRef = useRef(onPick);

  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: GEORGIA_CENTER,
      zoom: 7,
      minZoom: 6,
      maxZoom: 14,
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

    map.fitBounds(L.latLngBounds(GEORGIA_BOUNDS), { padding: [12, 12] });

    map.on("click", (event: L.LeafletMouseEvent) => {
      onPickRef.current(
        Number(event.latlng.lat.toFixed(5)),
        Number(event.latlng.lng.toFixed(5)),
      );
    });

    mapRef.current = map;

    return () => {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (lat !== null && lng !== null) {
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng], { icon: createPinIcon() }).addTo(
          map,
        );
      }
    } else if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
  }, [lat, lng]);

  return (
    <div
      ref={containerRef}
      className="relative isolate z-0 h-[240px] w-full cursor-crosshair overflow-hidden rounded-xl border border-[#0f4f4f]/20 bg-[#e6f2ef]"
    />
  );
}
