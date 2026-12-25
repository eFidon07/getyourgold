"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { MAX_QUANTITY } from "@/lib/catalog";
import { allowRequest } from "@/lib/rate-limit";
import { addOrder, getProducts } from "@/lib/store";

export type OrderInput = {
  name: string;
  email: string;
  phone: string;
  note: string;
  cart: Record<string, number>;
  /** The total the customer saw, so a price change can't slip past them. */
  shownTotalCents: number;
};

export type OrderResult = { ok: true; ref: string } | { ok: false; message: string };

const fail = (message: string): OrderResult => ({ ok: false, message });
const clean = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

export async function placeOrder(input: OrderInput): Promise<OrderResult> {
  const name = clean(input?.name, 100);
  const email = clean(input?.email, 200);
  if (!name) return fail("Enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter an email address we can reply to.");

  // Prices always come from the server, never from the browser.
  const lines = (await getProducts()).flatMap((product) => {
    const quantity = Number(input.cart?.[product.id] ?? 0);
    return Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY
      ? [{ id: product.id, name: product.name, quantity, priceCents: product.priceCents }]
      : [];
  });
  if (lines.length === 0) return fail("Your bag is empty.");

  const totalCents = lines.reduce((sum, line) => sum + line.quantity * line.priceCents, 0);
  if (totalCents !== input.shownTotalCents) {
    revalidatePath("/");
    return fail("A price changed while you were shopping. Check the new total, then send again.");
  }

  if (!(await allowRequest("order", 10, 60 * 60 * 1000))) {
    return fail("Too many orders from this connection. Try again in an hour.");
  }

  const ref = `GYG-${randomBytes(4).toString("hex").toUpperCase()}`;
  await addOrder({
    ref,
    createdAt: new Date().toISOString(),
    name,
    email,
    phone: clean(input.phone, 40),
    note: clean(input.note, 1000),
    lines,
    totalCents,
  });
  revalidatePath("/admin");
  return { ok: true, ref };
}
