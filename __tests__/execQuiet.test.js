import execQuiet, { OUTPUT_TAIL_LINES } from '../src/execQuiet.js';

it('attaches the output of a failed command to the error', async () => {
  const run = execQuiet('sh', [
    '-c',
    'echo step one; echo "uv.lock: not found" >&2; exit 1',
  ]);

  await expect(run).rejects.toMatchObject({
    output: expect.stringContaining('uv.lock: not found'),
  });
  await run.catch((err) => {
    expect(err.output).toContain('step one');
  });
});

it('keeps only the tail of a long output', async () => {
  const total = OUTPUT_TAIL_LINES + 50;
  const run = execQuiet('sh', ['-c', `seq 1 ${total}; exit 1`]);

  const err = await run.catch((e) => e);
  const lines = err.output.split('\n');
  expect(lines).toHaveLength(OUTPUT_TAIL_LINES);
  expect(lines.at(-1)).toBe(String(total));
  expect(lines[0]).toBe(String(total - OUTPUT_TAIL_LINES + 1));
});

it('returns the exit code of a successful command', async () => {
  await expect(execQuiet('sh', ['-c', 'echo ok'])).resolves.toBe(0);
});

it('leaves the error alone in verbose mode', async () => {
  const err = await execQuiet('sh', ['-c', 'exit 1'], { verbose: true }).catch(
    (e) => e,
  );
  expect(err.output).toBeUndefined();
});

it('keeps the output in the log and attaches its tail with tee', async () => {
  const err = await execQuiet('sh', ['-c', 'echo FAIL test_x; exit 2'], {
    verbose: true,
    tee: true,
  }).catch((e) => e);
  expect(err.output).toContain('FAIL test_x');
});

it('does not attach anything to a successful tee run', async () => {
  await expect(execQuiet('sh', ['-c', 'echo ok'], { tee: true })).resolves.toBe(
    0,
  );
});
