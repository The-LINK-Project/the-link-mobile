/**
 * Scripts that stack marks above and below the letters: Bengali, Devanagari,
 * Tamil, Telugu, Malayalam and their neighbours, then Thai and Lao, then
 * Burmese.
 *
 * iOS draws them with fonts much taller than the Latin one (measured on iOS
 * 27.3: 1.53 times the type size for the Indian scripts and 2.18 for Burmese,
 * against 1.19), and cuts the top off whatever does not fit a fixed line
 * height. Our line heights are set for Latin, so text in these scripts goes
 * without one and takes the height its own font asks for.
 */
const TALL = /[\u0900-\u0dff\u0e00-\u0eff\u1000-\u109f]/;
const BURMESE = /[\u1000-\u109f]/;

export function isTallScript(text: string): boolean {
    return TALL.test(text);
}

/** Roughly how tall a line of this text is drawn when it has no line height set. */
export function naturalLineHeight(text: string, size: number): number {
    return Math.ceil(size * (BURMESE.test(text) ? 2.2 : 1.55));
}
