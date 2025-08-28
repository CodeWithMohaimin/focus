"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Session = { minutes: number; task: string; ts: number; actual?: number };

export default function Home() {
  const router = useRouter();

  // form
  const [minutes, setMinutes] = useState<number | "">("");
  const [task, setTask] = useState<string>("");

  // sessions
  const [sessions, setSessions] = useState<Session[]>([]);
  const todayKey = useMemo(() => new Date().toDateString(), []);

  // --- storage
  const loadSessions = () => {
    const savedKey = localStorage.getItem("focusDate");
    if (savedKey === todayKey) {
      const saved = localStorage.getItem("focusSessions");
      if (saved) setSessions(JSON.parse(saved));
    } else {
      localStorage.setItem("focusDate", todayKey);
      localStorage.setItem("focusSessions", JSON.stringify([]));
      setSessions([]);
    }
  };

  const saveSessions = (next: Session[]) => {
    setSessions(next);
    localStorage.setItem("focusSessions", JSON.stringify(next));
    localStorage.setItem("focusDate", todayKey);
  };

  useEffect(() => {
    loadSessions();
    scheduleMidnightReset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scheduleMidnightReset = () => {
    const now = new Date();
    const next = new Date(now);
    next.setHours(24, 0, 0, 0);
    const ms = next.getTime() - now.getTime();
    setTimeout(() => {
      localStorage.setItem("focusDate", new Date().toDateString());
      localStorage.setItem("focusSessions", JSON.stringify([]));
      setSessions([]);
      scheduleMidnightReset();
    }, ms);
  };

  // --- start
  const startTimer = () => {
    const mins = typeof minutes === "number" ? minutes : parseInt(String(minutes || 0), 10);
    if (!mins || mins <= 0) return;
    const newSession: Session = { minutes: mins, task: task.trim(), ts: Date.now() };
    saveSessions([...sessions, newSession]);

    // pass state via localStorage
    localStorage.setItem("focusCurrent", JSON.stringify(newSession));
    setTask("");
    setMinutes("");
    router.push("/focus");
  };

  const totalFocused = sessions.reduce((sum, s) => sum + (s.actual ?? s.minutes), 0);

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <h1 className="text-[56px] md:text-[72px] font-semibold tracking-tight mb-8">
          Set minutes
        </h1>

        <div className="flex flex-col gap-4">
          <input
            type="number"
            placeholder="0"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value === "" ? "" : Number(e.target.value))}
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-6 py-6 text-4xl font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <input
            type="text"
            placeholder="Task (e.g. Video editing)"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            onClick={startTimer}
            className="w-fit cursor-pointer px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 transition text-lg"
          >
            Start
          </button>
        </div>

        {/* Compact list for today */}
        <ul className="mt-10 space-y-2">
          {sessions.map((s, i) => (
            <li
              key={i}
              className="bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-3 flex justify-between"
            >
              <span className="opacity-90">
                {s.actual ?? s.minutes} min
              </span>
              <span className="truncate max-w-[65%] opacity-70">
                {s.task || "—"}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-6 text-lg font-semibold">
          Total focused: {totalFocused} min
        </div>
      </div>
    </main>
  );
}
