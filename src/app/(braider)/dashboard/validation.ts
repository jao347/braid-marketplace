export function validateProfileInput(input: { bio: string; location: string; yearsExperience: number }) {
  if (input.yearsExperience < 0) return { ok: false as const, error: "experience must be >= 0" };
  if (input.location.trim() === "") return { ok: false as const, error: "location required" };
  return { ok: true as const };
}
