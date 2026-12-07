// A figure drawn the way an instrument panel draws it: seven segments per digit, the unlit ones faintly visible
// behind. It is drawn, not set in a font, so the kit ships no extra face and every character has the same width.
// The value arrives already formatted and is painted character by character: nothing is rounded or trimmed.

const W = 10;
const H = 18;
const HALF = 0.9; // half the thickness of a segment
const GAP = 0.3; // air between two segments at a corner

const bar = (y: number) =>
  `${1 + GAP},${y} ${1 + HALF + GAP},${y - HALF} ${W - 1 - HALF - GAP},${y - HALF} ${W - 1 - GAP},${y} ${W - 1 - HALF - GAP},${y + HALF} ${1 + HALF + GAP},${y + HALF}`;
const post = (x: number, top: number, bottom: number) =>
  `${x},${top + GAP} ${x + HALF},${top + HALF + GAP} ${x + HALF},${bottom - HALF - GAP} ${x},${bottom - GAP} ${x - HALF},${bottom - HALF - GAP} ${x - HALF},${top + HALF + GAP}`;

// The classic names: a top, b and c right, d bottom, e and f left, g middle.
const SHAPES: Record<string, string> = {
  a: bar(1),
  b: post(W - 1, 1, H / 2),
  c: post(W - 1, H / 2, H - 1),
  d: bar(H - 1),
  e: post(1, H / 2, H - 1),
  f: post(1, 1, H / 2),
  g: bar(H / 2),
};
const NAMES = Object.keys(SHAPES);

const LIT: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abdeg",
  "3": "abcdg",
  "4": "bcfg",
  "5": "acdfg",
  "6": "acdefg",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
  "-": "g",
  "−": "g",
  "—": "g",
  // What an instrument shows beyond its range: a bar along the top of every cell.
  "‾": "a",
};

const SEPARATORS = [".", ","];
const BLANKS = [" ", " ", " "];

/** Whether seven segments can draw every character of a text: figures, a sign, points, commas and spaces. */
export function drawable(value: string): boolean {
  return Array.from(value).every((char) => char in LIT || SEPARATORS.includes(char) || BLANKS.includes(char));
}

/** The segments a character lights; none for a blank or for what seven segments cannot draw. */
export function segmentsOf(char: string): string {
  return LIT[char] ?? "";
}

const GHOST = { opacity: "var(--lcd-ghost, 0.08)" };

function Digit({ char, ghost }: { char: string; ghost: boolean }) {
  const lit = segmentsOf(char);
  return (
    <svg data-digit={char} viewBox={`0 0 ${W} ${H}`} fill="currentColor" style={{ height: "1em", width: `${W / H}em` }}>
      {NAMES.map((name) =>
        lit.includes(name) ? (
          <polygon key={name} data-lit points={SHAPES[name]} />
        ) : ghost ? (
          <polygon key={name} data-ghost points={SHAPES[name]} style={GHOST} />
        ) : null,
      )}
    </svg>
  );
}

// Thousands are set apart by air, never by a mark: on an instrument a point is a decimal point, and a grouping
// point beside it would turn twelve thousand into twelve.
function Group() {
  return <span data-group style={{ width: "0.16em" }} />;
}

// A point or a comma sits between two digits in a narrow cell of its own, as on a panel.
function Separator({ char }: { char: string }) {
  return (
    <svg data-separator={char} viewBox={`0 0 3 ${H}`} fill="currentColor" style={{ height: "1em", width: `${3 / H}em` }}>
      <rect data-lit x={0.6} y={H - 1 - HALF} width={HALF * 2} height={HALF * 2} />
      {char === "," && <polygon data-lit points={`${0.6 + HALF * 2},${H - 0.1} ${0.6 + HALF * 2},${H + 1.6} 0.2,${H + 1.6}`} />}
    </svg>
  );
}

export function SegmentDigits({
  value,
  decimal,
  ghost = true,
  className = "",
  "aria-hidden": hidden,
}: {
  /**
   * Already formatted: digits, a sign, points, commas and spaces. Any other character leaves its cell blank: ask
   * `drawable` first when the text may carry one.
   */
  value: string;
  /**
   * The decimal mark of the format. With it, the other separator and the spaces between digits are grouping and
   * are drawn as air; without it, every point and comma is drawn as written.
   */
  decimal?: "," | ".";
  /** Shows the unlit segments behind the figure. */
  ghost?: boolean;
  className?: string;
  /** Inside something that already says the value in words. */
  "aria-hidden"?: boolean;
}) {
  const name = hidden ? { "aria-hidden": true } : { role: "img", "aria-label": value };
  return (
    <span {...name} className={`inline-flex items-end gap-[0.12em] overflow-visible leading-none ${className}`}>
      {Array.from(value, (char, at) => {
        if (decimal && char !== decimal && (SEPARATORS.includes(char) || BLANKS.includes(char))) return <Group key={at} />;
        if (SEPARATORS.includes(char)) return <Separator key={at} char={char} />;
        return <Digit key={at} char={char} ghost={ghost} />;
      })}
    </span>
  );
}
