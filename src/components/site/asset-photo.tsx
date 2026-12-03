import { useEffect, useState } from "react";
import type { PhotoName } from "@/content/images";
import { cn } from "@/lib/utils";
import { Photo } from "./ui";

interface AssetPhotoProps {
  /** A Lovable asset (src/assets/*.asset.json). It only exists on the deployed Lovable site. */
  asset: { url: string };
  alt: string;
  /** Shown until the asset loads, and always when running locally. */
  fallback: PhotoName;
  className?: string;
}

export function AssetPhoto({ asset, alt, fallback, className }: AssetPhotoProps) {
  const [found, setFound] = useState(false);
  useEffect(() => {
    if (/^(localhost|127\.|\[::1\])/.test(location.hostname)) return;
    const img = new Image();
    img.onload = () => setFound(true);
    img.src = asset.url;
    return () => {
      img.onload = null;
    };
  }, [asset.url]);
  if (!found) return <Photo name={fallback} className={className ?? ""} />;
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <img src={asset.url} alt={alt} className="absolute inset-0 size-full object-cover" />
    </div>
  );
}
