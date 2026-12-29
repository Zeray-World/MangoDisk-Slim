mod custom;
mod declarative_catalog;
mod declarative_schema;
mod matcher;
mod models;
pub(crate) mod protected_paths;
pub(crate) mod root_validation;
mod scan_plan;
mod validation;

pub(crate) use custom::compile_custom_rules;
pub(crate) use custom::prepare_custom_scan_rules;
pub(crate) use matcher::{matches_rule, maximum_match_depth};
pub(crate) use models::{ApplicabilityProbe, CompiledRule, MatcherSpec, RuleRiskLevel};
pub(crate) use scan_plan::{compile_scan_plan, RootScanTask, ScanPlan};

use std::collections::BTreeMap;

use super::CustomCleanupRule;

/// Catalog diagnostics contain metadata only, never user paths or scan results.
pub(crate) struct RuleCatalogDiagnostics {
    pub total_count: usize,
    pub lifecycle_counts: BTreeMap<&'static str, usize>,
    pub metadata_digest: String,
}

/// The only registry entry point used by scanning and cleanup services.
pub(crate) fn registry() -> Result<Vec<CompiledRule>, String> {
    // Declarative sources are cached after validation, but dynamic profile and
    // IDE roots are compiled for each operation. A long-running application
    // therefore observes roots created after startup without retaining stale
    // filesystem paths in a process-wide registry.
    compile_registry()
}

/// Builds the declarative rule scope shared by scanning and execution. A
/// custom-only operation must not compile or authorize built-in rules merely
/// because both workflows use the same underlying cleanup pipeline.
pub(crate) fn compile_scoped_rules(
    custom_rules: &[CustomCleanupRule],
    include_standard_rules: bool,
) -> Result<Vec<CompiledRule>, String> {
    let mut rules = if include_standard_rules {
        registry()?
    } else {
        Vec::new()
    };
    rules.extend(compile_custom_rules(custom_rules)?);
    Ok(rules)
}

fn compile_registry() -> Result<Vec<CompiledRule>, String> {
    let specs = declarative_catalog::load_current_platform()?;
    let rules = validation::compile_rules(specs)?;
    let metadata_digest = catalog_metadata_digest(&rules);
    log::debug!(
        "cleanup_rule_catalog_compiled rule_count={} schema_version={} metadata_digest={}",
        rules.len(),
        models::RULE_SCHEMA_VERSION,
        metadata_digest
    );
    Ok(rules)
}

pub(crate) fn catalog_diagnostics() -> Result<RuleCatalogDiagnostics, String> {
    let rules = registry()?;
    let mut lifecycle_counts = BTreeMap::new();
    for rule in &rules {
        *lifecycle_counts
            .entry(rule.verification.lifecycle.as_str())
            .or_insert(0) += 1;
    }
    Ok(RuleCatalogDiagnostics {
        total_count: rules.len(),
        lifecycle_counts,
        metadata_digest: catalog_metadata_digest(&rules),
    })
}

/// Digest of scan boundaries and execution risk used for baseline comparability.
pub(crate) fn compatibility_digest() -> Result<String, String> {
    let mut rules = registry()?;
    rules.sort_by(|left, right| left.id.cmp(&right.id));
    let mut hasher = blake3::Hasher::new();
    for rule in rules {
        hasher.update(rule.id.as_bytes());
        hasher.update(rule.category.as_str().as_bytes());
        hasher.update(format!("{:?}", rule.risk).as_bytes());
        hasher.update(&[
            u8::from(rule.default_selected),
            u8::from(rule.recommended_selected),
            u8::from(rule.requires_app_close()),
            u8::from(rule.deletes_whole_root()),
        ]);
        hasher.update(format!("{:?}", rule.matcher).as_bytes());
        hasher.update(format!("{:?}", rule.applicability).as_bytes());
        for process_name in &rule.required_stopped_processes {
            hasher.update(process_name.as_bytes());
            hasher.update(&[0]);
        }
        let mut roots = rule.roots;
        roots.sort();
        for root in roots {
            hasher.update(root.to_string_lossy().as_bytes());
            hasher.update(&[0]);
        }
    }
    Ok(hasher.finalize().to_hex().to_string())
}

/// Metadata digest independent from filesystem scan results.
fn catalog_metadata_digest(rules: &[CompiledRule]) -> String {
    let mut hasher = blake3::Hasher::new();
    for rule in rules {
        hasher.update(rule.id.as_bytes());
        hasher.update(&rule.schema_version.to_le_bytes());
        hasher.update(&rule.rule_version.to_le_bytes());
        hasher.update(rule.platform.as_str().as_bytes());
        hasher.update(rule.category.as_str().as_bytes());
        hasher.update(rule.verification.lifecycle.as_str().as_bytes());
        hasher.update(rule.verification.evidence.as_bytes());
        hasher.update(rule.verification.verified_at.as_bytes());
        hasher.update(rule.verification.verified_platform.as_str().as_bytes());
    }
    hasher.finalize().to_hex().to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn current_platform_catalog_compiles_from_declarative_sources() {
        let rules = registry().expect("the current platform catalog must compile");

        assert_eq!(
            !rules.is_empty(),
            cfg!(windows),
            "Slim must load the Windows catalog only on Windows"
        );
        assert!(rules
            .iter()
            .all(|rule| { !rule.default_selected || matches!(rule.risk, RuleRiskLevel::Safe) }));
        assert!(rules
            .iter()
            .all(|rule| !rule.verification.evidence.is_empty()));
    }

    #[test]
    fn catalog_never_selects_non_unnoticeable_rules_by_default() {
        let rules = registry().expect("the current platform catalog must compile");
        for rule in &rules {
            if rule.default_selected {
                assert_eq!(
                    rule.impact,
                    crate::cleanup::CleanupImpact::Unnoticeable,
                    "{} defaults to selection without being unnoticeable",
                    rule.id
                );
            }
            assert_eq!(rule.cleanup_tier(), rule.impact.tier());
        }
    }

    #[cfg(windows)]
    #[test]
    fn windows_catalog_restores_legacy_rules_and_classifies_them_into_tiers() {
        let rules = registry().expect("the Windows catalog must compile");

        // 199 of the 253 legacy cc.* rules remain active; 54 dead/discontinued or
        // unsafe legacy rules were retired to backup on 2026-12-25 (37 rules whose
        // roots were all system-protected and never scanned, plus obsolete apps and
        // rules with unsafe targets such as WebCache transaction logs).
        let legacy: Vec<_> = rules.iter().filter(|rule| rule.id.starts_with("cc.")).collect();
        assert_eq!(
            legacy.len(),
            199,
            "expected 199 retained legacy cc.* rules after retiring the 54 useless rules"
        );
        assert!(rules.iter().any(|rule| rule.id == "dev.copilot-cli-cache"));
        assert!(rules.iter().any(|rule| rule.id == "app.obs-diagnostic-cache"));

        // Every shared invariant still holds after restoring the legacy rules.
        for rule in &rules {
            if rule.default_selected {
                assert_eq!(
                    rule.impact,
                    crate::cleanup::CleanupImpact::Unnoticeable,
                    "{} defaults to selection without being unnoticeable",
                    rule.id
                );
            }
            assert_eq!(rule.cleanup_tier(), rule.impact.tier());
            for root in &rule.roots {
                if let Some(system_root) =
                    std::env::var_os("SystemRoot").map(std::path::PathBuf::from)
                {
                    assert!(
                        !current_root_is_within(root, &system_root),
                        "{} exposes a protected Windows root to scanning",
                        rule.id
                    );
                }
                if let Some(program_files) =
                    std::env::var_os("ProgramFiles").map(std::path::PathBuf::from)
                {
                    assert!(
                        !current_root_is_within(root, &program_files),
                        "{} exposes a Program Files root to scanning",
                        rule.id
                    );
                }
            }
        }

        let rule = |id: &str| {
            rules
                .iter()
                .find(|rule| rule.id == id)
                .unwrap_or_else(|| panic!("missing rule {id}"))
        };

        // Retired rules (including rules with only system-protected roots) never
        // enter the active catalog and never scan or count bytes.
        for retired in ["cc.java-3", "cc.windows-log-files-6", "cc.daemon-tools-2"] {
            assert!(
                !rules.iter().any(|rule| rule.id == retired),
                "retired rule must not be active: {retired}"
            );
        }

        // Tier 1: historical diagnostic logs keep their file gate and gain a
        // 30-day retention gate; they participate in default selection.
        let logs = rule("cc.acronis-true-image");
        assert_eq!(logs.impact, crate::cleanup::CleanupImpact::Unnoticeable);
        assert!(logs.default_selected);
        assert!(matches!(
            &logs.matcher,
            MatcherSpec::AllOf(items)
                if items.iter().any(|item| matches!(item, MatcherSpec::OlderThanDays(days) if *days >= 30))
                    && items.iter().any(|item| matches!(item, MatcherSpec::NameGlob(_)))
        ));

        // Tier 2: explicit cache directories stay rebuildable without an age gate.
        let cache = rule("cc.acrobat-distiller-10-2");
        assert_eq!(cache.impact, crate::cleanup::CleanupImpact::Rebuild);
        assert!(!cache.default_selected);
        assert!(cache.recommended_selected);

        // Tier 3: broad temporary/download targets require explicit confirmation
        // and are limited to files older than 30 days.
        let temp = rule("cc.shareaza");
        assert_eq!(temp.impact, crate::cleanup::CleanupImpact::Permanent);
        assert!(!temp.default_selected);
        assert!(!temp.recommended_selected);
        assert!(matches!(
            &temp.matcher,
            MatcherSpec::AllOf(items)
                if items.iter().any(|item| matches!(item, MatcherSpec::OlderThanDays(days) if *days >= 30))
        ));
        for id in ["cc.pdfcreator-4", "cc.nitro-pro-9-1", "cc.kingsoft-office-2013-3"] {
            assert_eq!(
                rule(id).impact,
                crate::cleanup::CleanupImpact::Permanent,
                "{id} must stay in the deep-confirmation tier"
            );
            assert!(!rule(id).default_selected, "{id}");
        }
        assert_eq!(
            rule("dev.copilot-cli-cache").impact,
            crate::cleanup::CleanupImpact::Permanent
        );
        assert_eq!(
            rule("app.obs-diagnostic-cache").impact,
            crate::cleanup::CleanupImpact::Permanent
        );
        assert!(!rule("dev.copilot-cli-cache").default_selected);
    }

    #[cfg(windows)]
    fn current_root_is_within(root: &std::path::Path, protected: &std::path::Path) -> bool {
        use mangodisk_platform::{current_platform, Platform};
        current_platform().path_is_same_or_child(root, protected)
    }

    #[cfg(windows)]
    #[test]
    fn windows_high_risk_rules_carry_the_reviewed_boundaries() {
        let rules = registry().expect("the Windows catalog must compile");
        let rule = |id: &str| {
            rules
                .iter()
                .find(|rule| rule.id == id)
                .unwrap_or_else(|| panic!("missing rule {id}"))
        };

        let crash = rule("system.crash-dumps");
        assert!(!crash.default_selected);
        assert_eq!(crash.impact, crate::cleanup::CleanupImpact::Permanent);
        assert!(matches!(
            &crash.matcher,
            MatcherSpec::AllOf(items)
                if items.iter().any(|item| matches!(item, MatcherSpec::FileOnly))
                    && items.iter().any(|item| matches!(item, MatcherSpec::ExtensionIn(values) if values == &vec!["dmp".to_string()]))
                    && items.iter().any(|item| matches!(item, MatcherSpec::OlderThanDays(days) if *days >= 30))
        ));

        let temp = rule("system.user-temp");
        assert!(temp.temp_root_policy);
        assert_eq!(temp.impact, crate::cleanup::CleanupImpact::Unnoticeable);
        assert!(matches!(
            &temp.matcher,
            MatcherSpec::AllOf(items)
                if items.iter().any(|item| matches!(item, MatcherSpec::OlderThanDays(days) if *days >= 7))
                    && items.iter().any(|item| matches!(item, MatcherSpec::FileOnly))
                    && items.iter().any(|item| matches!(item, MatcherSpec::ExtensionIn(_)))
        ));

        let wer = rule("system.error-reports");
        assert_eq!(wer.impact, crate::cleanup::CleanupImpact::Unnoticeable);
        assert!(wer
            .roots
            .iter()
            .all(|root| !root.to_string_lossy().contains("ReportQueue")));

        for id in ["system.directx-shader-cache", "system.thumbnail-cache"] {
            let rule = rule(id);
            assert!(!rule.default_selected, "{id} must be opt-in");
            assert_eq!(rule.impact, crate::cleanup::CleanupImpact::Rebuild);
        }

        let package_manager = rule("dev.package-manager-cache");
        assert!(
            package_manager
                .roots
                .iter()
                .all(|root| !root.to_string_lossy().to_ascii_lowercase().ends_with("deno")),
            "Deno profile data must never be a cleanup root"
        );
        assert!(package_manager
            .roots
            .iter()
            .any(|root| root.to_string_lossy().to_ascii_lowercase().ends_with("composer")));

        for id in [
            "app.winget-diagnostic-logs",
            "app.powertoys-diagnostic-logs",
            "dev.vscode-diagnostic-logs",
            "app.wechat-diagnostic-logs",
            "app.wps-diagnostic-logs",
        ] {
            let rule = rule(id);
            assert_eq!(rule.impact, crate::cleanup::CleanupImpact::Unnoticeable, "{id}");
            assert!(rule.default_selected, "{id}");
            assert!(matches!(
                &rule.matcher,
                MatcherSpec::AllOf(items)
                    if items.iter().any(|item| matches!(item, MatcherSpec::OlderThanDays(days) if *days >= 30))
            ));
        }

        let editor = rule("dev.editor-cache");
        assert_eq!(editor.impact, crate::cleanup::CleanupImpact::Rebuild);
        assert!(
            editor
                .roots
                .iter()
                .all(|root| !root.to_string_lossy().to_ascii_lowercase().ends_with("logs")),
            "editor logs are owned by the dedicated diagnostic-log rules"
        );
    }

    #[test]
    fn custom_only_scope_excludes_the_standard_catalog() {
        let rules = compile_scoped_rules(&[], false).expect("custom-only scope must compile");

        assert!(rules.is_empty());
    }

    #[cfg(windows)]
    #[test]
    fn safe_application_cache_rules_are_recommended() {
        let rules = registry().expect("the current platform catalog must compile");
        let application_rules = rules
            .iter()
            .filter(|rule| {
                rule.category.as_str() == "application" && matches!(rule.risk, RuleRiskLevel::Safe)
            })
            .collect::<Vec<_>>();

        assert!(
            !application_rules.is_empty(),
            "the current platform must provide application cache rules"
        );
        assert!(
            application_rules
                .iter()
                .all(|rule| rule.recommended_selected),
            "every safe application cache rule must participate in the shared recommendation"
        );
    }

    #[cfg(target_os = "macos")]
    #[test]
    fn macos_catalog_never_owns_the_entire_user_cache_directory() {
        let cache_root =
            std::path::PathBuf::from(std::env::var_os("HOME").unwrap()).join("Library/Caches");
        let rules = registry().expect("the macOS catalog must compile");
        assert!(rules
            .iter()
            .flat_map(|rule| &rule.roots)
            .all(|root| root != &cache_root));
    }
}
