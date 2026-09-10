"use client";

import * as React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

export interface FolderCardProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onAnimationStart" | "onDragStart" | "onDragEnd" | "onDrag"
> {
  title?: string;
  subtitle?: string;
  count?: React.ReactNode;
  countLabel?: string;
  meta?: string;
  cover?: string;
  coverAlt?: string;
  interactive?: boolean;
}

const FOLDER_PATH =
  "M-2,151 a16,16 0 0 1 16,-16 h247 " +
  "c26.6,0 59.3,59 76,59 " +
  "h149 a32,32 0 0 1 32,32 v368 " +
  "a32,32 0 0 1 -32,32 h-456 a32,32 0 0 1 -32,-32 Z";

const AURORA_GRADIENT = [
  "radial-gradient(58% 76% at 76% 114%, rgba(246,238,255,.8) 0%, rgba(208,154,255,.42) 34%, rgba(0,0,0,0) 72%)",
  "radial-gradient(105% 95% at 28% 136%, rgba(167,90,247,.72) 0%, rgba(109,40,217,.38) 46%, rgba(0,0,0,0) 80%)",
  "linear-gradient(172deg, #140726 0%, #29104f 40%, #4a1c8f 74%, #6d28d9 100%)",
].join(",");

const FONT_STACK =
  '"Poppins", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const LIGHT_TOKENS = [
  "[--folder-card-bezel:#f3f3ea]",
  "[--folder-card-surface:#f3f3ea]",
  "[--folder-card-panel-from:#f3f3ea]",
  "[--folder-card-panel-to:#f3f3ea]",
  "[--folder-card-title:#000000]",
  "[--folder-card-subtitle:#6e6e6a]",
].join(" ");

const DARK_TOKENS = [
  "dark:[--folder-card-bezel:#000000]",
  "dark:[--folder-card-surface:#151515]",
  "dark:[--folder-card-panel-from:#242424]",
  "dark:[--folder-card-panel-to:#151515]",
  "dark:[--folder-card-title:#ffffff]",
  "dark:[--folder-card-subtitle:#8b8b8b]",
].join(" ");

const SPRING = { type: "spring", stiffness: 260, damping: 26, mass: 0.9 } as const;
const cardVariants: Variants = { rest: { y: 0 }, hover: { y: -8 }, tap: { y: -4, scale: 0.99 } };
const panelVariants: Variants = { rest: { y: "0%" }, hover: { y: "8%" } };
const coverVariants: Variants = { rest: { scale: 1 }, hover: { scale: 1.07 } };

export const FolderCard = React.forwardRef<HTMLDivElement, FolderCardProps>(
  function FolderCard(
    {
      title = "Brand kit",
      subtitle = "Logos & Typography",
      count = "18",
      countLabel = "Files",
      meta = "240 Assets",
      cover,
      coverAlt = "",
      interactive = true,
      className,
      style,
      ...props
    },
    ref,
  ) {
    const gradientId = React.useId();
    const reduceMotion = useReducedMotion();
    const animate = interactive && !reduceMotion;

    return (
      <motion.div
        ref={ref}
        initial="rest"
        animate="rest"
        whileHover={animate ? "hover" : undefined}
        whileTap={animate ? "tap" : undefined}
        transition={SPRING}
        variants={animate ? cardVariants : undefined}
        style={{ "--folder-card-font": FONT_STACK, fontFamily: "var(--folder-card-font)", ...style } as React.CSSProperties}
        className={cn("w-[360px] max-w-full select-none [container-type:inline-size]", LIGHT_TOKENS, DARK_TOKENS, className)}
        {...props}
      >
        <div className="relative box-border aspect-[544/522] w-full rounded-[8.46cqw] bg-[var(--folder-card-bezel)] p-[2.57cqw] shadow-[0_2cqw_5cqw_-2cqw_rgb(0_0_0/.5)]">
          <div className="relative h-full w-full overflow-hidden rounded-[5.88cqw] bg-[var(--folder-card-surface)]">
            <div className="absolute left-px right-px top-0 h-[54%] overflow-hidden">
              <motion.div variants={animate ? coverVariants : undefined} transition={SPRING} className="h-full w-full origin-bottom">
                {cover ? <img src={cover} alt={coverAlt} draggable={false} className="h-full w-full object-cover" /> : <div aria-hidden style={{ background: AURORA_GRADIENT }} className="h-full w-full" />}
              </motion.div>
            </div>
            <div className="absolute -left-px -right-px inset-y-0 overflow-hidden">
              <motion.div variants={animate ? panelVariants : undefined} transition={SPRING} className="absolute inset-0">
                <svg aria-hidden viewBox="0 0 516 494" preserveAspectRatio="none" className="absolute inset-0 block h-full w-full">
                  <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--folder-card-panel-from)" /><stop offset="1" stopColor="var(--folder-card-panel-to)" /></linearGradient></defs>
                  <path d={FOLDER_PATH} fill={`url(#${gradientId})`} stroke={`url(#${gradientId})`} strokeWidth="2" />
                </svg>
                <div className="absolute left-[4.78cqw] top-[29cqw] leading-none">
                  <h3 className="m-0 line-clamp-2 text-[4.25cqw] font-semibold tracking-[0.005em] text-[var(--folder-card-title)]">{title}</h3>
                  <p className="mt-[2.15cqw] truncate text-[4.4cqw] font-normal tracking-[0.005em] text-[var(--folder-card-subtitle)]">{subtitle}</p>
                </div>
              </motion.div>
            </div>
            <div className="absolute inset-x-[4.78cqw] bottom-[4.3cqw] flex items-baseline justify-between gap-2 leading-none text-[var(--folder-card-title)]">
              <p className="m-0 min-w-0"><span className="text-[7.5cqw] font-semibold tracking-[-0.01em]">{count}</span><span className="ml-[1.6cqw] text-[4.2cqw] font-normal text-[var(--folder-card-subtitle)]">{countLabel}</span></p>
              <p className="m-0 shrink-0 text-[4.2cqw] font-semibold">{meta}</p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  },
);

FolderCard.displayName = "FolderCard";
export default FolderCard;
export { FolderCard as Component };
