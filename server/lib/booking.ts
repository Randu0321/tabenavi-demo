import { TRPCError } from "@trpc/server";
import { demoTimes } from "@shared/catalog";

export const DEMO_SLOT_CAPACITY = 20;
export const MAX_RESERVATION_GUESTS = 12;
export const RESERVATION_HORIZON_DAYS = 90;

export type JapanLocalNow = { date: string; time: string };

function partsForJapan(now: Date): Record<string, string> {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  return Object.fromEntries(parts.filter(part => part.type !== "literal").map(part => [part.type, part.value]));
}

/** An ISO calendar date and 24-hour local time in Japan, independent of server timezone. */
export function japanLocalNow(now = new Date()): JapanLocalNow {
  const parts = partsForJapan(now);
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

function isRealIsoDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
}

function addIsoDays(date: string, days: number): string {
  const atMidnight = new Date(`${date}T00:00:00.000Z`);
  atMidnight.setUTCDate(atMidnight.getUTCDate() + days);
  return atMidnight.toISOString().slice(0, 10);
}

/** Returns a stable message rather than throwing, which keeps this helper testable. */
export function reservationDateError(date: string, now = new Date()): string | null {
  if (!isRealIsoDate(date)) return "date must be a real YYYY-MM-DD calendar date";
  const local = japanLocalNow(now);
  const finalDate = addIsoDays(local.date, RESERVATION_HORIZON_DAYS);
  if (date < local.date || date > finalDate) {
    return `date must be within the next ${RESERVATION_HORIZON_DAYS} days in Japan`;
  }
  return null;
}

export function assertReservationDate(date: string, now = new Date()): void {
  const error = reservationDateError(date, now);
  if (error) throw new TRPCError({ code: "BAD_REQUEST", message: error });
}

export function reservationDateTimeError(date: string, time: string, now = new Date()): string | null {
  const dateError = reservationDateError(date, now);
  if (dateError) return dateError;
  if (!demoTimes.includes(time as (typeof demoTimes)[number])) return "time must be one of the published demo slots";
  const local = japanLocalNow(now);
  if (date === local.date && time <= local.time) {
    return "date and time must be in the future in Japan";
  }
  return null;
}

export function assertReservationDateTime(date: string, time: string, now = new Date()): void {
  const error = reservationDateTimeError(date, time, now);
  if (error) throw new TRPCError({ code: "BAD_REQUEST", message: error });
}

export function assertGuestCount(guests: number): void {
  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_RESERVATION_GUESTS) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `guests must be an integer from 1 to ${MAX_RESERVATION_GUESTS}` });
  }
}

export function canBookSlot(bookedGuests: number, requestedGuests: number, capacity = DEMO_SLOT_CAPACITY): boolean {
  return Number.isInteger(bookedGuests)
    && Number.isInteger(requestedGuests)
    && bookedGuests >= 0
    && requestedGuests >= 1
    && capacity >= 1
    && bookedGuests + requestedGuests <= capacity;
}

export function availableDemoTimes(
  bookedByTime: ReadonlyMap<string, number>,
  guests: number,
): string[] {
  assertGuestCount(guests);
  return demoTimes.filter(time => canBookSlot(bookedByTime.get(time) ?? 0, guests));
}

/** Avoid exporting the protected reservation itself if it belongs to someone else. */
export function assertReservationOwner(ownerUserId: number, callerUserId: number): void {
  if (ownerUserId !== callerUserId) {
    throw new TRPCError({ code: "FORBIDDEN", message: "This reservation belongs to another user" });
  }
}
