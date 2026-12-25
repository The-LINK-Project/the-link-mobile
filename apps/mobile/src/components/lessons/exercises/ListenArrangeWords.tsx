import { StyleSheet, useWindowDimensions, View } from "react-native";

import { SpeakerButton } from "@/components/lessons/SpeakerButton";
import { useFirstLanguageInterface } from "@/lib/firstLanguage/interfaceCopy";
import { phraseById } from "@/lib/lessons/lookup";
import { useSpeech } from "@/lib/lessons/speech";
import type { ListenArrangeWordsExercise } from "@/lib/lessons/types";
import { SHORT_SCREEN, spacing } from "@/lib/theme";

import { SentenceTiles } from "./SentenceTiles";
import type { ExerciseProps } from "./shared";

/**
 * Hear a sentence, then build it from tiles.
 *
 * Nothing is written on screen before the answer, so this is listening
 * practice for a whole sentence. The sentence itself is only revealed by the
 * feedback footer, labelled as what was heard.
 */
export function ListenArrangeWords(props: ExerciseProps<ListenArrangeWordsExercise>) {
    const { exercise, lesson } = props;
    const t = useFirstLanguageInterface("lessons");
    const { speak, speaking, hasPlayed } = useSpeech();
    const short = useWindowDimensions().height < SHORT_SCREEN;
    const sentence = phraseById(lesson, exercise.phraseId)?.text ?? "";

    return (
        <View style={[styles.container, short ? styles.short : null]}>
            <SpeakerButton
                onPlay={() => speak(sentence, "normal")}
                onPlaySlow={() => speak(sentence, "slow")}
                speaking={speaking}
                hasPlayed={hasPlayed}
                hint={t("tapToListen")}
            />

            <SentenceTiles {...props} placeholder={t("buildHeard")} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { gap: spacing.xl, alignItems: "stretch" },
    short: { gap: spacing.lg },
});
