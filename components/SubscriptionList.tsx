"use client";

import { useState } from "react";
import { CATEGORY_COLORS, CYCLES, STATUSES, type Status, type SubscriptionDTO } from "@/lib/constants";
import { formatTWD, monthlyAmount } from "@/lib/calc";
import { diffDays, parseDate, today } from "@/lib/dates";

type Filter = "ALL" | Status;

const STATUS_STYLE: Record<Status, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  PAUSED: "bg-amber-50 text-amber-700 ring-amber-200",
  CANCELLED: "bg-slate-100 text-slate-500 ring-slate-200",
};

type Props = {
  subs: SubscriptionDTO[];
  loading: boolean;
  onAdd: () => void;
  onEdit: (s: SubscriptionDTO) => void;
  onDelete: (s: SubscriptionDTO) => void;
  onStatusChange: (s: SubscriptionDTO, status: Status) => void;
};

export default function SubscriptionList({ subs, loading, onAdd, onEdit, onDelete, onStatusChange }: Props) {
  const [filter, setFilter] = useState<Filter>("ALL");
  const shown = filter === "ALL" ? subs : subs.filter((s) => s.status === filter);
  const t = today();

  const tabs: { key: Filter; label: string }[] = [
    { key: "ALL", label: "全部" },
    ...(Object.keys(STATUSES) as Status[]).map((k) => ({ key: k, label: STATUSES[k] })),
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          {tabs.map((tab) => {
            const count = tab.key === "ALL" ? subs.length : subs.filter((s) => s.status === tab.key).length;
            return (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`rounded-md px-3 py-1 text-sm ${filter === tab.key ? "bg-white font-medium shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                {tab.label} <span className="text-xs text-slate-400">{count}</span>
              </button>
            );
          })}
        </div>
        <button onClick={onAdd} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          ＋ 新增訂閱
        </button>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-400">載入中…</p>
      ) : shown.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-400">此狀態下沒有訂閱</p>
      ) : (
        <ul className="divide-y">
          {shown.map((s) => {
            const days = diffDays(parseDate(s.nextBillingDate), t);
            const dueSoon = s.status === "ACTIVE" && days <= s.remindDays;
            return (
              <li key={s.id} className={`flex flex-wrap items-center gap-3 py-3 ${s.status !== "ACTIVE" ? "opacity-60" : ""}`}>
                <span className="h-10 w-1.5 rounded-full" style={{ background: CATEGORY_COLORS[s.category] ?? "#94a3b8" }} />
                <div className="min-w-40 flex-1">
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-slate-500">
                    {s.category} · {CYCLES[s.cycle]} {formatTWD(s.amount)}
                    {s.cycle !== "MONTHLY" && <> · 約 {formatTWD(monthlyAmount(s.amount, s.cycle))}/月</>}
                  </p>
                </div>
                <div className="text-right text-sm">
                  <p className={dueSoon ? "font-semibold text-red-600" : "text-slate-600"}>{s.nextBillingDate}</p>
                  <p className="text-xs text-slate-400">
                    {s.status !== "ACTIVE" ? "—" : days < 0 ? `已過期 ${-days} 天` : days === 0 ? "今天扣款" : `${days} 天後扣款`}
                  </p>
                </div>
                <select
                  value={s.status}
                  onChange={(e) => onStatusChange(s, e.target.value as Status)}
                  className={`rounded-full px-2 py-1 text-xs ring-1 ${STATUS_STYLE[s.status]}`}
                  aria-label="切換狀態"
                >
                  {(Object.keys(STATUSES) as Status[]).map((k) => (
                    <option key={k} value={k}>
                      {STATUSES[k]}
                    </option>
                  ))}
                </select>
                <div className="flex gap-1">
                  <button onClick={() => onEdit(s)} className="rounded px-2 py-1 text-xs text-slate-600 hover:bg-slate-100">
                    編輯
                  </button>
                  <button onClick={() => onDelete(s)} className="rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50">
                    刪除
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
