import type { Metadata } from "next";
import { isAdmin, isAdminConfigured } from "@/lib/auth";
import { formatPrice } from "@/lib/catalog";
import { getOrders, getProducts } from "@/lib/store";
import { logout } from "./actions";
import { LoginForm } from "./login-form";
import { ProductForm } from "./product-form";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

// Without this, a build made with no password set would bake in the "switched off" page.
export const dynamic = "force-dynamic";

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export default async function AdminPage() {
  if (!(await isAdmin())) {
    return (
      <main className="mx-auto max-w-sm px-5 py-24">
        <h1 className="struck text-3xl">Shop admin</h1>
        {isAdminConfigured() ? (
          <LoginForm />
        ) : (
          <p className="mt-6">
            Admin is switched off until a password is set. Add <code>ADMIN_PASSWORD</code> to the
            server&apos;s environment, then restart it.
          </p>
        )}
      </main>
    );
  }

  const [products, orders] = await Promise.all([getProducts(), getOrders()]);

  return (
    <>
      <header className="bg-ultra-800 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3">
          <h1 className="struck mr-auto text-lg">Shop admin</h1>
          <a href="#orders" className="py-2 font-medium hover:text-leaf">
            Orders ({orders.length})
          </a>
          {/* Plain link on purpose: always load the shop fresh. */}
          <a href="/" target="_blank" className="py-2 font-medium hover:text-leaf">
            View shop
          </a>
          <form action={logout}>
            <button className="cursor-pointer py-2 font-medium hover:text-leaf">Sign out</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-12">
        <h2 className="struck text-3xl">Products</h2>
        <p className="mt-3 text-ink-soft">Changes go live as soon as you save.</p>
        <div className="mt-8 space-y-6">
          {products.map((product) => (
            <ProductForm key={product.id} product={product} />
          ))}
        </div>

        <h2 id="orders" className="struck mt-20 text-3xl">
          Orders
        </h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-ink-soft">No orders yet. They&apos;ll appear here, newest first.</p>
        ) : (
          <ul className="mt-6 divide-y divide-mist-300 border-y border-mist-300">
            {orders.map((order) => (
              <li key={order.ref} className="grid gap-4 py-5 break-words sm:grid-cols-2">
                <div className="min-w-0">
                  <p className="font-semibold">{order.name}</p>
                  <p>
                    <a className="underline" href={`mailto:${encodeURIComponent(order.email)}?subject=${encodeURIComponent(`Your order ${order.ref}`)}`}>
                      {order.email}
                    </a>
                  </p>
                  {order.phone && <p>{order.phone}</p>}
                  <p className="mt-2 text-sm text-ink-soft">
                    {order.ref}, {date.format(new Date(order.createdAt))} UTC
                  </p>
                </div>
                <div className="min-w-0">
                  <ul>
                    {order.lines.map((line) => (
                      <li key={line.id}>
                        {line.quantity} × {line.name} at {formatPrice(line.priceCents)}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1 font-semibold">Total {formatPrice(order.totalCents)}</p>
                  {order.note && <p className="mt-2 whitespace-pre-wrap text-ink-soft">{order.note}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
