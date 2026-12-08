import { motion } from "motion/react";

const SCALLOP_PATH =
  "M50,3 C55.8,3 58.6,8.2 63.9,9.6 C69.3,11 74.5,7.4 78.7,11.3 C82.9,15.2 81.4,21.1 85.1,25.6 C88.8,30.1 94.8,30.5 96.3,36 C97.8,41.5 93.2,45.8 93.2,51.5 C93.2,57.2 97.8,61.5 96.3,67 C94.8,72.5 88.8,72.9 85.1,77.4 C81.4,81.9 82.9,87.8 78.7,91.7 C74.5,95.6 69.3,92 63.9,93.4 C58.6,94.8 55.8,97 50,97 C44.2,97 41.4,94.8 36.1,93.4 C30.7,92 25.5,95.6 21.3,91.7 C17.1,87.8 18.6,81.9 14.9,77.4 C11.2,72.9 5.2,72.5 3.7,67 C2.2,61.5 6.8,57.2 6.8,51.5 C6.8,45.8 2.2,41.5 3.7,36 C5.2,30.5 11.2,30.1 14.9,25.6 C18.6,21.1 17.1,15.2 21.3,11.3 C25.5,7.4 30.7,11 36.1,9.6 C41.4,8.2 44.2,3 50,3 Z";

export function ExpressiveBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle masked architectural dot matrix */}
      <div className="m3-dot-grid absolute inset-0 opacity-45" />

      {/* Top-right M3 Expressive cobalt-to-violet scalloped cookie shape */}
      <motion.svg
        viewBox="0 0 100 100"
        initial={{ rotate: 10, y: 0 }}
        animate={{ rotate: [10, 15, 10], y: [0, -10, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-24 -top-24 h-[340px] w-[340px] opacity-[0.08] sm:-right-20 sm:-top-20 sm:h-[460px] sm:w-[460px]"
      >
        <defs>
          <linearGradient id="m3-bg-scallop-top" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1a56eb" />
            <stop offset="100%" stopColor="#6d28d9" />
          </linearGradient>
        </defs>
        <path fill="url(#m3-bg-scallop-top)" d={SCALLOP_PATH} />
      </motion.svg>

      {/* Top-left soft concentric tonal ring + subtle orb */}
      <div className="absolute -left-24 top-16 h-[320px] w-[320px] rounded-full border border-[#1a56eb]/10 bg-linear-to-br from-[#dce6ff]/40 to-transparent sm:h-[420px] sm:w-[420px]" />
      <div className="absolute left-12 top-36 h-24 w-24 rounded-[32px] border border-[#6d28d9]/10 bg-white/30 rotate-12 hidden sm:block" />

      {/* Bottom-left M3 Expressive scalloped silhouette */}
      <motion.svg
        viewBox="0 0 100 100"
        initial={{ rotate: -14, y: 0 }}
        animate={{ rotate: [-14, -9, -14], y: [0, 8, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-28 -left-24 h-[300px] w-[300px] opacity-[0.07] sm:-bottom-24 sm:-left-16 sm:h-[380px] sm:w-[380px]"
      >
        <defs>
          <linearGradient id="m3-bg-scallop-bottom" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0b875b" />
            <stop offset="100%" stopColor="#1a56eb" />
          </linearGradient>
        </defs>
        <path fill="url(#m3-bg-scallop-bottom)" d={SCALLOP_PATH} />
      </motion.svg>

      {/* Bottom-right soft rounded diamond/squircle ring */}
      <div className="absolute -bottom-24 -right-16 h-[280px] w-[280px] rounded-[72px] border border-[#6d28d9]/12 bg-linear-to-tl from-[#ede9fe]/45 to-transparent rotate-12 sm:h-[340px] sm:w-[340px]" />
    </div>
  );
}
