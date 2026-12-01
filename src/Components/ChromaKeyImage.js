import React, { useEffect, useRef } from "react";

/**
 * Renders an image with a chroma-key green background keyed out to transparency
 * on an offscreen/display canvas so it composites cleanly over the hero scene.
 */
const ChromaKeyImage = React.forwardRef(function ChromaKeyImage(
  { src, alt, className = "", style },
  ref
) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      if (cancelled || !canvasRef.current) return;
      const canvas = canvasRef.current;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = frame.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const maxRB = r > b ? r : b;
        const greenness = g - maxRB;

        if (greenness > 22 && g > r * 1.12 && g > b * 1.12) {
          if (greenness > 58) {
            data[i + 3] = 0;
          } else {
            const t = (greenness - 22) / 36;
            data[i + 3] = Math.round(data[i + 3] * (1 - t));
            // Suppress green edge spill on semi-transparent boundary pixels
            data[i + 1] = maxRB;
          }
        }
      }

      ctx.putImageData(frame, 0, 0);
    };

    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <canvas
      ref={(node) => {
        canvasRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      role="img"
      aria-label={alt}
      className={className}
      style={style}
    />
  );
});

export default ChromaKeyImage;
