"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { gql } from "@/lib/hasura";

type Place = {
  id: number;
  name: string;
  category: string;
  area: string | null;
  rating: number | null;
  hours: string | null;
  image_url: string | null;
};

const CATEGORIES = ["All", "Cafe", "Park", "Restaurant", "Market"];

export default function PlaceList() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    gql<{ places: Place[] }>(
      "query { places(order_by: {created_at: desc}) { id name category area rating hours image_url } }"
    )
      .then((d) => setPlaces(d.places))
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const shown =
    filter === "All" ? places : places.filter((p) => p.category === filter);

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">Your places</h1>
      <p className="mt-1 text-sm text-[#5C5043]">{places.length} saved</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`rounded-full px-4 py-2 text-sm ${
              filter === c ? "bg-[#B84A22] text-white" : "bg-[#F3E6CF] text-[#6B3A1E]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && <p className="mt-6">Loading...</p>}
      {error && <p className="mt-6 text-red-700">Error: {error}</p>}
      {!loading && !error && shown.length === 0 && (
        <p className="mt-6">
          No places yet.{" "}
          <Link href="/places/new" className="font-semibold text-[#B84A22] underline">
            Add your first one
          </Link>
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <Link
            key={p.id}
            href={`/places/${p.id}`}
            className="overflow-hidden rounded-2xl border border-[#EADFCB] bg-white"
          >
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt={p.name} className="h-40 w-full object-cover" />
            ) : (
              <div className="flex h-40 items-center justify-center bg-[#F3E1C4] text-4xl font-bold text-[#B84A22]">
                {p.name.charAt(0)}
              </div>
            )}
            <div className="p-4">
              <div className="text-lg font-semibold">{p.name}</div>
              <div className="mt-1 text-sm text-[#5C5043]">
                {[p.area, p.category, p.rating ? `Rated ${p.rating}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}