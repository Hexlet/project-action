#!/usr/bin/env node

// @ts-check

import path from 'node:path';
import * as core from '@actions/core';
import cleanStack from 'clean-stack';

import { failureMessage } from '../src/failureTail.js';
import { runTests } from '../src/index.js';

core.exportVariable('COMPOSE_DOCKER_CLI_BUILD', 1);
core.exportVariable('DOCKER_BUILDKIT', 1);

core.debug(process.cwd());

const mountPath = core.getInput('mount-path', { required: true });
const verbose = core.getBooleanInput('verbose', { required: false });
const projectPath = path.resolve(
  process.cwd(),
  process.env.ACTION_PROJECT_PATH || '',
);
const projectMemberId = core.getInput('hexlet-id', { required: true });

core.exportVariable('PWD', path.join(mountPath, 'source'));

const params = {
  projectPath,
  mountPath,
  verbose,
  projectMemberId,
};

try {
  await runTests(params);
} catch (e) {
  // NOTE: the annotation is what the student reads first, so it carries the tail
  // of the output of the failed step (setup, test or image build).
  core.error(failureMessage(e.output));
  // NOTE: бектрейс экшена пользователям не нужен
  if (!verbose) {
    e.stack = cleanStack(e.stack);
  }
  throw e;
}
