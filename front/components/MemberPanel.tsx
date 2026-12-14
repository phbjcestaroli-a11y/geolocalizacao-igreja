"use client";

import { useEffect, useState } from "react";
import type { Member } from "@/lib/types";
import {
  NEARBY_CHURCH_RADIUS_KM,
  type NearbyChurch,
} from "@/lib/churches";

export type { NearbyChurch } from "@/lib/churches";

type Props = {
  member: Member | null;
  onChurchesLoaded?: (churches: NearbyChurch[]) => void;
};

function formatDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function ministryColor(ministry: string): string {
  const colors: Record<string, string> = {
    Louvor: "from-pink-500 to-rose-600",
    Infantil: "from-yellow-400 to-amber-500",
    Jovens: "from-cyan-500 to-blue-600",
    Diaconato: "from-teal-500 to-green-600",
    Intercessão: "from-purple-500 to-violet-700",
    Evangelismo: "from-orange-500 to-red-600",
    Casais: "from-rose-400 to-pink-600",
    Mídia: "from-slate-500 to-gray-700",
    Recepção: "from-green-400 to-emerald-600",
    "Ação Social": "from-red-500 to-orange-600",
  };
  return colors[ministry] ?? "from-blue-500 to-indigo-600";
}

function ministryIcon(ministry: string): string {
  const icons: Record<string, string> = {
    Louvor: "🎵",
    Infantil: "👶",
    Jovens: "⚡",
    Diaconato: "🤝",
    Intercessão: "🙏",
    Evangelismo: "📖",
    Casais: "💑",
    Mídia: "📷",
    Recepção: "👋",
    "Ação Social": "❤️",
  };
  return icons[ministry] ?? "✨";
}

function distLabel(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

export default function MemberPanel({ member, onChurchesLoaded }: Props) {
  const [churchSearch, setChurchSearch] = useState<{
    memberId: string | null;
    churches: NearbyChurch[];
    error: string | null;
    sources: string[];
  }>({ memberId: null, churches: [], error: null, sources: [] });

  const hasCurrentSearch = churchSearch.memberId === member?.id;
  const churches = hasCurrentSearch ? churchSearch.churches : [];
  const churchesError = hasCurrentSearch ? churchSearch.error : null;
  const churchSources = hasCurrentSearch ? churchSearch.sources : [];
  const loadingChurches = Boolean(member) && !hasCurrentSearch;

  useEffect(() => {
    if (!member) return;

    const controller = new AbortController();

    fetch(`/api/churches?lat=${member.lat}&lng=${member.lng}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = (await response.json()) as {
          churches?: NearbyChurch[];
          error?: string;
          sources?: string[];
        };
        if (!response.ok) {
          throw new Error(data.error ?? "Falha ao buscar igrejas.");
        }
        return { churches: data.churches ?? [], sources: data.sources ?? [] };
      })
      .then((results) => {
        setChurchSearch({
          memberId: member.id,
          churches: results.churches,
          error: null,
          sources: results.sources,
        });
        onChurchesLoaded?.(results.churches);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error
            ? error.message
            : "Não foi possível buscar as igrejas agora.";
        setChurchSearch({
          memberId: member.id,
          churches: [],
          error: message,
          sources: [],
        });
        onChurchesLoaded?.([]);
      });

    return () => controller.abort();
  }, [member, onChurchesLoaded]);

  if (!member) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-50 to-indigo-100 text-4xl dark:from-blue-900/20 dark:to-indigo-900/20">
          📍
        </div>
        <div>
          <p className="text-sm font-semibold text-neutral-600 dark:text-neutral-300">
            Nenhum morador selecionado
          </p>
          <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
            Clique em um pino no mapa ou em um nome na lista para ver
            informações detalhadas e igrejas próximas.
          </p>
        </div>
      </div>
    );
  }

  const avatarGradient = ministryColor(member.ministry);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* ── Hero header ── */}
      <div className={`shrink-0 bg-gradient-to-br ${avatarGradient} p-5`}>
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl font-black text-white shadow-lg backdrop-blur-sm">
            {member.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold leading-tight text-white drop-shadow">
              {member.name}
            </h2>
            <p className="text-sm font-medium text-white/80">
              {member.age} anos · {member.gender}
            </p>
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
              {ministryIcon(member.ministry)} {member.ministry}
            </span>
          </div>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto bg-neutral-50 dark:bg-neutral-950">
        {/* Info cards */}
        <div className="p-4 space-y-3">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Informações Pessoais
          </h3>

          <div className="grid grid-cols-1 gap-2">
            <InfoCard icon="📍" label="Endereço">
              <span className="font-medium">
                {member.street}, nº {member.number}
              </span>
              <br />
              <span className="text-blue-600 font-semibold dark:text-blue-400">
                {member.bairro}
              </span>
              <span className="text-neutral-500">, São Luís – MA</span>
              <div className="mt-1.5">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${member.street}, ${member.number} - ${member.bairro}, São Luís - MA`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Ver no Google Maps ↗
                </a>
              </div>
            </InfoCard>

            <div className="grid grid-cols-2 gap-2">
              <InfoCard icon="📞" label="Telefone">
                <a
                  href={`tel:${member.phone.replace(/\D/g, "")}`}
                  className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  {member.phone}
                </a>
              </InfoCard>
              <InfoCard icon="📅" label="Membro desde">
                <span className="font-medium text-neutral-700 dark:text-neutral-200">
                  {formatDate(member.joinedAt)}
                </span>
              </InfoCard>
            </div>

            <InfoCard icon="✉️" label="E-mail">
              <a
                href={`mailto:${member.email}`}
                className="break-all font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                {member.email}
              </a>
            </InfoCard>


          </div>
        </div>

        {/* Divider */}
        <div className="mx-4 h-px bg-neutral-200 dark:bg-neutral-800" />

        {/* Churches section */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
              ⛪ Igrejas próximas
            </h3>
            <span className="text-[10px] text-neutral-400">
              raio {NEARBY_CHURCH_RADIUS_KM.toLocaleString("pt-BR")} km
            </span>
          </div>

          {!loadingChurches && churchSources.length > 0 && (
            <p className="-mt-1 text-[10px] text-neutral-400">
              Fonte: {churchSources.join(" + ")}
            </p>
          )}

          {loadingChurches && (
            <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4 dark:bg-blue-900/20">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                Buscando igrejas no mapa…
              </p>
            </div>
          )}

          {!loadingChurches && churchesError && (
            <div className="rounded-xl bg-red-50 p-4 text-center dark:bg-red-950/30">
              <p className="text-sm text-red-600 dark:text-red-400">
                {churchesError}
              </p>
            </div>
          )}

          {!loadingChurches && !churchesError && churches.length === 0 && (
            <div className="rounded-xl bg-neutral-100 p-4 text-center dark:bg-neutral-900">
              <p className="text-sm text-neutral-500">
                Nenhuma igreja encontrada num raio de{" "}
                {NEARBY_CHURCH_RADIUS_KM.toLocaleString("pt-BR")} km.
              </p>
            </div>
          )}

          <ul className="space-y-2">
            {churches.map((church, idx) => (
              <li
                key={church.id}
                className={`group relative flex items-start gap-3 rounded-xl border p-3 shadow-sm transition-all hover:shadow-md ${
                  church.isHeadquarters
                    ? "border-violet-400 bg-gradient-to-br from-amber-50 to-violet-50 ring-2 ring-amber-300 dark:border-violet-500 dark:from-amber-950/40 dark:to-violet-950/40 dark:ring-amber-700"
                    : "border-neutral-200 bg-white hover:border-amber-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-amber-700"
                }`}
              >
                {/* Rank badge */}
                <div
                  className={`absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-black text-white shadow ${
                    church.isHeadquarters
                      ? "bg-violet-600"
                      : "bg-amber-500"
                  }`}
                >
                  {church.isHeadquarters ? "★" : idx + 1}
                </div>

                {/* Icon */}
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl shadow-sm ${
                    church.isHeadquarters
                      ? "bg-gradient-to-br from-violet-600 to-fuchsia-700"
                      : "bg-gradient-to-br from-amber-400 to-orange-500"
                  }`}
                >
                  {church.isHeadquarters ? "⭐" : "⛪"}
                </div>

                {/* Text */}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-tight text-neutral-800 dark:text-neutral-100">
                    {church.name}
                  </p>
                  {church.isHeadquarters && (
                    <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-violet-700 dark:text-violet-300">
                      Igreja principal
                    </p>
                  )}
                  {church.denomination && (
                    <p className="mt-0.5 text-[11px] text-neutral-500 capitalize dark:text-neutral-400">
                      {church.denomination}
                    </p>
                  )}
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                      📏 {distLabel(church.distKm)}
                    </span>
                    {church.mapsUrl && (
                      <a
                        href={church.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
                      >
                        Abrir no Maps ↗
                      </a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function InfoCard({
  icon,
  label,
  children,
}: {
  icon: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-1 flex items-center gap-1.5">
        <span className="text-sm">{icon}</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
          {label}
        </span>
      </div>
      <div className="text-sm text-neutral-700 dark:text-neutral-300">
        {children}
      </div>
    </div>
  );
}
