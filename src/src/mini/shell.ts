/** Thin wrapper around the two native window/layout commands owned by the slim shell. */

import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';

import type { StarReminderAction, StarReminderState } from './star-reminder';

export type LayoutMode = 'compact' | 'expanded' | 'editor';

/** Native launch counter persisted to C:\Program Files\Mangdisk-slim\启动次数.json. */
export function registerStarReminderLaunch(): Promise<StarReminderState> {
  return invoke<StarReminderState>('register_star_reminder_launch');
}

/** Persists the reminder choice and returns the stored state. */
export function dismissStarReminder(action: StarReminderAction): Promise<StarReminderState> {
  return invoke<StarReminderState>('dismiss_star_reminder', { action });
}

/** Loads the reminder icon from `1.ico` next to the executable. */
export function readStarReminderIcon(): Promise<string | null> {
  return invoke<string | null>('read_star_reminder_icon');
}

/** Opens the project repository in the default browser. */
export function openStarReminderProject(): Promise<void> {
  return invoke<void>('open_star_reminder_project');
}

export function setLayout(mode: LayoutMode): Promise<void> {
  return invoke<void>('set_window_layout', { mode });
}

export function isElevated(): Promise<boolean> {
  return invoke<boolean>('app_privilege_state');
}

export function requestElevation(): Promise<boolean> {
  return invoke<boolean>('restart_application_as_administrator', { analysisScanId: null });
}

export function minimizeWindow(): void {
  void getCurrentWindow().minimize();
}

export function closeWindow(): void {
  void getCurrentWindow().close();
}
