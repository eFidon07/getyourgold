import Image from "next/image";
import { AddToBag, BagButton, CartProvider } from "@/components/cart";
import { formatPrice, type Product } from "@/lib/catalog";
import { getProducts } from "@/lib/store";

// Admin edits must show up straight away, including after a restart.
export const dynamic = "force-dynamic";

const PURITIES = [
  {
    stamp: "999.9",
    karat: "24 karat",
    share: 99.99,
    text: "As pure as gold is commonly sold. Soft enough to scratch, so it's used for bars and rounds.",
  },
  {
    stamp: "916",
    karat: "22 karat",
    share: 91.6,
    text: "A little silver or copper adds strength while keeping a rich yellow.",
  },
  {
    stamp: "750",
    karat: "18 karat",
    share: 75,
    text: "Three quarters gold. The hardest of the three, and the usual choice for rings.",
  },
];

const STEPS = [
  ["Fill your bag", "Choose your pieces and send the order with your name and email. No card needed."],
  ["We confirm by email", "You get a final price and the options for payment and delivery."],
  ["Pay, then it's yours", "Your gold is sent once you've agreed the price and paid."],
];

export default async function Home() {
  const products = await getProducts();
  const cheapest = Math.min(...products.map((product) => product.priceCents));

  return (
    <CartProvider products={products}>
      <a
        href="#shop"
        className="btn btn-gold fixed top-3 left-3 z-50 -translate-y-20 focus:translate-y-0"
      >
        Skip to the shop
      </a>

      <header className="sticky top-0 z-40 bg-ultra-800 text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-5 sm:px-8">
          <a href="#top" className="struck mr-auto py-3 text-lg whitespace-nowrap">
            Get Your Gold
          </a>
          <nav aria-label="Page sections" className="hidden gap-7 font-medium md:flex">
            <a className="py-3 hover:text-leaf" href="#shop">Shop</a>
            <a className="py-3 hover:text-leaf" href="#purity">Purity</a>
            <a className="py-3 hover:text-leaf" href="#ordering">Ordering</a>
          </nav>
          <BagButton />
        </div>
      </header>

      <main id="top">
        <section className="relative isolate overflow-hidden bg-ultra-800 text-white">
          <div className="relative aspect-[5/4] w-full sm:aspect-video lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto">
            <Image
              src="/hero.webp"
              alt="Three cast gold bars stacked behind a sunburst gold round and a plain gold band"
              fill
              preload
              sizes="(min-width: 640px) 100vw, 180vw"
              className="object-cover object-[88%_100%] lg:object-right-bottom"
            />
          </div>
          <div className="mx-auto flex max-w-7xl flex-col justify-center px-5 pt-8 pb-14 sm:px-8 lg:min-h-[min(44rem,calc(100svh-4rem))] lg:py-20">
            <h1 className="struck text-[clamp(3.25rem,8.2vw,7.5rem)] leading-[0.9]">
              Get your
              <br />
              gold.
            </h1>
            <p className="mt-6 max-w-sm text-lg leading-relaxed lg:max-w-72 xl:max-w-sm">
              Bars, rounds and jewellery with the weight and purity stated up front. From{" "}
              {formatPrice(cheapest)}.
            </p>
            <a href="#shop" className="btn btn-gold mt-8 self-start px-7 text-lg">
              Shop gold
            </a>
          </div>
        </section>

        <div id="shop" className="mx-auto max-w-7xl space-y-20 px-5 py-20 sm:px-8 md:py-28">
          <ProductGroup
            title="Bars and rounds"
            products={products.filter((product) => product.group === "bullion")}
          />
          <ProductGroup
            title="Gold to wear"
            products={products.filter((product) => product.group === "jewellery")}
          />
        </div>

        <section id="purity" className="bg-ultra-950 text-white">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
            <h2 className="struck max-w-2xl text-4xl md:text-5xl">The number on the metal is how much is gold</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-mist-300">
              It&apos;s counted in parts per thousand. The rest is other metal, added to make the piece harder.
            </p>
            <ul className="mt-14 space-y-12">
              {PURITIES.map((purity) => (
                <li key={purity.stamp}>
                  <div className="h-3 bg-ultra-700" aria-hidden>
                    <div className="h-full bg-leaf" style={{ width: `${purity.share}%` }} />
                  </div>
                  <div className="mt-5 grid gap-x-8 gap-y-2 md:grid-cols-[1fr_10rem_1.4fr] md:items-baseline">
                    <p className="struck text-6xl text-leaf tabular-nums md:text-7xl">{purity.stamp}</p>
                    <h3 className="text-xl font-semibold">{purity.karat}</h3>
                    <p className="max-w-md leading-relaxed text-mist-300">{purity.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="ordering" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
          <h2 className="struck text-4xl md:text-5xl">How ordering works</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map(([title, text], index) => (
              <li key={title}>
                <h3 className="text-xl font-semibold">
                  {index + 1}. {title}
                </h3>
                <p className="mt-3 max-w-sm leading-relaxed text-ink-soft">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="bg-ultra-800 text-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <p className="struck text-2xl">Get Your Gold</p>
          <p className="mt-4 max-w-xl leading-relaxed text-mist-100">
            The price of gold moves daily, so prices here are confirmed when we reply to your order. Gold can
            lose value as well as gain it.
          </p>
        </div>
      </footer>
    </CartProvider>
  );
}

function ProductGroup({ title, products }: { title: string; products: Product[] }) {
  return (
    <section>
      <h2 className="struck text-4xl md:text-5xl">{title}</h2>
      <ul className="mt-10 grid gap-x-6 gap-y-14 md:grid-cols-2 lg:gap-x-10">
        {products.map((product) => (
          <li key={product.id} className="flex flex-col">
            <div className="relative aspect-[6/5] overflow-hidden rounded-lg bg-mist-100">
              <Image
                src={product.image}
                alt={product.imageAlt}
                fill
                sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <h3 className="mt-5 text-2xl font-semibold break-words">{product.name}</h3>
            <p className="mt-1 font-medium text-ink-soft">
              {product.weight}, {product.purity}
            </p>
            <p className="mt-3 max-w-prose leading-relaxed break-words">{product.description}</p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-5">
              <p className="struck text-3xl tabular-nums">{formatPrice(product.priceCents)}</p>
              <AddToBag product={{ id: product.id, name: product.name }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
