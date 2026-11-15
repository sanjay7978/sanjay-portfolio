import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { identity, ui } from "@/data/content";
import { palette } from "@/lib/tokens";

export const alt = ui.og.alt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

/** The share card: the name, the role and the orb mark. Nothing else. */
export default async function OpenGraphImage() {
  const [semibold, medium] = await Promise.all([font("ClashDisplay-Semibold.otf"), font("ClashDisplay-Medium.otf")]);
  const label = { fontSize: 22, letterSpacing: 4, color: palette.muted, textTransform: "uppercase" } as const;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: palette.base,
          color: palette.text,
          fontFamily: "Clash",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={label}>{ui.coords}</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 76,
              height: 76,
              borderRadius: 38,
              border: `2px solid ${palette.text}`,
            }}
          >
            <div style={{ width: 22, height: 22, borderRadius: 11, background: palette.accent }} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              gap: 44,
              fontSize: 204,
              fontWeight: 600,
              lineHeight: 0.86,
              letterSpacing: -4,
              textTransform: "uppercase",
            }}
          >
            {identity.name.split(" ").map((word) => (
              <span key={word}>{word}</span>
            ))}
          </div>
          <div style={{ ...label, marginTop: 36 }}>{identity.role}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Clash", data: semibold, weight: 600, style: "normal" },
        { name: "Clash", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
