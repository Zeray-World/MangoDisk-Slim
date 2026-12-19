export type LargeFileScanMode = 'quick' | 'complete';

export interface LargeFileEntry {
  name: string;
  path: string;
  parentPath: string;
  bytes: number;
  modifiedAtMs: number | null;
}

export interface LargeFilesResult {
  scanId: number;
  roots: string[];
  scannedAtMs: number;
  scanMode: LargeFileScanMode;
  minimumBytes: number;
  totalBytes: number;
  totalCount: number;
  returnedCount: number;
  truncated: boolean;
  skippedCount: number;
  entries: LargeFileEntry[];
}
