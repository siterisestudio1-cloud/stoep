"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { gql } from "@/lib/hasura";
import { uploadPhoto, deletePhoto } from "@/lib/photos";
import PlaceImage from "@/components/PlaceImage";

type Place = {
  id: number;
  name: string;
  category: string;
  description: string | null;
  area: string | null;
  address: string | null;
  hours: string | null;
  website: string | null;
  price_level: string | null;
  rating: number | null;
  image_url: string | null;
};

const CATEGORIES = ["Cafe", "Park", "Restaurant", "Market"];
const PRICES = ["R", "RR", "RRR"];
const input =
  "w-full rounded-lg border border-[#D9C9AB] bg-white p-3 text-[#2A2118]";

export default function EditPlace() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [place, setPlace] = useState<Place | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    gql<{ places_by_pk: Place | null }>(
      "query ($id: Int!) { places_by_pk(id: $id) { id name category description area address hours website price_level rating image_url } }",
      { id: Number(id) }
    )
      .then((d) => setPlace(d.places_by_pk))
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, [id]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) || "").trim() || null;
    const rating = String(f.get("rating") || "").trim();
    const file = f.get("photo");

    try {
      let newPath: string | null = null;
      if (file instanceof File && file.size > 0) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          throw new Error("Please choose a JPG, PNG or WebP image.");
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error("Image must be under 5 MB.");
        }
        newPath = await uploadPhoto(file);
      }

      await gql(
        "mutation ($id: Int!, $c: places_set_input!) { update_places_by_pk(pk_columns: {id: $id}, _set: $c) { id } }",
        {
          id: Number(id),
          c: {
            name: text("name"),
            category: text("category"),
            description: text("description"),
            area: text("area"),
            address: text("address"),
            hours: text("hours"),
            website: text("website"),
            price_level: text("price_level"),
            rating: rating ? Number(rating) : null,
            ...(newPath ? { image_url: newPath } : {}),
          },
        }
      );

      if (newPath && place?.image_url) {
        try {
          await deletePhoto(place.image_url);
        } catch {
          // old file stays behind; harmless
        }
      }
      router.push(`/places/${id}`);
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  if (loading) return <p>Loading...</p>;
  if (!place) {
    return (
      <p>
        {error ? `Error: ${error}` : "Place not found."}{" "}
        <Link href="/" className="underline">Back</Link>
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-serif text-3xl font-bold">Edit place</h1>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-semibold">Name</label>
          <input id="name" name="name" required defaultValue={place.name} className={input} />
        </div>

        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-semibold">Category</label>
          <select id="category" name="category" defaultValue={place.category} className={input}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-semibold">Description</label>
          <textarea id="description" name="description" rows={3} defaultValue={place.description ?? ""} className={input} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="area" className="mb-1 block text-sm font-semibold">Area</label>
            <input id="area" name="area" defaultValue={place.area ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="address" className="mb-1 block text-sm font-semibold">Address</label>
            <input id="address" name="address" defaultValue={place.address ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="hours" className="mb-1 block text-sm font-semibold">Hours</label>
            <input id="hours" name="hours" defaultValue={place.hours ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="website" className="mb-1 block text-sm font-semibold">Website</label>
            <input id="website" name="website" defaultValue={place.website ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="price_level" className="mb-1 block text-sm font-semibold">Price level</label>
            <select id="price_level" name="price_level" defaultValue={place.price_level ?? ""} className={input}>
              <option value="">Not set</option>
              {PRICES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rating" className="mb-1 block text-sm font-semibold">Rating (0 to 5)</label>
            <input id="rating" name="rating" type="number" min="0" max="5" step="0.1" defaultValue={place.rating ?? ""} className={input} />
          </div>
        </div>

        <div>
          <label htmlFor="photo" className="mb-1 block text-sm font-semibold">Photo</label>
          <PlaceImage
            path={place.image_url}
            name={place.name}
            className="mb-2 h-32 w-48 rounded-xl text-3xl"
          />
          <input
            id="photo"
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={input}
          />
          <p className="mt-1 text-xs text-[#5C5043]">Leave empty to keep the current photo.</p>
        </div>

        {error && <p className="text-red-700">Error: {error}</p>}

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#B84A22] px-6 py-3 font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
          <Link href={`/places/${id}`} className="underline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}