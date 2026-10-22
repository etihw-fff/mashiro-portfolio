import type { RefObject } from "react";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";

import { calculateParallax } from "../lib/calculateParallax";
import { horizontalLoop } from "../lib/horizontalLoop";

export function useGalleryMotion(
  listRef: RefObject<HTMLUListElement | null>,
  width: number,
  cardCount: number,
) {
  const positionRef = useRef(0);
  useEffect(() => {
    if (width <= 0 || cardCount === 0) return;

    const list = listRef.current;
    if (!list) return;

    const cards = Array.from(list.querySelectorAll<HTMLLIElement>(":scope > li"));

    const firstCard = cards[0];
    const lastCard = cards[cards.length - 1];

    if (!firstCard || !lastCard) return;

    const gap = 20;

    const cycleWidth = lastCard.offsetLeft - firstCard.offsetLeft + lastCard.offsetWidth + gap;

    if (cycleWidth <= 0) return;

    const state = { position: 0 };
    let targetPosition = 0;

    const syncWheelPosition = (progress: number) => {
      state.position = progress * cycleWidth;
      targetPosition = state.position;
    };

    const updateParallax = () => {
      cards.forEach((card) => {
        const image = card.querySelector<HTMLImageElement>("[data-parallax-image]");
        if (!image) {
          return;
        }
        const { left, width: cardWidth } = card.getBoundingClientRect();

        const x = calculateParallax(width, cardWidth, left);
        image.style.objectPosition = `${x}% center`;
      });
    };

    const loop = horizontalLoop(cards, {
      paused: true,
      repeat: -1,
      draggable: true,
      paddingRight: gap,
      onUpdate: updateParallax,

      onPress: () => {
        gsap.killTweensOf(state);
      },

      onRelease: () => {
        syncWheelPosition(loop.progress());
      },

      onThrowComplete: () => {
        syncWheelPosition(loop.progress());
      },
    });

    const savedProgress = gsap.utils.wrap(0, 1, positionRef.current / cycleWidth);

    loop.progress(savedProgress);
    syncWheelPosition(savedProgress);

    updateParallax();

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();

      if (loop.draggable?.isPressed) return;

      if (loop.draggable?.isThrowing) {
        loop.draggable.tween?.kill();
        syncWheelPosition(loop.progress());
      }

      const move = e.deltaY / 5;
      targetPosition += move;

      gsap.to(state, {
        position: targetPosition,
        duration: 0.45,
        ease: "power2.out",
        overwrite: true,

        onUpdate: () => {
          const progress = state.position / cycleWidth;

          loop.progress(gsap.utils.wrap(0, 1, progress));
        },
      });
    };

    list.addEventListener("wheel", handleWheel, {
      passive: false,
    });

    return () => {
      list.removeEventListener("wheel", handleWheel);
      positionRef.current = loop.progress() * cycleWidth;
      gsap.killTweensOf(state);
      loop.destroy();
    };
  }, [listRef, width, cardCount]);
}
