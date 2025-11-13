"use client";

import { useMemo, useState } from "react";

interface DispatchArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  score: number;
  signals: string[];
}

interface DispatchResponse {
  dispatched: boolean;
  dryRun?: boolean;
  articles?: DispatchArticle[];
  messagePreview?: string;
  reason?: string;
  error?: string;
}

export function DispatchPanel() {
  const [limit, setLimit] = useState(5);
  const [dryRun, setDryRun] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DispatchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const statusLabel = useMemo(() => {
    if (!result) return null;
    if (result.error) return "Failed";
    if (result.dispatched) return "Dispatched";
    if (result.reason) return "No Alerts";
    if (result.dryRun) return "Dry Run";
    return "Idle";
  }, [result]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch("/api/dispatch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ limit, dryRun }),
      });

      const json = (await response.json()) as DispatchResponse;

      if (!response.ok) {
        setError(json.error || `Request failed with ${response.status}`);
        setResult(json);
      } else {
        setResult(json);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="flex w-full flex-col gap-8 rounded-3xl border border-zinc-200 bg-white/70 p-10 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70">
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
            Crude Oil Alert Agent
          </h2>
          {statusLabel ? (
            <span className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              {statusLabel}
            </span>
          ) : null}
        </div>
        <p className="max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Fetches high-intensity crude oil headlines and distributes them to
          your Telegram group. Run in dry-run mode to preview alerts without
          notifying the channel.
        </p>
      </header>

      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-6 rounded-2xl bg-zinc-50/60 p-6 dark:bg-zinc-950/40"
      >
        <div className="flex flex-col gap-2">
          <label
            htmlFor="limit"
            className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Headlines to include
          </label>
          <input
            id="limit"
            type="number"
            min={1}
            max={10}
            value={limit}
            onChange={(event) => setLimit(Number(event.target.value))}
            className="w-24 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 shadow-sm outline-none ring-2 ring-transparent transition focus:border-zinc-400 focus:ring-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-600 dark:focus:ring-zinc-800"
          />
        </div>

        <label className="flex w-fit cursor-pointer select-none items-center gap-3">
          <input
            type="checkbox"
            checked={dryRun}
            onChange={(event) => setDryRun(event.target.checked)}
            className="h-4 w-4 rounded border border-zinc-400 text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <span className="text-sm text-zinc-700 dark:text-zinc-300">
            Dry run (preview without posting to Telegram)
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-indigo-600 px-5 py-2 text-sm font-medium text-white shadow transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-400"
        >
          {loading ? "Scanning…" : dryRun ? "Preview alert" : "Dispatch alert"}
        </button>

        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        ) : null}
      </form>

      {result?.articles ? (
        <article className="flex flex-col gap-4">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {result.articles.length
              ? `Top matches (${result.articles.length})`
              : "No matches"}
          </h3>

          <ul className="flex flex-col gap-4">
            {result.articles.map((article, index) => (
              <li
                key={article.url}
                className="flex flex-col gap-2 rounded-2xl border border-zinc-200 bg-white/60 p-5 text-sm text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  <span>
                    #{index + 1} · {article.source}
                  </span>
                  <span>{new Date(article.publishedAt).toLocaleString()}</span>
                </div>
                <h4 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  {article.title}
                </h4>
                {article.description ? (
                  <p>{article.description}</p>
                ) : null}
                <div className="flex flex-wrap items-center gap-3 text-xs text-indigo-600 dark:text-indigo-300">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 dark:bg-indigo-950">
                    Score {article.score}
                  </span>
                  <span className="flex flex-wrap gap-1">
                    {article.signals.map((signal) => (
                      <span
                        key={signal}
                        className="rounded-full bg-zinc-100 px-2 py-1 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        {signal}
                      </span>
                    ))}
                  </span>
                </div>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-fit text-sm font-medium text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400"
                >
                  Open article →
                </a>
              </li>
            ))}
          </ul>
        </article>
      ) : null}

      {result?.messagePreview ? (
        <article className="flex flex-col gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6 text-sm text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
          <h3 className="text-sm font-semibold uppercase tracking-wide">
            Telegram message preview
          </h3>
          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">
            {result.messagePreview}
          </pre>
        </article>
      ) : null}
    </section>
  );
}
