import { z } from "zod";
import { db } from "@/server/db";

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  line1: z
    .string()
    .trim()
    .min(4, "House/Flat and street address is required")
    .max(160),
  line2: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().min(2, "City or town is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit Indian pincode"),
  isDefault: z.boolean().optional().default(false),
});

export type AddressInput = z.infer<typeof addressSchema>;

export async function listUserAddresses(userId: string) {
  return db.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

export async function createUserAddress(userId: string, input: AddressInput) {
  const parsed = addressSchema.parse(input);

  return db.$transaction(async (tx) => {
    const existingCount = await tx.address.count({ where: { userId } });
    const shouldBeDefault = parsed.isDefault || existingCount === 0;

    if (shouldBeDefault) {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        userId,
        fullName: parsed.fullName,
        phone: parsed.phone,
        line1: parsed.line1,
        line2: parsed.line2 || null,
        city: parsed.city,
        state: parsed.state,
        pincode: parsed.pincode,
        isDefault: shouldBeDefault,
      },
    });
  });
}

export async function setDefaultUserAddress(userId: string, addressId: string) {
  const owned = await db.address.findFirst({
    where: { id: addressId, userId },
    select: { id: true },
  });
  if (!owned) {
    throw new Error("ADDRESS_NOT_FOUND");
  }

  return db.$transaction(async (tx) => {
    await tx.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
    return tx.address.update({
      where: { id: addressId },
      data: { isDefault: true },
    });
  });
}

export async function deleteUserAddress(userId: string, addressId: string) {
  const owned = await db.address.findFirst({
    where: { id: addressId, userId },
    select: { id: true },
  });
  if (!owned) {
    throw new Error("ADDRESS_NOT_FOUND");
  }

  const usedInOrder = await db.order.count({ where: { addressId } });
  if (usedInOrder > 0) {
    throw new Error("ADDRESS_IN_USE");
  }

  await db.address.delete({ where: { id: addressId } });
}
