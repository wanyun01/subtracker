"use client";

import { useState } from "react";
import { CATEGORIES, CYCLES, REMIND_OPTIONS, STATUSES, TEMPLATES, type Cycle, type Status, type SubscriptionDTO } from "@/lib/constants";
import { addDays, formatDate, nextPeriod, today } from "@/lib/dates";

type FormData = Omit<SubscriptionDTO, "id">;

type Props = {
  initial?: SubscriptionDTO;
  onCancel: () => void;
  onSubmit: (data: FormData, id?: number) => Promise<void>;
};

const EMPTY: FormData = {
  name: "",
  category: "影音",
  amount: 0,
  cycle: "MONTHLY",
  nextBillingDate: formatDate(addDays(today(), 7)),
  remindDays: 3,
  status: "ACTIVE",
};

export default function SubscriptionForm({ initial, onCancel, onSubmit }: Props) {
  const [form, setForm] = useState<FormData>(initial ? { ...initial } : EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof FormData>(k: K, v: FormData[K]) => setForm((f) => ({ ...f, [k]: v }));

  function applyTemplate(t: (typeof TEMPLATES)[number]) {
    setForm((f) => ({
      ...f,
      name: t.name,
      category: t.category,
      amount: t.amount,
      cycle: t.cycle,
      remindDays: t.remindDays,
      nextBillingDate: formatDate(nextPeriod(today(), t.cycle)),
    }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit({ ...form, amount: Number(form.amount) }, initial?.id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={onCancel}>
      <form
        onSubmit={submit}
        onMouseDown={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-lg font-semibold">{initial ? "編輯訂閱" : "新增訂閱"}</h2>

        {!initial && (
          <div className="mt-4">
            <p className="text-sm text-slate-500">一鍵模板</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  type="button"
                  key={t.name}
                  onClick={() => applyTemplate(t)}
                  className={`rounded-lg border px-2 py-2 text-xs hover:border-indigo-400 hover:bg-indigo-50 ${form.name === t.name ? "border-indigo-500 bg-indigo-50" : "border-slate-200"}`}
                >
                  <span className="text-base">{t.icon}</span>
                  <br />
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-4">
          <label className="col-span-2 text-sm">
            服務名稱
            <input className={input} value={form.name} onChange={(e) => set("name", e.target.value)} required maxLength={100} />
          </label>
          <label className="text-sm">
            分類
            <select className={input} value={form.category} onChange={(e) => set("category", e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            金額（TWD）
            <input
              className={input}
              type="number"
              min={1}
              step="any"
              value={form.amount || ""}
              onChange={(e) => set("amount", Number(e.target.value))}
              required
            />
          </label>
          <label className="text-sm">
            扣款週期
            <select className={input} value={form.cycle} onChange={(e) => set("cycle", e.target.value as Cycle)}>
              {(Object.keys(CYCLES) as Cycle[]).map((k) => (
                <option key={k} value={k}>
                  {CYCLES[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            下次扣款日
            <input className={input} type="date" value={form.nextBillingDate} onChange={(e) => set("nextBillingDate", e.target.value)} required />
          </label>
          <label className="text-sm">
            提前提醒
            <select className={input} value={form.remindDays} onChange={(e) => set("remindDays", Number(e.target.value))}>
              {REMIND_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d} 天前
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            狀態
            <select className={input} value={form.status} onChange={(e) => set("status", e.target.value as Status)}>
              {(Object.keys(STATUSES) as Status[]).map((k) => (
                <option key={k} value={k}>
                  {STATUSES[k]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && <p className="mt-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">
            取消
          </button>
          <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
            {saving ? "儲存中…" : "儲存"}
          </button>
        </div>
      </form>
    </div>
  );
}
