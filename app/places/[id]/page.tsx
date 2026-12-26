"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { gql } from "@/lib/hasura";
import { deletePhoto } from "@/lib/photos";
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

export default function PlaceDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [place, setPlace] = useState<Place | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    gql<{ places_by_pk: Place | null }>(
      "query ($id: Int!) { places_by_pk(id: $id) { id name category description area address hours website price_level rating image_url } }",
      { id: Number(id) }
    )
      .then((d) => setPlace(d.places_by_pk))
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, [id]);

  async function remove() {
    try {
      await gql(
        "mutation ($id: Int!) { delete_places_by_pk(id: $id) { id } }",
        { id: Number(id) }
      );
      if (place?.image_url) {
        try {
          await deletePhoto(place.image_url);
        } catch {
          // the place is already deleted; a leftover file is harmless
        }
      }
      router.push("/");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-700">Error: {error}</p>;
  if (!place) {
    return (
      <p>
        Place not found.{" "}
        <Link href="/" className="underline">Back to your places</Link>
      </p>
    );
  }

  const siteUrl = place.website
    ? /^https?:\/\//i.test(place.website)
      ? place.website
      : `https://${place.website}`
    : null;

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    [place.name, place.address || place.area, "Pretoria"].filter(Boolean).join(" ")
  )}`;

  const rows: [string, React.ReactNode][] = [
    ["Area", place.area],
    ["Address", place.address],
    ["Hours", place.hours],
    [
      "Website",
      siteUrl ? (
        <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#B84A22] underline">
          {place.website}
        </a>
      ) : null,
    ],
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/" className="text-sm underline">&larr; Back</Link>

      <PlaceImage
        path={place.image_url}
        name={place.name}
        className="mt-4 h-64 w-full rounded-2xl text-6xl"
      />

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <span className="rounded-full bg-[#F3E6CF] px-3 py-1 text-[#6B3A1E]">{place.category}</span>
        {place.rating !== null && (
          <span className="rounded-full bg-[#F3E6CF] px-3 py-1 text-[#6B3A1E]">Rated {place.rating}</span>
        )}
        {place.price_level && (
          <span className="rounded-full bg-[#F3E6CF] px-3 py-1 text-[#6B3A1E]">{place.price_level}</span>
        )}
      </div>

      <h1 className="mt-3 font-serif text-3xl font-bold">{place.name}</h1>
      {place.description && <p className="mt-2 leading-relaxed">{place.description}</p>}

      <div className="mt-5 rounded-2xl border border-[#EADFCB] bg-white px-4">
        {rows
          .filter(([, v]) => v)
          .map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-[#F0E6D3] py-3 last:border-0">
              <span className="text-[#5C5043]">{label}</span>
              <span className="text-right">{value}</span>
            </div>
          ))}
      </div>

      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 block rounded-xl border-2 border-[#B84A22] py-3 text-center font-semibold text-[#B84A22]"
      >
        Open in Maps
      </a>

      <div className="mt-3 flex gap-3">
        <Link
          href={`/places/${place.id}/edit`}
          className="flex-1 rounded-xl bg-[#B84A22] py-3 text-center font-semibold text-white"
        >
          Edit place
        </Link>
        {!confirming ? (
          <button
            onClick={() => setConfirming(true)}
            className="flex-1 rounded-xl border border-[#A32D2D] bg-white py-3 font-semibold text-[#A32D2D]"
          >
            Delete
          </button>
        ) : (
          <div className="flex flex-1 gap-2">
            <button onClick={remove} className="flex-1 rounded-xl bg-[#A32D2D] py-3 font-semibold text-white">
              Yes, delete
            </button>
            <button onClick={() => setConfirming(false)} className="flex-1 rounded-xl border border-[#D9C9AB] bg-white py-3">
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}