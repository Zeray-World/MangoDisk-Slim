export interface PermanentDeleteCandidate {
  path: string;
  expectedBytes: number;
  expectedModifiedAtMs: number | null;
}

export interface PermanentDeleteFailure {
  path: string;
  message: string;
  reason?: string;
  partial?: boolean;
}

export interface PermanentDeleteBatchResult {
  removedPaths: string[];
  alreadyAbsentPaths?: string[];
  failed: PermanentDeleteFailure[];
  releasedBytesIsEstimate?: boolean;
  releasedBytes: number;
}
