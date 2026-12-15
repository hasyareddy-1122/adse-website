import { forwardRef, useEffect, useState } from "react";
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

  useEffect(() => {
    setFailed(false);
  }, [src]);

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
