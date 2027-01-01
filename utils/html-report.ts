import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

interface CucumberStep {
  name?: string;
  result?: {
    status?: string;
    duration?: number;
    error_message?: string;
  };
  embeddings?: Array<{
    mime_type?: string;
    data?: string;
  }>;
}

interface CucumberScenario {
  type?: string;
  name?: string;
  steps?: CucumberStep[];
}

interface CucumberFeature {
  name?: string;
  uri?: string;
  elements?: CucumberScenario[];
}

const htmlEscape = (text: string): string =>
  text.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });

function scenarioStatus(steps: CucumberStep[]): string {
  const statuses = steps.map((step) => step.result?.status ?? 'unknown');
  if (statuses.includes('failed')) return 'failed';
  if (statuses.includes('ambiguous')) return 'ambiguous';
  if (statuses.includes('undefined')) return 'undefined';
  if (statuses.includes('pending')) return 'pending';
  if (statuses.includes('skipped')) return 'skipped';
  return statuses.length > 0 && statuses.every((status) => status === 'passed')
    ? 'passed'
    : 'unknown';
}

function renderScenario(scenario: CucumberScenario): string {
  const steps = scenario.steps ?? [];
  const status = scenarioStatus(steps);
  const durationMs = steps.reduce(
    (total, step) => total + (step.result?.duration ?? 0) / 1_000_000,
    0,
  );
  const stepRows = steps.map((step) => {
    const stepStatus = step.result?.status ?? 'unknown';
    const duration = ((step.result?.duration ?? 0) / 1_000_000).toFixed(2);
    const failure = step.result?.error_message
      ? `<pre class="failure">${htmlEscape(step.result.error_message)}</pre>`
      : '';
    const screenshots = (step.embeddings ?? [])
      .filter((embedding) => embedding.mime_type?.startsWith('image/') && embedding.data)
      .map(
        (embedding) =>
          `<img class="screenshot" alt="Failure screenshot" src="data:${htmlEscape(
            embedding.mime_type!,
          )};base64,${embedding.data}">`,
      )
      .join('');

    return `<li class="step ${htmlEscape(stepStatus)}">
      <span>${htmlEscape(stepStatus.toUpperCase())}</span>
      <strong>${htmlEscape(step.name ?? '(unnamed step)')}</strong>
      <small>${duration} ms</small>${failure}${screenshots}
    </li>`;
  }).join('');

  return `<section class="scenario">
    <h3><span class="badge ${htmlEscape(status)}">${htmlEscape(status)}</span>
    ${htmlEscape(scenario.name ?? '(unnamed scenario)')}</h3>
    <p class="duration">Duration: ${durationMs.toFixed(2)} ms</p>
    <ol>${stepRows}</ol>
  </section>`;
}

export async function createHtmlReport(jsonPath: string, htmlPath: string): Promise<void> {
  const reportData = await readFile(jsonPath, 'utf8');
  const features = JSON.parse(reportData) as CucumberFeature[];
  const featureSections = features.map((feature) => {
    const scenarios = (feature.elements ?? [])
      .filter((element) => element.type === 'scenario' || element.type === undefined)
      .map(renderScenario)
      .join('');

    return `<article class="feature">
      <h2>${htmlEscape(feature.name ?? feature.uri ?? 'Feature')}</h2>
      <p class="uri">${htmlEscape(feature.uri ?? '')}</p>
      ${scenarios || '<p>No scenarios were found in this feature.</p>'}
    </article>`;
  }).join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Cucumber BDD Test Report</title>
  <style>
    body{font:15px/1.5 Arial,sans-serif;max-width:1050px;margin:32px auto;padding:0 20px;color:#222}
    h1{border-bottom:2px solid #ddd;padding-bottom:12px}.feature{border:1px solid #ddd;border-radius:8px;margin:20px 0;padding:18px}
    .uri,.duration,small{color:#666}.scenario{border-top:1px solid #eee;padding:12px 0}
    .badge,.step>span{display:inline-block;border-radius:4px;padding:2px 8px;font-size:12px;font-weight:bold}
    .passed{background:#e2f4e8;color:#176b34}.failed,.ambiguous,.undefined{background:#fde7e7;color:#a11}
    .skipped,.pending,.unknown{background:#fff1ce;color:#735600}.step{padding:8px;margin:8px 0;background:#fafafa}
    .step strong{margin-left:8px}.step small{float:right}.failure{white-space:pre-wrap;color:#a11;overflow-wrap:anywhere}
    .screenshot{display:block;max-width:100%;max-height:600px;margin:10px 0;border:1px solid #ccc}
  </style>
</head>
<body>
  <h1>Cucumber BDD Test Report</h1>
  <p>Generated: ${htmlEscape(new Date().toISOString())}</p>
  ${featureSections || '<p>No feature results were produced.</p>'}
</body>
</html>`;

  await writeFile(resolve(htmlPath), html, 'utf8');
}
