"use client";

import type { GalleryData } from "../types";

import { useCallback, useRef, useState } from "react";

import { GalleryCard } from "@/components/GalleryCard/GalleryCard";

import { DetailOverlay } from "@/features/overlay/DetailOverlay/DetailOverlay";

import { useGalleryMotion } from "../hooks/useGalleryMotion";
import { useWindowSize } from "../hooks/useWindowSize";
import { createGalleryLayout } from "../lib/createGalleryLayout";

export function InfiniteGallery({ data }: { data: GalleryData[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const { width } = useWindowSize();

  const [measured, setMeasured] = useState({
    viewportWidth: 0,
    cardWidth: 0,
  });

  const measureList = useCallback(
    (list: HTMLUListElement | null) => {
      listRef.current = list;

      if (!list || width <= 0) return;

      const firstCard = list.querySelector<HTMLLIElement>(":scope > li");
      if (!firstCard) return;

      const cardWidth = firstCard.offsetWidth;
      if (cardWidth <= 0) return;

      setMeasured((previous) => {
        if (previous.viewportWidth === width && previous.cardWidth === cardWidth) {
          return previous;
        }

        return { viewportWidth: width, cardWidth };
      });
    },
    [width],
  );

  const isMeasured = measured.viewportWidth === width && measured.cardWidth > 0;

  const adjustedData = isMeasured ? createGalleryLayout(data, width, measured.cardWidth) : data;

  const [selectedCard, setSelectedCard] = useState<{ title: string; url: string } | null>(null);

  const handleCardClick = (title: string, url: string) => {
    setSelectedCard({ title, url });
  };

  const handleBack = () => {
    setSelectedCard(null);
  };

  useGalleryMotion(listRef, isMeasured ? width : 0, adjustedData.length);

  return (
    <>
      <ul ref={measureList} className="flex h-dvh items-center gap-x-5 overflow-hidden">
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
