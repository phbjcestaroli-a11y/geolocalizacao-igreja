"use client";

import { useEffect, useState } from "react";
import type { NewsItem } from "@/lib/types";

type Props = {
  bairro: string | null;
};

function formatDate(pubDate: string): string {
  if (!pubDate) return "";
  const date = new Date(pubDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function NewsPanel({ bairro }: Props) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bairro) {
      return;
    }

    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- kicking off the loading state for the fetch below, same pattern as react.dev's data-fetching example
    setLoading(true);
    setError(null);

    fetch(`/api/news?bairro=${encodeURIComponent(bairro)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Falha ao buscar notícias");
        return res.json();
      })
      .then((data) => setItems(data.items ?? []))
      .catch((err) => {
        if (err.name !== "AbortError") setError("Não foi possível carregar notícias.");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [bairro]);

  if (!bairro) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-sm text-neutral-500">
        Selecione um bairro na lista ao lado para ver as principais notícias
        e entender as necessidades daquela região.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-neutral-200 p-4 dark:border-neutral-800">
        <h2 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">
          Notícias sobre
        </h2>
        <p className="text-lg font-bold text-neutral-900 dark:text-neutral-50">
          {bairro}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {loading && (
          <p className="text-sm text-neutral-500">Buscando notícias...</p>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        {!loading && !error && items.length === 0 && (
          <p className="text-sm text-neutral-500">
            Nenhuma notícia recente encontrada para este bairro.
          </p>
        )}

        <ul className="space-y-4">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="border-b border-neutral-100 pb-3 last:border-0 dark:border-neutral-800"
            >
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-blue-700 hover:underline dark:text-blue-400"
              >
                {item.title}
              </a>
              <p className="mt-1 text-xs text-neutral-500">
                {item.source} {item.source && formatDate(item.pubDate) && "·"}{" "}
                {formatDate(item.pubDate)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
