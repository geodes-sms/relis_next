"use client";

import { useEffect, useState } from "react";
import { publicConfig } from "@/shared/lib/config";
import { checkApi, type ApiStatus } from "@/shared/lib/api-health";

const unavailable: ApiStatus = { state: "error", message: "Unable to connect to the ReLiS API." };

export default function Home() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>({ state: "loading" });
  useEffect(() => {
    let cancelled = false;
    checkApi(publicConfig.NEXT_PUBLIC_API_URL)
      .then((status) => {
        if (!cancelled) setApiStatus(status);
      })
      .catch(() => {
        if (!cancelled) setApiStatus(unavailable);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-6 py-12 text-foreground">
      <section className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center shadow-sm sm:p-10 dark:border-slate-700 dark:bg-slate-900">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-blue-700 dark:text-blue-400">ReLiS</p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Welcome to ReLiS</h1>
        <p className="mt-5 text-lg text-slate-700 dark:text-slate-300">
          Your workspace for systematic literature reviews.
        </p>
        <div
          role="status"
          aria-live="polite"
          className="mt-8 rounded-2xl border border-slate-300 p-5 dark:border-slate-600"
        >
          {apiStatus.state === "loading" && <p>Connecting to the API…</p>}
          {apiStatus.state === "connected" && (
            <>
              <p className="font-semibold text-emerald-800 dark:text-emerald-300">API connected</p>
              <p className="mt-1 text-sm">{apiStatus.message}</p>
            </>
          )}
          {apiStatus.state === "error" && (
            <>
              <p className="font-semibold text-red-800 dark:text-red-300">API unavailable</p>
              <p className="mt-1 text-sm">{apiStatus.message}</p>
              <button
                type="button"
                onClick={() => {
                  setApiStatus({ state: "loading" });
                  checkApi(publicConfig.NEXT_PUBLIC_API_URL)
                    .then(setApiStatus)
                    .catch(() => setApiStatus(unavailable));
                }}
                className="mt-4 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:bg-white dark:text-slate-900 dark:focus-visible:outline-blue-400"
              >
                Retry
              </button>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
