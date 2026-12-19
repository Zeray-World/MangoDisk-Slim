/** Thin Tauri bindings for the five extra delete-file pages. */

import { invoke } from '@tauri-apps/api/core';
import { listen, type UnlistenFn } from '@tauri-apps/api/event';
import { open } from '@tauri-apps/plugin-dialog';

import type { ApplicationCloseBatchResult } from '@/lib/models/applications/application-close';
import type {
  ApplicationLeftoverPlanItem,
  ApplicationLeftoverResult,
  ApplicationLeftoverScanResult,
  ApplicationUninstallBatchPlan,
  ApplicationUninstallBatchPreparation,
  ApplicationUninstallBatchResult,
  ApplicationUninstallBatchSelection,
  ApplicationUninstallExecutionProgress,
  ApplicationUninstallScanResult,
} from '@/lib/models/applications/application';
import { EVENT_NAMES } from '@/lib/models/diagnostics/telemetry';
import type { PermanentDeleteBatchResult, PermanentDeleteCandidate } from '@/lib/models/filesystem/permanent-delete';
import type { TraversalProgress } from '@/lib/models/presentation/progress';
import type {
  PrivacyExecutionPlan,
  PrivacyExecutionProgress,
  PrivacyExecutionResult,
  PrivacyScanProgress,
  PrivacyScanResult,
} from '@/lib/models/privacy/privacy';
import type {
  AnalysisDeleteBatchResult,
  AnalysisResult,
  AnalysisScanMode,
  DirectoryEntryInfo,
} from '@/lib/models/storage/analysis';
import type {
  DuplicateFilesResult,
  DuplicateGroupPage,
  DuplicateScanLocation,
} from '@/lib/models/storage/duplicate-file';
import type { LargeFilesResult, LargeFileScanMode } from '@/lib/models/storage/large-file';
import type { ScanNameExclusion } from '@/lib/models/storage/storage-scan';
import type { VolumeInfo } from '@/lib/models/storage/volume';

export type FeatureEntry = 'large-files' | 'duplicates' | 'analysis' | 'privacy' | 'uninstall';

async function withProgress<P, T>(
  eventName: string,
  onProgress: ((progress: P) => void) | undefined,
  task: () => Promise<T>
): Promise<T> {
  let unlisten: UnlistenFn | undefined;
  if (onProgress) {
    unlisten = await listen<P>(eventName, event => onProgress(event.payload));
  }
  try {
    return await task();
  } finally {
    unlisten?.();
  }
}

export async function systemMountPoint(): Promise<string> {
  try {
    const disk = await invoke<VolumeInfo>('get_system_disk');
    return disk.mountPoint || 'C:\\';
  } catch {
    return 'C:\\';
  }
}

export async function listDisks(): Promise<VolumeInfo[]> {
  try {
    return await invoke<VolumeInfo[]>('list_disks');
  } catch {
    return [];
  }
}

export async function pickFolder(title = '选择要扫描的文件夹'): Promise<string | null> {
  const selection = await open({ directory: true, multiple: false, title });
  return typeof selection === 'string' ? selection : null;
}

export function describeFeatureError(failure: unknown): string {
  const error = failure as { code?: string; message?: string; details?: Record<string, string> };
  switch (error?.code) {
    case 'operationCancelled':
      return '已取消。';
    case 'permissionDenied':
      return '权限不足，部分位置需要管理员权限（可点右上角盾牌提权）。';
    case 'operationBusy':
      return '还有一个操作正在进行，请稍候。';
    case 'operationFailed':
      return '操作失败：文件可能正被占用或无权访问。';
    default:
      return error?.message ?? (typeof failure === 'string' ? failure : '操作失败，请重试。');
  }
}

export const featureApi = {
  largeFiles: {
    find(
      roots: string[],
      minimumBytes: number,
      scanMode: LargeFileScanMode,
      excludedPaths: string[] = [],
      excludedNames: ScanNameExclusion[] = []
    ): Promise<LargeFilesResult> {
      return invoke<LargeFilesResult>('find_large_files', {
        roots,
        minimumBytes,
        scanMode,
        excludedPaths,
        excludedNames,
      });
    },
    filter(scanId: number, minimumBytes: number): Promise<LargeFilesResult> {
      return invoke<LargeFilesResult>('filter_large_files', { scanId, minimumBytes });
    },
    cancel(): Promise<void> {
      return invoke<void>('cancel_large_files');
    },
    deletePermanently(scanId: number, selectedPaths: string[]): Promise<PermanentDeleteBatchResult> {
      return invoke<PermanentDeleteBatchResult>('delete_files_permanently', {
        scanId,
        selectedPaths,
      });
    },
    findWithProgress(
      roots: string[],
      minimumBytes: number,
      scanMode: LargeFileScanMode,
      onProgress: (progress: TraversalProgress) => void
    ): Promise<LargeFilesResult> {
      return withProgress(EVENT_NAMES.largeFilesProgress, onProgress, () =>
        featureApi.largeFiles.find(roots, minimumBytes, scanMode)
      );
    },
  },
  duplicates: {
    find(
      locations: DuplicateScanLocation[],
      minimumBytes: number,
      excludedPaths: string[] = [],
      excludedNames: ScanNameExclusion[] = []
    ): Promise<DuplicateFilesResult> {
      return invoke<DuplicateFilesResult>('find_duplicate_files', {
        locations,
        minimumBytes,
        excludedPaths,
        excludedNames,
      });
    },
    page(scanId: number, offset: number, limit: number): Promise<DuplicateGroupPage> {
      return invoke<DuplicateGroupPage>('get_duplicate_file_groups', { scanId, offset, limit });
    },
    cancel(): Promise<void> {
      return invoke<void>('cancel_duplicate_files');
    },
    deletePermanently(
      scanId: number,
      candidates: PermanentDeleteCandidate[]
    ): Promise<PermanentDeleteBatchResult> {
      return invoke<PermanentDeleteBatchResult>('delete_duplicate_files_permanently', {
        scanId,
        candidates,
      });
    },
    findWithProgress(
      locations: DuplicateScanLocation[],
      minimumBytes: number,
      onProgress: (progress: TraversalProgress) => void
    ): Promise<DuplicateFilesResult> {
      return withProgress(EVENT_NAMES.duplicateFilesProgress, onProgress, () =>
        featureApi.duplicates.find(locations, minimumBytes)
      );
    },
  },
  analysis: {
    analyze(
      path: string | null,
      refresh: boolean,
      scanMode: AnalysisScanMode,
      excludedPaths: string[] = [],
      excludedNames: ScanNameExclusion[] = []
    ): Promise<AnalysisResult> {
      return invoke<AnalysisResult>('analyze_path', {
        path,
        refresh,
        excludedPaths,
        excludedNames,
        scanMode,
      });
    },
    analyzeWithProgress(
      path: string | null,
      refresh: boolean,
      scanMode: AnalysisScanMode,
      onProgress: (progress: TraversalProgress) => void
    ): Promise<AnalysisResult> {
      return withProgress(EVENT_NAMES.analysisProgress, onProgress, () =>
        featureApi.analysis.analyze(path, refresh, scanMode)
      );
    },
    cancel(): Promise<void> {
      return invoke<void>('cancel_analysis');
    },
    deleteEntries(scanId: number, selectedPaths: string[]): Promise<AnalysisDeleteBatchResult> {
      return invoke<AnalysisDeleteBatchResult>('delete_analysis_entries_permanently', {
        scanId,
        selectedPaths,
      });
    },
  },
  privacy: {
    scanWithProgress(
      timeRange: 'lastHour' | 'today' | 'lastSevenDays' | 'allTime',
      onProgress: (progress: PrivacyScanProgress) => void
    ): Promise<PrivacyScanResult> {
      let unlisten: UnlistenFn | undefined;
      const task = (async () => {
        unlisten = await listen<PrivacyScanProgress>(EVENT_NAMES.privacyScanProgress, event =>
          onProgress(event.payload)
        );
        try {
          return await invoke<PrivacyScanResult>('scan_privacy', { request: { timeRange } });
        } finally {
          unlisten?.();
        }
      })();
      return task;
    },
    cancelScan(): Promise<void> {
      return invoke<void>('cancel_privacy_scan');
    },
    prepare(scanId: string, tokens: string[]): Promise<PrivacyExecutionPlan> {
      return invoke<PrivacyExecutionPlan>('prepare_privacy_execution', {
        request: { scanId, tokens },
      });
    },
    closeBrowsers(
      planId: string,
      sourceIds: string[],
      mode: 'graceful' | 'force'
    ): Promise<ApplicationCloseBatchResult> {
      return invoke<ApplicationCloseBatchResult>('close_privacy_browsers', {
        request: { planId, sourceIds, mode },
      });
    },
    executeWithProgress(
      planId: string,
      excludedSourceIds: string[],
      onProgress: (progress: PrivacyExecutionProgress) => void
    ): Promise<PrivacyExecutionResult> {
      return withProgress(EVENT_NAMES.privacyExecutionProgress, onProgress, () =>
        invoke<PrivacyExecutionResult>('execute_privacy', {
          request: { planId, excludedSourceIds },
        })
      );
    },
    cancelExecution(): Promise<void> {
      return invoke<void>('cancel_privacy_execution');
    },
  },
  applications: {
    scanUninstallCatalogWithProgress(
      onProgress: (progress: TraversalProgress) => void
    ): Promise<ApplicationUninstallScanResult> {
      return withProgress(EVENT_NAMES.applicationUninstallProgress, onProgress, () =>
        invoke<ApplicationUninstallScanResult>('scan_application_uninstall_catalog')
      );
    },
    cancelCatalogScan(): Promise<void> {
      return invoke<void>('cancel_application_uninstall_catalog_scan');
    },
    closeUninstallApplications(
      applicationIds: string[],
      mode: 'graceful' | 'force',
      catalogRevision: string
    ): Promise<{ closeResult: ApplicationCloseBatchResult; catalog: ApplicationUninstallScanResult }> {
      return invoke('close_application_uninstall_applications', {
        request: { applicationIds, mode },
        catalogRevision,
      });
    },
    prepareBatch(
      selections: ApplicationUninstallBatchSelection[],
      catalogRevision: string
    ): Promise<ApplicationUninstallBatchPreparation> {
      return invoke<ApplicationUninstallBatchPreparation>('prepare_application_uninstall_batch', {
        selections,
        catalogRevision,
      });
    },
    executeBatchWithProgress(
      plan: ApplicationUninstallBatchPlan,
      onProgress: (progress: ApplicationUninstallExecutionProgress) => void
    ): Promise<ApplicationUninstallBatchResult> {
      let unlisten: UnlistenFn | undefined;
      return (async () => {
        unlisten = await listen<ApplicationUninstallExecutionProgress>(
          EVENT_NAMES.applicationUninstallExecutionProgress,
          event => onProgress(event.payload)
        );
        try {
          return await invoke<ApplicationUninstallBatchResult>(
            'execute_application_uninstall_batch',
            { plan, dryRun: false, authorizationPrompt: '卸载所选应用并清理关联残留文件' }
          );
        } finally {
          unlisten?.();
        }
      })();
    },
    cancelExecution(): Promise<void> {
      return invoke<void>('cancel_application_uninstall_execution');
    },
    scanLeftovers(): Promise<ApplicationLeftoverScanResult> {
      return invoke<ApplicationLeftoverScanResult>('scan_application_leftovers');
    },
    executeLeftovers(
      reviewedItems: ApplicationLeftoverPlanItem[]
    ): Promise<ApplicationLeftoverResult> {
      return invoke<ApplicationLeftoverResult>('execute_application_leftovers', {
        reviewedItems,
        dryRun: false,
        deepCleanupOperationId: crypto.randomUUID(),
      });
    },
    cancelLeftovers(): Promise<void> {
      return invoke<void>('cancel_application_leftovers');
    },
  },
};

export type { DirectoryEntryInfo };
