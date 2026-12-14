import { forwardRef, useState } from "react";
import { toCloudinaryOptimized } from "../lib/api";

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
    ...rest
  },
  ref,
) {
  const [failed, setFailed] = useState(false);
  const activeSrc = failed || !src ? fallbackSrc : src;

  const isCloudinary = activeSrc.includes("res.cloudinary.com");
  const isLocalAsset =
    activeSrc.startsWith("/assets/") && /\.(png|jpe?g|webp)$/i.test(activeSrc);

  const avifSrc = isCloudinary
    ? toCloudinaryOptimized(activeSrc, { format: "avif" })
    : isLocalAsset
      ? activeSrc.replace(/\.(png|jpe?g|webp)$/i, ".avif")
      : null;

  const webpSrc = isCloudinary
    ? toCloudinaryOptimized(activeSrc, { format: "webp" })
    : isLocalAsset
      ? activeSrc.replace(/\.(png|jpe?g|webp)$/i, ".webp")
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