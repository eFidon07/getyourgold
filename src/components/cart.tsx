"use client";

import Image from "next/image";
import {
  createContext,
  use,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { placeOrder } from "@/app/actions";
import { formatPrice, MAX_QUANTITY, type Product } from "@/lib/catalog";

type Cart = Record<string, number>;

const KEY = "gyg-bag";
const CHANGED = "gyg-bag-changed";
// Used when the browser blocks localStorage, so the bag still works this visit.
let memory = "{}";

function read() {
  try {
    return localStorage.getItem(KEY) ?? "{}";
  } catch {
    return memory;
  }
}

function write(cart: Cart) {
  memory = JSON.stringify(cart);
  try {
    localStorage.setItem(KEY, memory);
  } catch {}
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(listener: () => void) {
  window.addEventListener(CHANGED, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(CHANGED, listener);
    window.removeEventListener("storage", listener);
  };
}

function parse(raw: string): Cart {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return {};
    return Object.fromEntries(
      Object.entries(value).filter(([, n]) => Number.isInteger(n) && n > 0 && n <= MAX_QUANTITY),
    );
  } catch {
    return {};
  }
}

const CartContext = createContext<{
  cart: Cart;
  count: number;
  setQuantity: (id: string, quantity: number) => void;
  open: () => void;
} | null>(null);

function useCart() {
  const value = use(CartContext);
  if (!value) throw new Error("useCart needs a CartProvider");
  return value;
}

export function CartProvider({ products, children }: { products: Product[]; children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, read, () => "{}");
  const dialog = useRef<HTMLDialogElement>(null);
  const [placedRef, setPlacedRef] = useState<string | null>(null);

  const value = useMemo(() => {
    const cart = parse(raw);
    return {
      cart,
      count: products.reduce((sum, product) => sum + (cart[product.id] ?? 0), 0),
      setQuantity(id: string, quantity: number) {
        const next = { ...cart, [id]: Math.min(quantity, MAX_QUANTITY) };
        if (quantity <= 0) delete next[id];
        write(next);
      },
      open() {
        setPlacedRef(null);
        dialog.current?.showModal();
      },
    };
  }, [raw, products]);

  const close = () => dialog.current?.close();
  const lines = products.filter((product) => value.cart[product.id]);
  const totalCents = lines.reduce((sum, p) => sum + p.priceCents * value.cart[p.id], 0);

  return (
    <CartContext value={value}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="bag-title"
        onClick={(event) => event.target === event.currentTarget && close()}
        className="bag fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md overscroll-contain bg-white text-ink"
      >
        <div className="flex min-h-full flex-col p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <h2 id="bag-title" className="struck text-2xl">
              {placedRef ? "Order sent" : "Your bag"}
            </h2>
            <button type="button" onClick={close} className="btn -mr-3 px-3 hover:bg-mist-100">
              Close
            </button>
          </div>

          {placedRef ? (
            <div className="mt-8 space-y-4" role="status">
              <p>
                Your order reference is <strong className="whitespace-nowrap">{placedRef}</strong>. Keep a
                note of it.
              </p>
              <p>
                Nothing has been charged. We&apos;ll email you to confirm the price and arrange payment and
                delivery.
              </p>
              <button type="button" onClick={close} className="btn btn-gold w-full">
                Back to the shop
              </button>
            </div>
          ) : lines.length === 0 ? (
            <div className="mt-8 space-y-5">
              <p>There&apos;s nothing in here yet.</p>
              <button type="button" onClick={close} className="btn btn-gold w-full">
                Browse the gold
              </button>
            </div>
          ) : (
            <>
              <ul className="mt-5 divide-y divide-mist-100">
                {lines.map((product) => (
                  <BagLine key={product.id} product={product} />
                ))}
              </ul>
              <p className="flex items-baseline justify-between border-t-2 border-ink py-4">
                <span className="font-semibold">Total</span>
                <span className="struck text-2xl tabular-nums" aria-live="polite">
                  {formatPrice(totalCents)}
                </span>
              </p>
              <OrderForm cart={value.cart} totalCents={totalCents} onPlaced={setPlacedRef} />
            </>
          )}
        </div>
      </dialog>
    </CartContext>
  );
}

function BagLine({ product }: { product: Product }) {
  const { cart, setQuantity } = useCart();
  const quantity = cart[product.id];
  const step = "btn min-w-11 px-0 text-xl hover:bg-mist-100";
  return (
    <li className="flex gap-4 py-4">
      <Image
        src={product.image}
        alt=""
        width={160}
        height={160}
        className="size-20 shrink-0 rounded-md object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-3">
          <p className="font-semibold break-words">{product.name}</p>
          <p className="tabular-nums">{formatPrice(product.priceCents * quantity)}</p>
        </div>
        <div className="mt-1 -ml-3 flex items-center">
          <button
            type="button"
            className={step}
            aria-label={`${quantity === 1 ? "Remove" : "One fewer"} ${product.name}`}
            onClick={() => setQuantity(product.id, quantity - 1)}
          >
            −
          </button>
          <span className="min-w-6 text-center tabular-nums">{quantity}</span>
          <button
            type="button"
            className={step}
            aria-label={`One more ${product.name}`}
            disabled={quantity >= MAX_QUANTITY}
            onClick={() => setQuantity(product.id, quantity + 1)}
          >
            +
          </button>
          <button
            type="button"
            className="btn ml-auto -mr-3 px-3 text-sm text-ink-soft hover:bg-mist-100"
            aria-label={`Remove ${product.name}`}
            onClick={() => setQuantity(product.id, 0)}
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

function OrderForm({
  cart,
  totalCents,
  onPlaced,
}: {
  cart: Cart;
  totalCents: number;
  onPlaced: (ref: string) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "");
    setError(null);
    startTransition(async () => {
      try {
        const result = await placeOrder({
          name: text("name"),
          email: text("email"),
          phone: text("phone"),
          note: text("note"),
          cart,
          shownTotalCents: totalCents,
        });
        if (!result.ok) return setError(result.message);
        onPlaced(result.ref);
        write({});
      } catch {
        setError("Your order didn't go through. Check your connection and send it again.");
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-ink-soft">
        You won&apos;t be charged now. We&apos;ll email you to arrange payment and delivery.
      </p>
      <label className="block space-y-1.5">
        <span className="font-medium">Name</span>
        <input className="field" name="name" autoComplete="name" required maxLength={100} />
      </label>
      <label className="block space-y-1.5">
        <span className="font-medium">Email</span>
        <input className="field" name="email" type="email" autoComplete="email" required maxLength={200} />
      </label>
      <label className="block space-y-1.5">
        <span className="font-medium">Phone (optional)</span>
        <input className="field" name="phone" type="tel" autoComplete="tel" maxLength={40} />
      </label>
      <label className="block space-y-1.5">
        <span className="font-medium">Note, such as your ring size (optional)</span>
        <textarea className="field" name="note" rows={2} maxLength={1000} />
      </label>
      {error && (
        <p role="alert" className="font-medium text-alert">
          {error}
        </p>
      )}
      <button className="btn btn-gold w-full" disabled={pending}>
        {pending ? "Sending…" : "Send order"}
      </button>
    </form>
  );
}

export function BagButton() {
  const { count, open } = useCart();
  return (
    <button type="button" onClick={open} className="btn btn-gold tabular-nums">
      Bag{count > 0 && ` (${count})`}
    </button>
  );
}

export function AddToBag({ product }: { product: Pick<Product, "id" | "name"> }) {
  const { cart, setQuantity, open } = useCart();
  const quantity = cart[product.id] ?? 0;
  return (
    <button
      type="button"
      className="btn btn-gold shrink-0"
      aria-label={`Add ${product.name} to bag`}
      onClick={() => {
        setQuantity(product.id, quantity + 1);
        open();
      }}
    >
      Add to bag
    </button>
  );
}
