import { TRPCError } from "@trpc/server";
import { and, eq, sql } from "drizzle-orm";
import { reservationSlotCapacity, reservations } from "../drizzle/schema";
import { findRestaurant } from "@shared/catalog";
import { getDb } from "./db";
import {
  DEMO_SLOT_CAPACITY,
  assertReservationOwner,
  availableDemoTimes,
  canBookSlot,
  reservationDateTimeError,
} from "./lib/booking";

export type CreateReservationInput = {
  restaurantId: string;
  date: string;
  time: string;
  guests: number;
  name: string;
  email: string;
  phone?: string;
  requests?: string;
  paymentMethod?: string;
  idempotencyKey: string;
};

type SlotRow = { bookedGuests: number; capacity: number };
type LockedReservation = {
  id: number;
  userId: number;
  restaurantId: string;
  reservationDate: string;
  reservationTime: string;
  guests: number;
  status: "confirmed" | "cancelled";
};

function unavailable(): never {
  throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database is unavailable" });
}

function catalogName(restaurantId: string): string {
  const restaurant = findRestaurant(restaurantId);
  if (!restaurant) throw new TRPCError({ code: "NOT_FOUND", message: "Restaurant was not found" });
  return restaurant.name;
}

function responseFor(reservation: {
  paymentMethod?: string | null;
  id: number;
  restaurantId: string;
  reservationDate: string;
  reservationTime: string;
  guests: number;
  status: "confirmed" | "cancelled";
}) {
  return {
    id: reservation.id,
    restaurantId: reservation.restaurantId,
    restaurantName: catalogName(reservation.restaurantId),
    date: reservation.reservationDate,
    time: reservation.reservationTime,
    guests: reservation.guests,
    status: reservation.status,
    paymentMethod: reservation.paymentMethod ?? "in_store",
    isDemo: true as const,
  };
}

/** SQLite serializes writes; a transaction protects the slot capacity update. */
async function lockSlot(tx: any, restaurantId: string, date: string, time: string): Promise<SlotRow> {
  await tx.insert(reservationSlotCapacity).values({ restaurantId, reservationDate: date, reservationTime: time, capacity: DEMO_SLOT_CAPACITY, bookedGuests: 0 }).onConflictDoNothing();
  const rows = await tx.select().from(reservationSlotCapacity).where(and(eq(reservationSlotCapacity.restaurantId, restaurantId), eq(reservationSlotCapacity.reservationDate, date), eq(reservationSlotCapacity.reservationTime, time))).limit(1);
  if (!rows[0]) throw new Error("Could not read reservation slot");
  return { bookedGuests: rows[0].bookedGuests, capacity: rows[0].capacity };
}

function isDuplicateKey(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const code = "code" in error ? (error as { code?: string }).code : undefined;
  const message = error instanceof Error ? error.message : "";
  return code === "SQLITE_CONSTRAINT_UNIQUE" || code === "SQLITE_CONSTRAINT_PRIMARYKEY"
    || /UNIQUE constraint failed/i.test(message);
}

export async function availableReservationTimes(restaurantId: string, date: string, guests: number): Promise<string[]> {
  catalogName(restaurantId);
  const db = await getDb();
  if (!db) return unavailable();
  const rows = await db.select({
    time: reservationSlotCapacity.reservationTime,
    bookedGuests: reservationSlotCapacity.bookedGuests,
  }).from(reservationSlotCapacity).where(and(
    eq(reservationSlotCapacity.restaurantId, restaurantId),
    eq(reservationSlotCapacity.reservationDate, date),
  ));
  return availableDemoTimes(new Map(rows.map(row => [row.time, row.bookedGuests])), guests)
    .filter(time => !reservationDateTimeError(date, time));
}

export async function createDemoReservation(userId: number, input: CreateReservationInput) {
  catalogName(input.restaurantId);
  const db = await getDb();
  if (!db) return unavailable();
  const activeKey = `${userId}:${input.restaurantId}:${input.date}:${input.time}`;

  try {
    return await db.transaction(async tx => {
      const retried = await tx.select().from(reservations).where(and(
        eq(reservations.userId, userId),
        eq(reservations.idempotencyKey, input.idempotencyKey),
      )).limit(1);
      if (retried[0]) return responseFor(retried[0]);

      const duplicate = await tx.select({ id: reservations.id }).from(reservations)
        .where(eq(reservations.activeKey, activeKey)).limit(1);
      if (duplicate[0]) {
        throw new TRPCError({ code: "CONFLICT", message: "You already have an active demo reservation for this slot" });
      }

      const slot = await lockSlot(tx, input.restaurantId, input.date, input.time);
      if (!canBookSlot(slot.bookedGuests, input.guests, slot.capacity)) {
        throw new TRPCError({ code: "CONFLICT", message: "This demo time no longer has enough capacity" });
      }

      await tx.update(reservationSlotCapacity).set({
        bookedGuests: sql`${reservationSlotCapacity.bookedGuests} + ${input.guests}`,
      }).where(and(
        eq(reservationSlotCapacity.restaurantId, input.restaurantId),
        eq(reservationSlotCapacity.reservationDate, input.date),
        eq(reservationSlotCapacity.reservationTime, input.time),
      ));

      const inserted = await tx.insert(reservations).values({
        userId,
        restaurantId: input.restaurantId,
        reservationDate: input.date,
        reservationTime: input.time,
        guests: input.guests,
        contactName: input.name,
        email: input.email,
        phone: input.phone ?? null,
        requests: input.requests ?? null,
        paymentMethod: input.paymentMethod ?? "in_store",
        status: "confirmed",
        activeKey,
        idempotencyKey: input.idempotencyKey,
      }).returning({ id: reservations.id });
      const id = inserted[0]?.id;
      if (!id) throw new Error("Reservation insert did not return an id");
      return responseFor({ id, restaurantId: input.restaurantId, reservationDate: input.date, reservationTime: input.time, guests: input.guests, status: "confirmed", paymentMethod: input.paymentMethod ?? "in_store" });
    });
  } catch (error) {
    if (error instanceof TRPCError) throw error;
    // A concurrent request may pass the precheck before the unique active/idempotency key is committed.
    if (isDuplicateKey(error)) {
      const retried = await db.select().from(reservations).where(and(
        eq(reservations.userId, userId),
        eq(reservations.idempotencyKey, input.idempotencyKey),
      )).limit(1);
      if (retried[0]) return responseFor(retried[0]);
      throw new TRPCError({ code: "CONFLICT", message: "You already have an active demo reservation for this slot" });
    }
    throw error;
  }
}

export async function myDemoReservations(userId: number) {
  const db = await getDb();
  if (!db) return unavailable();
  const rows = await db.select().from(reservations).where(eq(reservations.userId, userId));
  return rows
    .sort((a, b) => `${a.reservationDate}T${a.reservationTime}`.localeCompare(`${b.reservationDate}T${b.reservationTime}`))
    .map(responseFor);
}

export async function cancelDemoReservation(userId: number, id: number) {
  const db = await getDb();
  if (!db) return unavailable();

  return db.transaction(async tx => {
    const rows = await tx.select().from(reservations).where(eq(reservations.id, id)).limit(1);
    const reservation = rows[0];
    if (!reservation) throw new TRPCError({ code: "NOT_FOUND", message: "Reservation was not found" });
    assertReservationOwner(Number(reservation.userId), userId);
    if (reservation.status === "cancelled") return responseFor(reservation);

    await lockSlot(tx, reservation.restaurantId, reservation.reservationDate, reservation.reservationTime);
    await tx.update(reservationSlotCapacity).set({
      bookedGuests: sql`MAX(${reservationSlotCapacity.bookedGuests} - ${reservation.guests}, 0)`,
    }).where(and(
      eq(reservationSlotCapacity.restaurantId, reservation.restaurantId),
      eq(reservationSlotCapacity.reservationDate, reservation.reservationDate),
      eq(reservationSlotCapacity.reservationTime, reservation.reservationTime),
    ));
    await tx.update(reservations).set({
      status: "cancelled",
      activeKey: null,
      cancelledAt: new Date(),
    }).where(eq(reservations.id, reservation.id));
    return responseFor({ ...reservation, status: "cancelled" });
  });
}
