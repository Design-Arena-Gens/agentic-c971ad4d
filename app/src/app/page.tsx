import { DispatchPanel } from "@/components/dispatch-panel";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-100 via-white to-zinc-200 p-8 font-sans dark:from-black dark:via-zinc-950 dark:to-black">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-10">
        <header className="flex flex-col gap-3">
          <span className="w-fit rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 shadow dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            Autonomous Broadcast Agent
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            High-Intensity Crude Oil Monitor
          </h1>
          <p className="max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
            Continuously surfaces the most explosive crude oil developments,
            scores each headline for urgency, and pushes actionable alerts to
            your Telegram war room.
          </p>
        </header>

        <DispatchPanel />
      </main>
    </div>
  );
}
