import { userIdForIndex } from "./ids.js";

export type SimulatedUser = {
  user_id: string;
};

export function createUserPool(size: number): SimulatedUser[] {
  return Array.from({ length: size }, (_, index) => ({
    user_id: userIdForIndex(index),
  }));
}

export function pickUser(users: SimulatedUser[]): SimulatedUser {
  return users[Math.floor(Math.random() * users.length)]!;
}
