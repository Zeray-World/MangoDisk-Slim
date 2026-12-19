import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rulesRoot = join(root, 'src-tauri', 'crates', 'mangodisk-core', 'rules');

function collectTomlIds(directory: string): string[] {
  const ids: string[] = [];
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) {
      ids.push(...collectTomlIds(path));
      continue;
    }
    if (!entry.endsWith('.toml')) continue;
    const source = readFileSync(path, 'utf8');
    const match = /^\s*id\s*=\s*"([^"]+)"/m.exec(source);
    if (match?.[1]) ids.push(match[1]);
  }
  return ids;
}

function collectTextKeys(file: string): string[] {
  const source = readFileSync(join(root, 'src', 'mini', file), 'utf8');
  const keys: string[] = [];
  for (const match of source.matchAll(/^\s*"([a-z0-9][a-z0-9._-]+)"\s*:\s*\{/gm)) {
    const key = match[1];
    if (key?.includes('.')) keys.push(key);
  }
  return keys;
}

const tomlIds = new Set(collectTomlIds(rulesRoot));
const ruleTextKeys = collectTextKeys('rule-text.ts');
const extraTextKeys = collectTextKeys('extra-rule-text.ts');
const allTextKeys = new Set([...ruleTextKeys, ...extraTextKeys]);

test('every declarative rule id has a UI text entry', () => {
  const missing = [...tomlIds].filter(id => !allTextKeys.has(id)).sort();
  assert.deepEqual(missing, [], `rules without text: ${missing.join(', ')}`);
});

test('extra rule text only describes existing TOML rules', () => {
  const orphans = extraTextKeys.filter(key => !tomlIds.has(key)).sort();
  assert.deepEqual(orphans, [], `text keys without a rule: ${orphans.join(', ')}`);
});

test('rule text keys reference a TOML rule or a built-in cleaner', () => {
  const orphans = ruleTextKeys
    .filter(key => !tomlIds.has(key) && !key.startsWith('special.') && !key.startsWith('project.'))
    .sort();
  assert.deepEqual(orphans, [], `unknown text keys: ${orphans.join(', ')}`);
});
