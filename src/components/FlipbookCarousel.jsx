import { useCallback, useEffect, useRef, useState } from "react";
import "./FlipbookCarousel.css";

export default function FlipbookCarousel({
  slides = [],
  autoPlayMs = 4200,
  loop = true,
}) {
  const validSlides = Array.isArray(slides)
    ? slides.filter((s) => s && (s.src || s.image))
    : [];

  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipState, setFlipState] = useState(null);
  const timerRef = useRef(null);

  const count = validSlides.length;
  const safeIdx = count > 0 ? currentIdx % count : 0;

  const triggerFlip = useCallback(
    (direction) => {
      if (count <= 1 || flipState) return;
      const targetIdx =
        direction === "next"
          ? safeIdx + 1 < count
            ? safeIdx + 1
            : loop
              ? 0
              : safeIdx
          : safeIdx - 1 >= 0
            ? safeIdx - 1
            : loop
              ? count - 1
              : safeIdx;

      if (targetIdx === safeIdx) return;

      setFlipState({ direction, fromIdx: safeIdx, toIdx: targetIdx });
      setTimeout(() => {
        setCurrentIdx(targetIdx);
        setFlipState(null);
      }, 720);
    },
    [count, flipState, loop, safeIdx],
  );

  useEffect(() => {
    if (!autoPlayMs || count <= 1 || flipState) return;
    timerRef.current = setTimeout(() => {
      triggerFlip("next");
    }, autoPlayMs);
    return () => clearTimeout(timerRef.current);
  }, [autoPlayMs, count, flipState, triggerFlip]);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "ArrowRight") triggerFlip("next");
      if (e.key === "ArrowLeft") triggerFlip("prev");
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerFlip]);

  if (count === 0) return null;

  const currentSlide = validSlides[safeIdx];
  const currentUrl = currentSlide.src || currentSlide.image;
  const targetSlide = flipState ? validSlides[flipState.toIdx] : null;
  const targetUrl = targetSlide ? targetSlide.src || targetSlide.image : null;

  const leftBgUrl =
    flipState?.direction === "prev" && targetUrl ? targetUrl : currentUrl;
  const rightBgUrl =
    flipState?.direction === "next" && targetUrl ? targetUrl : currentUrl;

  return (
    <div className="fb-wrapper">
      <div className="fb-stage">
        <button
          type="button"
          className="fb-nav-btn fb-nav-btn--prev"
          aria-label="Previous spread"
          disabled={count <= 1 || Boolean(flipState) || (!loop && safeIdx === 0)}
          onClick={() => triggerFlip("prev")}>
          ‹
        </button>

        <div
          className="fb-book"
          role="region"
          aria-label="Department Photo Flipbook">
          <div
            className="fb-half fb-half--left"
            style={{ backgroundImage: `url("${leftBgUrl}")` }}
          />
          <div
            className="fb-half fb-half--right"
            style={{ backgroundImage: `url("${rightBgUrl}")` }}
          />

          {flipState && flipState.direction === "next" && (
            <div className="fb-leaf fb-leaf--next">
              <div
                className="fb-leaf-face fb-leaf-face--front-right"
                style={{ backgroundImage: `url("${currentUrl}")` }}
              />
              <div
                className="fb-leaf-face fb-leaf-face--back-left"
                style={{ backgroundImage: `url("${targetUrl}")` }}
              />
            </div>
          )}

          {flipState && flipState.direction === "prev" && (
            <div className="fb-leaf fb-leaf--prev">
              <div
                className="fb-leaf-face fb-leaf-face--front-left"
                style={{ backgroundImage: `url("${currentUrl}")` }}
              />
              <div
                className="fb-leaf-face fb-leaf-face--back-right"
                style={{ backgroundImage: `url("${targetUrl}")` }}
              />
            </div>
          )}

          <div className="fb-spine" aria-hidden="true" />
        </div>

        <button
          type="button"
          className="fb-nav-btn fb-nav-btn--next"
          aria-label="Next spread"
          disabled={
            count <= 1 || Boolean(flipState) || (!loop && safeIdx === count - 1)
          }
          onClick={() => triggerFlip("next")}>
          ›
        </button>
      </div>
    </div>
  );
}