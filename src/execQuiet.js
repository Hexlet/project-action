// @ts-check

import * as exec from '@actions/exec';

export const OUTPUT_TAIL_LINES = 300;
const MAX_CHUNKS = 2000;

/**
 * Runs a command that stays quiet while it succeeds. A silent exec throws away
 * the output, so a failed docker build of the project image used to leave the
 * student with "The tests have failed" and nothing else. Here the output is
 * collected anyway and attached to the error as its tail.
 *
 * With `tee` the output also goes to the log as usual, and the tail is
 * attached to the error as well. The check steps use it, so that the annotation
 * can show the last lines of what the student sees in the log.
 *
 * @param {string} commandLine
 * @param {string[] | null} args
 * @param {{ cwd?: string, verbose?: boolean, tee?: boolean }} [options]
 */
const execQuiet = async (commandLine, args, options = {}) => {
  const { verbose = false, tee = false, ...rest } = options;
  const collecting = tee || !verbose;
  /** @type {string[]} */
  const chunks = [];
  const collect = (/** @type {Buffer} */ data) => {
    chunks.push(data.toString());
    // NOTE: a test run can print megabytes, only the tail is ever read.
    if (chunks.length > MAX_CHUNKS) {
      chunks.splice(0, chunks.length - MAX_CHUNKS);
    }
  };

  try {
    return await exec.exec(commandLine, args ?? undefined, {
      ...rest,
      silent: !verbose && !tee,
      listeners: collecting ? { stdout: collect, stderr: collect } : {},
    });
  } catch (err) {
    if (collecting) {
      const lines = chunks.join('').trimEnd().split('\n');
      // NOTE: docker build prints thousands of lines on a cold cache, the cause
      // is at the end.
      const tail = lines.slice(-OUTPUT_TAIL_LINES).join('\n');
      Object.assign(/** @type {object} */ (err), { output: tail });
    }
    throw err;
  }
};

export default execQuiet;
