export type AnalysisScanMode = 'standard' | 'fast';

export interface DirectoryEntryInfo {
  sizeStatus?: 'complete' | 'partial' | 'unavailable';
  name: string;
  path: string;
  bytes: number;
  fileCount: number;
  isDirectory: boolean;
  modifiedAtMs: number | null;
  contentFingerprint: string | null;
  deletionProtection?: 'systemManagedFile' | 'protectedPath' | null;
}

export interface AnalysisDirectoryNode {
  name: string;
  path: string;
  bytes: number;
  fileCount: number;
  totalEntryCount?: number;
  children: AnalysisDirectoryNode[];
  files?: DirectoryEntryInfo[];
}

export interface AnalysisResult {
  policyVersion?: number;
  scanMode?: AnalysisScanMode;
  scanId: number;
  root: string;
  scannedAtMs: number;
  totalBytes: number;
  totalEntryCount?: number;
  skippedCount: number;
  truncated: boolean;
  entries: DirectoryEntryInfo[];
  directoryHierarchy?: AnalysisDirectoryNode[];
}

export interface AnalysisDeleteFailure {
  path: string;
  reason: string | null;
}

export interface AnalysisDeleteBatchResult {
  schemaVersion: number;
  removedPaths: string[];
  failed: AnalysisDeleteFailure[];
  notAttemptedPaths: string[];
  requiresRescan: boolean;
  releasedBytes: number;
  updatedResults: AnalysisResult[];
  invalidatedScanIds: number[];
}
