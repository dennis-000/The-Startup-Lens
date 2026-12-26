import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { DiscoveryEntry } from "@/components/discovery/cards/model/discoveryEntries";

const ORDER_MIN_LENGTH = 2;
const TAG_LIMIT = 2;

interface DiscoveryCardProps {
  entry: DiscoveryEntry;
  index?: number;
  priority?: boolean;
}

export default function DiscoveryCard({
  entry,
  index,
  priority = false,
}: DiscoveryCardProps) {
  const order =
    typeof index === "number"
      ? String(index + 1).padStart(ORDER_MIN_LENGTH, "0")
      : null;

  return (
    <Link
      href={entry.href}
      className="group relative flex h-full flex-col overflow-hidden rounded-[28px] bg-tsl-surface-elevated transition-colors duration-300 hover:bg-[#111]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-tsl-surface">
        <SafeImage
          src={entry.imageUrl}
          alt={entry.title}
          fill
          priority={priority}
          unoptimized
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        <span className="absolute left-4 top-4 bg-tsl-blue px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] text-tsl-black">
          {entry.kind}
        </span>

        {order && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-tsl-black/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-tsl-white backdrop-blur-sm">
            <span className="h-1 w-1 rounded-full bg-tsl-blue" />
            {order}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <p className="text-[10px] uppercase tracking-[0.18em] text-tsl-grey">
          {entry.meta}
        </p>

        <h3 className="mt-3 font-display text-xl font-bold uppercase leading-[1.1] tracking-[-0.02em] text-tsl-white transition-colors duration-300 group-hover:text-tsl-blue sm:text-2xl">
          {entry.title}
        </h3>

        <p className="mt-2 text-[10px] uppercase leading-relaxed tracking-[0.14em] text-tsl-grey">
          {entry.subtitle}
        </p>

        <p className="mt-4 line-clamp-2 font-inter text-sm leading-relaxed text-tsl-white-soft/75">
          {entry.summary}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <div className="flex flex-wrap gap-2">
            {entry.tags.slice(0, TAG_LIMIT).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-tsl-grey"
              >
                {tag}
              </span>
            ))}
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-tsl-blue transition-colors group-hover:text-tsl-white">
            Open
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
