"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { BairroSummary, Member } from "@/lib/types";
import BairroRanking from "./BairroRanking";
import MemberPanel, { type NearbyChurch } from "./MemberPanel";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-neutral-100 dark:bg-neutral-900">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-blue-500 border-t-transparent" />
        <p className="text-sm font-medium text-neutral-500">Carregando mapa…</p>
      </div>
    </div>
  ),
});

type MobileTab = "list" | "map" | "member";

export default function Dashboard() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBairro, setSelectedBairro] = useState<BairroSummary | null>(null);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [nearbyChurches, setNearbyChurches] = useState<NearbyChurch[]>([]);
  const [mobileTab, setMobileTab] = useState<MobileTab>("map");

  // Fetch fixed members
  useEffect(() => {
    let cancelled = false;
    fetch("/api/members")
      .then((res) => res.json())
      .then((data: Member[]) => {
        if (cancelled) return;
        setMembers(data);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const bairroSummaries = useMemo<BairroSummary[]>(() => {
    const map = new Map<string, BairroSummary>();
    for (const m of members) {
      const existing = map.get(m.bairro);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(m.bairro, { bairro: m.bairro, count: 1, lat: m.lat, lng: m.lng });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [members]);

  const handleSelectBairro = useCallback((summary: BairroSummary) => {
    setSelectedBairro((prev) =>
      prev?.bairro === summary.bairro ? null : summary
    );
    setSelectedMember(null);
    setNearbyChurches([]);
  }, []);

  const handleSelectMember = useCallback(
    (member: Member) => {
      setSelectedMember((prev) => (prev?.id === member.id ? null : member));
      const bairroSummary = bairroSummaries.find((b) => b.bairro === member.bairro);
      if (bairroSummary) setSelectedBairro(bairroSummary);
      setNearbyChurches([]);
      setMobileTab("member");
    },
    [bairroSummaries]
  );

  const flyTo = useMemo(() => {
    if (selectedMember)
      return { lat: selectedMember.lat, lng: selectedMember.lng };
    if (selectedBairro)
      return { lat: selectedBairro.lat, lng: selectedBairro.lng };
    return null;
  }, [selectedMember, selectedBairro]);

  const tabCls = (tab: MobileTab) =>
    `flex flex-1 items-center justify-center gap-1.5 py-3 text-xs font-bold tracking-wide transition-all ${
      mobileTab === tab
        ? "border-b-2 border-blue-500 text-blue-600 dark:text-blue-400"
        : "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
    }`;

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-neutral-100 dark:bg-neutral-950">
      {/* ── Header ── */}
      <header className="shrink-0 border-b border-neutral-200/80 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-700 shadow-lg shadow-blue-500/30">
              <span className="text-lg">📍</span>
            </div>
            <div>
              <h1 className="text-sm font-extrabold leading-none tracking-tight text-neutral-900 dark:text-white sm:text-base">
                ITD GEOLOCALIZAÇÃO
              </h1>
              <p className="mt-0.5 text-[11px] text-neutral-400">
                Igreja Araçagi · São Luís, MA
              </p>
            </div>
          </div>

          {/* Right side stats */}
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 sm:inline-flex">
              {members.length} moradores
            </span>
            {selectedMember && (
              <div className="flex items-center gap-1.5">
                <span className="hidden rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600 dark:bg-orange-900/20 dark:text-orange-300 sm:inline-flex">
                  📍 {selectedMember.name.split(" ")[0]}
                </span>
                <button
                  onClick={() => {
                    setSelectedMember(null);
                    setNearbyChurches([]);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-neutral-200 text-neutral-400 transition hover:border-red-300 hover:bg-red-50 hover:text-red-500 dark:border-neutral-700 dark:hover:bg-red-900/20"
                  title="Deselecionar morador"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Mobile tabs ── */}
      <nav className="flex shrink-0 border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 sm:hidden">
        <button className={tabCls("list")} onClick={() => setMobileTab("list")}>
          🏘️ Bairros
        </button>
        <button className={tabCls("map")} onClick={() => setMobileTab("map")}>
          🗺️ Mapa
        </button>
        <button
          className={tabCls("member")}
          onClick={() => setMobileTab("member")}
        >
          👤 Morador
          {selectedMember && (
            <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[9px] text-white">
              •
            </span>
          )}
        </button>
      </nav>

      {/* ── Main content ── */}
      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left: Bairros + Members list */}
        <aside
          className={`shrink-0 border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 ${
            mobileTab === "list"
              ? "absolute inset-0 z-20 sm:static sm:z-auto sm:w-72 sm:border-r"
              : "hidden sm:block sm:w-72 sm:border-r"
          }`}
        >
          <BairroRanking
            summaries={bairroSummaries}
            members={members}
            selectedBairro={selectedBairro?.bairro ?? null}
            selectedMember={selectedMember}
            onSelectBairro={handleSelectBairro}
            onSelectMember={(m) => {
              handleSelectMember(m);
            }}
          />
        </aside>

        {/* Center: Map */}
        <section
          className={`relative flex-1 ${
            mobileTab === "map" ? "block" : "hidden sm:block"
          }`}
        >
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-blue-500 border-t-transparent" />
                <p className="text-sm font-medium text-neutral-500">
                  Carregando moradores…
                </p>
              </div>
            </div>
          ) : (
            <MapView
              members={members}
              selectedBairro={selectedBairro?.bairro ?? null}
              selectedMember={selectedMember}
              nearbyChurches={nearbyChurches}
              flyTo={flyTo}
              onSelectMember={handleSelectMember}
            />
          )}
        </section>

        {/* Right: Member detail panel */}
        <aside
          className={`shrink-0 border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 ${
            mobileTab === "member"
              ? "absolute inset-0 z-20 sm:static sm:z-auto sm:w-80 sm:border-l"
              : "hidden sm:block sm:w-80 sm:border-l"
          }`}
        >
          {/* Back button on mobile */}
          <div className="sm:hidden shrink-0 border-b border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900/80 px-3 py-2">
            <button
              onClick={() => setMobileTab("map")}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-300 transition-colors"
            >
              <span className="text-base leading-none">←</span> Voltar ao mapa
            </button>
          </div>
          <MemberPanel
            member={selectedMember}
            onChurchesLoaded={setNearbyChurches}
          />
        </aside>
      </main>
    </div>
  );
}
