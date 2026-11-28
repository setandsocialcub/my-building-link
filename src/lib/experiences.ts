export const EXPERIENCE_CATEGORIES = [
  "Wellness & Lifestyle",
  "Culinary & Food Experiences",
  "Social & Community",
  "Professional & Enrichment",
  "Family & Lifestyle",
] as const;

export type RegistrationStatus = "going" | "maybe" | "not_going" | "waitlisted";

/** Seats remaining, or null when the experience has no capacity limit. */
export function seatsLeft(capacity: number | null, goingCount: number): number | null {
  if (capacity == null) return null;
  return Math.max(0, capacity - goingCount);
}

/** What registering now would do: confirm a seat or join the waitlist. */
export function registrationOutcome(capacity: number | null, goingCount: number): "going" | "waitlisted" {
  const left = seatsLeft(capacity, goingCount);
  return left === 0 ? "waitlisted" : "going";
}
