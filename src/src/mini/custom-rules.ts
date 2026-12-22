/**
 * User-defined cleanup rules.
 *
 * The record below is what the editor persists (through the native commands).
 * `toScanRule` expands it into the payload Core expects; the engine keeps all
 * deletion semantics, this module only owns presentation data.
 */

import { invoke } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';

import type {
  CustomCleanupModifiedTime,
  CustomCleanupRule,
} from '@/lib/models/cleanup/custom-cleanup';

export const MAX_CUSTOM_RULES = 20;
export const MAX_CUSTOM_ROOTS = 15;
export const MAX_NAME_LENGTH = 40;
export const MAX_FILTER_VALUES = 16;

export type CustomIconKind = 'default' | 'bundled' | 'file';

export interface CustomIconChoice {
  kind: CustomIconKind;
  value?: string | null;
}

export interface CustomRuleRecord {
  id: string;
  name: string;
  roots: string[];
  requiresAdmin: boolean;
  icon: CustomIconChoice;
  /** A disabled rule stays saved but is skipped by every scan. */
  enabled: boolean;
  /** Filename globs such as `*.tmp`; every pattern must stay inside one folder name. */
  namePatterns: string[];
  /** Optional extension allowlist (`tmp`, `log`, ...). */
  extensions: string[];
  /** Filename globs never selected (e.g. `~$*`). */
  excludedNames: string[];
  /** Folder names skipped anywhere below the selected roots. */
  excludedSubdirectories: string[];
  minimumBytes: number | null;
  maximumBytes: number | null;
  modifiedTime: CustomCleanupModifiedTime;
  /** false = only files directly inside each selected folder. */
  recursive: boolean;
  removeEmptyDirectories: boolean;
}

/** Conservative defaults used when an older saved rule lacks filter fields. */
export function normalizeCustomRule(input: Partial<CustomRuleRecord> & Pick<CustomRuleRecord, 'id' | 'name' | 'roots' | 'icon'>): CustomRuleRecord {
  return {
    id: input.id,
    name: input.name,
    roots: Array.isArray(input.roots) ? [...input.roots] : [],
    requiresAdmin: input.requiresAdmin === true,
    icon: input.icon,
    enabled: input.enabled !== false,
    // Records saved before filter options existed behaved as `*`, any age,
    // recursively. Keeping those values preserves user expectations for old
    // rules; new rules get the conservative defaults from createRule().
    namePatterns: input.namePatterns?.length ? [...input.namePatterns] : ['*'],
    extensions: Array.isArray(input.extensions) ? [...input.extensions] : [],
    excludedNames: Array.isArray(input.excludedNames) ? [...input.excludedNames] : [],
    excludedSubdirectories: Array.isArray(input.excludedSubdirectories) ? [...input.excludedSubdirectories] : [],
    minimumBytes: typeof input.minimumBytes === 'number' ? input.minimumBytes : null,
    maximumBytes: typeof input.maximumBytes === 'number' ? input.maximumBytes : null,
    modifiedTime: input.modifiedTime ?? { mode: 'any' },
    recursive: input.recursive ?? true,
    removeEmptyDirectories: input.removeEmptyDirectories === true,
  };
}

export interface CustomCleanupDocument {
  schemaVersion: 2;
  rules: CustomRuleRecord[];
  disabledBuiltinIds: string[];
  /** Built-in rules remembered from the last scan, so the editor works offline. */
  builtinCatalog: BuiltinRuleEntry[];
}

/** One built-in rule as shown in the editor (filled from the last scan). */
export interface BuiltinRuleEntry {
  id: string;
  name: string;
  group: string;
}

const svg = (body: string, background: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="${background}"/>${body}</svg>`;

/** Icons shipped with the app, selectable without touching the disk. */
export const BUNDLED_ICONS: ReadonlyArray<{ id: string; label: string; markup: string }> = [
  {
    id: 'trash',
    label: '垃圾',
    markup: svg(
      '<path d="M7.5 8.5h9l-.7 9.2a1.6 1.6 0 0 1-1.6 1.5H9.8a1.6 1.6 0 0 1-1.6-1.5L7.5 8.5Z" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M6.4 6.6h11.2M10 6.6V5.4h4v1.2M10.6 11v5M13.4 11v5" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>',
      '#e5670a',
    ),
  },
  {
    id: 'folder',
    label: '文件夹',
    markup: svg(
      '<path d="M4.5 8.2c0-.7.6-1.2 1.2-1.2h3.4l1.4 1.6h7.8c.7 0 1.2.6 1.2 1.2v7.6c0 .7-.6 1.2-1.2 1.2H5.7c-.7 0-1.2-.6-1.2-1.2V8.2Z" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>',
      '#c38312',
    ),
  },
  {
    id: 'browser',
    label: '浏览器',
    markup: svg(
      '<circle cx="12" cy="12" r="6.4" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M5.8 10.4h12.4M5.8 13.6h12.4M12 5.6c-3.2 3.6-3.2 9.2 0 12.8M12 5.6c3.2 3.6 3.2 9.2 0 12.8" fill="none" stroke="#fff" stroke-width="1.2"/>',
      '#2f6fd0',
    ),
  },
  {
    id: 'terminal',
    label: '开发',
    markup: svg(
      '<rect x="4.6" y="5.8" width="14.8" height="12.4" rx="1.8" fill="none" stroke="#fff" stroke-width="1.5"/><path d="m8 10 2.2 2L8 14M12.6 14.2H16" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
      '#2f8f5b',
    ),
  },
  {
    id: 'box',
    label: '容器',
    markup: svg(
      '<path d="m12 5 6.2 3.4v7.2L12 19l-6.2-3.4V8.4L12 5Z" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="m5.8 8.4 6.2 3.4 6.2-3.4M12 11.8V19" fill="none" stroke="#fff" stroke-width="1.2"/>',
      '#6b4bc9',
    ),
  },
  {
    id: 'chip',
    label: '系统',
    markup: svg(
      '<rect x="7" y="7" width="10" height="10" rx="2" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M10 4.6v2.2M14 4.6v2.2M10 17.2v2.2M14 17.2v2.2M4.6 10h2.2M4.6 14h2.2M17.2 10h2.2M17.2 14h2.2" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>',
      '#2f7f99',
    ),
  },
  {
    id: 'archive',
    label: '归档',
    markup: svg(
      '<rect x="4.8" y="6.6" width="14.4" height="3.6" rx="1.2" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M6.2 10.2h11.6v6.6c0 .7-.5 1.2-1.2 1.2H7.4c-.7 0-1.2-.5-1.2-1.2v-6.6Z" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M10.4 13.4h3.2" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>',
      '#8a6242',
    ),
  },
  {
    id: 'broom',
    label: '清扫',
    markup: svg(
      '<path d="M14.4 5.4 9 10.8l4.2 4.2 5.4-5.4-4.2-4.2Z" fill="none" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 10.8c-1.4.6-2.6 1.8-3.2 3.4-.4 1-.5 2-.3 3 1-.2 2-.3 3-.7 1.6-.6 2.8-1.8 3.4-3.2" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>',
      '#b0457f',
    ),
  },
];

const DEFAULT_ICON = svg(
  '<path d="M6.6 8.6h10.8l-.9 9.4a1.5 1.5 0 0 1-1.5 1.4H9a1.5 1.5 0 0 1-1.5-1.4L6.6 8.6Z" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M5.6 6.9h12.8M10 6.9V5.8h4v1.1" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>',
  '#8c7a6b',
);

const toDataUrl = (markup: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;

const BUNDLED_BY_ID = new Map(BUNDLED_ICONS.map(icon => [icon.id, icon.markup]));

export const DEFAULT_ICON_SRC = toDataUrl(DEFAULT_ICON);

export function bundledIconSrc(id: string | null | undefined): string {
  const markup = id ? BUNDLED_BY_ID.get(id) : undefined;
  return markup ? toDataUrl(markup) : DEFAULT_ICON_SRC;
}

/** Resolves the icon for a saved record; file icons come from the async map. */
export function iconSrcFor(record: CustomRuleRecord, fileIcons: ReadonlyMap<string, string>): string {
  if (record.icon.kind === 'bundled') return bundledIconSrc(record.icon.value);
  if (record.icon.kind === 'file') return fileIcons.get(record.id) ?? DEFAULT_ICON_SRC;
  return DEFAULT_ICON_SRC;
}

export function newRuleId(): string {
  // Core restricts identifiers to ASCII alphanumerics and dashes.
  return `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function createRule(): CustomRuleRecord {
  // Conservative defaults: only top-level `*.tmp` files, older than 30 days,
  // never recursive, never removing folders. The user widens them explicitly.
  return {
    id: newRuleId(),
    name: '',
    roots: [],
    requiresAdmin: false,
    icon: { kind: 'default', value: null },
    enabled: true,
    namePatterns: ['*.tmp'],
    extensions: [],
    excludedNames: ['~$*'],
    excludedSubdirectories: ['.git', 'node_modules'],
    minimumBytes: null,
    maximumBytes: null,
    modifiedTime: { mode: 'olderThan', days: 30 },
    recursive: false,
    removeEmptyDirectories: false,
  };
}

/** Builds the payload Core expects from the editor's presentation record. */
export function toScanRule(record: CustomRuleRecord): CustomCleanupRule {
  const patterns = record.namePatterns.map(value => value.trim()).filter(Boolean);
  return {
    schemaVersion: 1,
    id: record.id,
    name: record.name.trim(),
    roots: record.roots.map(root => root.trim()),
    namePatterns: patterns.length ? patterns : ['*'],
    minimumBytes: record.minimumBytes,
    maximumBytes: record.maximumBytes,
    modifiedTime: record.modifiedTime,
    recursive: record.recursive,
    removeEmptyDirectories: record.removeEmptyDirectories,
    extensions: record.extensions.map(value => value.trim().replace(/^\./, '')).filter(Boolean),
    excludedNames: record.excludedNames.map(value => value.trim()).filter(Boolean),
    excludedSubdirectories: record.excludedSubdirectories.map(value => value.trim()).filter(Boolean),
  };
}

export function ruleIdOf(record: CustomRuleRecord): string {
  return `custom.${record.id}`;
}

export function emptyDocument(): CustomCleanupDocument {
  return { schemaVersion: 2, rules: [], disabledBuiltinIds: [], builtinCatalog: [] };
}

export async function loadCustomCleanup(): Promise<CustomCleanupDocument> {
  try {
    const document = await invoke<CustomCleanupDocument>('load_custom_rules');
    if (!document || !Array.isArray(document.rules)) return emptyDocument();
    return {
      schemaVersion: 2,
      rules: document.rules.map(rule => normalizeCustomRule(rule)),
      disabledBuiltinIds: Array.isArray(document.disabledBuiltinIds) ? document.disabledBuiltinIds : [],
      builtinCatalog: Array.isArray(document.builtinCatalog) ? document.builtinCatalog : [],
    };
  } catch {
    return emptyDocument();
  }
}

export async function saveCustomCleanup(document: CustomCleanupDocument): Promise<void> {
  await invoke('save_custom_rules', { document });
}

/** Returns a Chinese explanation when the folder cannot be used, otherwise null. */
export async function checkRoot(path: string): Promise<string | null> {
  try {
    await invoke('validate_custom_root', { path });
    return null;
  } catch (failure) {
    return typeof failure === 'string' ? failure : '无法使用这个路径';
  }
}

export async function readIcon(path: string): Promise<string | null> {
  try {
    return await invoke<string>('read_icon_data_url', { path });
  } catch {
    return null;
  }
}

/** Opens a folder picker and returns the chosen path, if any. */
export async function pickFolder(): Promise<string | null> {
  const selection = await open({ directory: true, multiple: false, title: '选择要清理的文件夹' });
  return typeof selection === 'string' ? selection : null;
}

/** Opens an icon picker and returns the chosen file path, if any. */
export async function pickIconFile(): Promise<string | null> {
  const selection = await open({
    multiple: false,
    title: '选择图标',
    filters: [{ name: '图标', extensions: ['ico', 'png', 'jpg', 'jpeg'] }],
  });
  return typeof selection === 'string' ? selection : null;
}

/** True when the record is complete enough to save. */
export function recordProblems(record: CustomRuleRecord): string[] {
  const problems: string[] = [];
  if (!record.name.trim()) problems.push('名称不能为空');
  if (record.name.trim().length > MAX_NAME_LENGTH) problems.push(`名称最多 ${MAX_NAME_LENGTH} 个字`);
  if (!record.roots.length) problems.push('至少要有一个路径');
  if (record.roots.length > MAX_CUSTOM_ROOTS) problems.push(`最多 ${MAX_CUSTOM_ROOTS} 个路径`);
  if (record.icon.kind === 'bundled' && !record.icon.value) problems.push('请选择一个内置图标');
  if (record.icon.kind === 'file' && !record.icon.value) problems.push('请选择图标文件');
  if (!record.namePatterns.some(value => value.trim())) problems.push('至少填写一个文件名匹配');
  if (record.namePatterns.length > MAX_FILTER_VALUES) problems.push(`文件名匹配最多 ${MAX_FILTER_VALUES} 条`);
  if (record.namePatterns.some(value => /[/\\]/.test(value) || value.includes('**'))) {
    problems.push('文件名匹配不能包含路径或 **');
  }
  if (record.extensions.length > MAX_FILTER_VALUES) problems.push(`扩展名最多 ${MAX_FILTER_VALUES} 个`);
  if (record.extensions.some(value => !/^[A-Za-z0-9_-]{1,16}$/.test(value.trim().replace(/^\./, '')))) {
    problems.push('扩展名只能包含字母、数字、下划线和短横线');
  }
  if (record.excludedNames.length > MAX_FILTER_VALUES) problems.push(`排除文件名最多 ${MAX_FILTER_VALUES} 条`);
  if (record.excludedNames.some(value => /[/\\]/.test(value) || value.includes('**'))) {
    problems.push('排除文件名不能包含路径或 **');
  }
  if (record.excludedSubdirectories.length > MAX_FILTER_VALUES) problems.push(`排除子目录最多 ${MAX_FILTER_VALUES} 个`);
  if (record.excludedSubdirectories.some(value => /[/\\:]/.test(value) || value === '.' || value === '..')) {
    problems.push('排除子目录只填文件夹名，不能包含路径');
  }
  if (record.minimumBytes != null && record.maximumBytes != null && record.minimumBytes > record.maximumBytes) {
    problems.push('最小大小不能大于最大大小');
  }
  if (
    record.modifiedTime.mode !== 'any' &&
    (!Number.isInteger(record.modifiedTime.days) || record.modifiedTime.days < 1 || record.modifiedTime.days > 3650)
  ) {
    problems.push('保留天数需要在 1 到 3650 之间');
  }
  return problems;
}
