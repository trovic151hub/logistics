import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, riderStatusTable, usersTable, deliveriesTable } from "@workspace/db";
import {
  UpdateRiderStatusBody,
  UpdateRiderLocationBody,
  GetNearbyRidersQueryParams,
  UpdateRiderStatusResponse,
  UpdateRiderLocationResponse,
  GetNearbyRidersResponse,
  GetRiderActiveDeliveryResponse,
} from "@workspace/api-zod";
import { requireAuth, getUser } from "../lib/auth";

const router = Router();

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatRiderStatus(r: typeof riderStatusTable.$inferSelect) {
  return {
    userId: r.userId,
    online: r.online,
    lat: r.lat ?? null,
    lng: r.lng ?? null,
    updatedAt: r.updatedAt.toISOString(),
  };
}

router.patch("/riders/status", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateRiderStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { userId } = getUser(req);

  const [existing] = await db.select().from(riderStatusTable).where(eq(riderStatusTable.userId, userId));

  let status;
  if (existing) {
    [status] = await db
      .update(riderStatusTable)
      .set({ online: parsed.data.online })
      .where(eq(riderStatusTable.userId, userId))
      .returning();
  } else {
    [status] = await db
      .insert(riderStatusTable)
      .values({ userId, online: parsed.data.online })
      .returning();
  }

  res.json(UpdateRiderStatusResponse.parse(formatRiderStatus(status)));
});

router.patch("/riders/location", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateRiderLocationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { userId } = getUser(req);

  const [existing] = await db.select().from(riderStatusTable).where(eq(riderStatusTable.userId, userId));

  let status;
  if (existing) {
    [status] = await db
      .update(riderStatusTable)
      .set({ lat: parsed.data.lat, lng: parsed.data.lng })
      .where(eq(riderStatusTable.userId, userId))
      .returning();
  } else {
    [status] = await db
      .insert(riderStatusTable)
      .values({ userId, online: false, lat: parsed.data.lat, lng: parsed.data.lng })
      .returning();
  }

  res.json(UpdateRiderLocationResponse.parse(formatRiderStatus(status)));
});

router.get("/riders/nearby", requireAuth, async (req, res): Promise<void> => {
  const params = GetNearbyRidersQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { lat, lng } = params.data;

  const onlineRiders = await db
    .select({ status: riderStatusTable, user: usersTable })
    .from(riderStatusTable)
    .innerJoin(usersTable, eq(riderStatusTable.userId, usersTable.id))
    .where(eq(riderStatusTable.online, true));

  const nearby = onlineRiders
    .filter((r) => r.status.lat != null && r.status.lng != null)
    .map((r) => ({
      userId: r.status.userId,
      name: r.user.name,
      lat: r.status.lat!,
      lng: r.status.lng!,
      distanceKm: distanceKm(lat, lng, r.status.lat!, r.status.lng!),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  res.json(GetNearbyRidersResponse.parse(nearby));
});

router.get("/riders/active-delivery", requireAuth, async (req, res): Promise<void> => {
  const { userId } = getUser(req);

  const [delivery] = await db
    .select()
    .from(deliveriesTable)
    .where(eq(deliveriesTable.riderId, userId))
    .orderBy(deliveriesTable.updatedAt);

  const active = [delivery].filter(
    (d) => d && (d.status === "accepted" || d.status === "in_transit")
  )[0];

  if (!active) {
    res.status(404).json({ error: "No active delivery" });
    return;
  }

  res.json(GetRiderActiveDeliveryResponse.parse({
    id: active.id,
    senderId: active.senderId,
    riderId: active.riderId ?? null,
    receiverName: active.receiverName,
    receiverPhone: active.receiverPhone,
    pickupAddress: active.pickupAddress,
    pickupLat: active.pickupLat,
    pickupLng: active.pickupLng,
    dropoffAddress: active.dropoffAddress,
    dropoffLat: active.dropoffLat,
    dropoffLng: active.dropoffLng,
    packageDescription: active.packageDescription ?? null,
    status: active.status,
    estimatedPrice: active.estimatedPrice ?? null,
    createdAt: active.createdAt.toISOString(),
    updatedAt: active.updatedAt.toISOString(),
  }));
});

export default router;
