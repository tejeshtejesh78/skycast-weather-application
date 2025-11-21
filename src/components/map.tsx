"use client";
import { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// ✅ Fix: Correct marker icon path (Leaflet bug)
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface BaseMapProps {
  onSelect?: (lat: number, lon: number) => void;
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export function Map({ onSelect, center = [20.5937, 78.9629], zoom = 5, className = "w-full h-[400px] rounded-2xl overflow-hidden shadow-lg border border-gray-200" }: BaseMapProps) {
  const [position, setPosition] = useState<[number, number] | null>(null);

  function ClickHandler() {
    useMapEvents({
      click(e: { latlng: { lat: number; lng: number } }) {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
        onSelect?.(lat, lng);
      },
    });

    return position ? <Marker position={position} /> : null;
  }

  return (
    <div className={className}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="w-full h-full  position-relative z-0 "
      >
        <TileLayer 
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
        />
        <ClickHandler />
      </MapContainer>
    </div>
  );
}

interface LocationPickerProps {
  onSelect: (lat: number, lon: number) => void;
}

function LocationPicker({ onSelect }: LocationPickerProps) {
  return <Map onSelect={onSelect} />;
}

export default LocationPicker;
