"use client";

import { useState } from "react";
import type { BairroSummary, Member } from "@/lib/types";

type Props = {
  summaries: BairroSummary[];
  members: Member[];
  selectedBairro: string | null;
  selectedMember: Member | null;
  onSelectBairro: (bairro: BairroSummary) => void;
  onSelectMember: (member: Member) => void;
};

const MINISTRY_COLORS: Record<string, string> = {
  Louvor: "from-pink-400 to-rose-500",
  Infantil: "from-yellow-400 to-amber-500",
  Jovens: "from-cyan-400 to-blue-500",
  Diaconato: "from-teal-400 to-green-500",
  Intercessão: "from-purple-400 to-violet-600",
  Evangelismo: "from-orange-400 to-red-500",
  Casais: "from-rose-400 to-pink-500",
  Mídia: "from-slate-400 to-gray-600",
  Recepção: "from-green-400 to-emerald-500",
  "Ação Social": "from-red-400 to-orange-500",
};

export default function BairroRanking({
  summaries,
  members,
  selectedBairro,
  selectedMember,
  onSelectBairro,
  onSelectMember,
}: Props) {
  const [search, setSearch] = useState("");
  const maxCount = summaries[0]?.count ?? 1;

  const membersInBairro = selectedBairro
    ? members.filter((m) => m.bairro === selectedBairro)
    : [];

  const filteredMembers = search.trim()
    ? members.filter((m) =>
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.bairro.toLowerCase().includes(search.toLowerCase()) ||
        m.ministry.toLowerCase().includes(search.toLowerCase())
      )
    : null;

  return (
    <div className="flex h-full flex-col bg-white dark:bg-neutral-900">
      {/* Header */}
      <div className="shrink-0 border-b border-neutral-100 p-4 dark:border-neutral-800">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-neutral-800 dark:text-neutral-100">
            Moradores
          </h2>
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
            {members.length} total
          </span>
        </div>
        <p className="mb-2 text-[11px] text-neutral-400">
          Clique no bairro ou no nome para ver no mapa
        </p>
        {/* Search */}
        <div className="relative">
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
            🔍
          </span>
          <input
            type="search"
            placeholder="Buscar nome, bairro, ministério…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2 pl-8 pr-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:ring-blue-900/40"
          />
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Search results */}
        {filteredMembers && (
          <div className="p-3">
            <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              {filteredMembers.length} resultado(s)
            </p>
            {filteredMembers.length === 0 && (
              <p className="rounded-xl bg-neutral-50 p-4 text-center text-sm text-neutral-400 dark:bg-neutral-800/50">
                Nenhum morador encontrado.
              </p>
            )}
            <ul className="space-y-1">
              {filteredMembers.map((m) => (
                <MemberListItem
                  key={m.id}
                  member={m}
                  isSelected={m.id === selectedMember?.id}
                  onClick={() => onSelectMember(m)}
                />
              ))}
            </ul>
          </div>
        )}

        {/* Bairro list */}
        {!filteredMembers && (
          <ul className="space-y-1 p-3">
            {summaries.map((s) => {
              const isSelected = s.bairro === selectedBairro;
              const pct = Math.max((s.count / maxCount) * 100, 6);

              return (
                <li key={s.bairro}>
                  {/* Bairro row */}
                  <button
                    onClick={() => onSelectBairro(s)}
                    className={`group w-full rounded-xl px-3 py-2.5 text-left transition-all ${
                      isSelected
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-500/20"
                        : "hover:bg-neutral-50 dark:hover:bg-neutral-800"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-sm font-bold ${
                          isSelected
                            ? "text-white"
                            : "text-neutral-800 dark:text-neutral-200"
                        }`}
                      >
                        {s.bairro}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400"
                        }`}
                      >
                        {s.count} {s.count === 1 ? "morador" : "moradores"}
                      </span>
                    </div>
                    {/* Progress bar */}
                    <div
                      className={`mt-2 h-1 rounded-full ${
                        isSelected ? "bg-blue-400/50" : "bg-neutral-100 dark:bg-neutral-800"
                      }`}
                    >
                      <div
                        className={`h-1 rounded-full transition-all ${
                          isSelected ? "bg-white/80" : "bg-gradient-to-r from-blue-500 to-indigo-500"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>

                  {/* Members inside selected bairro */}
                  {isSelected && membersInBairro.length > 0 && (
                    <ul className="mt-1 ml-2 space-y-0.5 border-l-2 border-blue-300 pl-3 dark:border-blue-700">
                      {membersInBairro.map((m) => (
                        <MemberListItem
                          key={m.id}
                          member={m}
                          isSelected={m.id === selectedMember?.id}
                          onClick={() => onSelectMember(m)}
                        />
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function MemberListItem({
  member,
  isSelected,
  onClick,
}: {
  member: Member;
  isSelected: boolean;
  onClick: () => void;
}) {
  const grad =
    MINISTRY_COLORS[member.ministry] ?? "from-blue-400 to-indigo-500";

  return (
    <li>
      <button
        onClick={onClick}
        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all ${
          isSelected
            ? "bg-orange-50 ring-2 ring-orange-300 dark:bg-orange-900/20 dark:ring-orange-700"
            : "hover:bg-neutral-50 dark:hover:bg-neutral-800"
        }`}
      >
        {/* Avatar */}
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${grad} text-sm font-black text-white shadow-sm`}
        >
          {member.name.charAt(0)}
        </div>
        {/* Info */}
        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-sm font-semibold leading-tight ${
              isSelected
                ? "text-orange-700 dark:text-orange-300"
                : "text-neutral-800 dark:text-neutral-200"
            }`}
          >
            {member.name}
          </p>
          <p className="truncate text-[11px] text-neutral-400 dark:text-neutral-500">
            {member.ministry} · {member.bairro}
          </p>
        </div>
        {/* Arrow */}
        {isSelected && (
          <span className="text-orange-400 dark:text-orange-500">→</span>
        )}
      </button>
    </li>
  );
}
