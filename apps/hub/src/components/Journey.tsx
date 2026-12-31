"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

type Lesson = { id: string };
type HistoryEntry = { hash: string };

// Keep lesson links shareable. The browser back button also closes a lesson.
export function useJourney(lessons: Lesson[], key: string, aliases: Record<string, string>) {
  const [route, setRoute] = useState("");
  const [progress, setProgress] = useState<string[]>([]);
  const saved = useRef<HistoryEntry | null>(null);

  useEffect(() => {
    function sync() {
      const h = location.hash.slice(1);
      const next = aliases[h] ?? h;
      setRoute(next === "guide" || next === "topics" || lessons.some((l) => l.id === next) ? next : "");
      if (saved.current?.hash !== h) saved.current = null;
    }
    function restore() {
      try {
        const ids = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(ids)) setProgress(lessons.filter((l) => ids.includes(l.id)).map((l) => l.id));
      } catch {
        /* storage may be unavailable */
      }
    }
    sync();
    restore();
    window.addEventListener("hashchange", sync);
    window.addEventListener("storage", restore);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("storage", restore);
    };
  }, [aliases, key, lessons]);

  function open(hash: string) {
    if (!route) {
      saved.current = { hash };
      history.pushState(null, "", "#" + hash);
    } else {
      if (saved.current) saved.current.hash = hash;
      history.replaceState(null, "", "#" + hash);
    }
    setRoute(hash);
  }
  function close() {
    if (saved.current) history.back();
    else history.replaceState(null, "", location.pathname + location.search);
    saved.current = null;
    setRoute("");
  }
  function complete(id: string) {
    if (progress.includes(id)) return;
    const next = [...progress, id];
    setProgress(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* keep session progress */
    }
  }
  const index = lessons.findIndex((l) => l.id === route);
  const next = lessons.find((l) => !progress.includes(l.id)) ?? lessons[0];
  return { route, index, open, close, complete, progress, next };
}

export type Journey = ReturnType<typeof useJourney>;

export function Overlay({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="overlay"
      ref={dialog}
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="sheet">
        <button className="close-panel icon" aria-label="Close" onClick={onClose}>
          <X size={22} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
