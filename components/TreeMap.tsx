"use client";

import type { LayerGroup, Map as LeafletMap } from "leaflet";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Status } from "@/lib/schedule";
import { STATUS_PATHS } from "./StatusIcon";

export type Place = { lat: number; lng: number };
export type Marker = Place & { id: string; label: string; status: Status };

type Props = {
  markers: Marker[];
  selected?: string;
  /** The place of a tree that is being added or edited. */
  pin?: Place;
  onSelect?: (id: string) => void;
  onPick?: (place: Place) => void;
  onMove?: (centre: Place) => void;
};

type Ready = { L: typeof import("leaflet"); map: LeafletMap; layer: LayerGroup };

function pinShape(inside: string) {
  return `<svg viewBox="0 0 32 42"><path class="pin-body" d="M16 41C16 41 30 25.5 30 15.5A14 14 0 0 0 2 15.5C2 25.5 16 41 16 41z"/>${inside}</svg>`;
}

export default function TreeMap({ markers, selected, pin, onSelect, onPick, onMove }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<Ready>();

  const start = useEffectEvent((L: Ready["L"], map: LeafletMap) => {
    if (markers.length > 0) {
      const places = markers.map(({ lat, lng }): [number, number] => [lat, lng]);
      map.fitBounds(L.latLngBounds(places), { padding: [48, 48], maxZoom: 17, animate: false });
    } else {
      map.setView([20, 0], 2);
    }
  });
  const pick = useEffectEvent((place: Place) => onPick?.(place));
  const move = useEffectEvent((centre: Place) => onMove?.(centre));
  const select = useEffectEvent((id: string) => onSelect?.(id));

  useEffect(() => {
    let map: LeafletMap | undefined;
    let closed = false;
    // Leaflet needs a browser, so it is loaded here and not while the page is being built.
    import("leaflet").then(({ default: L }) => {
      if (closed || !box.current) return;
      map = L.map(box.current, { zoomControl: false });
      map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
      L.control.zoom({ position: "topright" }).addTo(map);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      start(L, map);
      move(map.getCenter());
      map.on("moveend", () => move(map!.getCenter()));
      map.on("click", (event) => pick(event.latlng.wrap()));
      setReady({ L, map, layer: L.layerGroup().addTo(map) });
    });
    return () => {
      closed = true;
      map?.remove();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const { L, map, layer } = ready;
    const size = { iconSize: [32, 42], iconAnchor: [16, 41] } satisfies L.DivIconOptions;
    layer.clearLayers();
    for (const { id, lat, lng, label, status } of markers) {
      const drawing = `<path class="pin-sign" transform="translate(7 6.5) scale(.75)" d="${STATUS_PATHS[status]}"/>`;
      const className = `pin ${status} ${id === selected ? "selected" : ""}`;
      // The name goes into `title`, which Leaflet sets as plain text. It must never go into `html`.
      L.marker([lat, lng], {
        icon: L.divIcon({ ...size, className, html: pinShape(drawing) }),
        title: label,
        riseOnHover: true,
        zIndexOffset: id === selected ? 1000 : 0,
      })
        .on("click", () => select(id))
        .on("keydown", ({ originalEvent }) => {
          if (originalEvent.key !== "Enter" && originalEvent.key !== " ") return;
          originalEvent.preventDefault();
          select(id);
        })
        .addTo(layer);
    }
    if (pin) {
      const html = pinShape('<circle class="pin-dot" cx="16" cy="15.5" r="5"/>');
      const marker = L.marker([pin.lat, pin.lng], {
        icon: L.divIcon({ ...size, className: "pin new", html }),
        title: "The place of this tree. Drag it to move it.",
        draggable: true,
        zIndexOffset: 2000,
      });
      marker.on("dragend", () => pick(marker.getLatLng().wrap())).addTo(layer);
    }
    const focus = pin ?? markers.find((marker) => marker.id === selected);
    if (focus && !map.getBounds().pad(-0.1).contains(focus)) {
      map.setView(focus, Math.max(map.getZoom(), 16));
    }
  }, [ready, markers, selected, pin]);

  return <div ref={box} className="map" role="region" aria-label="Map of the trees" />;
}
