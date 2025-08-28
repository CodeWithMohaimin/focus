"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Session = { minutes: number; task: string; ts: number; actual?: number };

export default function FocusPage() {
  const router = useRouter();
  const alarmRef = useRef<HTMLAudioElement | null>(null);

  const [timeLeft, setTimeLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  // load current session
  useEffect(() => {
    const saved = localStorage.getItem("focusCurrent");
    if (!saved) {
      router.push("/");
      return;
    }
    const s: Session = JSON.parse(saved);
    setSession(s);
    setTimeLeft(s.minutes * 60);

    const a = new Audio("/alarm.mp3");
    a.loop = true;
    alarmRef.current = a;

    // ✅ start immediately
    setRunning(true);
  }, [router]);

  // countdown
  useEffect(() => {
    if (!running) return;

    if (timeLeft <= 0) {
      if (session) {
        setRunning(false);
        // ✅ only play alarm when countdown actually finishes
        if (timeLeft === 0) alarmRef.current?.play();
      }
      return;
    }

    const id = setInterval(() => {
      setTimeLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [running, timeLeft, session]);

  const pause = () => setRunning((r) => !r);

  const exit = () => {
    if (alarmRef.current) {
      alarmRef.current.pause();
      alarmRef.current.currentTime = 0;
    }

    if (session) {
      const spent = Math.floor((session.minutes * 60 - timeLeft) / 60);
      const saved = JSON.parse(localStorage.getItem("focusSessions") || "[]") as Session[];
      saved[saved.length - 1] = { ...session, actual: spent };
      localStorage.setItem("focusSessions", JSON.stringify(saved));
    }

    localStorage.removeItem("focusCurrent");
    router.push("/");
  };

  const format = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <main className="flex min-h-screen items-center justify-center">
      {session && (
        <div className="flex flex-col items-center">
          <div className="text-[100px] rotate-90 md:rotate-0 md:text-[300px] font-mono tabular-nums leading-none select-none">
            {format(Math.max(0, timeLeft))}
          </div>

          <div className="mt-8 flex gap-4">
            {timeLeft > 0 && (
              <button
                onClick={pause}
                className="px-6 cursor-pointer py-3 rounded-xl bg-[#232323] hover:bg-yellow-700 transition text-lg"
              >
                {running ? "Pause" : "Resume"}
              </button>
            )}

            <button
              onClick={exit}
              className="px-6 cursor-pointer py-3 rounded-xl bg-[#232323] hover:bg-red-700 transition text-lg"
            >
              Exit
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
