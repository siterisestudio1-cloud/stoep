"use client";

import { useEffect, useState } from "react";
import { photoUrl } from "@/lib/photos";

export default function PlaceImage({
  path,
  name,
  className,
}: {
  path: string | null;
  name: string;
  className: string;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!path) return;
    let alive = true;
    photoUrl(path)
      .then((u) => alive && setSrc(u))
      .catch(() => alive && setSrc(null));
    return () => {
      alive = false;
    };
  }, [path]);

  if (!path || !src) {
    return (
      <div className={`flex items-center justify-center bg-[#F3E1C4] font-bold text-[#B84A22] ${className}`}>
        {name.charAt(0)}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={name} className={`object-cover ${className}`} />;
}