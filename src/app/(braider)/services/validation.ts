export type ServiceInput = { title: string; styleType: string; durationMinutes: number; price: number };

export function validateServiceInput(i: ServiceInput) {
  if (i.title.trim() === "") return { ok: false as const, error: "title required" };
  if (i.durationMinutes <= 0) return { ok: false as const, error: "duration must be > 0" };
  if (i.price < 0) return { ok: false as const, error: "price must be >= 0" };
  return { ok: true as const };
}
