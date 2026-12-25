/**
 * The fixed catalogue. The shop always sells exactly these products: the admin
 * can change what they say and how they look, but not add or remove them.
 * To change the line-up itself, edit this list.
 */
export type ProductContent = {
  name: string;
  description: string;
  weight: string;
  purity: string;
  /** Whole US cents. */
  priceCents: number;
  image: string;
  imageAlt: string;
};

export type Product = ProductContent & {
  id: string;
  group: "bullion" | "jewellery";
};

export const CATALOG: readonly Product[] = [
  {
    id: "bar-1oz",
    group: "bullion",
    name: "One ounce bar",
    description:
      "A minted bar with a polished face and a raised rim. One troy ounce, the weight gold is quoted in.",
    weight: "31.1 g",
    purity: "24k, 999.9",
    priceCents: 445000,
    image: "/products/bar-1oz.webp",
    imageAlt: "Rectangular minted one ounce gold bar lying on a deep blue surface",
  },
  {
    id: "bar-10g",
    group: "bullion",
    name: "Ten gram bar",
    description:
      "The easiest place to start. Small enough for a coin pocket, with weight and purity marked on the face.",
    weight: "10 g",
    purity: "24k, 999.9",
    priceCents: 148000,
    image: "/products/bar-10g.webp",
    imageAlt: "Ten gram gold bar propped upright against a blue block",
  },
  {
    id: "bar-100g",
    group: "bullion",
    name: "Hundred gram cast bar",
    description:
      "Poured rather than struck, so the surface keeps the soft ripple of cooling metal. No two are quite alike.",
    weight: "100 g",
    purity: "24k, 999.9",
    priceCents: 1390000,
    image: "/products/bar-100g.webp",
    imageAlt: "Thick cast gold ingot with sloping sides on a deep blue surface",
  },
  {
    id: "round-1oz",
    group: "bullion",
    name: "Sunburst round",
    description:
      "One troy ounce struck as a disc, with a sunburst face and a reeded edge. A round, not legal tender.",
    weight: "31.1 g",
    purity: "24k, 999.9",
    priceCents: 452000,
    image: "/products/round-1oz.webp",
    imageAlt: "Gold round with a sunburst design and ridged edge",
  },
  {
    id: "chain-22k",
    group: "jewellery",
    name: "Curb chain",
    description:
      "Twisted links that sit flat against the collarbone. 22 karat gives it a deeper yellow than most chains.",
    weight: "20 g",
    purity: "22k, 916",
    priceCents: 315000,
    image: "/products/chain-22k.webp",
    imageAlt: "Gold curb chain laid in two loops on a pale blue surface",
  },
  {
    id: "ring-18k",
    group: "jewellery",
    name: "Plain band",
    description:
      "A rounded band with nothing added. 18 karat is harder than pure gold, so it stands up to daily wear.",
    weight: "5 g",
    purity: "18k, 750",
    priceCents: 89000,
    image: "/products/ring-18k.webp",
    imageAlt: "Plain polished gold band standing on its edge",
  },
];

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  trailingZeroDisplay: "stripIfInteger",
});

export const formatPrice = (cents: number) => usd.format(cents / 100);

export const MAX_QUANTITY = 20;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
