"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { MAX_IMAGE_BYTES, type Product } from "@/lib/catalog";
import { saveProduct, type FormState } from "./actions";

export function ProductForm({ product }: { product: Product }) {
  const [state, setState] = useState<FormState>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function choosePhoto() {
    const file = fileInput.current?.files?.[0];
    setState(null);
    if (file && file.size > MAX_IMAGE_BYTES) {
      fileInput.current!.value = "";
      setPreview(null);
      setState({ ok: false, message: "That photo is over 8 MB. Choose a smaller one." });
      return;
    }
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  // Submitted by hand rather than with `action`, which would clear the
  // admin's typing whenever the server rejects a field.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const result = await saveProduct(null, form);
        setState(result);
        if (result?.ok) {
          fileInput.current!.value = "";
          setPreview(null);
        }
      } catch {
        setState({ ok: false, message: "That didn't save. Check your connection and try again." });
      }
    });
  }

  return (
    <form
      onSubmit={submit}
      onInput={() => state?.ok && setState(null)}
      aria-label={product.name}
      className="grid gap-6 rounded-lg bg-white p-5 sm:p-6 md:grid-cols-[14rem_1fr]"
    >
      <input type="hidden" name="id" value={product.id} />
      <div className="space-y-3">
        <div className="relative aspect-[6/5] overflow-hidden rounded-md bg-mist-100">
          <Image
            src={preview ?? product.image}
            alt={preview ? "Preview of the new photo" : product.imageAlt}
            fill
            unoptimized={Boolean(preview)}
            sizes="(min-width: 768px) 224px, 100vw"
            className="object-cover"
          />
        </div>
        <label className="block space-y-1.5">
          <span className="font-medium">Replace photo</span>
          <input
            ref={fileInput}
            type="file"
            name="photo"
            accept="image/jpeg,image/png,image/webp"
            onChange={choosePhoto}
            className="block w-full text-sm file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-md file:border-0 file:bg-mist-100 file:px-4 file:font-semibold"
          />
        </label>
      </div>

      <div className="grid content-start gap-4 sm:grid-cols-3">
        <Field label="Name" name="name" value={product.name} max={60} className="sm:col-span-3" />
        <label className="block space-y-1.5 sm:col-span-3">
          <span className="font-medium">Description</span>
          <textarea
            className="field"
            name="description"
            rows={3}
            required
            maxLength={300}
            defaultValue={product.description}
          />
        </label>
        <Field label="Price (USD)" name="price" value={priceInput(product.priceCents)} max={14} decimal />
        <Field label="Weight" name="weight" value={product.weight} max={30} />
        <Field label="Purity" name="purity" value={product.purity} max={30} />
        <Field
          label="Photo description, for screen readers"
          name="imageAlt"
          value={product.imageAlt}
          max={160}
          className="sm:col-span-3"
        />
        <div className="flex flex-wrap items-center gap-4 sm:col-span-3">
          <button className="btn btn-gold" disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </button>
          <p role="status" className={`font-medium ${state?.ok ? "text-ultra-800" : "text-alert"}`}>
            {state?.message}
          </p>
        </div>
      </div>
    </form>
  );
}

const priceInput = (cents: number) => (cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100));

function Field(props: {
  label: string;
  name: string;
  value: string;
  max: number;
  decimal?: boolean;
  className?: string;
}) {
  return (
    <label className={`block space-y-1.5 ${props.className ?? ""}`}>
      <span className="font-medium">{props.label}</span>
      <input
        className="field"
        name={props.name}
        defaultValue={props.value}
        required
        maxLength={props.max}
        inputMode={props.decimal ? "decimal" : undefined}
      />
    </label>
  );
}
