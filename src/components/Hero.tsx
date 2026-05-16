import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/src/lib/utils";

export function Hero() {
  const words = "How can I empower you today?".split(" ");

  return (
    <div className="flex flex-col items-center justify-center pt-32 pb-12 px-6">
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
        {words.map((word, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: i * 0.1,
              ease: [0.2, 0.65, 0.3, 0.9],
            }}
            className={cn(
              "text-4xl md:text-6xl font-light tracking-tight",
              word === "empower" ? "text-slate-900 font-semibold" : "text-slate-400"
            )}
          >
            {word}
          </motion.span>
        ))}
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
        className="mt-8 h-8 flex justify-center items-center"
      >
        <p className="text-indigo-600 font-mono text-lg border-r-2 border-indigo-600 pr-2 animate-[blink-caret_0.75s_step-end_infinite]">
          Analyzing data vectors... ready for input.
        </p>
      </motion.div>
    </div>
  );
}
