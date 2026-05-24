import { Router } from "express";
import { eq, and, or } from "drizzle-orm";
import { db, deliveriesTable } from "@workspace/db";
import {
  ListDeliveriesQueryParams,
  CreateDeliveryBody,
  GetNearbyDeliveriesQueryParams,
  GetDeliveryParams,
  AcceptDeliveryParams,
  UpdateDeliveryStatusParams,
  UpdateDeliveryStatusBody,
  ListDeliveriesResponse,
  GetDeliveryResponse,
  AcceptDeliveryResponse,
  UpdateDeliveryStatusResponse,
} from "@workspace/api-zod";
import { requireAuth, getUser } from "../lib/auth";

const router = Router();

function formatDelivery(d: typeof deliveriesTable.$inferSelect) {
  return {
    id: d.id,
    senderId: d.senderId,
    riderId: d.riderId ?? null,
    receiverName: d.receiverName,
    receiverPhone: d.receiverPhone,
    pickupAddress: d.pickupAddress,
    pickupLat: d.pickupLat,
    pickupLng: d.pickupLng,
    dropoffAddress: d.dropoffAddress,
    dropoffLat: d.dropoffLat,
    dropoffLng: d.dropoffLng,
    packageDescription: d.packageDescription ?? null,
    status: d.status,
    estimatedPrice: d.estimatedPrice ?? null,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  };
}

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

router.get("/deliveries/nearby", requireAuth, async (req, res): Promise<void> => {
  const params = GetNearbyDeliveriesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { lat, lng, radiusKm = 10 } = params.data;

  const pending = await db.select().from(deliveriesTable).where(eq(deliveriesTable.status, "pending"));

  const nearby = pending.filter(
    (d) => distanceKm(lat, lng, d.pickupLat, d.pickupLng) <= radiusKm
  );

  res.json(ListDeliveriesResponse.parse(nearby.map(formatDelivery)));
});

router.get("/deliveries", requireAuth, async (req, res): Promise<void> => {
  const params = ListDeliveriesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { userId, role: userRole } = getUser(req);
  const { role, status } = params.data;

  let query = db.select().from(deliveriesTable);

  const conditions = [];

  if (role === "sender") {
    conditions.push(eq(deliveriesTable.senderId, userId));
  } else if (role === "receiver") {
    conditions.push(eq(deliveriesTable.senderId, userId));
  } else if (role === "rider") {
    conditions.push(eq(deliveriesTable.riderId, userId));
  } else {
    if (userRole === "rider") {
      conditions.push(eq(deliveriesTable.riderId, userId));
    } else {
      conditions.push(or(eq(deliveriesTable.senderId, userId), eq(deliveriesTable.riderId, userId))!);
    }
  }

  if (status) {
    conditions.push(eq(deliveriesTable.status, status));
  }

  const deliveries = await query.where(conditions.length === 1 ? conditions[0] : and(...conditions));

  res.json(ListDeliveriesResponse.parse(deliveries.map(formatDelivery)));
});

router.post("/deliveries", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateDeliveryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { userId } = getUser(req);

  const dist = distanceKm(
    parsed.data.pickupLat,
    parsed.data.pickupLng,
    parsed.data.dropoffLat,
    parsed.data.dropoffLng
  );
  const estimatedPrice = Math.round((2 + dist * 1.5) * 100) / 100;

  const [delivery] = await db
    .insert(deliveriesTable)
    .values({ ...parsed.data, senderId: userId, estimatedPrice })
    .returning();

  res.status(201).json(GetDeliveryResponse.parse(formatDelivery(delivery)));
});

router.get("/deliveries/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [delivery] = await db.select().from(deliveriesTable).where(eq(deliveriesTable.id, id));
  if (!delivery) {
    res.status(404).json({ error: "Delivery not found" });
    return;
  }

  res.json(GetDeliveryResponse.parse(formatDelivery(delivery)));
});

router.patch("/deliveries/:id/accept", requireAuth, async (req, res): Promise<void> => {
  const params = AcceptDeliveryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { userId } = getUser(req);

  const [delivery] = await db.select().from(deliveriesTable).where(eq(deliveriesTable.id, params.data.id));
  if (!delivery) {
    res.status(404).json({ error: "Delivery not found" });
    return;
  }

  if (delivery.status !== "pending") {
    res.status(409).json({ error: "Delivery already taken" });
    return;
  }

  const [updated] = await db
    .update(deliveriesTable)
    .set({ riderId: userId, status: "accepted" })
    .where(and(eq(deliveriesTable.id, params.data.id), eq(deliveriesTable.status, "pending")))
    .returning();

  if (!updated) {
    res.status(409).json({ error: "Delivery already taken" });
    return;
  }

  res.json(AcceptDeliveryResponse.parse(formatDelivery(updated)));
});

router.patch("/deliveries/:id/status", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateDeliveryStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateDeliveryStatusBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [delivery] = await db.select().from(deliveriesTable).where(eq(deliveriesTable.id, params.data.id));
  if (!delivery) {
    res.status(404).json({ error: "Delivery not found" });
    return;
  }

  const [updated] = await db
    .update(deliveriesTable)
    .set({ status: body.data.status })
    .where(eq(deliveriesTable.id, params.data.id))
    .returning();

  res.json(UpdateDeliveryStatusResponse.parse(formatDelivery(updated)));
});

export default router;
