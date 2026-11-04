"use client";

import type { GalleryData } from "../types";

import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";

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

  useEffect(() => {
    const root = document.documentElement;

    const handlePointerDown = () => {
      root.dataset.galleryInput = "pointer";
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;

      root.dataset.galleryInput = "keyboard";
    };

    window.addEventListener("pointerdown", handlePointerDown, true);
    window.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown, true);
      window.removeEventListener("keydown", handleKeyDown, true);

      root.removeAttribute("data-gallery-input");
    };
  }, []);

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

  const [introComplete, setIntroComplete] = useState(false);

  useEffect(() => {
    if (!isMeasured || introComplete) return;

    const list = listRef.current;
    if (!list) return;

    const targets = list.querySelectorAll<HTMLElement>("[data-gallery-reveal]");

    const animation = gsap.to(targets, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.2,
      ease: "power2.out",
      stagger: 0.1,
      onComplete: () => setIntroComplete(true),
    });

    return () => {
      animation.kill();
    };
  }, [isMeasured, introComplete]);
  return (
    <>
      <ul
        ref={measureList}
        inert={!introComplete}
        className={`flex h-dvh items-center gap-x-5 overflow-hidden ${
          introComplete ? "" : "**:data-gallery-reveal:[clip-path:inset(100%_0_0_0)]"
        }`}
      >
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
