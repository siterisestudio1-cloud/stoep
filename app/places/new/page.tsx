"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gql } from "@/lib/hasura";
import { uploadPhoto } from "@/lib/photos";

const CATEGORIES = ["Cafe", "Park", "Restaurant", "Market"];
const PRICES = ["R", "RR", "RRR"];
const input =
  "w-full rounded-lg border border-[#D9C9AB] bg-white p-3 text-[#2A2118]";

export default function NewPlace() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) || "").trim() || null;
    const rating = String(f.get("rating") || "").trim();
    const file = f.get("photo");

    try {
      let image_url: string | null = null;
      if (file instanceof File && file.size > 0) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          throw new Error("Please choose a JPG, PNG or WebP image.");
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error("Image must be under 5 MB.");
        }
        image_url = await uploadPhoto(file);
      }

      await gql(
        "mutation ($o: places_insert_input!) { insert_places_one(object: $o) { id } }",
        {
          o: {
            name: text("name"),
            category: text("category"),
            description: text("description"),
            area: text("area"),
            address: text("address"),
            hours: text("hours"),
            website: text("website"),
            price_level: text("price_level"),
            rating: rating ? Number(rating) : null,
            image_url,
          },
        }
      );
      router.push("/");
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-serif text-3xl font-bold">Add a place</h1>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-semibold">Name</label>
          <input id="name" name="name" required className={input} />
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-semibold">Category</label>
          <select id="category" name="category" required className={input}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-semibold">Description</label>
          <textarea id="description" name="description" rows={3} className={input} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="area" className="mb-1 block text-sm font-semibold">Area</label>
            <input id="area" name="area" placeholder="Menlyn" className={input} />
          </div>
          <div>
            <label htmlFor="address" className="mb-1 block text-sm font-semibold">Address</label>
            <input id="address" name="address" className={input} />
          </div>
          <div>
            <label htmlFor="hours" className="mb-1 block text-sm font-semibold">Hours</label>
            <input id="hours" name="hours" placeholder="07:00 to 17:00" className={input} />
          </div>
          <div>
            <label htmlFor="website" className="mb-1 block text-sm font-semibold">Website</label>
            <input id="website" name="website" placeholder="https://" className={input} />
          </div>
          <div>
            <label htmlFor="price_level" className="mb-1 block text-sm font-semibold">Price level</label>
            <select id="price_level" name="price_level" className={input}>
              <option value="">Not set</option>
              {PRICES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rating" className="mb-1 block text-sm font-semibold">Rating (0 to 5)</label>
            <input id="rating" name="rating" type="number" min="0" max="5" step="0.1" className={input} />
          </div>
        </div>

        <div>
          <label htmlFor="photo" className="mb-1 block text-sm font-semibold">Photo</label>
          <input
            id="photo"
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={input}
          />
        </div>

        {error && <p className="text-red-700">Error: {error}</p>}

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#B84A22] px-6 py-3 font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save place"}
          </button>
          <Link href="/" className="underline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}