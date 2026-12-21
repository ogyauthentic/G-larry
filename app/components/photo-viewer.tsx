"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

export type ViewerImage = {
  id?: string;
  src: string;
  title: string;
  alt?: string;
};

type LoadStatus = "loading" | "loaded" | "error";

export function PhotoViewer({
  images,
  index,
  onIndexChange,
  onClose,
  label = "Photo viewer",
}: {
  images: ViewerImage[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  label?: string;
}) {
  const current = index === null ? null : images[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [loadState, setLoadState] = useState<{ src: string; status: LoadStatus } | null>(null);
  const status: LoadStatus = current && loadState?.src === current.src ? loadState.status : "loading";

  useEffect(() => {
    if (index === null) return;
    closeRef.current?.focus();

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "ArrowRight") onIndexChange((index + 1) % images.length);
      if (event.key === "ArrowLeft") onIndexChange((index - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [index, images.length, onClose, onIndexChange]);

  function go(step: number) {
    if (index === null) return;
    onIndexChange((index + step + images.length) % images.length);
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {current && (
          <motion.div
            className="photo-viewer"
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          >
            <button ref={closeRef} className="photo-viewer__close" onClick={onClose}>
              <X aria-hidden /> Close
            </button>

            {images.length > 1 && (
              <>
                <button
                  className="photo-viewer__nav photo-viewer__nav--prev"
                  aria-label="Previous photograph"
                  onClick={(event) => {
                    event.stopPropagation();
                    go(-1);
                  }}
                >
                  <ArrowLeft aria-hidden />
                </button>
                <button
                  className="photo-viewer__nav photo-viewer__nav--next"
                  aria-label="Next photograph"
                  onClick={(event) => {
                    event.stopPropagation();
                    go(1);
                  }}
                >
                  <ArrowRight aria-hidden />
                </button>
              </>
            )}

            <div
              className="photo-viewer__stage"
              onClick={onClose}
              onTouchStart={(event) => {
                const point = event.touches[0];
                touch.current = { x: point.clientX, y: point.clientY };
              }}
              onTouchEnd={(event) => {
                const start = touch.current;
                touch.current = null;
                if (!start) return;
                const point = event.changedTouches[0];
                const dx = point.clientX - start.x;
                const dy = point.clientY - start.y;
                if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
              }}
            >
              {status !== "loaded" && (
                <span className="photo-viewer__status" role="status">
                  {status === "loading" ? "Loading photograph" : "Photograph unavailable"}
                </span>
              )}
              <motion.img
                key={current.id ?? current.src}
                className="photo-viewer__image"
                src={current.src}
                alt={current.alt ?? current.title}
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: status === "loaded" ? 1 : 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                onClick={(event) => event.stopPropagation()}
                onLoad={() => setLoadState({ src: current.src, status: "loaded" })}
                onError={() => setLoadState({ src: current.src, status: "error" })}
              />
            </div>

            <div className="photo-viewer__meta" onClick={(event) => event.stopPropagation()}>
              <span>{current.title}</span>
              <span aria-live="polite">
                {String((index ?? 0) + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
