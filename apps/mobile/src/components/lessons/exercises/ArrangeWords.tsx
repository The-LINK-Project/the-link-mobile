import { StyleSheet, View } from "react-native";

import { PromptCard } from "@/components/lessons/PromptCard";
import { Text } from "@/components/ui";
import { useFirstLanguageInterface } from "@/lib/firstLanguage/interfaceCopy";
import { useFirstLanguageLocalized } from "@/lib/lessons/localized";
import { exercisePicture, phraseById } from "@/lib/lessons/lookup";
import { spacing } from "@/lib/theme";
import type { ArrangeWordsExercise } from "@/lib/lessons/types";

import { SentenceTiles } from "./SentenceTiles";
import type { ExerciseProps } from "./shared";

/**
 * Put a shuffled English sentence back in order.
 *
 * The tile list includes decoys, so the learner cannot succeed by using every
 * word offered. Graded on keywords rather than exact order: a sentence with the
 * right words in a different arrangement still communicates, which is the bar
 * this product is aiming at.
 *
 * What the sentence is for is shown above the tiles, in the learner's language.
 * Without it the learner is handed six English words and asked to guess which
 * sentence was meant, often a sentence they are meeting for the first time.
 * With it, the task is the real one: I know what I want to say, how does English
 * say it?
 */
export function ArrangeWords(props: ExerciseProps<ArrangeWordsExercise>) {
    const { exercise, lesson } = props;
    const t = useFirstLanguageInterface("lessons");
    const localized = useFirstLanguageLocalized();
    const phrase = phraseById(lesson, exercise.phraseId);

    return (
        <View style={styles.container}>
            {phrase ? (
                <PromptCard tone="muted" picture={exercisePicture(lesson, exercise)}>
                    <Text variant="body">{localized(phrase.meaning)}</Text>
                </PromptCard>
            ) : null}
            <SentenceTiles {...props} placeholder={t("buildSentence")} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { gap: spacing.xl },
});
