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
    const buttons = cards.map((card) => card.querySelector<HTMLButtonElement>("button"));

    const firstCard = cards[0];
    const lastCard = cards[cards.length - 1];

    if (!firstCard || !lastCard) return;

    const gap = 20;
    const cardStep = firstCard.offsetWidth + gap;

    const cycleWidth = lastCard.offsetLeft - firstCard.offsetLeft + lastCard.offsetWidth + gap;

    if (cycleWidth <= 0) return;

    const state = { position: 0 };
    let targetPosition = 0;
    let tabStopIndex = -1;

    const syncWheelPosition = (progress: number) => {
      state.position = progress * cycleWidth;
      targetPosition = state.position;
    };

    // Tabで移動できるカードを1枚だけにする
    const setTabStop = (index: number) => {
      if (tabStopIndex === index) return;

      buttons.forEach((button, i) => {
        if (button) {
          button.tabIndex = i === index ? 0 : -1;
        }
      });

      tabStopIndex = index;
    };

    // 画面内で最も左にある、完全に表示されたカードを探す
    // 全体が入らない画面幅では、最も大きく表示されているカードを選ぶ
    const findVisibleIndex = () => {
      let fullIndex = -1;
      let fullLeft = Infinity;

      let partialIndex = 0;
      let maxOverlap = -1;

      cards.forEach((card, i) => {
        const { left, right } = card.getBoundingClientRect();

        const overlap = Math.max(0, Math.min(right, width) - Math.max(left, 0));

        if (overlap > maxOverlap) {
          maxOverlap = overlap;
          partialIndex = i;
        }

        if (left >= 0 && right <= width && left < fullLeft) {
          fullLeft = left;
          fullIndex = i;
        }
      });

      return fullIndex >= 0 ? fullIndex : partialIndex;
    };

    const updateParallax = () => {
      cards.forEach((card) => {
        const image = card.querySelector<HTMLImageElement>("[data-parallax-image]");
        if (!image) return;

        const { left, width: cardWidth } = card.getBoundingClientRect();
        const x = calculateParallax(width, cardWidth, left);

        image.style.objectPosition = `${x}% center`;
      });

      // ギャラリー外にフォーカスがある間は、
      // 次にTabで入ったときのために表示中のカードを選んでおく
      if (!list.contains(document.activeElement)) {
        setTabStop(findVisibleIndex());
      }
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

    // ホイールとキーボードの双方で使用する移動処理
    const animateBy = (distance: number) => {
      if (Math.abs(distance) < 0.01) return;

      targetPosition += distance;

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

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();

      if (loop.draggable?.isPressed) return;

      if (loop.draggable?.isThrowing) {
        loop.draggable.tween?.kill();
        syncWheelPosition(loop.progress());
      }

      animateBy(event.deltaY / 5);
    };

    // マウス操作などでカードにフォーカスした場合も記録する
    const handleFocusIn = (event: FocusEvent) => {
      const index = buttons.indexOf(event.target as HTMLButtonElement);

      if (index >= 0) {
        setTabStop(index);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (!(event.target instanceof HTMLButtonElement)) return;

      const focusedIndex = buttons.indexOf(event.target);
      if (focusedIndex < 0) return;

      event.preventDefault();

      if (loop.draggable?.isPressed) return;

      if (loop.draggable?.isThrowing) {
        loop.draggable.tween?.kill();
      }

      // キーボード操作へ切り替える際、現在のGSAP位置と同期する
      gsap.killTweensOf(state);
      syncWheelPosition(loop.progress());

      const direction = event.key === "ArrowRight" ? 1 : -1;

      const focusedCard = cards[focusedIndex];
      const focusedRect = focusedCard?.getBoundingClientRect();

      // ホイールなどでフォーカス中のカードが画面外へ出た場合は、
      // 現在表示されているカードを起点にする
      const currentIndex =
        focusedRect && focusedRect.right > 0 && focusedRect.left < width
          ? focusedIndex
          : findVisibleIndex();

      const nextIndex = (currentIndex + direction + cards.length) % cards.length;

      const nextCard = cards[nextIndex];
      const nextButton = buttons[nextIndex];

      if (!nextCard || !nextButton) return;

      const rect = nextCard.getBoundingClientRect();
      const margin = Math.max(0, Math.min(gap, (width - rect.width) / 2));

      let distance = 0;

      if (direction === 1) {
        if (rect.right <= 0) {
          // 右方向の循環で、対象が左側へ回り込んでいる場合
          distance = cardStep;
        } else if (rect.right > width - margin) {
          // 次のカードが右端からはみ出す場合
          distance = rect.right - (width - margin);
        }
      } else {
        if (rect.left >= width) {
          // 左方向の循環で、対象が右側へ回り込んでいる場合
          distance = -cardStep;
        } else if (rect.left < margin) {
          // 前のカードが左端からはみ出す場合
          distance = rect.left - margin;
        }
      }

      // Tabの移動対象を次のカードに切り替える
      setTabStop(nextIndex);

      // ブラウザの自動スクロールを起こさずにフォーカスする
      nextButton.focus({ preventScroll: true });

      // 必要な場合だけGSAPでカードを画面内に移動する
      animateBy(distance);
    };

    list.addEventListener("wheel", handleWheel, { passive: false });
    list.addEventListener("focusin", handleFocusIn);
    list.addEventListener("keydown", handleKeyDown);

    return () => {
      list.removeEventListener("wheel", handleWheel);
      list.removeEventListener("focusin", handleFocusIn);
      list.removeEventListener("keydown", handleKeyDown);

      positionRef.current = loop.progress() * cycleWidth;

      gsap.killTweensOf(state);
      loop.destroy();

      buttons.forEach((button) => {
        button?.removeAttribute("tabindex");
      });
    };
  }, [listRef, width, cardCount]);
}
