"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { NotificationDTO, SubscriptionDTO } from "@/lib/constants";
import { computeStats, formatTWD } from "@/lib/calc";
import NotificationBell from "./NotificationBell";
import CategoryPie from "./CategoryPie";
import SubscriptionList from "./SubscriptionList";
import SubscriptionForm from "./SubscriptionForm";

type CheckResult = { checked: number; remindersCreated: number; advanced: { name: string; from: string; to: string }[] };

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json" }, cache: "no-store" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "發生錯誤");
  return data as T;
}

export default function Dashboard() {
  const [subs, setSubs] = useState<SubscriptionDTO[]>([]);
  const [notifications, setNotifications] = useState<NotificationDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SubscriptionDTO | "new" | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const reload = useCallback(async () => {
    const [s, n] = await Promise.all([
      api<SubscriptionDTO[]>("/api/subscriptions"),
      api<NotificationDTO[]>("/api/notifications"),
    ]);
    setSubs(s);
    setNotifications(n);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload().catch((e) => showToast(e.message));
  }, [reload]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  const stats = useMemo(() => computeStats(subs), [subs]);

  async function save(data: Omit<SubscriptionDTO, "id">, id?: number) {
    if (id) await api(`/api/subscriptions/${id}`, { method: "PUT", body: JSON.stringify(data) });
    else await api("/api/subscriptions", { method: "POST", body: JSON.stringify(data) });
    setEditing(null);
    showToast(id ? "已更新訂閱" : "已新增訂閱");
    await reload();
  }

  async function remove(sub: SubscriptionDTO) {
    if (!confirm(`確定要刪除「${sub.name}」嗎？相關通知也會一併刪除。`)) return;
    await api(`/api/subscriptions/${sub.id}`, { method: "DELETE" });
    showToast("已刪除訂閱");
    await reload();
  }

  async function changeStatus(sub: SubscriptionDTO, status: SubscriptionDTO["status"]) {
    await api(`/api/subscriptions/${sub.id}`, { method: "PUT", body: JSON.stringify({ status }) });
    await reload();
  }

  async function runCheck() {
    setChecking(true);
    try {
      const r = await api<CheckResult>("/api/cron/check", { method: "POST" });
      const parts = [`檢查 ${r.checked} 筆訂閱中項目`, `新增 ${r.remindersCreated} 則提醒`];
      if (r.advanced.length) parts.push(`推進 ${r.advanced.length} 筆扣款日（${r.advanced.map((a) => a.name).join("、")}）`);
      showToast(parts.join("，"));
      await reload();
    } catch (e) {
      showToast((e as Error).message);
    } finally {
      setChecking(false);
    }
  }

  async function markRead(id?: number) {
    await api(id ? `/api/notifications/${id}` : "/api/notifications", { method: "PATCH" });
    setNotifications((list) => list.map((n) => (id === undefined || n.id === id ? { ...n, read: true } : n)));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      <header className="flex items-center justify-between py-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">💳 SubTracker</h1>
          <p className="text-sm text-slate-500">個人訂閱服務與定期支出管理</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={runCheck}
            disabled={checking}
            className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >
            {checking ? "檢查中…" : "⏰ 模擬每日排程檢查"}
          </button>
          <NotificationBell notifications={notifications} onMarkRead={markRead} />
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="每月平均支出（TWD）" value={formatTWD(stats.monthly)} hint="僅計入「訂閱中」項目" color="text-indigo-600" />
        <StatCard label="年度總支出（TWD）" value={formatTWD(stats.yearly)} hint="每月平均 × 12" color="text-slate-900" />
        <StatCard label="已取消訂閱每月省下（TWD）" value={formatTWD(stats.saved)} hint="已取消項目的每月等值金額" color="text-emerald-600" />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <h2 className="mb-2 font-semibold">分類支出（每月）</h2>
          <CategoryPie data={stats.pie} />
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 lg:col-span-2">
          <SubscriptionList
            subs={subs}
            loading={loading}
            onAdd={() => setEditing("new")}
            onEdit={(s) => setEditing(s)}
            onDelete={remove}
            onStatusChange={changeStatus}
          />
        </div>
      </section>

      {editing && (
        <SubscriptionForm
          initial={editing === "new" ? undefined : editing}
          onCancel={() => setEditing(null)}
          onSubmit={save}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, hint, color }: { label: string; value: string; hint: string; color: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${color}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  );
}
