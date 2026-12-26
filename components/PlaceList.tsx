"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { gql } from "@/lib/hasura";
import PlaceImage from "@/components/PlaceImage";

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
  const [q, setQ] = useState("");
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

  const needle = q.trim().toLowerCase();
  const shown = places.filter(
    (p) =>
      (filter === "All" || p.category === filter) &&
      (!needle ||
        [p.name, p.area, p.category].some((v) => v?.toLowerCase().includes(needle)))
  );

  return (
    <div>
      <section className="relative overflow-hidden rounded-3xl bg-[#3A2416] px-6 py-10 sm:px-10 sm:py-14">
        <svg
          aria-hidden="true"
          viewBox="0 0 700 240"
          preserveAspectRatio="xMaxYMid slice"
          className="absolute right-0 top-0 hidden h-full w-3/5 sm:block"
        >
          <circle cx="520" cy="90" r="46" fill="#E3A83A" />
          <path d="M0 190q150-80 320-20t380-50v120H0z" fill="#6B7F45" />
          <path d="M0 220q200-50 400-10t300-20v50H0z" fill="#B84A22" />
        </svg>
        <div className="relative">
          <h1 className="font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
            Find the best spots
            <br />
            in Pretoria.
          </h1>
          <p className="mt-2 text-[#F3E1C4]">
            Save places, add your notes and share your favourites.
          </p>
          <label htmlFor="search" className="sr-only">
            Search places
          </label>
          <input
            id="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search for places..."
            className="mt-5 w-full max-w-md rounded-full bg-white px-5 py-3 text-[#2A2118] outline-none"
          />
        </div>
      </section>

      <div className="mt-5 flex flex-wrap gap-2">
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

      <div className="mt-6 flex items-baseline justify-between">
        <h2 className="font-serif text-2xl font-bold">Your places</h2>
        <span className="text-sm text-[#5C5043]">{places.length} saved</span>
      </div>

      {loading && <p className="mt-4">Loading...</p>}
      {error && <p className="mt-4 text-red-700">Error: {error}</p>}
      {!loading && !error && shown.length === 0 && (
        <p className="mt-4">
          {places.length === 0 ? "No places yet. " : "Nothing matches that search. "}
          <Link href="/places/new" className="font-semibold text-[#B84A22] underline">
            Add a place
          </Link>
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <Link
            key={p.id}
            href={`/places/${p.id}`}
            className="overflow-hidden rounded-2xl border border-[#EADFCB] bg-white"
          >
            <PlaceImage path={p.image_url} name={p.name} className="h-40 w-full text-4xl" />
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