pub(crate) mod applicability;
pub(crate) mod cleaners;
mod codex_worktrees;
mod custom_session;
mod exclusions;
pub(crate) mod measurement;
mod models;
mod plan;
mod rule_execution;
pub(crate) mod rules;
mod scan;
mod service;
pub(crate) mod source_selection;
mod volume_scope;

pub(crate) use models::apply_cleaner_impact;
pub use models::{
    CleanupActionKind, CleanupActionReason, CleanupActionResult, CleanupActionStatus,
    CleanupApplicationCloseIdentity, CleanupApplicationCloseRequest, CleanupApplicationIcon,
    CleanupAutomationProfile, CleanupCategory, CleanupExecutionProgress,
    CleanupExecutionRuleResult, CleanupExecutionStage, CleanupGroup, CleanupImpact, CleanupPlan,
    CleanupRequest, CleanupResult, CleanupScanEngineInfo, CleanupScanResult,
    CleanupSourceBlockReason, CleanupSourceDetail, CleanupSourceSelection,
    CleanupSourceSelectionMode, CustomCleanupModifiedTime, CustomCleanupRule, RiskLevel,
    ScanItemStatus, ScanRuleResult, CLEANUP_AUTOMATION_PROFILE_SCHEMA_VERSION,
    CLEANUP_PLAN_SCHEMA_VERSION, CUSTOM_CLEANUP_RULE_SCHEMA_VERSION,
};
/// Validates one user-chosen custom cleanup root and returns its canonical path.
/// The slim shell calls this while the user edits a rule so a rejected folder is
/// explained immediately instead of failing later during the scan.
pub fn validate_custom_cleanup_root(root: &std::path::Path) -> Result<std::path::PathBuf, String> {
    rule_execution::validate_custom_rule_root(root)
}

pub use plan::CleanupPlanService;
pub use scan::CleanupScanService;
pub use service::CleanupService;
