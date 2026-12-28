"use client";

import { useEffect, useRef, useState } from "react";
import type { NotificationDTO } from "@/lib/constants";

type Props = {
  notifications: NotificationDTO[];
  onMarkRead: (id?: number) => void;
};

export default function NotificationBell({ notifications, onMarkRead }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((n) => !n.read).length;

  // 點擊外部時關閉面板
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-full p-2 text-slate-600 hover:bg-slate-200"
        aria-label={`通知（${unread} 則未讀）`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="h-6 w-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-slate-200">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <span className="font-semibold">通知</span>
            <button
              onClick={() => onMarkRead()}
              disabled={unread === 0}
              className="text-xs text-indigo-600 hover:underline disabled:text-slate-300 disabled:no-underline"
            >
              全部標示已讀
            </button>
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {notifications.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-400">目前沒有通知</li>}
            {notifications.map((n) => (
              <li key={n.id} className={`flex gap-3 border-b px-4 py-3 last:border-0 ${n.read ? "bg-white" : "bg-indigo-50/60"}`}>
                <span className="text-lg">{n.type === "BILLED" ? "💸" : "🔔"}</span>
                <div className="flex-1">
                  <p className={`text-sm ${n.read ? "text-slate-500" : "text-slate-800"}`}>{n.message}</p>
                  <p className="mt-1 text-xs text-slate-400">{new Date(n.createdAt).toLocaleString("zh-TW")}</p>
                </div>
                {!n.read && (
                  <button onClick={() => onMarkRead(n.id)} className="self-start whitespace-nowrap text-xs text-indigo-600 hover:underline">
                    標示已讀
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
