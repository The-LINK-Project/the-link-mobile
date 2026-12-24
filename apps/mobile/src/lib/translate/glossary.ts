/**
 * The lessons' own words, as a dictionary on the phone.
 *
 * Every lesson already teaches its vocabulary and sentences in the learner's
 * language: Bengali, Tamil and Hindi in the lesson files, and every other first
 * language through `LESSON_CONTENT_COPY`. So the first place to look for a held
 * word is the lesson content itself: it answers instantly, it answers with no
 * connection, and it answers better than a model would, because "alight" here
 * means what it means on an MRT platform and nothing else. It also agrees with
 * the meaning the lesson itself shows.
 *
 * The index is built the first time a word is held rather than at import, so
 * the cost lands on a learner who is already waiting for a bubble instead of on
 * everybody's app launch.
 */

import { listLessons } from "@/lib/lessons/data";
import { hasTranslation, localized } from "@/lib/lessons/localized";
import type { Localized } from "@/lib/lessons/types";
import type { TranslationLanguage } from "@/lib/firstLanguage/languages";

import type { WordTranslation } from "./lookup";

/** An expression the lessons teach: a multi-word term, or a whole sentence. */
type Expression = { text: string; words: string[]; meaning: Localized; lesson: string };

type Term = { meaning: Localized; lesson: string };

/**
 * Taught words that everyday English also uses for something else.
 *
 * The bus lesson teaches "right" as the opposite of left, but "Find the right
 * platform" is not about a side, "break it" is not a rest, and "level three" is
 * not flat. The lesson's meaning only answers for these where the lesson itself
 * taught it: the word on its own, or a sentence with one of that lesson's
 * phrases in it. Anywhere else the whole sentence goes to the server, which can
 * tell which meaning it is. Add to this list when a lesson teaches such a word.
 */
const SEVERAL_MEANINGS = new Set([
    "right",
    "left",
    "straight",
    "break",
    "rest",
    "level",
    "load",
    "iron",
]);

type Glossary = {
    /** Lower-cased single words to what the lesson says they mean. */
    terms: Map<string, Term>;
    expressions: Expression[];
};

let glossary: Glossary | null = null;

/**
 * The words of a piece of English, lower-cased.
 *
 * Punctuation becomes a gap, so "Jurong East?" and "jurong east" are the same
 * two words, while an apostrophe or a hyphen stays inside the word it belongs
 * to ("don't", "7-eleven").
 */
function wordsOf(text: string): string[] {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9'’-]+/g, " ")
        .split(" ")
        .filter(Boolean);
}

function build(): Glossary {
    const terms = new Map<string, Term>();
    const expressions: Expression[] = [];
    const add = (text: string, meaning: Localized, lesson: string) => {
        const words = wordsOf(text);
        if (words.length === 0) return;
        if (words.length === 1) {
            // First lesson to teach a word wins. The catalogue is ordered the
            // way a learner takes it, so that is the meaning they met first.
            if (!terms.has(words[0])) terms.set(words[0], { meaning, lesson });
            return;
        }
        expressions.push({ text, words, meaning, lesson });
    };
    for (const lesson of listLessons()) {
        for (const item of lesson.vocab) add(item.term, item.meaning, lesson.id);
        for (const phrase of lesson.phrases) add(phrase.text, phrase.meaning, lesson.id);
    }
    return { terms, expressions };
}

function index(): Glossary {
    glossary ??= build();
    return glossary;
}

/** Does `needle` appear in `haystack` as whole words, in that order? */
function containsRun(haystack: string[], needle: string[]): boolean {
    return ` ${haystack.join(" ")} `.includes(` ${needle.join(" ")} `);
}

/**
 * What the lessons say this single word means in this sentence, or null.
 *
 * A trailing "s" is forgiven only when the singular is itself a taught word, so
 * "fares" finds "fare" while "less" is never mistaken for a plural of "les".
 */
function meaningOf(word: string, context: string, language: TranslationLanguage): string | null {
    const { terms, expressions } = index();
    const direct = terms.get(word);
    const singular = !direct && word.length > 2 && word.endsWith("s") ? word.slice(0, -1) : null;
    const term = direct ?? (singular ? terms.get(singular) : undefined);
    if (!term) return null;
    const taught = singular ?? word;
    if (SEVERAL_MEANINGS.has(taught)) {
        const sentence = wordsOf(context);
        const alone = sentence.length === 1;
        const asTaught = expressions.some(
            (expression) =>
                expression.lesson === term.lesson &&
                expression.words.includes(taught) &&
                containsRun(sentence, expression.words),
        );
        if (!alone && !asTaught) return null;
    }
    const { meaning } = term;
    // Never the English fallback: showing a learner English in the place their
    // own language belongs is worse than showing them nothing, because they
    // asked precisely because they could not read the English.
    if (!hasTranslation(meaning, language)) return null;
    return localized(meaning, language);
}

/**
 * The shortest taught expression that is in this sentence and contains this
 * word, or null.
 *
 * Shortest because both "top up" and "I want to top up ten dollars." can match,
 * and "top up" is the one that explains why "top" alone was not the answer.
 */
function expressionAround(
    word: string,
    context: string,
    language: TranslationLanguage,
): { text: string; translation: string } | null {
    const sentence = wordsOf(context);
    if (sentence.length === 0) return null;
    const singular = word.length > 2 && word.endsWith("s") ? word.slice(0, -1) : null;
    let best: Expression | null = null;
    for (const expression of index().expressions) {
        if (
            !expression.words.includes(word) &&
            !(singular && expression.words.includes(singular))
        ) {
            continue;
        }
        if (!containsRun(sentence, expression.words)) continue;
        if (!hasTranslation(expression.meaning, language)) continue;
        if (!best || expression.words.length < best.words.length) best = expression;
    }
    if (!best) return null;
    return { text: best.text, translation: localized(best.meaning, language) };
}

/**
 * A held word answered from the lessons, or null to let the network try.
 *
 * When the word sits inside a taught expression, the expression is handed back
 * alongside it. If the expression is all we know, the answer is null: a bubble
 * that explains "top up" without saying what "top" means is not what the
 * learner asked for, and the server can do better.
 */
export function lookupGlossary(
    word: string,
    context: string,
    language: TranslationLanguage,
): WordTranslation | null {
    // Any language: `hasTranslation` below says whether the lessons have this
    // word in it, so a language without one still goes to the network.
    const held = wordsOf(word)[0];
    if (!held) return null;

    const translation = meaningOf(held, context, language);
    const phrase = expressionAround(held, context, language);
    if (phrase && !translation) return null;
    if (!translation) return null;
    return { word, translation, phrase, source: "glossary" };
}

/** Test seam: build the index again, for a test that changes the lessons. */
export function resetGlossaryForTests() {
    glossary = null;
}
