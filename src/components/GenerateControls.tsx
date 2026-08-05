"use client";

import { useState } from "react";

type Props = {
  totalMembers: number;
  generating: boolean;
  onGenerate: (count: number) => void;
  onClear: () => void;
};

export default function GenerateControls({
  totalMembers,
  generating,
  onGenerate,
  onClear,
}: Props) {
  const [count, setCount] = useState(20);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <label htmlFor="count" className="text-sm text-neutral-500">
          Quantidade
        </label>
        <input
          id="count"
          type="number"
          min={1}
          max={300}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          className="w-20 rounded-md border border-neutral-300 px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        />
      </div>

      <button
        onClick={() => onGenerate(count)}
        disabled={generating}
        className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
      >
        {generating ? "Gerando..." : "Gerar membros aleatórios"}
      </button>

      <button
        onClick={onClear}
        disabled={generating || totalMembers === 0}
        className="rounded-md border border-neutral-300 px-4 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
      >
        Limpar todos
      </button>

      <span className="ml-auto text-sm text-neutral-500">
        Total: <strong className="text-neutral-800 dark:text-neutral-100">{totalMembers}</strong>{" "}
        membros
      </span>
    </div>
  );
}
