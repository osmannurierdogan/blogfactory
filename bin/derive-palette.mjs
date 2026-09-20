/**
 * Derives the full theme palette from the five colors the CLI asks for.
 *
 * BaseLayout.astro emits every shadcn token from brand.config.ts, so the config
 * needs values for surfaces, borders and muted text — not just primary/accent.
 * Asking for twelve hex codes at the prompt would be miserable, so the seven
 * extra tokens are computed here and written as literals the user can edit.
 *
 * Text-bearing colors (accent, mutedText) are nudged until they clear WCAG AA
 * (4.5:1) against background, surface AND panel — panel matters because footer
 * links sit on it.
 */

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function parseHex(value) {
  const match = String(value).trim().match(HEX);
  if (!match) throw new Error(`"${value}" is not a hex color (expected #rrggbb).`);
  const hex =
    match[1].length === 3
      ? match[1]
          .split('')
          .map((char) => char + char)
          .join('')
      : match[1];
  return [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16));
}

export function isHexColor(value) {
  return HEX.test(String(value).trim());
}

function toHex([r, g, b]) {
  const channel = (value) =>
    Math.max(0, Math.min(255, Math.round(value)))
      .toString(16)
      .padStart(2, '0');
  return `#${channel(r)}${channel(g)}${channel(b)}`.toUpperCase();
}

/** Linear blend; `amount` is how much of `to` ends up in the result. */
function mix(from, to, amount) {
  const a = parseHex(from);
  const b = parseHex(to);
  return toHex(a.map((channel, index) => channel + (b[index] - channel) * amount));
}

function relativeLuminance(color) {
  const [r, g, b] = parseHex(color).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a, b) {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * Walks `color` toward `towards` in small steps until it clears `target`
 * contrast on every surface it can land on. Returns `towards` if nothing does.
 */
function ensureContrast(color, surfaces, towards, target = 4.5) {
  for (let step = 0; step <= 50; step += 1) {
    const candidate = step === 0 ? color : mix(color, towards, step / 50);
    if (surfaces.every((surface) => contrastRatio(candidate, surface) >= target)) {
      return candidate;
    }
  }
  return towards;
}

/**
 * @param {{primary: string, secondary: string, accent: string, background: string, text: string}} seed
 */
export function derivePalette(seed) {
  const { background, text, accent } = seed;
  const isLightTheme = relativeLuminance(background) > 0.4;

  const surface = isLightTheme
    ? mix(background, '#FFFFFF', 0.6)
    : mix(background, '#FFFFFF', 0.06);
  const panel = isLightTheme ? mix(background, text, 0.06) : mix(background, '#FFFFFF', 0.09);
  const ink = isLightTheme ? mix(text, '#000000', 0.08) : mix(background, '#000000', 0.45);
  const border = mix(background, text, 0.12);
  const borderStrong = mix(background, text, 0.28);

  const textSurfaces = [background, surface, panel];
  const mutedText = ensureContrast(mix(text, background, 0.45), textSurfaces, text);
  const readableAccent = ensureContrast(accent, textSurfaces, text);
  const accentSoft = isLightTheme ? mix(accent, '#FFFFFF', 0.22) : mix(accent, '#000000', 0.18);

  return {
    ...seed,
    accent: readableAccent,
    surface,
    panel,
    ink,
    border,
    borderStrong,
    mutedText,
    accentSoft,
  };
}
