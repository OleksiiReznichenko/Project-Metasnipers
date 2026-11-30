export interface TextSegment {
    text: string;
    highlight: boolean;
}

/**
 * The design uses two-colour headings ("OpenSea *offer sending*" → the part
 * between asterisks is red). Content files mark the red part with asterisks.
 */
export const splitHighlight = (value: string): TextSegment[] =>
    value
        .split('*')
        .map((text, index) => ({ text, highlight: index % 2 === 1 }))
        .filter((segment) => segment.text.length > 0);
