"use client";

import SafeImage from "@/components/shared/SafeImage";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Builder } from "@/types";
import AfricaOutline from "@/components/shared/map/AfricaOutline";
import {
  buildStaticNodes,
  type RadarNode,
} from "@/components/builders/hero/spawn/model/radarSpawn";
import useRadarSpawns from "@/components/builders/hero/spawn/useRadarSpawns";

const SWEEP_DURATION_SECONDS = 11;
const NODE_ENTRANCE_SECONDS = 0.45;
const PING_DURATION_SECONDS = 1.8;
const PING_SCALE = 2.2;
const EASE = [0.16, 1, 0.3, 1] as const;

interface RadarScopeProps {
  builders: Builder[];
}

export default function RadarScope({ builders }: RadarScopeProps) {
  const shouldReduceMotion = useReducedMotion();
  const spawnedNodes = useRadarSpawns(builders, !shouldReduceMotion);
  const nodes = shouldReduceMotion ? buildStaticNodes(builders) : spawnedNodes;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative aspect-[612/792] h-full">
          <AfricaOutline />
          <AnimatePresence>
            {nodes.map((node) => (
              <RadarNodeMarker
                key={node.key}
                node={node}
                isStatic={Boolean(shouldReduceMotion)}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 rounded-full border border-tsl-dark-grey/70" />
      <div className="pointer-events-none absolute inset-[14%] rounded-full border border-tsl-dark-grey/60" />
      <div className="pointer-events-none absolute inset-[30%] rounded-full border border-tsl-dark-grey/50" />
      <div className="pointer-events-none absolute inset-[46%] rounded-full border border-tsl-dark-grey/40" />

      <div className="pointer-events-none absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-tsl-dark-grey/40" />
      <div className="pointer-events-none absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-tsl-dark-grey/40" />

      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
        transition={{
          duration: SWEEP_DURATION_SECONDS,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        <div className="absolute left-1/2 top-0 h-1/2 w-px origin-bottom -translate-x-1/2 bg-tsl-blue/70" />
      </motion.div>

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-tsl-blue" />

      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#0A0F18] px-3 py-1 font-sans text-xs font-medium text-white/70">
        Live radar
      </span>
      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#0A0F18] px-3 py-1 font-sans text-xs font-medium text-white/70">
        {builders.length} signals
      </span>
    </div>
  );
}

interface RadarNodeMarkerProps {
  node: RadarNode;
  isStatic: boolean;
}

function RadarNodeMarker({ node, isStatic }: RadarNodeMarkerProps) {
  const { builder } = node;

  return (
    <motion.div
      className="absolute z-10"
      style={{
        top: `${node.top}%`,
        left: `${node.left}%`,
        x: "-50%",
        y: "-50%",
      }}
      initial={{ opacity: 0, scale: isStatic ? 1 : 0 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0 }}
      transition={{ duration: NODE_ENTRANCE_SECONDS, ease: EASE }}
    >
      {!isStatic && (
        <motion.span
          className="pointer-events-none absolute inset-0 rounded-full border border-tsl-blue"
          initial={{ scale: 1, opacity: 0.65 }}
          animate={{ scale: PING_SCALE, opacity: 0 }}
          transition={{
            duration: PING_DURATION_SECONDS,
            ease: "easeOut",
          }}
        />
      )}

      <Link
        href={`/builders/${builder.username}`}
        aria-label={`${builder.displayName}, ${
          builder.city ?? builder.country
        }`}
        className="group relative block"
      >
        <span className="relative block h-10 w-10 overflow-hidden rounded-full border border-tsl-dark-grey bg-tsl-surface transition-all duration-300 group-hover:scale-110 group-hover:border-tsl-blue">
          <SafeImage
            src={builder.avatarUrl}
            alt=""
            fill
            unoptimized
            sizes="40px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </span>

        {builder.featured && (
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-tsl-blue ring-2 ring-tsl-black" />
        )}

        <span className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0A0F18] px-3 py-1 font-sans text-xs font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {builder.displayName}
        </span>
      </Link>
    </motion.div>
  );
}
