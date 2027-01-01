// The bundled typefaces (Settings → Appearance). Ten families ship with the
// app under src/fonts (SIL OFL; the notices are in app/ui/fonts/licenses)
// next to the platform's system font, and Inter is the default. Every window
// shares this module for the stacks. Vite also inlines it into each page's
// <head> at build time (see vite.config.ts): the last choice remembered on
// this machine applies before the page draws, so a window never flashes the
// system typeface — the app then confirms the choice from its settings.

export const DEFAULT_FONT = "inter";
const SYSTEM_FONT_TEXT = '"Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif';
const SYSTEM_FONT_DISPLAY = '"Segoe UI Variable Display", "Segoe UI", -apple-system, "SF Pro Display", "Inter", system-ui, sans-serif';
export const FONT_STACKS: Record<string, { text: string; display: string }> = {
  system: { text: SYSTEM_FONT_TEXT, display: SYSTEM_FONT_DISPLAY },
  manrope: { text: '"Manrope", "Segoe UI", sans-serif', display: '"Manrope", "Segoe UI", sans-serif' },
  "plus-jakarta-sans": { text: '"Plus Jakarta Sans", "Segoe UI", sans-serif', display: '"Plus Jakarta Sans", "Segoe UI", sans-serif' },
  "dm-sans": { text: '"DM Sans", "Segoe UI", sans-serif', display: '"DM Sans", "Segoe UI", sans-serif' },
  "nunito-sans": { text: '"Nunito Sans", "Segoe UI", sans-serif', display: '"Nunito Sans", "Segoe UI", sans-serif' },
  inter: { text: '"Inter", "Segoe UI", sans-serif', display: '"Inter", "Segoe UI", sans-serif' },
  outfit: { text: '"Outfit", "Segoe UI", sans-serif', display: '"Outfit", "Segoe UI", sans-serif' },
  urbanist: { text: '"Urbanist", "Segoe UI", sans-serif', display: '"Urbanist", "Segoe UI", sans-serif' },
  rubik: { text: '"Rubik", "Segoe UI", sans-serif', display: '"Rubik", "Segoe UI", sans-serif' },
  geist: { text: '"Geist", "Segoe UI", sans-serif', display: '"Geist", "Segoe UI", sans-serif' },
  "ibm-plex-sans": { text: '"IBM Plex Sans", "Segoe UI", sans-serif', display: '"IBM Plex Sans", "Segoe UI", sans-serif' },
};
const isFontKey = (v: unknown): v is string => typeof v === "string" && Object.hasOwn(FONT_STACKS, v);

// Applies one of the bundled keys ("system" or a family) to this window and
// remembers it for the next first paint. Anything else — missing, unknown,
// hand-edited — is the default, matching the backend's own tidy rule.
export function applyFontFamily(value?: string) {
  const key = isFontKey(value) ? value : DEFAULT_FONT;
  const chosen = FONT_STACKS[key];
  document.documentElement.style.setProperty("--font", chosen.text);
  document.documentElement.style.setProperty("--font-display", chosen.display);
  try { localStorage.setItem("font", key); } catch { /* not remembered, still applied */ }
}

// The inlined copy runs this before the page draws; an importing module runs
// it again, harmlessly, before the app confirms the choice from settings.
if (typeof document !== "undefined") {
  let remembered: string | null = null;
  try { remembered = localStorage.getItem("font"); } catch { /* storage can be unavailable; the default applies */ }
  applyFontFamily(remembered ?? undefined);
}
