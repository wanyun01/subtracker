import type { Notification, Subscription } from "@prisma/client";
import type { NotificationDTO, SubscriptionDTO } from "./constants";
import { formatDate } from "./dates";

export function toSubscriptionDTO(s: Subscription): SubscriptionDTO {
  return {
    id: s.id,
    name: s.name,
    category: s.category,
    amount: s.amount,
    cycle: s.cycle as SubscriptionDTO["cycle"],
    nextBillingDate: formatDate(s.nextBillingDate),
    remindDays: s.remindDays,
    status: s.status as SubscriptionDTO["status"],
  };
}

export function toNotificationDTO(n: Notification): NotificationDTO {
  return {
    id: n.id,
    subscriptionId: n.subscriptionId,
    type: n.type as NotificationDTO["type"],
    billingDate: formatDate(n.billingDate),
    message: n.message,
    read: n.read,
    createdAt: n.createdAt.toISOString(),
  };
}
