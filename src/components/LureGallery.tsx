"use client";

import Image from "next/image";
import { useState } from "react";
import { getLureImagePublicUrl } from "@/lib/lure-image";
import type { LureImage } from "@/types/db";

const PLACEHOLDER = "/placeholder.svg";

function resolveUrl(image: Pick<LureImage, "id" | "external_url" | "storage_path">): string {
  return getLureImagePublicUrl(image) ?? PLACEHOLDER;
}

export function LureGallery({ images, lureName }: { images: LureImage[]; lureName?: string }) {
  const [index, setIndex] = useState(0);
  const list = images.length
    ? [...images].sort((a, b) => a.sort_order - b.sort_order)
    : [{ id: "placeholder", lure_id: "", storage_path: null, external_url: PLACEHOLDER, sort_order: 0, created_at: "" }];
  const current = resolveUrl(list[index] ?? list[0]);
  const alt = lureName ? `${lureName}の画像` : "ルアー画像";

  return (
    <div>
      <div className="relative h-72 w-full rounded border border-[var(--border)] bg-[var(--water-mid)]">
        <Image src={current} alt={alt} fill sizes="(max-width: 768px) 100vw, 640px" quality={75} className="object-contain p-4" />
      </div>
      {list.length > 1 ? (
        <div className="mt-2 flex gap-2 overflow-x-auto">
          {list.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setIndex(i)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded border bg-[var(--water-mid)] ${i === index ? "border-[var(--teal)]" : "border-[var(--border)]"}`}
            >
              <Image src={resolveUrl(img)} alt="" fill sizes="64px" quality={70} className="object-contain p-1" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

