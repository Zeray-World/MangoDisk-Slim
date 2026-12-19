export type DuplicateScanLocationMode = 'cleanable' | 'protected';
export type DuplicateEntryDeletePolicy = 'cleanable' | 'protected';
export type DuplicateGroupKind = 'file' | 'directory';

export interface DuplicateScanLocation {
  path: string;
  mode: DuplicateScanLocationMode;
}

export interface DuplicateFileEntry {
  name: string;
  path: string;
  parentPath: string;
  bytes: number;
  allocatedBytes: number;
  modifiedAtMs: number | null;
  deletePolicy: DuplicateEntryDeletePolicy;
}

export interface DuplicateGroup {
  id: string;
  hash: string;
  kind: DuplicateGroupKind;
  bytesPerFile: number;
  fileCountPerEntry: number;
  reclaimableBytes: number;
  entries: DuplicateFileEntry[];
}

export interface DuplicateFilesResult {
  scanId: number;
  roots: string[];
  protectedRoots: string[];
  scannedAtMs: number;
  scannedFileCount: number;
  skippedCount: number;
  duplicateFileCount: number;
  totalDuplicateBytes: number;
  reclaimableBytes: number;
  totalGroupCount: number;
  returnedGroupCount: number;
  truncated: boolean;
  groups: DuplicateGroup[];
}

export interface DuplicateGroupPage {
  scanId: number;
  offset: number;
  nextOffset: number | null;
  totalCount: number;
  groups: DuplicateGroup[];
}
