import { forwardRef, useEffect, useState } from "react";
import { toCloudinaryOptimized } from "../lib/api";

function getNameInitials(rawName) {
  if (!rawName || typeof rawName !== "string") return "";
  const cleaned = rawName
    .replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, "")
    .replace(/[^a-zA-Z\s]/g, " ")
    .trim();
  if (!cleaned) return "";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const OptimizedImage = forwardRef(function OptimizedImage(
  {
    src,
    alt = "",
    width,
    height,
    className,
    style,
    loading,
    priority = false,
    sizes = "(max-width: 768px) 100vw, 800px",
    fallbackSrc = "/assets/Table-discussion.png",
    fallbackText = "",
    ...rest
  },
  ref,
) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = getNameInitials(fallbackText);
  const showInitials = (failed || !src) && Boolean(initials);

  if (showInitials) {
    return (
      <div
        ref={ref}
        role="img"
        aria-label={alt || fallbackText}
        className={className}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #071936 0%, #0f294a 100%)",
          color: "#fbbf24",
          fontWeight: 800,
          fontSize: "2rem",
          letterSpacing: "0.06em",
          borderRadius: "12px",
          border: "2px solid rgba(251, 191, 36, 0.35)",
          userSelect: "none",
          aspectRatio: "1 / 1",
          minHeight: "140px",
          ...style,
        }}
        {...rest}>
        {initials}
      </div>
    );
  }

  const activeSrc = failed || !src ? fallbackSrc : src;
  const isCloudinary = activeSrc.includes("res.cloudinary.com");

  const avifSrc = isCloudinary
    ? toCloudinaryOptimized(activeSrc, { format: "avif" })
    : null;

  const webpSrc = isCloudinary
    ? toCloudinaryOptimized(activeSrc, { format: "webp" })
    : null;

  const resolvedLoading = loading ?? (priority ? "eager" : "lazy");

  return (
    <picture>
      {avifSrc && <source srcSet={avifSrc} sizes={sizes} type="image/avif" />}
      {webpSrc && <source srcSet={webpSrc} sizes={sizes} type="image/webp" />}
      <img
        ref={ref}
        src={activeSrc}
        alt={alt}
        width={width}
        height={height}
        className={className}
        style={style}
        loading={resolvedLoading}
        fetchPriority={priority ? "high" : "low"}
        decoding="async"
        onError={() => {
          if (!failed) setFailed(true);
        }}
        {...rest}
      />
    </picture>
  );
});

export default OptimizedImage;
