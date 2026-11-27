import { randomUUID } from "node:crypto";

export function newEventId(): string {
  return `evt_${randomUUID()}`;
}

export function newSessionId(): string {
  return `session_${randomUUID()}`;
}

export function newOrderId(): string {
  return `order_${randomUUID()}`;
}

export function userIdForIndex(index: number): string {
  return `user_${String(index + 1).padStart(4, "0")}`;
}
