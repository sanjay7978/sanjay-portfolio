"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { identity, ui } from "@/data/content";
import { hasWebGL, writeMode } from "@/lib/mode";
import { sceneIndex } from "@/lib/ranges";
import { scrollState, useApp } from "@/lib/store";

function ModeToggle() {
  const mode = useApp((s) => s.mode);
  const toggle = () => {
    const next = mode === "universe" ? "plain" : "universe";
    if (next === "universe" && !hasWebGL()) return;
    writeMode(next);
    const app = useApp.getState();
    app.finishLoader();
    app.setMode(next);
    window.scrollTo(0, 0);
  };
  return (
    <button type="button" className="mode-toggle label" onClick={toggle}>
      <span className="uni-only">{ui.toPlain}</span>
      <span className="plain-only webgl-only">{ui.toUniverse}</span>
    </button>
  );
}

/** Sound is off until asked for. The label says what a click will do. */
function SoundToggle() {
  const on = useApp((s) => s.sound);
  const setSound = useApp((s) => s.setSound);
  return (
    <button
      type="button"
      className="sound-toggle label uni-only"
      aria-pressed={on}
      onClick={() => setSound(!on)}
    >
      <span className="sound-bars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>{on ? ui.soundOn : ui.soundOff}</span>
    </button>
  );
}

/** Corner read-outs. Every value is real: scroll progress, scene, IST time. */
function Readouts() {
  const scene = useApp((s) => s.activeScene);
  const progressRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let last = -1;
    const tick = () => {
      const value = Math.round(scrollState.progress * 100);
      if (value === last || !progressRef.current) return;
      last = value;
      progressRef.current.textContent = (value / 100).toFixed(2);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
    const write = () => {
      if (timeRef.current) timeRef.current.textContent = format.format(new Date());
    };
    write();
    const id = window.setInterval(write, 15000);
    return () => window.clearInterval(id);
  }, []);

  const index = String(sceneIndex(scene) + 1).padStart(2, "0");
  return (
    <div className="readouts uni-only" aria-hidden="true">
      <p className="label readout-left">
        SCENE_{index} {"// "}
        {ui.sceneLabels[scene]}
        <br />
        SCROLL <span ref={progressRef}>0.00</span>
      </p>
      <p className="label readout-right">
        {ui.coords}
        <br />
        {ui.timezoneLabel} <span ref={timeRef}>--:--</span>
      </p>
    </div>
  );
}

export function Chrome() {
  return (
    <>
      {/* "/#projects" so it also works from a project page or the 404 page. */}
      <Link className="skip-link label" href="/#projects">
        {ui.skipToProjects}
      </Link>
      <header className="chrome">
        <Link className="wordmark label" href="/#top">
          {identity.name}
        </Link>
        <div className="chrome-actions">
          <SoundToggle />
          <ModeToggle />
        </div>
      </header>
      <Readouts />
    </>
  );
}
