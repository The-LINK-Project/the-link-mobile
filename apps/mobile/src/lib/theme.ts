import { Platform } from "react-native";

// Design tokens lifted from the web app's globals.css (light theme). Keep
// these in sync with app/[locale]/globals.css so the app and site match.
export const colors = {
    background: "#fcfcfc",
    surface: "#ffffff",
    foreground: "#171717",
    muted: "#6b7280",
    mutedSurface: "#f3f4f6",
    border: "#dfdfdf",
    hairline: "#ececec",

    primary: "#72e3ad",
    // WCAG-checked (31 Aug 2026): primaryDark on white ≈ 5.3:1, onPrimary on
    // primary ≈ 7.8:1, warning on warningSoft ≈ 4.8:1 — all ≥ 4.5:1 for
    // small text. Don't lighten these without re-checking.
    primaryDark: "#1b7a50",
    primarySoft: "#e8faf1",
    onPrimary: "#0b3d27",

    accent: "#5ac7db",
    accentSoft: "#e6f7fa",

    success: "#15803d",
    successSoft: "#dcfce7",
    warning: "#946300",
    warningSoft: "#fef9c3",
    // Fills only (a bar, a dot), never text: yellow this bright cannot carry
    // small type on white. Words in yellow places use `warning`.
    warningFill: "#eab308",
    destructive: "#ca3214",
    destructiveSoft: "#fee2e2",

    // The keys and cards of the lesson kit, from the Home lesson cards: titles
    // in a warm near-black, a light key edge, links in blue. The website's
    // lesson screens use the same values (`--color-lesson-*` in globals.css).
    ink: "#3c3c3c",
    key: "#e5e5e5",
    keyLip: "#d4d4d4",
    keyText: "#8f8f8f",
    link: "#0b6fa4",
    primaryLip: "#3fbf86",

    white: "#ffffff",
} as const;

export const spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
} as const;

export const radius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 999,
} as const;

/**
 * Geist, as on the website. app.json builds its five weights into the app, so
 * `fontWeight` picks among them as usual. It has no Bengali, Tamil, Burmese or
 * other such letters: those come from the phone's own fonts. The web preview
 * has only the computer's fonts.
 */
export const fontFamily = Platform.select({
    web: "Geist, system-ui, sans-serif",
    default: "Geist",
});

export const fontSize = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    display: 34,
} as const;

export const shadow = {
    raised: {
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
    },
} as const;

/**
 * Below this height a phone (an iPhone SE is 667) has no room to spare, and an
 * exercise draws itself smaller so that its last row clears the footer.
 */
export const SHORT_SCREEN = 700;

/** Minimum touch target per Android accessibility guidance. */
export const TOUCH_TARGET = 48;

/**
 * Widest the app is drawn. On a tablet the screens sit in a centred column of
 * this width rather than stretching lines of text and buttons across the glass.
 */
export const CONTENT_MAX_WIDTH = 720;
