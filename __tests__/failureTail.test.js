import {
  ANNOTATION_TAIL_CHARS,
  ANNOTATION_TAIL_LINES,
  failureMessage,
  tailForAnnotation,
} from '../src/failureTail.js';

const numbered = (total) =>
  Array.from({ length: total }, (_, i) => `line ${i + 1}`).join('\n');

it('keeps the last lines only', () => {
  const lines = tailForAnnotation(numbered(100)).split('\n');
  expect(lines).toHaveLength(ANNOTATION_TAIL_LINES);
  expect(lines.at(-1)).toBe('line 100');
  expect(lines[0]).toBe(`line ${100 - ANNOTATION_TAIL_LINES + 1}`);
});

it('limits the size and drops the half-cut first line', () => {
  const output = Array.from({ length: 30 }, () => 'x'.repeat(300)).join('\n');
  const tail = tailForAnnotation(output);
  expect(tail.length).toBeLessThanOrEqual(ANNOTATION_TAIL_CHARS);
  expect(tail.split('\n').every((line) => line === 'x'.repeat(300))).toBe(true);
});

it('strips colors and progress redraws', () => {
  const output =
    '\u001b[31mFAILED test_sum\u001b[0m\nprogress 10%\rprogress 100%';
  expect(tailForAnnotation(output)).toBe('FAILED test_sum\nprogress 100%');
});

it('falls back to the plain message without output', () => {
  expect(failureMessage(undefined)).toMatch(/^The tests have failed\./);
  expect(failureMessage('  \n')).not.toContain('last lines');
});

it('puts the tail after the plain message', () => {
  const message = failureMessage('FAIL tests/test_a.py::test_one\nexit code 2');
  expect(message).toMatch(/^The tests have failed\./);
  expect(message).toContain('full log');
  expect(message.endsWith('FAIL tests/test_a.py::test_one\nexit code 2')).toBe(
    true,
  );
});
