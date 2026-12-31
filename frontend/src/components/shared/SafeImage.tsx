import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

type SafeImageProps = Omit<ImageProps, "src" | "alt"> & {
  src?: string | null;
  alt: string;
  fallbackLabel?: string;
  fallbackClassName?: string;
};

export default function SafeImage({ src, alt, fallbackLabel, fallbackClassName, className, fill, ...props }: SafeImageProps) {
  const url = typeof src === "string" ? src.trim() : "";
  if (!url) {
    const label = (fallbackLabel || alt || "The Startup Lens").trim();
    const initials = label.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "TSL";
    return (
      <span
        role="img"
        aria-label={alt || label}
        className={cn(
          "flex items-center justify-center bg-[#12202F] px-4 text-center font-display font-semibold text-sky-100",
          fill ? "absolute inset-0 h-full w-full" : "min-h-full min-w-full",
          className,
          fallbackClassName,
        )}
      >
        <span className="line-clamp-3">{label.length > 24 ? label : initials}</span>
      </span>
    );
  }
  const { unoptimized: _ignoredUnoptimized, sizes, quality, loading, priority, ...rest } = props;
  void _ignoredUnoptimized;
  const isSvgOrData = url.startsWith("data:") || url.startsWith("blob:") || /\.svg(\?|#|$)/i.test(url);
  let remoteAllowed = url.startsWith("/");
  if (!remoteAllowed) {
    try {
      const host = new URL(url).hostname;
      remoteAllowed = ["images.unsplash.com", "plus.unsplash.com", "images.pexels.com", "firebasestorage.googleapis.com", "i.ytimg.com", "lh3.googleusercontent.com"].includes(host) || host.endsWith(".onrender.com");
    } catch { remoteAllowed = false; }
  }
  return (
    <Image
      {...rest}
      src={url}
      alt={alt}
      fill={fill}
      className={className}
      unoptimized={isSvgOrData || !remoteAllowed ? true : false}
      sizes={sizes ?? (fill ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 640px" : undefined)}
      quality={quality ?? 70}
      priority={priority}
      loading={priority ? undefined : loading ?? "lazy"}
    />
  );
}
