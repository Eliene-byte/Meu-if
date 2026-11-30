import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** clsx + tailwind-merge: última classe conflitante vence. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
