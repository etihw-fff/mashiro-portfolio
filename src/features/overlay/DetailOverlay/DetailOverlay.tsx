"use client";

import { useEffect, useId, useRef } from "react";

type DetailOverlayProps = {
  title: string;
  url?: string;
  handleBack: () => void;
};

export function DetailOverlay({ title, url, handleBack }: DetailOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previouslyFocused = document.activeElement;
    dialog.showModal();

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, []);

  const closeOverlay = () => {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
    handleBack();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        closeOverlay();
      }}
      className="fixed inset-0 z-50 m-0 h-dvh max-h-none w-dvw max-w-none border-0 bg-[#0f0f0f] p-0 text-white select-none"
    >
      <div className="flex size-full flex-col items-center justify-center">
        {url ? (
          <a
            id={titleId}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={0}
            data-gallery-focus-target
            className="w-fit cursor-pointer text-[1em] underline focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {title}
          </a>
        ) : (
          <span className="w-fit cursor-pointer text-[1em] focus-visible:outline-2 focus-visible:outline-offset-4">
            {title}
          </span>
        )}

        <button
          type="button"
          tabIndex={0}
          data-gallery-focus-target
          onClick={closeOverlay}
          className="mt-3 w-fit cursor-pointer text-[1em] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          [back]
        </button>
      </div>
    </dialog>
  );
}
