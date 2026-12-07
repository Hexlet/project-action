// @ts-check

import * as exec from '@actions/exec';

export const OUTPUT_TAIL_LINES = 300;

/**
 * Runs a command that stays quiet while it succeeds. A silent exec throws away
 * the output, so a failed docker build of the project image used to leave the
 * student with "The tests have failed" and nothing else. Here the output is
 * collected anyway and attached to the error as its tail.
 *
 * @param {string} commandLine
 * @param {string[] | null} args
 * @param {{ cwd?: string, verbose?: boolean }} [options]
 */
const execQuiet = async (commandLine, args, options = {}) => {
  const { verbose = false, ...rest } = options;
  /** @type {string[]} */
  const chunks = [];
  const collect = (/** @type {Buffer} */ data) => {
    chunks.push(data.toString());
  };

  try {
    return await exec.exec(commandLine, args ?? undefined, {
      ...rest,
      silent: !verbose,
      listeners: verbose ? {} : { stdout: collect, stderr: collect },
    });
  } catch (err) {
    if (!verbose) {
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
