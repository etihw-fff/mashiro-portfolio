"use client";

import type { GalleryData } from "../types";

import { useRef, useState } from "react";

import { GalleryCard } from "@/components/GalleryCard/GalleryCard";

import { DetailOverlay } from "@/features/overlay/DetailOverlay/DetailOverlay";

import { useGalleryMotion } from "../hooks/useGalleryMotion";
import { useWindowSize } from "../hooks/useWindowSize";
import { createGalleryLayout } from "../lib/createGalleryLayout";

export function InfiniteGallery({ data }: { data: GalleryData[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const { width } = useWindowSize();
  const adjustedData = createGalleryLayout(data, width);

  const [selectedCard, setSelectedCard] = useState<{ title: string; url: string } | null>(null);

  const handleCardClick = (title: string, url: string) => {
    setSelectedCard({ title, url });
  };
  const handleBack = () => {
    setSelectedCard(null);
  };

  useGalleryMotion(listRef, width, adjustedData.length);

  return (
    <>
      <ul ref={listRef} className="flex h-dvh items-center gap-x-5 overflow-hidden">
        {adjustedData.map((project, i) => (
          <GalleryCard key={`${project.id}-${i}`} {...project} handleClick={handleCardClick} />
        ))}
      </ul>
      {selectedCard && (
        <DetailOverlay title={selectedCard.title} url={selectedCard.url} handleBack={handleBack} />
      )}
    </>
  );
}
