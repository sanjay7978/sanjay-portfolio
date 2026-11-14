// Palette A "Ember" (approved 2026-11-14). The only place colours are defined.
// CSS reads these through the custom properties set on <html> in app/layout.tsx.

export const palette = {
  base: "#05060A",
  navy: "#0A1020",
  text: "#EDEBE6",
  muted: "#8A8F9C",
  accent: "#FF5A1F",
  glow: "#FFF1E0",
  line: "rgba(237, 235, 230, 0.14)",
} as const;

export const paletteCssVars: Record<string, string> = {
  "--c-base": palette.base,
  "--c-navy": palette.navy,
  "--c-text": palette.text,
  "--c-muted": palette.muted,
  "--c-accent": palette.accent,
  "--c-glow": palette.glow,
  "--c-line": palette.line,
};
