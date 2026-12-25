"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { endSession, isAdmin, isCorrectPassword, startSession } from "@/lib/auth";
import { CATALOG, MAX_IMAGE_BYTES } from "@/lib/catalog";
import { allowRequest } from "@/lib/rate-limit";
import { saveUpload, updateProduct } from "@/lib/store";

export type FormState = { ok: boolean; message: string } | null;

const fail = (message: string): FormState => ({ ok: false, message });

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!(await allowRequest("login", 10, 15 * 60 * 1000))) {
    return fail("Too many attempts. Try again in 15 minutes.");
  }
  if (!isCorrectPassword(String(form.get("password") ?? ""))) {
    return fail("That password isn't right.");
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

const TEXT_FIELDS = {
  name: { label: "Name", max: 60 },
  description: { label: "Description", max: 300 },
  weight: { label: "Weight", max: 30 },
  purity: { label: "Purity", max: 30 },
  imageAlt: { label: "Photo description", max: 160 },
} as const;

type TextField = keyof typeof TEXT_FIELDS;

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  if (!(await isAdmin())) return fail("You've been signed out. Reload the page and sign in again.");

  const id = String(form.get("id"));
  if (!CATALOG.some((product) => product.id === id)) return fail("That product doesn't exist.");

  const text = {} as Record<TextField, string>;
  for (const key of Object.keys(TEXT_FIELDS) as TextField[]) {
    const { label, max } = TEXT_FIELDS[key];
    const value = String(form.get(key) ?? "").trim();
    if (!value) return fail(`${label} can't be empty.`);
    if (value.length > max) return fail(`${label} can be at most ${max} characters.`);
    text[key] = value;
  }

  const price = String(form.get("price") ?? "").replace(/[$,\s]/g, "");
  const priceCents = Math.round(Number(price) * 100);
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(price) || priceCents <= 0) {
    return fail("Enter the price in dollars, such as 1480 or 1480.50.");
  }

  let image: string | undefined;
  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > MAX_IMAGE_BYTES) return fail("That photo is over 8 MB. Choose a smaller one.");
    try {
      // Re-encoding proves it's a real image and strips location metadata.
      const input = sharp(Buffer.from(await photo.arrayBuffer()), { limitInputPixels: 60_000_000 });
      const { format } = await input.metadata();
      if (!["jpeg", "png", "webp", "heif"].includes(format ?? "")) throw new Error("Unsupported");
      const webp = await input
        .rotate()
        .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 86 })
        .toBuffer();
      image = await saveUpload(id, webp);
    } catch (error) {
      console.error("Photo upload failed", error);
      return fail("That photo couldn't be used. Try a JPG, PNG or WebP file.");
    }
  }

  await updateProduct(id, { ...text, priceCents, ...(image && { image }) });
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, message: "Saved. The shop is up to date." };
}
