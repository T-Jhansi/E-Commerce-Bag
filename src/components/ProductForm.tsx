"use client";

import { useState } from "react";
import Image from "next/image";
import { NewProductInput, PRODUCT_CATEGORIES, Product, ProductCategory } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { getAdminToken } from "@/lib/api";

const CATEGORY_DEFAULT_IMAGE: Record<ProductCategory, string> = {
  Backpacks: "/products/backpacks.jpg",
  Travel: "/products/travel.jpg",
  "Laptop Bags": "/products/laptop-bags.jpg",
  Totes: "/products/totes.jpg",
  Accessories: "/products/accessories.jpg",
};

export function ProductForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Product;
  submitLabel: string;
  onSubmit: (input: NewProductInput) => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    category: initial?.category ?? PRODUCT_CATEGORIES[0],
    subcategory: initial?.subcategory ?? "",
    price: initial?.price?.toString() ?? "",
    compareAtPrice: initial?.compareAtPrice?.toString() ?? "",
    description: initial?.description ?? "",
    colorway: initial?.colorway ?? "",
    image: initial?.image ?? "",
    stock: initial?.stock?.toString() ?? "",
    featured: initial?.featured ?? false,
    group: initial?.group ?? "",
    size: initial?.size ?? "",
  });
  const [specs, setSpecs] = useState<[string, string][]>(
    initial?.specs && initial.specs.length ? initial.specs : [["", ""]]
  );
  const initialExtraPhotos =
    initial?.images && initial.images[0] === initial.image ? initial.images.slice(1) : [];
  const [extraPhotos, setExtraPhotos] = useState<string[]>(initialExtraPhotos);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingPhotoIndex, setUploadingPhotoIndex] = useState<number | null>(null);

  function updateSpec(index: number, field: 0 | 1, value: string) {
    setSpecs((s) => s.map((row, i) => (i === index ? ((field === 0 ? [value, row[1]] : [row[0], value]) as [string, string]) : row)));
  }

  function addSpec() {
    setSpecs((s) => [...s, ["", ""]]);
  }

  function removeSpec(index: number) {
    setSpecs((s) => s.filter((_, i) => i !== index));
  }

  function addPhotoSlot() {
    setExtraPhotos((p) => [...p, ""]);
  }

  function removePhoto(index: number) {
    setExtraPhotos((p) => p.filter((_, i) => i !== index));
  }

  async function handlePhotoFileChange(index: number, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingPhotoIndex(index);
    setError(null);
    try {
      const token = getAdminToken();
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setExtraPhotos((p) => p.map((url, i) => (i === index ? (data.url as string) : url)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingPhotoIndex(null);
    }
  }

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const token = getAdminToken();
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      update("image", data.url as string);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const price = Number(form.price);
    const stock = Number(form.stock);
    if (!form.name.trim() || !form.description.trim() || !form.colorway.trim()) {
      setError("Please fill in the name, description, and colorway.");
      return;
    }
    if (!form.price.trim() || !Number.isFinite(price) || price < 0) {
      setError("Enter a valid price (0 shows as price on request).");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setError("Enter a valid stock count (0 or more).");
      return;
    }
    const cleanSpecs = specs
      .map(([label, value]) => [label.trim(), value.trim()] as [string, string])
      .filter(([label, value]) => label && value);
    const mainImage = form.image.trim() || CATEGORY_DEFAULT_IMAGE[form.category as ProductCategory];
    const cleanExtraPhotos = extraPhotos.map((p) => p.trim()).filter(Boolean);
    onSubmit({
      name: form.name.trim(),
      category: form.category as ProductCategory,
      subcategory: form.subcategory || undefined,
      price,
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      description: form.description.trim(),
      colorway: form.colorway.trim(),
      image: mainImage,
      images: cleanExtraPhotos.length ? [mainImage, ...cleanExtraPhotos] : undefined,
      group: form.group.trim() || undefined,
      size: form.size.trim() || undefined,
      stock,
      featured: form.featured,
      specs: cleanSpecs.length ? cleanSpecs : undefined,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6"
    >
      <Field label="Name" required>
        <input
          className="input"
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="Voyager Laptop Backpack"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category">
          <select
            className="input"
            value={form.category}
            onChange={(e) => {
              update("category", e.target.value as ProductCategory);
              update("subcategory", "");
            }}
          >
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Style (optional)">
          <select className="input" value={form.subcategory} onChange={(e) => update("subcategory", e.target.value)}>
            <option value="">No specific style</option>
            {CATEGORY_META[form.category as ProductCategory].subcategories.map((sub) => (
              <option key={sub.slug} value={sub.slug}>
                {sub.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Colorway" required>
        <input
          className="input"
          value={form.colorway}
          onChange={(e) => update("colorway", e.target.value)}
          placeholder="Charcoal"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Size group name (optional)">
          <input
            className="input"
            value={form.group}
            onChange={(e) => update("group", e.target.value)}
            placeholder="Camber Trolley"
          />
        </Field>
        <Field label="This size (optional)">
          <input
            className="input"
            value={form.size}
            onChange={(e) => update("size", e.target.value)}
            placeholder={'24"'}
          />
        </Field>
      </div>
      <p className="-mt-3 text-xs text-[var(--muted)]">
        Give products that come in multiple sizes the same group name (e.g. &ldquo;Camber Trolley&rdquo;) so
        shoppers can switch between sizes on the product page. Leave both blank for a one-off product.
      </p>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Price (₹)" required>
          <input
            type="number"
            min="0"
            className="input"
            value={form.price}
            onChange={(e) => update("price", e.target.value)}
            placeholder="3499"
          />
        </Field>
        <Field label="Compare-at price (₹, optional)">
          <input
            type="number"
            min="0"
            className="input"
            value={form.compareAtPrice}
            onChange={(e) => update("compareAtPrice", e.target.value)}
            placeholder="3999"
          />
        </Field>
        <Field label="Stock" required>
          <input
            type="number"
            min="0"
            className="input"
            value={form.stock}
            onChange={(e) => update("stock", e.target.value)}
            placeholder="24"
          />
        </Field>
      </div>

      <Field label="Product image">
        <div className="flex items-center gap-4">
          {form.image && (
            <Image
              src={form.image}
              alt=""
              width={64}
              height={64}
              unoptimized
              className="h-16 w-16 flex-none rounded-lg border border-[var(--border)] object-cover"
            />
          )}
          <div className="flex-1 space-y-2">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              disabled={uploading}
              className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-leather file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-leather-dark"
            />
            {uploading && <p className="text-sm text-[var(--muted)]">Uploading…</p>}
          </div>
        </div>
        <input
          className="input mt-2"
          value={form.image}
          onChange={(e) => update("image", e.target.value)}
          placeholder={CATEGORY_DEFAULT_IMAGE[form.category as ProductCategory]}
        />
      </Field>

      <Field label="Additional photos (optional)">
        <div className="space-y-2">
          {extraPhotos.map((url, i) => (
            <div key={i} className="flex items-center gap-2">
              {url && (
                <Image
                  src={url}
                  alt=""
                  width={48}
                  height={48}
                  unoptimized
                  className="h-12 w-12 flex-none rounded-lg border border-[var(--border)] object-cover"
                />
              )}
              <div className="flex-1 space-y-1">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => handlePhotoFileChange(i, e)}
                  disabled={uploadingPhotoIndex === i}
                  className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-leather file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-leather-dark"
                />
                <input
                  className="input"
                  value={url}
                  onChange={(e) =>
                    setExtraPhotos((p) => p.map((v, idx) => (idx === i ? e.target.value : v)))
                  }
                  placeholder="https://..."
                />
              </div>
              <button
                type="button"
                onClick={() => removePhoto(i)}
                className="shrink-0 rounded-lg border border-[var(--border)] px-3 text-sm text-[var(--muted)] hover:text-rose-600"
                aria-label="Remove photo"
              >
                ✕
              </button>
            </div>
          ))}
          {uploadingPhotoIndex !== null && <p className="text-sm text-[var(--muted)]">Uploading…</p>}
          <button
            type="button"
            onClick={addPhotoSlot}
            className="text-sm font-medium text-leather hover:text-leather-dark"
          >
            + Add photo
          </button>
        </div>
        <p className="mt-2 text-xs text-[var(--muted)]">
          These show as extra thumbnails under the main photo on the product page.
        </p>
      </Field>

      <Field label="Description" required>
        <textarea
          className="input min-h-28"
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="What makes this bag worth buying"
        />
      </Field>

      <Field label="Specifications (optional)">
        <div className="space-y-2">
          {specs.map(([label, value], i) => (
            <div key={i} className="flex gap-2">
              <input
                className="input"
                value={label}
                onChange={(e) => updateSpec(i, 0, e.target.value)}
                placeholder="Dimensions"
              />
              <input
                className="input"
                value={value}
                onChange={(e) => updateSpec(i, 1, e.target.value)}
                placeholder="51 × 35 × 16.5 cm"
              />
              <button
                type="button"
                onClick={() => removeSpec(i)}
                className="shrink-0 rounded-lg border border-[var(--border)] px-3 text-sm text-[var(--muted)] hover:text-rose-600"
                aria-label="Remove specification"
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addSpec}
            className="text-sm font-medium text-leather hover:text-leather-dark"
          >
            + Add specification
          </button>
        </div>
      </Field>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.featured}
          onChange={(e) => update("featured", e.target.checked)}
        />
        Feature on the home page
      </label>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <button
        type="submit"
        className="rounded-lg bg-leather px-5 py-2.5 text-sm font-medium text-white transition hover:bg-leather-dark"
      >
        {submitLabel}
      </button>
    </form>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">
        {label}
        {required && <span className="text-leather"> *</span>}
      </span>
      {children}
    </label>
  );
}
