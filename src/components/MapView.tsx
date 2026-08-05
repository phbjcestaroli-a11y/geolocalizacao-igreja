"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  Circle,
  Tooltip,
} from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";
import type { Member } from "@/lib/types";
import {
  CHURCH_LOCATION,
  CHURCH_BAIRRO,
  CHURCH_MAPS_URL,
  CHURCH_NAME,
} from "@/lib/bairros";
import {
  NEARBY_CHURCH_RADIUS_METERS,
  type NearbyChurch,
} from "@/lib/churches";

// ── SVG Pin factory ──────────────────────────────────────────────────────────
function makePinSVG(fill: string, ring: string, size = 36): string {
  // Teardrop pin shape — bottom-pointed
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 1.35}" viewBox="0 0 36 48">
    <defs>
      <filter id="shadow" x="-40%" y="-20%" width="180%" height="180%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.35)"/>
      </filter>
    </defs>
    <!-- Pin body -->
    <path d="M18 2C10.268 2 4 8.268 4 16c0 10 14 28 14 28S32 26 32 16C32 8.268 25.732 2 18 2z"
      fill="${fill}" stroke="${ring}" stroke-width="2.5" filter="url(#shadow)"/>
    <!-- Inner circle -->
    <circle cx="18" cy="15" r="6" fill="white" opacity="0.92"/>
    <!-- Dot -->
    <circle cx="18" cy="15" r="3" fill="${fill}"/>
  </svg>`;
}

function makeChurchPinSVG(): string {
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="58" height="78" viewBox="0 0 58 78">
    <defs>
      <filter id="cshadow" x="-40%" y="-20%" width="180%" height="180%">
        <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="rgba(76,29,149,0.55)"/>
      </filter>
      <linearGradient id="cgrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#f59e0b"/>
        <stop offset="48%" style="stop-color:#7c3aed"/>
        <stop offset="100%" style="stop-color:#4c1d95"/>
      </linearGradient>
    </defs>
    <circle cx="29" cy="25" r="23" fill="#fbbf24" opacity="0.28">
      <animate attributeName="r" values="20;27;20" dur="1.8s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0.42;0.05;0.42" dur="1.8s" repeatCount="indefinite"/>
    </circle>
    <path d="M29 3C15.75 3 5 13.75 5 27c0 16 24 46 24 46s24-30 24-46C53 13.75 42.25 3 29 3z"
      fill="url(#cgrad)" stroke="#fde68a" stroke-width="3" filter="url(#cshadow)"/>
    <circle cx="29" cy="27" r="14" fill="white" opacity="0.96"/>
    <text x="29" y="33" text-anchor="middle" font-size="18" font-family="serif">⛪</text>
    <circle cx="47" cy="10" r="9" fill="#facc15" stroke="white" stroke-width="2"/>
    <text x="47" y="14" text-anchor="middle" font-size="11" font-family="sans-serif">★</text>
  </svg>`;
}

function makeNearbyChurchPinSVG(): string {
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="34" height="46" viewBox="0 0 34 46">
    <defs>
      <filter id="nshadow" x="-40%" y="-20%" width="180%" height="180%">
        <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(0,0,0,0.4)"/>
      </filter>
      <linearGradient id="ngrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#f59e0b"/>
        <stop offset="100%" style="stop-color:#d97706"/>
      </linearGradient>
    </defs>
    <path d="M17 2C9.268 2 3 8.268 3 16c0 10 14 28 14 28S31 26 31 16C31 8.268 24.732 2 17 2z"
      fill="url(#ngrad)" stroke="#fde68a" stroke-width="2" filter="url(#nshadow)"/>
    <text x="17" y="20" text-anchor="middle" font-size="11" font-family="serif">⛪</text>
  </svg>`;
}

// ── Leaflet DivIcons ─────────────────────────────────────────────────────────
const memberIcon = L.divIcon({
  className: "",
  html: makePinSVG("#2563eb", "#1d4ed8", 32),
  iconSize: [32, 43],
  iconAnchor: [16, 43],
  popupAnchor: [0, -43],
});

const selectedMemberIcon = L.divIcon({
  className: "",
  html: makePinSVG("#f97316", "#ea580c", 40),
  iconSize: [40, 54],
  iconAnchor: [20, 54],
  popupAnchor: [0, -54],
});

const bairroHighlightIcon = L.divIcon({
  className: "",
  html: makePinSVG("#7c3aed", "#6d28d9", 32),
  iconSize: [32, 43],
  iconAnchor: [16, 43],
  popupAnchor: [0, -43],
});

const churchHQIcon = L.divIcon({
  className: "church-hq-marker",
  html: makeChurchPinSVG(),
  iconSize: [58, 78],
  iconAnchor: [29, 73],
  popupAnchor: [0, -72],
});

const nearbyChurchIcon = L.divIcon({
  className: "",
  html: makeNearbyChurchPinSVG(),
  iconSize: [34, 46],
  iconAnchor: [17, 46],
  popupAnchor: [0, -46],
});

// ── FlyTo helper ─────────────────────────────────────────────────────────────
function FlyTo({ lat, lng, zoom = 16 }: { lat: number; lng: number; zoom?: number }) {
  const map = useMap();
  const prevRef = useRef<string>("");
  useEffect(() => {
    const key = `${lat},${lng}`;
    if (key === prevRef.current) return;
    prevRef.current = key;
    map.flyTo([lat, lng], zoom, { duration: 0.9 });
  }, [map, lat, lng, zoom]);
  return null;
}

// ── Types ────────────────────────────────────────────────────────────────────
type Props = {
  members: Member[];
  selectedBairro: string | null;
  selectedMember: Member | null;
  nearbyChurches: NearbyChurch[];
  flyTo: { lat: number; lng: number } | null;
  onSelectMember: (member: Member) => void;
};

// ── Component ────────────────────────────────────────────────────────────────
export default function MapView({
  members,
  selectedBairro,
  selectedMember,
  nearbyChurches = [],
  flyTo,
  onSelectMember,
}: Props) {
  const center = useMemo<[number, number]>(
    () => [CHURCH_LOCATION.lat, CHURCH_LOCATION.lng],
    []
  );
  const visibleNearbyChurches = Array.isArray(nearbyChurches)
    ? nearbyChurches.filter((church) => !church.isHeadquarters)
    : [];

  return (
    <MapContainer
      center={center}
      zoom={12}
      scrollWheelZoom
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* ── Headquarters church ── */}
      <Marker
        position={center}
        icon={churchHQIcon}
        zIndexOffset={10_000}
        riseOnHover
        riseOffset={2_000}
      >
        <Tooltip
          permanent
          direction="top"
          offset={[0, -68]}
          opacity={1}
          className="church-hq-label"
        >
          ⭐ ITD · IGREJA PRINCIPAL
        </Tooltip>
        <Popup>
          <div style={{ minWidth: 220, fontFamily: "sans-serif" }}>
            <span style={{ fontSize: 10, color: "#7c3aed", fontWeight: 800 }}>
              ⭐ IGREJA PRINCIPAL
            </span>
            <br />
            <strong style={{ fontSize: 15, color: "#4c1d95" }}>
              {CHURCH_NAME}
            </strong>
            <br />
            <span style={{ fontSize: 12, color: "#555" }}>
              Bairro {CHURCH_BAIRRO}, São Luís - MA
            </span>
            <br />
            <a
              href={CHURCH_MAPS_URL}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-block",
                marginTop: 8,
                color: "#2563eb",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Abrir localização oficial no Google Maps ↗
            </a>
          </div>
        </Popup>
      </Marker>

      {/* ── Nearby churches for selected member ── */}
      {visibleNearbyChurches.map((church) => (
        <Marker
          key={`nc-${church.id}`}
          position={[church.lat, church.lon]}
          icon={nearbyChurchIcon}
        >
          <Popup>
            <div style={{ minWidth: 180, fontFamily: "sans-serif" }}>
              <strong style={{ fontSize: 13, color: "#d97706" }}>
                ⛪ {church.name}
              </strong>
              {church.denomination && (
                <>
                  <br />
                  <span style={{ fontSize: 11, color: "#777" }}>
                    {church.denomination}
                  </span>
                </>
              )}
              <br />
              <span style={{ fontSize: 12, color: "#2563eb", fontWeight: 600 }}>
                {church.distKm < 1
                  ? `${Math.round(church.distKm * 1000)} m do morador`
                  : `${church.distKm.toFixed(1)} km do morador`}
              </span>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* ── Radius circle for selected member ── */}
      {selectedMember && (
        <Circle
          center={[selectedMember.lat, selectedMember.lng]}
          radius={NEARBY_CHURCH_RADIUS_METERS}
          pathOptions={{
            color: "#f97316",
            fillColor: "#fed7aa",
            fillOpacity: 0.08,
            weight: 1.5,
            dashArray: "6 4",
          }}
        />
      )}

      {/* ── Member pins ── */}
      <MarkerClusterGroup chunkedLoading>
        {members.map((member) => {
          const isSelected = member.id === selectedMember?.id;
          const isBairroHighlight =
            !isSelected && member.bairro === selectedBairro;
          const icon = isSelected
            ? selectedMemberIcon
            : isBairroHighlight
            ? bairroHighlightIcon
            : memberIcon;

          return (
            <Marker
              key={member.id}
              position={[member.lat, member.lng]}
              icon={icon}
              zIndexOffset={isSelected ? 1000 : 0}
              eventHandlers={{
                click: () => onSelectMember(member),
              }}
            >
              <Popup>
                <div style={{ minWidth: 170, fontFamily: "sans-serif" }}>
                  <strong style={{ fontSize: 14 }}>{member.name}</strong>
                  <br />
                  <span style={{ fontSize: 12, color: "#555" }}>
                    {member.age} anos · {member.ministry}
                  </span>
                  <br />
                  <span style={{ fontSize: 12 }}>
                    {member.street}, nº {member.number}
                  </span>
                  <br />
                  <span style={{ fontSize: 12, color: "#6b7280" }}>
                    {member.bairro}
                  </span>
                  <br />
                  <button
                    onClick={() => onSelectMember(member)}
                    style={{
                      marginTop: 8,
                      padding: "5px 12px",
                      background: "linear-gradient(135deg,#2563eb,#4f46e5)",
                      color: "white",
                      border: "none",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      width: "100%",
                    }}
                  >
                    Ver detalhes + igrejas →
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MarkerClusterGroup>

      {flyTo && (
        <FlyTo
          lat={flyTo.lat}
          lng={flyTo.lng}
          zoom={selectedMember ? 16 : 14}
        />
      )}
    </MapContainer>
  );
}
