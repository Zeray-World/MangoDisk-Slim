/** Thin wrapper around the two native window/layout commands owned by the slim shell. */

import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';

export type LayoutMode = 'compact' | 'expanded' | 'editor';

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
