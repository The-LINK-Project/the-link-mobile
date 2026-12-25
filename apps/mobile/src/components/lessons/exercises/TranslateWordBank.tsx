import { StyleSheet, View } from "react-native";

import { PromptCard } from "@/components/lessons/PromptCard";
import { Text } from "@/components/ui";
import { useFirstLanguageInterface } from "@/lib/firstLanguage/interfaceCopy";
import { useFirstLanguageLocalized } from "@/lib/lessons/localized";
import { exercisePicture } from "@/lib/lessons/lookup";
import type { TranslateWordBankExercise } from "@/lib/lessons/types";
import { spacing } from "@/lib/theme";

import { SentenceTiles } from "./SentenceTiles";
import type { ExerciseProps } from "./shared";

/**
 * Say something in English, prompted in the learner's own language.
 *
 * This is the hardest thing in the lesson: full production with no English on
 * screen to copy from. Answered with tiles rather than a keyboard, and graded
 * on keywords so word order and articles do not decide the outcome while
 * unrelated decoy tiles are still rejected.
 */
export function TranslateWordBank(props: ExerciseProps<TranslateWordBankExercise>) {
    const { exercise, lesson } = props;
    const t = useFirstLanguageInterface("lessons");
    const localized = useFirstLanguageLocalized();

    return (
        <View style={styles.container}>
            <PromptCard picture={exercisePicture(lesson, exercise)}>
                <Text variant="heading">{localized(exercise.prompt)}</Text>
            </PromptCard>

            <SentenceTiles {...props} placeholder={t("buildSentence")} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { gap: spacing.xl },
});
