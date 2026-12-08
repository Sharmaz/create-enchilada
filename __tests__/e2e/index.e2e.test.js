import { expect, beforeAll, afterEach, describe } from '@jest/globals';
import { rm } from 'node:fs/promises';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import runTest, { ENTER } from 'cli-prompts-test';
import { execa } from 'execa';
import { mainPath, appNameMock, genPath } from '../__mocks__/dataMock';

beforeAll(() => rm(genPath, { recursive: true, force: true }));
afterEach(() => rm(genPath, { recursive: true, force: true }));

describe('prompt messages', () => {
  test('prompt select type of project', async () => {
    const { exitCode, stdout } = await runTest([mainPath], []);

    expect(exitCode).toBe(0);
    expect(stdout).toContain('Select the type of project');
  });
  test('prompt select the technology for the project', async () => {
    const { exitCode, stdout } = await runTest([mainPath], [ENTER]);

    expect(exitCode).toBe(0);
    expect(stdout).toMatch(/Select the technology for.*/gm);
  });
  test('prompt select the template of the project', async () => {
    const { exitCode, stdout } = await runTest([mainPath], [ENTER, ENTER]);

    expect(exitCode).toBe(0);
    expect(stdout).toMatch(/Select the template for.*/gm);
  });

  test('prompt introduce the app name', async () => {
    const { exitCode, stdout } = await runTest([mainPath], [ENTER, ENTER, ENTER]);

    expect(exitCode).toBe(0);
    expect(stdout).toContain('Enter your app name');
  });

  test('prompt app created', async () => {
    const { exitCode, stdout } = await runTest([mainPath], [ENTER, ENTER, ENTER, appNameMock, ENTER]);

    expect(exitCode).toBe(0);
    expect(stdout).toContain('Finished creating directory');
  });

  test('prompt not avaliable directory', async () => {
    mkdirSync(genPath, { recursive: true });
    const { exitCode, stderr } = await runTest([mainPath], [ENTER, ENTER, ENTER, appNameMock, ENTER]);
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Target directory already exist!');
    expect(stderr).not.toMatch(/^\s+at /m);
  });
});

describe('Passing arguments to main app', () => {
  test('Passing a invalid template', async () => {
    const { exitCode, stderr } = await execa({ reject: false })`node index.js --with no-template ${appNameMock}`;
    expect(exitCode).toBe(1);
    expect(stderr).toContain('Invalid Template');
    expect(stderr).not.toMatch(/^\s+at /m);
  });

  test('Passing args -t', async () => {
    const { stdout } = await execa`node index.js --t react ${appNameMock}`;
    expect(stdout).toContain('Finished creating directory');
  });

  test('Passing --help', async () => {
    const { stdout } = await execa`node index.js --help`;
    expect(stdout).toContain('Usage: create-enchilada [OPTION]... [DIRECTORY]');
  });

  test('Passing -h', async () => {
    const { stdout } = await execa`node index.js -h`;
    expect(stdout).toContain('Usage: create-enchilada [OPTION]... [DIRECTORY]');
  });

  test('Passing --list', async () => {
    const { stdout } = await execa`node index.js --list`;
    expect(stdout).toContain('Available templates:');
  });

  test('Passing -l', async () => {
    const { stdout } = await execa`node index.js -l`;
    expect(stdout).toContain('Available templates:');
  });
});

describe('Current directory support', () => {
  test('prompt shows current directory hint in app name prompt', async () => {
    const { exitCode, stdout } = await runTest([mainPath], [ENTER, ENTER, ENTER]);
    expect(exitCode).toBe(0);
    expect(stdout).toContain('or . for current directory');
  });

  test('Scaffolding into current directory using . flag', async () => {
    mkdirSync(genPath, { recursive: true });
    const { stdout } = await execa('node', [join(mainPath, 'index.js'), '--with', 'vanilla-js', '.'], { cwd: genPath });

    const packageJson = readFileSync(join(genPath, 'package.json'), 'utf8');
    expect(stdout).toContain('Finished generating your app');
    expect(stdout).not.toContain('cd .');
    expect(packageJson).toContain(appNameMock);
  });
});
