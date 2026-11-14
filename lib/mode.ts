import type { Mode } from "./store";

export const MODE_KEY = "mode";

/**
 * Runs in <head> before first paint. The server renders plain mode (works
 * with no JS and no WebGL); this upgrades to the universe when the browser
 * can run it and the visitor has not opted out.
 */
export const modeBootScript = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search).get("mode"),s=null,gl=false;try{s=localStorage.getItem("${MODE_KEY}")}catch(e){}try{gl=!!document.createElement("canvas").getContext("webgl2")}catch(e){}d.dataset.webgl=gl?"1":"0";var plain=!gl||q==="plain"||(q!=="universe"&&s==="plain");d.dataset.mode=plain?"plain":"universe";if(!plain&&location.pathname.indexOf("/projects/")!==0)d.dataset.loading="1"}catch(e){}})()`;

export function readMode(): Mode {
  return document.documentElement.dataset.mode === "universe" ? "universe" : "plain";
}

export function hasWebGL(): boolean {
  return document.documentElement.dataset.webgl === "1";
}

export function writeMode(mode: Mode) {
  const root = document.documentElement;
  root.dataset.mode = mode;
  delete root.dataset.loading;
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    // private browsing: the choice just lasts for this page view
  }
}
