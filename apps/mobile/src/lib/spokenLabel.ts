/** How a sentence ends in English, in Hindi and Bengali, in Burmese and in Chinese. */
const ENDED = /[.!?…:।॥။。！？]$/u;

/**
 * Joins the parts of a screen-reader label, with a pause between them.
 *
 * Some parts are whole sentences that bring their own full stop, and some are
 * bare words. Adding ". " to every one read out as "take away.. Ordering".
 */
export function spokenLabel(...parts: (string | null | undefined | false)[]): string {
    return parts
        .map((part) => (part ? part.trim() : ""))
        .filter(Boolean)
        .reduce((said, part) => {
            if (!said) return part;
            return `${said}${ENDED.test(said) ? " " : ". "}${part}`;
        }, "");
}
