export const CATEGORIES = ["影音", "音樂", "健身", "工具", "其他"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CYCLES = {
  WEEKLY: "週繳",
  MONTHLY: "月繳",
  QUARTERLY: "季繳",
  YEARLY: "年繳",
} as const;
export type Cycle = keyof typeof CYCLES;

export const STATUSES = {
  ACTIVE: "訂閱中",
  PAUSED: "已暫停",
  CANCELLED: "已取消",
} as const;
export type Status = keyof typeof STATUSES;

export const REMIND_OPTIONS = [1, 3, 7] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  影音: "#ef4444",
  音樂: "#22c55e",
  健身: "#f59e0b",
  工具: "#3b82f6",
  其他: "#a855f7",
};

export type SubscriptionDTO = {
  id: number;
  name: string;
  category: string;
  amount: number;
  cycle: Cycle;
  nextBillingDate: string; // YYYY-MM-DD
  remindDays: number;
  status: Status;
};

export type NotificationDTO = {
  id: number;
  subscriptionId: number;
  type: "REMINDER" | "BILLED";
  billingDate: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export const TEMPLATES: Array<Omit<SubscriptionDTO, "id" | "nextBillingDate" | "status"> & { icon: string }> = [
  { icon: "🎬", name: "Netflix", category: "影音", amount: 390, cycle: "MONTHLY", remindDays: 3 },
  { icon: "🎧", name: "Spotify", category: "音樂", amount: 149, cycle: "MONTHLY", remindDays: 3 },
  { icon: "▶️", name: "YouTube Premium", category: "影音", amount: 199, cycle: "MONTHLY", remindDays: 3 },
  { icon: "🏰", name: "Disney+", category: "影音", amount: 270, cycle: "MONTHLY", remindDays: 3 },
  { icon: "☁️", name: "iCloud+ 200GB", category: "工具", amount: 90, cycle: "MONTHLY", remindDays: 1 },
  { icon: "🏋️", name: "健身房", category: "健身", amount: 1288, cycle: "MONTHLY", remindDays: 7 },
];
