use std::path::{Component, Path, PathBuf};

use mangodisk_platform::{current_platform, Platform};

use super::protected_paths::is_protected_custom_cleanup_path;
use super::protected_paths::is_protected_home_relative_path;

/// Revalidates the resolved rule root immediately before automatic cleanup.
///
/// Manual large-file and duplicate-file deletion use their own explicit
/// candidate authorization and do not call this policy. Keeping the policies
/// separate prevents a global safety net from blocking intentional user file
/// management while making declarative cleanup fail closed.
pub(crate) fn validate_automatic_cleanup_root(root: &Path, home: &Path) -> Result<(), String> {
    let Some(relative) = relative_components(root, home)? else {
        return Ok(());
    };
    if relative.is_empty() {
        return Err("automatic cleanup cannot own the user home directory".to_string());
    }

    if is_protected_home_relative_path(&relative) {
        return Err("automatic cleanup cannot own protected user content".to_string());
    }
    Ok(())
}

/// Applies the Core-owned boundaries for a directory the user selected.
///
/// Personal and developer directories are eligible, but home-wide cleanup,
/// synchronization roots, credentials, repository metadata, and durable macOS
/// Library state remain outside custom cleanup.
pub(crate) fn validate_user_selected_cleanup_root(root: &Path, home: &Path) -> Result<(), String> {
    let Some(relative) = relative_components(root, home)? else {
        return Ok(());
    };
    if relative.is_empty() {
        return Err("custom cleanup cannot own the user home directory".to_string());
    }
    if is_protected_custom_cleanup_path(&relative) {
        return Err("custom cleanup cannot own protected user content".to_string());
    }
    Ok(())
}

/// Platform directories used to decide whether a temporary root is safe.
///
/// `TEMP` / `TMP` are ordinary environment variables. A broken or hostile
/// value can point at the user profile, a personal folder, the desktop or a
/// drive root. Cleanup must skip such a directory instead of trusting it.
#[derive(Debug, Clone)]
pub(crate) struct TempRootEnvironment {
    pub home: PathBuf,
    pub local_app_data: Option<PathBuf>,
    pub roaming_app_data: Option<PathBuf>,
    pub system_root: Option<PathBuf>,
    pub program_files: Vec<PathBuf>,
    pub program_data: Option<PathBuf>,
}

const PERSONAL_HOME_DIRECTORIES: &[&str] = &[
    "desktop",
    "documents",
    "downloads",
    "pictures",
    "videos",
    "music",
    "saved games",
    "favorites",
    "contacts",
    "links",
    "searches",
];

#[cfg(windows)]
pub(crate) fn current_temp_root_environment() -> TempRootEnvironment {
    let env_path = |name: &str| {
        std::env::var_os(name)
            .map(PathBuf::from)
            .filter(|path| path.is_absolute())
    };
    let home = env_path("USERPROFILE").unwrap_or_default();
    let program_files = ["ProgramFiles", "ProgramFiles(x86)", "ProgramW6432"]
        .into_iter()
        .filter_map(env_path)
        .collect();
    TempRootEnvironment {
        home,
        local_app_data: env_path("LOCALAPPDATA"),
        roaming_app_data: env_path("APPDATA"),
        system_root: env_path("SystemRoot"),
        program_files,
        program_data: env_path("PROGRAMDATA"),
    }
}

/// Rejects temporary directories whose deletion could touch durable data.
///
/// The allowed shapes on Windows are: a directory below the current user's
/// `AppData\Local`, `%SystemRoot%\Temp` (and below), or another dedicated
/// directory that is neither protected itself nor an ancestor of protected
/// data. Symbolic links and junctions are rejected by the caller before this
/// check runs.
pub(crate) fn validate_temp_root_directory(
    root: &Path,
    environment: &TempRootEnvironment,
) -> Result<(), String> {
    if !root.is_absolute() {
        return Err("temporary directory root must be absolute".to_string());
    }
    if root
        .components()
        .any(|component| matches!(component, Component::CurDir | Component::ParentDir))
    {
        return Err("temporary directory root must be normalized".to_string());
    }
    if root.parent().is_none() {
        return Err("temporary directory root cannot be a volume root".to_string());
    }
    let platform = current_platform();
    let home = environment.home.as_path();
    let is_same_or_child = |candidate: &Path, parent: &Path| -> bool {
        platform.path_is_same_or_child(candidate, parent)
    };
    // Never allow an ancestor of durable locations. This catches TEMP=C://
    // C://Users, the user profile itself, AppData and Program Files.
    let mut protected: Vec<PathBuf> = Vec::new();
    if !home.as_os_str().is_empty() {
        protected.push(home.to_path_buf());
    }
    protected.extend(environment.local_app_data.iter().cloned());
    protected.extend(environment.roaming_app_data.iter().cloned());
    protected.extend(environment.system_root.iter().cloned());
    protected.extend(environment.program_files.iter().cloned());
    protected.extend(environment.program_data.iter().cloned());
    for directory in PERSONAL_HOME_DIRECTORIES {
        if !home.as_os_str().is_empty() {
            protected.push(home.join(directory));
        }
    }
    if !home.as_os_str().is_empty() {
        if let Ok(entries) = std::fs::read_dir(home) {
            for entry in entries.flatten() {
                let name = entry.file_name();
                let name = name.to_string_lossy();
                if name.to_ascii_lowercase().starts_with("onedrive") {
                    protected.push(entry.path());
                }
            }
        }
    }
    for location in &protected {
        if location.as_os_str().is_empty() {
            continue;
        }
        if is_same_or_child(location, root) {
            return Err(
                "temporary directory resolves to a protected location or one of its parents"
                    .to_string(),
            );
        }
    }
    // Being below a protected location is fine only for the dedicated
    // per-user temporary directory (AppData\Local\Temp) and SystemRoot\Temp.
    if !home.as_os_str().is_empty() && is_same_or_child(root, home) {
        let relative = platform
            .relative_path(root, home)
            .ok_or_else(|| "temporary directory is not relative to the profile".to_string())?;
        let components = relative
            .components()
            .filter_map(|component| component.as_os_str().to_str())
            .map(str::to_ascii_lowercase)
            .collect::<Vec<_>>();
        let allowed = components.len() >= 3
            && components[0] == "appdata"
            && components[1] == "local";
        if !allowed {
            return Err(
                "temporary directory below the user profile is not the per-user temp folder"
                    .to_string(),
            );
        }
    }
    if let Some(local_app_data) = environment.local_app_data.as_deref() {
        if is_same_or_child(root, local_app_data) {
            if platform.paths_equal(root, local_app_data) {
                return Err("temporary directory cannot be LocalAppData itself".to_string());
            }
        }
    }
    if let Some(roaming_app_data) = environment.roaming_app_data.as_deref() {
        if is_same_or_child(root, roaming_app_data) {
            return Err("temporary directory cannot be inside Roaming AppData".to_string());
        }
    }
    if let Some(system_root) = environment.system_root.as_deref() {
        if is_same_or_child(root, system_root) {
            let relative = platform
                .relative_path(root, system_root)
                .ok_or_else(|| "temporary directory is not relative to Windows".to_string())?;
            let first = relative
                .components()
                .next()
                .and_then(|component| component.as_os_str().to_str())
                .unwrap_or_default();
            if !first.eq_ignore_ascii_case("Temp") {
                return Err(
                    "temporary directory below Windows is not the Windows Temp folder".to_string(),
                );
            }
        }
    }
    if environment
        .program_files
        .iter()
        .any(|program_files| is_same_or_child(root, program_files))
    {
        return Err("temporary directory cannot be inside Program Files".to_string());
    }
    if let Some(program_data) = environment.program_data.as_deref() {
        if is_same_or_child(root, program_data) {
            return Err("temporary directory cannot be inside ProgramData".to_string());
        }
    }
    Ok(())
}

/// True when a Windows path is inside the operating system directory or a
/// Program Files installation directory. The automatic cleanup executor
/// refuses these roots, so Core drops them before scanning instead of counting
/// unreleasable files in the cleanup total.
pub(crate) fn is_windows_protected_install_root(path: &Path) -> bool {
    #[cfg(windows)]
    {
        let env_path = |name: &str| {
            std::env::var_os(name)
                .map(PathBuf::from)
                .filter(|value| value.is_absolute())
        };
        let platform = current_platform();
        ["SystemRoot", "ProgramFiles", "ProgramFiles(x86)", "ProgramW6432"]
            .into_iter()
            .filter_map(env_path)
            .any(|protected| platform.path_is_same_or_child(path, &protected))
    }
    #[cfg(not(windows))]
    {
        let _ = path;
        false
    }
}

pub(crate) fn validate_current_temp_root_directory(root: &Path) -> Result<(), String> {
    #[cfg(windows)]
    {
        validate_temp_root_directory(root, &current_temp_root_environment())
    }
    #[cfg(not(windows))]
    {
        let _ = root;
        Ok(())
    }
}

fn relative_components(path: &Path, base: &Path) -> Result<Option<Vec<String>>, String> {
    let Some(relative) = current_platform().relative_path(path, base) else {
        return Ok(None);
    };
    normalized_components(&relative).map(Some)
}

fn normalized_components(path: &Path) -> Result<Vec<String>, String> {
    let mut output = Vec::new();
    for component in path.components() {
        match component {
            Component::Prefix(_) | Component::RootDir => {
                return Err("cleanup policy requires a relative path".to_string());
            }
            Component::Normal(value) => output.push(
                value
                    .to_str()
                    .ok_or_else(|| "cleanup policy requires Unicode path roots".to_string())?
                    .to_string(),
            ),
            Component::CurDir | Component::ParentDir => {
                return Err("cleanup policy requires normalized path roots".to_string());
            }
        }
    }
    Ok(output)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[cfg(windows)]
    fn fixture_environment() -> TempRootEnvironment {
        TempRootEnvironment {
            home: PathBuf::from(r"C://Users//Fixture"),
            local_app_data: Some(PathBuf::from(r"C://Users//Fixture//AppData//Local")),
            roaming_app_data: Some(PathBuf::from(r"C://Users//Fixture//AppData//Roaming")),
            system_root: Some(PathBuf::from(r"C://Windows")),
            program_files: vec![
                PathBuf::from(r"C://Program Files"),
                PathBuf::from(r"C://Program Files (x86)"),
            ],
            program_data: Some(PathBuf::from(r"C://ProgramData")),
        }
    }

    #[cfg(windows)]
    #[test]
    fn temp_root_policy_rejects_profile_personal_and_system_locations() {
        let environment = fixture_environment();
        for dangerous in [
            r"C://",
            r"C://Users",
            r"C://Users//Fixture",
            r"C://Users//Fixture//Desktop",
            r"C://Users//Fixture//Documents//Temp",
            r"C://Users//Fixture//Downloads",
            r"C://Users//Fixture//AppData",
            r"C://Users//Fixture//AppData//Local",
            r"C://Users//Fixture//AppData//Roaming//Temp",
            r"C://Users//Fixture//OneDrive//Temp",
            r"C://Windows",
            r"C://Windows//System32",
            r"C://Windows//System32//Temp",
            r"C://Program Files//Temp",
            r"C://Program Files (x86)//Common Files",
            r"C://ProgramData//Temp",
            r"relative\Temp",
            r"C://Users//Fixture//AppData//Local//Temp//..//..//Desktop",
        ] {
            assert!(
                validate_temp_root_directory(Path::new(dangerous), &environment).is_err(),
                "TEMP={dangerous} must be rejected"
            );
        }
    }

    #[cfg(windows)]
    #[test]
    fn temp_root_policy_accepts_dedicated_temp_directories() {
        let environment = fixture_environment();
        for allowed in [
            r"C://Users//Fixture//AppData//Local//Temp",
            r"C://Users//Fixture//AppData//Local//Temp//AppData//ScopedDir",
            r"C://Windows//Temp",
            r"C://Windows//Temp//Sub",
            r"D://Scratch//Temp",
            r"E://Temp//MangoDisk",
        ] {
            assert!(
                validate_temp_root_directory(Path::new(allowed), &environment).is_ok(),
                "TEMP={allowed} should stay eligible"
            );
        }
    }

    #[test]
    fn automatic_cleanup_rejects_identity_sync_source_and_repository_roots() {
        let home = Path::new("/Users/example");
        for protected in [
            "/Users/example/.ssh/cache",
            "/Users/example/.aws/cache",
            "/Users/example/.config/tool/cache",
            "/Users/example/.local/share/tool/cache",
            "/Users/example/OneDrive/cache",
            "/Users/example/OneDrive - Example Organization/cache",
            "/Users/example/projects/generated",
            "/Users/example/workspace/app/.git/objects",
            "/Users/example/Library/Mobile Documents/com~apple~CloudDocs/cache",
            "/Users/example/Library/Application Support/CloudDocs/session/db",
            "/Users/example/Library/Application Support/FileProvider/state.db",
            "/Users/example/Library/Caches/CloudKit/CloudKitMetadata.db",
            "/Users/example/Library/Caches/com.apple.bird/session",
            "/Users/example/Library/Caches/com.apple.cloudd/session",
            "/Users/example/Library/Caches/com.apple.CloudDocs/session",
            "/Users/example/Library/Caches/com.apple.FileProvider/session",
            "/Users/example/Library/Daemon Containers/provider/state",
        ] {
            assert!(
                validate_automatic_cleanup_root(Path::new(protected), home).is_err(),
                "{protected} must remain outside automatic cleanup"
            );
        }
    }

    #[test]
    fn automatic_cleanup_allows_explicit_cache_and_package_roots() {
        let home = Path::new("/Users/example");
        for allowed in [
            "/Users/example/Library/Caches/com.example.app",
            "/Users/example/.cache/compiler",
            "/Users/example/.cargo/git/db",
            "/Users/example/.local/share/NuGet/http-cache",
            "/Users/example/.local/share/NuGet/v3-cache",
            "/Users/example/Library/Application Support/App/Code Cache",
        ] {
            assert!(
                validate_automatic_cleanup_root(Path::new(allowed), home).is_ok(),
                "{allowed} must remain eligible for a verified rule"
            );
        }
    }

    #[test]
    fn automatic_cleanup_keeps_other_local_share_state_protected() {
        let home = Path::new("/Users/example");
        for protected in [
            "/Users/example/.local/share/NuGet/config",
            "/Users/example/.local/share/Example/cache",
            "/Users/example/.local/share/NuGet/http-cache/nested",
        ] {
            assert!(
                validate_automatic_cleanup_root(Path::new(protected), home).is_err(),
                "{protected} must remain outside automatic cleanup"
            );
        }
    }

    #[test]
    fn paths_outside_the_home_are_deferred_to_platform_validation() {
        assert!(validate_automatic_cleanup_root(
            Path::new("/private/var/tmp/example"),
            Path::new("/Users/example")
        )
        .is_ok());
    }

    #[test]
    fn non_normalized_paths_fail_closed() {
        assert!(validate_automatic_cleanup_root(
            Path::new("/Users/example/projects/../Library/Caches"),
            Path::new("/Users/example")
        )
        .is_err());
    }

    #[test]
    fn user_selected_cleanup_allows_workspace_content_but_not_repository_metadata() {
        let home = Path::new("/Users/example");
        assert!(validate_user_selected_cleanup_root(
            Path::new("/Users/example/projects/app/logs"),
            home
        )
        .is_ok());
        assert!(validate_user_selected_cleanup_root(
            Path::new("/Users/example/projects/app/.git/logs"),
            home
        )
        .is_err());
        assert!(validate_user_selected_cleanup_root(Path::new("/Users/example"), home).is_err());
    }

    #[cfg(windows)]
    #[test]
    fn canonical_protected_path_remains_inside_display_home() {
        let home = std::env::temp_dir().join(format!(
            "mangodisk-protected-path-{}-{}",
            std::process::id(),
            crate::shared::clock::unix_time_ms()
        ));
        let protected = home.join(".ssh").join("cache");
        std::fs::create_dir_all(&protected).expect("the protected path fixture should be created");
        let canonical = std::fs::canonicalize(&protected)
            .expect("the protected path fixture should canonicalize");

        assert!(validate_automatic_cleanup_root(&canonical, &home).is_err());

        std::fs::remove_dir_all(home).expect("the protected path fixture should be removed");
    }
}
