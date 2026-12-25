import { useMemo } from "react";

import { WordBank } from "@/components/lessons/WordBank";
import { retryOrder, seededShuffle } from "@/lib/lessons/shuffle";
import type {
    ArrangeWordsExercise,
    ListenArrangeWordsExercise,
    TranslateWordBankExercise,
} from "@/lib/lessons/types";

import { tokenIndices, type ExerciseProps } from "./shared";

/** The shuffled words of a sentence to build, for the exercises that ask for one. */
export function SentenceTiles({
    exercise,
    draft,
    onDraftChange,
    result,
    locked,
    again = false,
    placeholder,
}: ExerciseProps<ArrangeWordsExercise | ListenArrangeWordsExercise | TranslateWordBankExercise> & {
    /** Shown in the answer row while it is empty. */
    placeholder: string;
}) {
    const tokens = useMemo(
        () => retryOrder(seededShuffle(exercise.tokens, exercise.id), exercise.id, again),
        [exercise.id, exercise.tokens, again],
    );

    return (
        <WordBank
            tokens={tokens}
            placed={draft?.kind === "tokens" ? tokenIndices(draft.tokens, tokens) : []}
            disabled={locked}
            placeholder={placeholder}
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
