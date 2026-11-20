// Adds a Claude Code session's usage to the running "Session cost" totals in index.html.
// bun scripts/usage.ts [session.jsonl]   (default: newest transcript of this project)
// The ledger remembers what each session already added, so re-running adds only the difference.
import { readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, basename } from 'node:path';

// $ per million tokens: input, output, cache read, cache write 5m, cache write 1h
const PRICES: Record<string, number[]> = {
  'claude-opus-5-5': [4, 20, 0.2, 5, 8],
  'claude-sonnet-5-5': [2, 10, 0.1, 2.5, 4],
  'claude-haiku-5-5': [0.1, 0.5, 0.01, 0.125, 0.2],
};

type Totals = { cost: number; lines: number; input: number; output: number; cacheRead: number; cacheWrite: number };
const KEYS: (keyof Totals)[] = ['cost', 'lines', 'input', 'output', 'cacheRead', 'cacheWrite'];
const zero = (): Totals => ({ cost: 0, lines: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });

const root = join(import.meta.dir, '..');
const projectDir = join(homedir(), '.claude/projects', root.replace(/[^a-zA-Z0-9]/g, '-'));

function newestTranscript() {
  const files = readdirSync(projectDir).filter((f) => f.endsWith('.jsonl'));
  if (!files.length) throw new Error(`no transcripts in ${projectDir}`);
  return join(projectDir, files.sort((a, b) => statSync(join(projectDir, b)).mtimeMs - statSync(join(projectDir, a)).mtimeMs)[0]);
}

export function sumSession(text: string): Totals {
  const t = zero();
  const seen = new Set<string>();
  for (const line of text.split('\n')) {
    if (!line.includes('"assistant"')) continue;
    let entry;
    try { entry = JSON.parse(line); } catch { continue; }
    const m = entry.message;
    if (entry.type !== 'assistant' || !m?.usage) continue;
    // one API response is logged once per content block with the same usage
    const id = m.id ?? entry.requestId;
    if (!seen.has(id)) {
      seen.add(id);
      const u = m.usage;
      const p = PRICES[m.model];
      if (!p) console.warn(`no price for ${m.model}, cost skipped`);
      const w5 = u.cache_creation?.ephemeral_5m_input_tokens ?? u.cache_creation_input_tokens ?? 0;
      const w1h = u.cache_creation?.ephemeral_1h_input_tokens ?? 0;
      t.input += u.input_tokens ?? 0;
      t.output += u.output_tokens ?? 0;
      t.cacheRead += u.cache_read_input_tokens ?? 0;
      t.cacheWrite += w5 + w1h;
      if (p) t.cost += ((u.input_tokens ?? 0) * p[0] + (u.output_tokens ?? 0) * p[1] + (u.cache_read_input_tokens ?? 0) * p[2] + w5 * p[3] + w1h * p[4]) / 1e6;
    }
    // shortcut: only Write/Edit tool calls count as lines, shell edits don't
    for (const block of m.content ?? []) {
      if (block.type !== 'tool_use') continue;
      const added = block.name === 'Write' ? block.input?.content : block.name === 'Edit' ? block.input?.new_string : null;
      if (typeof added === 'string') t.lines += added.split('\n').length;
    }
  }
  return t;
}

const parse = (s: string) => {
  const n = parseFloat(s.replace(/[$+,]/g, ''));
  return s.endsWith('M') ? n * 1e6 : s.endsWith('k') ? n * 1e3 : n;
};
const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : `${Math.round(n)}`);
const FORMAT: Record<keyof Totals, (n: number) => string> = {
  cost: (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  lines: (n) => `+${Math.round(n).toLocaleString('en-US')}`,
  input: compact,
  output: compact,
  cacheRead: compact,
  cacheWrite: compact,
};
const PATTERN: Record<keyof Totals, RegExp> = {
  cost: /(<dt>Session cost<\/dt>\s*<dd class="pct">)([^<]+)(<\/dd>)/,
  lines: /(<span>Lines<\/span><b>)([^<]+)(<\/b>)/,
  input: /(<span>Input<\/span><b>)([^<]+)(<\/b>)/,
  output: /(<span>Output<\/span><b>)([^<]+)(<\/b>)/,
  cacheRead: /(<span>Cache read<\/span><b>)([^<]+)(<\/b>)/,
  cacheWrite: /(<span>Cache write<\/span><b>)([^<]+)(<\/b>)/,
};

if (import.meta.main) {
  const file = process.argv[2] ?? newestTranscript();
  const session = basename(file, '.jsonl');
  const ledgerFile = join(import.meta.dir, 'usage-ledger.json');
  const ledger: Record<string, Totals> = (await Bun.file(ledgerFile).exists()) ? await Bun.file(ledgerFile).json() : {};
  const now = sumSession(await Bun.file(file).text());
  const before = ledger[session] ?? zero();
  const delta = Object.fromEntries(KEYS.map((k) => [k, Math.max(0, now[k] - before[k])])) as Totals;

  const htmlFile = join(root, 'index.html');
  let html = await Bun.file(htmlFile).text();
  for (const k of KEYS) {
    const match = html.match(PATTERN[k]);
    if (!match) throw new Error(`can't find the ${k} figure in index.html`);
    // a function replacer, so the '$' in a cost isn't read as a group reference
    html = html.replace(PATTERN[k], (_, open, value, close) => open + FORMAT[k](parse(value) + delta[k]) + close);
  }
  await Bun.write(htmlFile, html);
  ledger[session] = now;
  await Bun.write(ledgerFile, `${JSON.stringify(ledger, null, 2)}\n`);
  console.log(`added ${session}:`, Object.fromEntries(KEYS.map((k) => [k, FORMAT[k](delta[k])])));
}
