/**
 * The public address of the site. Set NEXT_PUBLIC_SITE_URL for a custom
 * domain; on Vercel the production URL is picked up automatically.
 */
const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (fromVercel ? `https://${fromVercel}` : "http://localhost:3000")
).replace(/\/$/, "");
