import "server-only";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { CATALOG, type Product, type ProductContent } from "./catalog";

/**
 * All persistence lives in this file. It uses plain files in DATA_DIR, which
 * suits a single server with a persistent disk. For serverless hosting, swap
 * these functions for a database and object storage.
 */
const dataDir = () =>
  process.env.DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
const productsFile = () => path.join(dataDir(), "products.json");
const ordersFile = () => path.join(dataDir(), "orders.json");
const uploadPath = (file: string) => path.join(dataDir(), "uploads", file);

const UPLOAD_NAME = /^[a-z0-9-]+\.webp$/;

export type Order = {
  ref: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  note: string;
  lines: { id: string; name: string; quantity: number; priceCents: number }[];
  totalCents: number;
};

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw error;
  }
}

/** Write to a temp file then rename, so a crash never leaves half a file. */
async function writeJson(file: string, value: unknown) {
  await mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${randomUUID()}.tmp`;
  await writeFile(temp, JSON.stringify(value, null, 2), { mode: 0o600 });
  await rename(temp, file);
}

/** Runs read-modify-write jobs one at a time so none overwrites another. */
let queue: Promise<unknown> = Promise.resolve();
function exclusive<T>(job: () => Promise<T>): Promise<T> {
  const result = queue.then(job, job);
  queue = result.catch(() => {});
  return result;
}

type Edits = Record<string, Partial<ProductContent>>;

/** Only edits are stored; the list of products always comes from CATALOG. */
export async function getProducts(): Promise<Product[]> {
  const edits = await readJson<Edits>(productsFile(), {});
  return CATALOG.map((product) => ({ ...product, ...edits[product.id] }));
}

export function updateProduct(id: string, content: Partial<ProductContent>) {
  if (!CATALOG.some((product) => product.id === id)) throw new Error("Unknown product");
  return exclusive(async () => {
    const edits = await readJson<Edits>(productsFile(), {});
    const previousImage = edits[id]?.image;
    edits[id] = { ...edits[id], ...content };
    await writeJson(productsFile(), edits);
    if (content.image && previousImage?.startsWith("/uploads/")) {
      await unlink(uploadPath(path.basename(previousImage))).catch(() => {});
    }
  });
}

export async function saveUpload(productId: string, webp: Buffer): Promise<string> {
  const file = `${productId}-${randomUUID()}.webp`;
  await mkdir(path.dirname(uploadPath(file)), { recursive: true });
  await writeFile(uploadPath(file), webp);
  return `/uploads/${file}`;
}

export async function readUpload(file: string): Promise<Buffer | null> {
  if (!UPLOAD_NAME.test(file)) return null;
  return readFile(uploadPath(file)).catch(() => null);
}

export const getOrders = () => readJson<Order[]>(ordersFile(), []);

export function addOrder(order: Order) {
  return exclusive(async () => writeJson(ordersFile(), [order, ...(await getOrders())]));
}
