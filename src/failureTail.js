// @ts-check

import { stripVTControlCharacters } from 'node:util';

export const ANNOTATION_TAIL_LINES = 40;
export const ANNOTATION_TAIL_CHARS = 4000;

/**
 * Cuts the output of a failed command down to what fits into an annotation.
 * GitHub shows the annotation on the run summary, where the student looks
 * first, so the lines that name the failed test have to be there. The tail is
 * taken without parsing: every test framework prints its summary at the end.
 *
 * @param {string | undefined} output
 * @param {{ lines?: number, chars?: number }} [limits]
 * @returns {string}
 */
export const tailForAnnotation = (output, limits = {}) => {
  const { lines = ANNOTATION_TAIL_LINES, chars = ANNOTATION_TAIL_CHARS } =
    limits;
  if (!output) {
    return '';
  }

  const clean = stripVTControlCharacters(output)
    .split(/\r?\n/)
    // NOTE: progress bars redraw a line with \r, only the last frame is useful.
    .map((line) => line.split('\r').at(-1) ?? '')
    .join('\n')
    .trim();
  if (clean === '') {
    return '';
  }

  const tail = clean.split('\n').slice(-lines).join('\n');
  if (tail.length <= chars) {
    return tail;
  }
  // NOTE: drop the cut line, its beginning is lost.
  const cut = tail.slice(-chars);
  const newline = cut.indexOf('\n');
  return newline === -1 ? cut : cut.slice(newline + 1);
};

/**
 * @param {string | undefined} output
 * @returns {string}
 */
export const failureMessage = (output) => {
  const base =
    'The tests have failed. Examine what they have to say. Inhale deeply. Exhale. Fix the code.';
  const tail = tailForAnnotation(output);
  if (tail === '') {
    return base;
  }
  return `${base}\nThe last lines of the output (the full log is in the failed step above):\n${tail}`;
};
