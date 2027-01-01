import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHtmlReport } from '../utils/html-report';

const projectRoot = resolve(__dirname, '..');
const reportsDirectory = resolve(projectRoot, 'reports');
const jsonReportPath = resolve(reportsDirectory, 'cucumber-report.json');
const htmlReportPath = resolve(reportsDirectory, 'cucumber-report.html');

function parseRunnerArguments(args: string[]): { cucumberArgs: string[]; headed: boolean } {
  let headed = false;
  const cucumberArgs = args.filter((argument) => {
    if (argument === '--headed') {
      headed = true;
      return false;
    }
    return true;
  });
  return { cucumberArgs, headed };
}

function runCucumber(cucumberArgs: string[]): Promise<number> {
  const cucumberCli = join(
    projectRoot,
    'node_modules',
    '@cucumber',
    'cucumber',
    'bin',
    'cucumber.js',
  );
  const args = [cucumberCli, ...cucumberArgs];

  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(process.execPath, args, {
      cwd: projectRoot,
      env: process.env,
      stdio: 'inherit',
    });

    child.once('error', rejectPromise);
    child.once('close', (code) => resolvePromise(code ?? 1));
  });
}

async function main(): Promise<void> {
  const { cucumberArgs, headed } = parseRunnerArguments(process.argv.slice(2));
  if (headed) process.env.HEADLESS = 'false';

  await mkdir(reportsDirectory, { recursive: true });
  const exitCode = await runCucumber(cucumberArgs);

  try {
    await createHtmlReport(jsonReportPath, htmlReportPath);
    console.log(`HTML report generated: ${htmlReportPath}`);
  } catch (error) {
    console.error('Unable to generate the HTML report:', error);
    if (exitCode === 0) process.exitCode = 1;
    return;
  }

  process.exitCode = exitCode;
}

main().catch((error: unknown) => {
  console.error('BDD test runner failed:', error);
  process.exitCode = 1;
});
