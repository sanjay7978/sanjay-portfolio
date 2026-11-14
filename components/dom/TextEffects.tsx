"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ease, scramble } from "@/lib/motion";
import { useApp } from "@/lib/store";
import { useStageActive } from "./useStageActive";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/<>_#+=";

/**
 * Text that decodes from random characters when its stage comes up.
 * The real text is always in the DOM for screen readers and search engines;
 * with reduced motion or in plain mode it simply shows.
 */
export function Scramble({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const active = useStageActive(ref);
  const reducedMotion = useApp((s) => s.reducedMotion);

  useEffect(() => {
    const el = ref.current;
    if (!el || !active || reducedMotion) return;
    const letters = Array.from(text);
    // Each character settles left to right, with some randomness.
    const settle = letters.map((_, i) => (i / letters.length) * 0.7 + Math.random() * 0.3);
    const started = performance.now();
    let frame = 0;

    const tick = () => {
      const t = Math.min(1, (performance.now() - started) / (scramble.duration * 1000));
      if (frame++ % 2 === 0 || t >= 1) {
        let out = "";
        for (let i = 0; i < letters.length; i++) {
          const done = letters[i] === " " || t >= settle[i];
          out += done ? letters[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        el.textContent = out;
      }
      if (t >= 1) gsap.ticker.remove(tick);
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      el.textContent = text;
    };
  }, [active, reducedMotion, text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
    </>
  );
}

/** A number that counts up once its stage comes up. */
export function CountUp({ value, pad = 2 }: { value: number; pad?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const active = useStageActive(ref);
  const reducedMotion = useApp((s) => s.reducedMotion);
  const final = String(value).padStart(pad, "0");

  useEffect(() => {
    const el = ref.current;
    if (!el || !active || reducedMotion) return;
    const counter = { v: 0 };
    const tween = gsap.to(counter, {
      v: value,
      duration: scramble.count,
      ease: ease.reveal,
      onUpdate: () => {
        el.textContent = String(Math.round(counter.v)).padStart(pad, "0");
      },
    });
    return () => {
      tween.kill();
      el.textContent = final;
    };
  }, [active, reducedMotion, value, pad, final]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true">
        {final}
      </span>
    </>
  );
}
