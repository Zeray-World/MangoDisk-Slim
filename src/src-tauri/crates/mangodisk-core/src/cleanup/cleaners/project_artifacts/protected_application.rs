//! Protection for installed application directories that happen to contain a
//! `package.json` and a bundled `node_modules`.
//!
//! DeepSeek Harness ships an unpacked Electron `resources/app` directory whose
//! package is `@deepseek-ai/dsh-desktop`. Treating it as an ordinary Node.js
//! project deletes the runtime the application needs to start, so these roots
//! are excluded before any artifact candidate is planned or revalidated.

use std::{fs, path::Path};

const MAX_PACKAGE_JSON_BYTES: u64 = 1024 * 1024;
const HARNESS_EXECUTABLE_NAME: &str = "deepseek harness.exe";
const HARNESS_PACKAGE_PREFIX: &str = "@deepseek-ai/dsh";
const HARNESS_PACKAGE_FIELDS: &[&str] = &[
    "dshdesktopappid",
    "dshdesktopupdatechannel",
    "dshmandatoryupdatepolicy",
    "dshbuildcommit",
    "dshbuilddirty",
];

/// Returns true when the directory (or one of its descendants) belongs to an
/// installed DeepSeek Harness application and must never be cleaned as a
/// development project artifact.
pub(super) fn is_protected_application_project(project_root: &Path) -> bool {
    has_protected_path_component(project_root)
        || has_harness_dot_marker(project_root)
        || package_declares_harness(project_root)
        || is_packaged_electron_resources_app(project_root)
        || has_harness_install_marker(project_root)
}

/// Same check for an artifact candidate path. A candidate always lives under
/// its project root, so the component and marker checks cover nested runtimes
/// such as `resources/app/dsh/node_modules`.
pub(super) fn is_protected_application_path(path: &Path) -> bool {
    has_protected_path_component(path) || has_harness_dot_marker(path)
}

fn has_protected_path_component(path: &Path) -> bool {
    path.components().any(|component| {
        let name = component.as_os_str().to_string_lossy().to_ascii_lowercase();
        name == ".dsh"
            || name == "dsh_desktop"
            || name.contains("dshpurge")
            || name.contains("deepseek harness")
    })
}

fn has_harness_dot_marker(path: &Path) -> bool {
    fs::symlink_metadata(path.join(".dsh")).is_ok()
}

fn package_declares_harness(project_root: &Path) -> bool {
    let package = project_root.join("package.json");
    let metadata = match fs::symlink_metadata(&package) {
        Ok(metadata) => metadata,
        Err(_) => return false,
    };
    if !metadata.is_file() || metadata.len() > MAX_PACKAGE_JSON_BYTES {
        return false;
    }
    let text = match fs::read_to_string(&package) {
        Ok(text) => text,
        Err(_) => return false,
    };
    let value: serde_json::Value = match serde_json::from_str(&text) {
        Ok(value) => value,
        Err(_) => return false,
    };
    let Some(object) = value.as_object() else {
        return false;
    };
    if object
        .get("name")
        .and_then(serde_json::Value::as_str)
        .is_some_and(|name| name.to_ascii_lowercase().starts_with(HARNESS_PACKAGE_PREFIX))
    {
        return true;
    }
    object.keys().any(|key| {
        let lower = key.to_ascii_lowercase();
        HARNESS_PACKAGE_FIELDS.contains(&lower.as_str()) || lower.starts_with("dshdesktop")
    })
}

fn is_packaged_electron_resources_app(project_root: &Path) -> bool {
    let Some(parent) = project_root.parent() else {
        return false;
    };
    let Some(parent_name) = parent.file_name() else {
        return false;
    };
    if !parent_name
        .to_string_lossy()
        .eq_ignore_ascii_case("resources")
    {
        return false;
    }
    let Ok(entries) = fs::read_dir(parent) else {
        return false;
    };
    entries.flatten().any(|entry| {
        let name = entry.file_name().to_string_lossy().to_ascii_lowercase();
        name == "app.asar"
            || name == "app.asar.unpacked"
            || name == "default_app.asar"
            || name.starts_with("app.asar.")
            || name.contains("dshpurge")
    })
}

fn has_harness_install_marker(project_root: &Path) -> bool {
    // Inspect only a short ancestor chain: an installed Electron application
    // keeps its executable at the install root, at most a few levels above
    // `resources/app`.
    for ancestor in project_root.ancestors().take(5) {
        let Ok(entries) = fs::read_dir(ancestor) else {
            continue;
        };
        if entries.flatten().any(|entry| {
            entry
                .file_name()
                .to_string_lossy()
                .eq_ignore_ascii_case(HARNESS_EXECUTABLE_NAME)
        }) {
            return true;
        }
    }
    false
}

#[cfg(test)]
mod tests {
    use super::*;

    fn write_package(directory: &Path, body: &str) {
        fs::create_dir_all(directory).expect("fixture directory must be created");
        fs::write(directory.join("package.json"), body).expect("fixture package.json must be written");
    }

    #[test]
    fn harness_package_identity_and_layout_are_protected() {
        let fixture = std::env::temp_dir().join(format!(
            "mangodisk-protected-application-{}-{}",
            std::process::id(),
            NEXT_TEST_ID.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
        ));
        let resources = fixture.join("DSH_Desktop/resources");
        let app = resources.join("app");
        let runtime = app.join("dsh");
        let backup = resources.join("app.dshpurge-prev");
        write_package(
            &app,
            r#"{"name":"@deepseek-ai/dsh-desktop","dshDesktopAppId":"com.deepseek.dsh"}"#,
        );
        write_package(
            &runtime,
            r#"{"name":"@deepseek-ai/dsh-desktop-runtime"}"#,
        );
        write_package(&backup, r#"{"name":"app-copy"}"#);
        fs::write(resources.join("app.asar"), b"asar").expect("fixture asar marker");
        let dot_marker = fixture.join(".dsh/project");
        write_package(&dot_marker, r#"{"name":"demo"}"#);
        let normal = fixture.join("normal-project");
        write_package(&normal, r#"{"name":"demo"}"#);

        assert!(is_protected_application_project(&app));
        assert!(is_protected_application_project(&runtime));
        assert!(is_protected_application_project(&backup));
        assert!(is_protected_application_path(&app.join("node_modules")));
        assert!(is_protected_application_project(&dot_marker));
        assert!(!is_protected_application_project(&normal));

        let _ = fs::remove_dir_all(&fixture);
    }

    static NEXT_TEST_ID: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(1);
}
