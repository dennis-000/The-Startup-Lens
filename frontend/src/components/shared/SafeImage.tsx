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
  return <Image {...props} src={url} alt={alt} fill={fill} className={className} />;
}
