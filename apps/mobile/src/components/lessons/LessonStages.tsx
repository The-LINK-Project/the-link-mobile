import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, View } from "react-native";

import { Text } from "@/components/ui";
import { useFirstLanguageInterface } from "@/lib/firstLanguage/interfaceCopy";
import { colors, radius, spacing } from "@/lib/theme";

type StageState = "todo" | "current" | "done";

const PALETTE: Record<StageState, { bg: string; fg: string; border: string }> = {
    todo: { bg: colors.surface, fg: colors.muted, border: colors.border },
    current: { bg: colors.warningSoft, fg: colors.warning, border: colors.warningFill },
    done: { bg: colors.success, fg: colors.white, border: colors.success },
};

/**
 * The two stages of a lesson, side by side: the exercises, then the talk.
 *
 * Speaking used to be offered after the lesson as something extra, and a
 * learner could collect a tick without ever opening their mouth. Showing both
 * stages wherever the lesson is shown is what says the talk is part of it.
 */
export function LessonStages({ learn, speak }: { learn: StageState; speak: StageState }) {
    const t = useFirstLanguageInterface("lessons");
    return (
        // Read out by whatever holds it, which already says where the lesson stands.
        <View
            style={styles.row}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
        >
            <Stage state={learn} icon="book" label={t("stageLearn")} />
            <View style={[styles.link, learn === "done" && styles.linkDone]} />
            <Stage state={speak} icon="mic" label={t("stageSpeak")} />
        </View>
    );
}

function Stage({ state, icon, label }: { state: StageState; icon: "book" | "mic"; label: string }) {
    const palette = PALETTE[state];
    return (
        <View style={styles.stage}>
            <View
                style={[styles.dot, { backgroundColor: palette.bg, borderColor: palette.border }]}
            >
                <Ionicons
                    name={state === "done" ? "checkmark" : icon}
                    size={DOT * 0.55}
                    color={palette.fg}
                />
            </View>
            <Text
                variant="bodyStrong"
                color={state === "todo" ? colors.muted : colors.foreground}
                style={styles.label}
            >
                {label}
            </Text>
        </View>
    );
}

const DOT = 36;

const styles = StyleSheet.create({
    // One line, always: wrapped, the second stage sat under the first with
    // the link between them pointing at nothing. Long labels wrap inside.
    row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
    stage: { flexDirection: "row", alignItems: "center", gap: spacing.xs, flexShrink: 1 },
    dot: {
        width: DOT,
        height: DOT,
        borderRadius: radius.full,
        borderWidth: 1.5,
        alignItems: "center",
        justifyContent: "center",
    },
    label: { flexShrink: 1 },
    link: { width: 16, height: 2, borderRadius: 1, backgroundColor: colors.border },
    linkDone: { backgroundColor: colors.success },
});
