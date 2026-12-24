"use client";

import { useEffect, useState } from "react";
import { gql } from "@/lib/hasura";

type Place = { id: number; name: string; category: string };

export default function PlacesDemo() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      const d = await gql<{ places: Place[] }>(
        "query { places { id name category } }"
      );
      setPlaces(d.places);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function add() {
    try {
      await gql(
        'mutation { insert_places_one(object: {name: "First place", category: "Cafe"}) { id } }'
      );
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="mt-6">
      <button onClick={add} className="underline">Add test place</button>
      {error && <p className="mt-2 text-red-600">Error: {error}</p>}
      <ul className="mt-2">
        {places.map((p) => (
          <li key={p.id}>{p.name} ({p.category})</li>
        ))}
      </ul>
    </div>
  );
}