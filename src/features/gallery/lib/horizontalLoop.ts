import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";

export type HorizontalLoopConfig = {
  paused?: boolean;
  repeat?: number;
  speed?: number;
  paddingRight?: number;
  draggable?: boolean;
  onUpdate?: () => void;
  onPress?: () => void;
  onRelease?: () => void;
  onThrowComplete?: () => void;
};

export type HorizontalLoopTimeline = gsap.core.Timeline & {
  draggable?: Draggable;
  destroy: () => void;
};

export function horizontalLoop(
  items: HTMLElement[],
  config: HorizontalLoopConfig = {},
): HorizontalLoopTimeline {
  const firstItem = items[0];
  const lastItem = items[items.length - 1];

  if (!firstItem || !lastItem) {
    throw new Error("カードが存在しません");
  }

  const container = firstItem.parentElement;

  if (!container) {
    throw new Error("カードの親要素が存在しません");
  }

  gsap.registerPlugin(Draggable, InertiaPlugin);

  const speed = config.speed ?? 1;

  if (!Number.isFinite(speed) || speed <= 0) {
    throw new Error("speedには正の数値を指定してください");
  }

  const pixelsPerSecond = speed * 100;
  const paddingRight = config.paddingRight ?? 0;

  gsap.set(items, {
    x: 0,
    xPercent: 0,
  });

  const firstRect = firstItem.getBoundingClientRect();
  const lastRect = lastItem.getBoundingClientRect();

  const totalWidth = lastRect.left - firstRect.left + lastRect.width + paddingRight;

  if (items.some((item) => item.getBoundingClientRect().width <= 0) || totalWidth <= 0) {
    throw new Error("カードのサイズを取得できません");
  }

  const timeline = gsap.timeline({
    repeat: config.repeat ?? -1,
    paused: config.paused ?? true,
    defaults: { ease: "none" },
    onUpdate: config.onUpdate,
    onReverseComplete() {
      timeline.totalTime(timeline.rawTime() + timeline.duration() * 100);
    },
  }) as HorizontalLoopTimeline;

  items.forEach((item) => {
    const rect = item.getBoundingClientRect();

    const itemWidth = rect.width;
    const distanceToStart = rect.left - firstRect.left;
    const distanceToLoop = distanceToStart + itemWidth;

    timeline.to(
      item,
      {
        x: -distanceToLoop,
        duration: distanceToLoop / pixelsPerSecond,
      },
      0,
    );

    timeline.fromTo(
      item,
      {
        x: totalWidth - distanceToLoop,
      },
      {
        x: 0,
        duration: (totalWidth - distanceToLoop) / pixelsPerSecond,
        immediateRender: false,
      },
      distanceToLoop / pixelsPerSecond,
    );
  });

  timeline.progress(1, true).progress(0, true);

  let draggable: Draggable | undefined;

  if (config.draggable) {
    const proxy = document.createElement("div");
    const wrap = gsap.utils.wrap(0, 1);

    const verticalDrag = window.matchMedia("(pointer: coarse)").matches;
    const dragType = verticalDrag ? "y" : "x";

    let startProgress = 0;

    const align = () => {
      if (!draggable) return;

      const distance = verticalDrag
        ? draggable.startY - draggable.y
        : draggable.startX - draggable.x;

      timeline.progress(wrap(startProgress + distance / totalWidth));
    };

    draggable = Draggable.create(proxy, {
      trigger: container,
      type: dragType,
      dragClickables: true,
      minimumMovement: 4,
      inertia: true,
      overshootTolerance: 0,

      onPressInit() {
        config.onPress?.();

        gsap.killTweensOf(timeline);
        timeline.pause();

        startProgress = timeline.progress();

        gsap.set(
          proxy,
          verticalDrag ? { y: -startProgress * totalWidth } : { x: -startProgress * totalWidth },
        );
      },

      onDrag: align,
      onThrowUpdate: align,

      onRelease() {
        config.onRelease?.();
      },

      onThrowComplete() {
        config.onThrowComplete?.();
      },
    })[0];

    timeline.draggable = draggable;
  }

  timeline.destroy = () => {
    draggable?.kill();
    timeline.kill();

    gsap.set(items, {
      clearProps: "x,xPercent",
    });
  };

  return timeline;
}
