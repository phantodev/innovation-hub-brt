import type { CSSProperties } from "react";

/** Checkerboard background for transparent logo previews. */
export const logoPreviewSurfaceStyle: CSSProperties = {
  backgroundColor: "#f9fafb",
  backgroundImage: `linear-gradient(45deg, #e5e7eb 25%, transparent 25%),
    linear-gradient(-45deg, #e5e7eb 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #e5e7eb 75%),
    linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)`,
  backgroundSize: "16px 16px",
  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
};
