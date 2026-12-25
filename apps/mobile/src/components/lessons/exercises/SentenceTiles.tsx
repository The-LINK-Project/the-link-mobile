import { useMemo } from "react";

import { WordBank } from "@/components/lessons/WordBank";
import { useFirstLanguageInterface } from "@/lib/firstLanguage/interfaceCopy";
import { retryOrder, seededShuffle } from "@/lib/lessons/shuffle";
import type { ArrangeWordsExercise, TranslateWordBankExercise } from "@/lib/lessons/types";

import { tokenIndices, type ExerciseProps } from "./shared";

/** The shuffled words of a sentence to build, for the exercises that ask for one. */
export function SentenceTiles({
    exercise,
    draft,
    onDraftChange,
    result,
    locked,
    again = false,
}: ExerciseProps<ArrangeWordsExercise | TranslateWordBankExercise>) {
    const t = useFirstLanguageInterface("lessons");
    const tokens = useMemo(
        () => retryOrder(seededShuffle(exercise.tokens, exercise.id), exercise.id, again),
        [exercise.id, exercise.tokens, again],
    );

    return (
        <WordBank
            tokens={tokens}
            placed={draft?.kind === "tokens" ? tokenIndices(draft.tokens, tokens) : []}
            disabled={locked}
            placeholder={t("buildSentence")}
            outcome={result ? (result.correct ? "correct" : "incorrect") : undefined}
            onChange={(next) =>
                onDraftChange(
                    next.length === 0
                        ? null
                        : { kind: "tokens", tokens: next.map((i) => tokens[i]) },
                )
            }
        />
    );
}
