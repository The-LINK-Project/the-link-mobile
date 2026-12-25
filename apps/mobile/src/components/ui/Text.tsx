import { createContext, useContext } from "react";
import { StyleSheet, Text as RNText, type TextProps } from "react-native";

import { plainText, useWordSpans } from "@/components/translate/wordSpans";
import { isTallScript, naturalLineHeight } from "@/lib/tallScript";
import { colors, fontFamily, fontSize } from "@/lib/theme";

type Variant =
    "display" | "title" | "heading" | "subheading" | "body" | "bodyStrong" | "caption" | "label";

type Props = TextProps & {
    variant?: Variant;
    color?: string;
    center?: boolean;
    /**
     * Pass false for anything that is the learner's own: their name, email
     * address or username. A held word is sent off to be translated together
     * with the sentence around it, and personal details must never be in that
     * sentence. Text marked this way cannot be held at all.
     */
    translatable?: boolean;
};

/**
 * Also tells the translation bubble how far to stand off from a held word.
 * The label has no line height of its own; 16 is what its 12pt type sets to.
 */
const LINE_HEIGHT: Record<Variant, number> = {
    display: 40,
    title: 34,
    heading: 28,
    subheading: 24,
    body: 24,
    bodyStrong: 24,
    caption: 20,
    label: 16,
};

/**
 * Whether the text this text is nested in is in a tall script. The English
 * words inside a tutor's Burmese line are a `Text` each, and one of them with a
 * fixed line height would squash the whole line again.
 */
const InsideTallText = createContext(false);

// This is the only place the app draws text, which is what lets a learner hold
// any English word on any screen: the words are made holdable here, once, and
// no screen has to know. See `useWordSpans` for when it does nothing at all.
export function Text({
    variant = "body",
    color,
    center,
    style,
    translatable = true,
    children,
    ...rest
}: Props) {
    const own = plainText(children);
    const inside = useContext(InsideTallText);
    const tall = isTallScript(own) || inside;
    const content = useWordSpans(
        children,
        translatable,
        tall ? naturalLineHeight(own, styles[variant].fontSize) : LINE_HEIGHT[variant],
    );
    const text = (
        <RNText
            // Respect system font scaling but cap it so buttons and badges
            // don't overflow at the largest accessibility sizes
            maxFontSizeMultiplier={1.4}
            {...rest}
            style={[
                styles.base,
                styles[variant],
                color ? { color } : null,
                center ? styles.center : null,
                style,
                // Last, so that it also undoes what `style` sets.
                tall ? styles.tall : null,
            ]}
        >
            {content}
        </RNText>
    );
    return tall && !inside ? <InsideTallText value={true}>{text}</InsideTallText> : text;
}

const styles = StyleSheet.create({
    base: { fontFamily, color: colors.foreground },
    center: { textAlign: "center" },
    // Spacing the letters out would break the line that joins Bengali ones.
    tall: { lineHeight: undefined, letterSpacing: 0 },
    display: {
        fontSize: fontSize.display,
        fontWeight: "800",
        lineHeight: LINE_HEIGHT.display,
        color: colors.ink,
    },
    title: {
        fontSize: fontSize.xxl,
        fontWeight: "800",
        lineHeight: LINE_HEIGHT.title,
        color: colors.ink,
    },
    heading: {
        fontSize: fontSize.xl,
        fontWeight: "800",
        lineHeight: LINE_HEIGHT.heading,
        color: colors.ink,
    },
    subheading: {
        fontSize: fontSize.lg,
        fontWeight: "700",
        lineHeight: LINE_HEIGHT.subheading,
        color: colors.ink,
    },
    body: { fontSize: fontSize.md, lineHeight: LINE_HEIGHT.body },
    bodyStrong: { fontSize: fontSize.md, fontWeight: "600", lineHeight: LINE_HEIGHT.bodyStrong },
    caption: { fontSize: fontSize.sm, lineHeight: LINE_HEIGHT.caption, color: colors.muted },
    label: {
        fontSize: fontSize.xs,
        fontWeight: "700",
        letterSpacing: 1,
        textTransform: "uppercase",
        color: colors.muted,
    },
});
