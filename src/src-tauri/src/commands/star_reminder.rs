//! Persistent launch counter and helpers for the Star reminder.
//!
//! The primary record lives next to the executable in
//! `<程序目录>\启动次数.json`, together with the reminder icon `1.ico`, so the
//! launch count stays visible alongside the portable build instead of hiding
//! in the WebView profile. If the executable directory is not writable, a
//! per-user mirror under the application data directory keeps counting and is
//! merged back on the next launch. Reminder failures are logged and never
//! block application startup.

use std::fs;
use std::io;
use std::path::{Path, PathBuf};

use base64::Engine as _;
use serde::{Deserialize, Serialize};
use tauri::Manager;

const PRIMARY_FILE_NAME: &str = "启动次数.json";
const ICON_FILE_NAME: &str = "1.ico";
const FALLBACK_FILE_NAME: &str = "star-reminder-launch-count.json";
const STAR_REMINDER_PROJECT_URL: &str = "https://github.com/Zeray-World/MangoDisk-Slim";
const SCHEMA_VERSION: u32 = 1;
const MAX_ICON_BYTES: u64 = 2 * 1024 * 1024;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct StarReminderState {
    pub schema_version: u32,
    pub launch_count: u64,
    pub starred: bool,
}

impl Default for StarReminderState {
    fn default() -> Self {
        Self {
            schema_version: SCHEMA_VERSION,
            launch_count: 0,
            starred: false,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum StarReminderAction {
    Later,
    Starred,
}

fn executable_directory() -> Result<PathBuf, String> {
    let executable =
        std::env::current_exe().map_err(|error| format!("无法定位程序目录：{error}"))?;
    executable
        .parent()
        .map(Path::to_path_buf)
        .ok_or_else(|| "无法定位程序目录".to_string())
}

fn primary_path() -> Result<PathBuf, String> {
    Ok(executable_directory()?.join(PRIMARY_FILE_NAME))
}

fn icon_path() -> Result<PathBuf, String> {
    Ok(executable_directory()?.join(ICON_FILE_NAME))
}

fn fallback_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_local_data_dir()
        .map(|directory| directory.join(FALLBACK_FILE_NAME))
        .map_err(|error| format!("无法定位应用数据目录：{error}"))
}

fn read_state(path: &Path) -> Option<StarReminderState> {
    let raw = match fs::read_to_string(path) {
        Ok(raw) => raw,
        Err(error) if error.kind() == io::ErrorKind::NotFound => return None,
        Err(error) => {
            log::warn!(
                "star_reminder_read_failed path={} error={}",
                mangodisk_platform::diagnostics::text(&path.display()),
                mangodisk_platform::diagnostics::text(&error)
            );
            return None;
        }
    };
    match serde_json::from_str::<StarReminderState>(&raw) {
        Ok(state) if state.schema_version == SCHEMA_VERSION => Some(state),
        Ok(_) => {
            log::warn!(
                "star_reminder_record_ignored path={} reason=unsupported_schema",
                mangodisk_platform::diagnostics::text(&path.display())
            );
            None
        }
        Err(error) => {
            log::warn!(
                "star_reminder_record_ignored path={} reason=invalid_json error={}",
                mangodisk_platform::diagnostics::text(&path.display()),
                mangodisk_platform::diagnostics::text(&error)
            );
            None
        }
    }
}

fn write_state(path: &Path, state: &StarReminderState) -> io::Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let mut json = serde_json::to_string_pretty(state)
        .map_err(|error| io::Error::new(io::ErrorKind::InvalidData, error))?;
    json.push('\n');
    fs::write(path, json)
}

/// Combines the root and fallback records without ever losing progress when a
/// launch cannot write the portable root record.
fn merge_states(
    primary: Option<StarReminderState>,
    fallback: Option<StarReminderState>,
) -> StarReminderState {
    match (primary, fallback) {
        (Some(primary), Some(fallback)) => StarReminderState {
            schema_version: SCHEMA_VERSION,
            launch_count: primary.launch_count.max(fallback.launch_count),
            starred: primary.starred || fallback.starred,
        },
        (Some(state), None) | (None, Some(state)) => state,
        (None, None) => StarReminderState::default(),
    }
}

fn persist_state(primary: &Path, fallback: &Path, state: &StarReminderState) {
    let Err(error) = write_state(primary, state) else {
        // The portable record is authoritative; skip the mirror write on the
        // common path so every launch does not touch two files.
        return;
    };
    if error.kind() == io::ErrorKind::PermissionDenied {
        // Expected when the portable folder is read-only; the mirror keeps
        // counting and the next writable launch refreshes the root record.
        log::info!(
            "star_reminder_primary_write_skipped path={} reason=permission_denied",
            mangodisk_platform::diagnostics::text(&primary.display())
        );
    } else {
        log::warn!(
            "star_reminder_primary_write_failed path={} error={}",
            mangodisk_platform::diagnostics::text(&primary.display()),
            mangodisk_platform::diagnostics::text(&error)
        );
    }
    if let Err(error) = write_state(fallback, state) {
        log::warn!(
            "star_reminder_fallback_write_failed path={} error={}",
            mangodisk_platform::diagnostics::text(&fallback.display()),
            mangodisk_platform::diagnostics::text(&error)
        );
    }
}

fn register_launch(primary: &Path, fallback: &Path) -> StarReminderState {
    let merged = merge_states(read_state(primary), read_state(fallback));
    let next = StarReminderState {
        schema_version: SCHEMA_VERSION,
        launch_count: merged.launch_count.saturating_add(1),
        starred: merged.starred,
    };
    persist_state(primary, fallback, &next);
    next
}

fn apply_choice(primary: &Path, fallback: &Path, action: StarReminderAction) -> StarReminderState {
    let current = merge_states(read_state(primary), read_state(fallback));
    if action == StarReminderAction::Later || current.starred {
        return current;
    }
    let next = StarReminderState {
        starred: true,
        ..current
    };
    persist_state(primary, fallback, &next);
    next
}

fn read_icon_data_url(path: &Path) -> Option<String> {
    let metadata = fs::metadata(path).ok()?;
    if !metadata.is_file() || metadata.len() == 0 || metadata.len() > MAX_ICON_BYTES {
        return None;
    }
    let bytes = fs::read(path).ok()?;
    Some(format!(
        "data:image/x-icon;base64,{}",
        base64::engine::general_purpose::STANDARD.encode(bytes)
    ))
}

fn open_external_url(url: &str) -> Result<(), String> {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        std::process::Command::new("rundll32.exe")
            .args(["url.dll,FileProtocolHandler", url])
            .creation_flags(CREATE_NO_WINDOW)
            .spawn()
            .map(|_| ())
            .map_err(|error| {
                log::warn!(
                    "star_reminder_open_browser_failed error={}",
                    mangodisk_platform::diagnostics::text(&error)
                );
                format!("无法打开浏览器：{error}")
            })
    }
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(url)
            .spawn()
            .map(|_| ())
            .map_err(|error| format!("无法打开浏览器：{error}"))
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        std::process::Command::new("xdg-open")
            .arg(url)
            .spawn()
            .map(|_| ())
            .map_err(|error| format!("无法打开浏览器：{error}"))
    }
}

/// Records one application launch and returns the merged, incremented state.
#[tauri::command]
pub async fn register_star_reminder_launch(app: tauri::AppHandle) -> StarReminderState {
    let fallback = match fallback_path(&app) {
        Ok(path) => path,
        Err(message) => {
            log::warn!("star_reminder_fallback_path_failed error={message}");
            return StarReminderState::default();
        }
    };
    let primary = match primary_path() {
        Ok(path) => path,
        Err(message) => {
            log::warn!("star_reminder_primary_path_failed error={message}");
            return StarReminderState::default();
        }
    };
    match tauri::async_runtime::spawn_blocking(move || register_launch(&primary, &fallback)).await {
        Ok(state) => state,
        Err(error) => {
            log::warn!(
                "star_reminder_launch_failed error={}",
                mangodisk_platform::diagnostics::text(&error)
            );
            StarReminderState {
                schema_version: SCHEMA_VERSION,
                launch_count: 1,
                starred: false,
            }
        }
    }
}

/// Applies "later" or "starred" to the persisted reminder state.
#[tauri::command]
pub async fn dismiss_star_reminder(
    app: tauri::AppHandle,
    action: StarReminderAction,
) -> StarReminderState {
    let fallback = match fallback_path(&app) {
        Ok(path) => path,
        Err(message) => {
            log::warn!("star_reminder_fallback_path_failed error={message}");
            return StarReminderState::default();
        }
    };
    let primary = match primary_path() {
        Ok(path) => path,
        Err(message) => {
            log::warn!("star_reminder_primary_path_failed error={message}");
            return StarReminderState::default();
        }
    };
    match tauri::async_runtime::spawn_blocking(move || apply_choice(&primary, &fallback, action))
        .await
    {
        Ok(state) => state,
        Err(error) => {
            log::warn!(
                "star_reminder_dismiss_failed error={}",
                mangodisk_platform::diagnostics::text(&error)
            );
            StarReminderState::default()
        }
    }
}

/// Loads the reminder icon stored next to the executable as a data URL.
#[tauri::command]
pub async fn read_star_reminder_icon() -> Option<String> {
    let path = match icon_path() {
        Ok(path) => path,
        Err(message) => {
            log::warn!("star_reminder_icon_path_failed error={message}");
            return None;
        }
    };
    match tauri::async_runtime::spawn_blocking(move || read_icon_data_url(&path)).await {
        Ok(icon) => icon,
        Err(error) => {
            log::warn!(
                "star_reminder_icon_read_failed error={}",
                mangodisk_platform::diagnostics::text(&error)
            );
            None
        }
    }
}

/// Opens the project repository in the user's default browser.
#[tauri::command]
pub fn open_star_reminder_project() -> Result<(), String> {
    open_external_url(STAR_REMINDER_PROJECT_URL)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicU64, Ordering};

    static NEXT_TEMP_ID: AtomicU64 = AtomicU64::new(0);

    struct TempDirectory(PathBuf);

    impl TempDirectory {
        fn new(name: &str) -> Self {
            let id = NEXT_TEMP_ID.fetch_add(1, Ordering::Relaxed);
            let path = std::env::temp_dir().join(format!(
                "mangodisk-star-reminder-{name}-{}-{id}",
                std::process::id()
            ));
            let _ = fs::remove_dir_all(&path);
            fs::create_dir_all(&path).expect("temp directory must be creatable");
            Self(path)
        }

        fn join(&self, name: &str) -> PathBuf {
            self.0.join(name)
        }
    }

    impl Drop for TempDirectory {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    #[test]
    fn root_file_counts_each_launch_and_uses_readable_json() {
        let directory = TempDirectory::new("primary");
        let primary = directory.join("启动次数.json");
        let fallback = directory.join("mirror.json");

        assert_eq!(register_launch(&primary, &fallback).launch_count, 1);
        assert_eq!(register_launch(&primary, &fallback).launch_count, 2);
        let third = register_launch(&primary, &fallback);
        assert_eq!(third.launch_count, 3);
        assert_eq!(read_state(&primary), Some(third.clone()));
        assert_eq!(read_state(&fallback), None);

        let json: serde_json::Value =
            serde_json::from_str(&fs::read_to_string(&primary).unwrap()).unwrap();
        assert_eq!(json["schemaVersion"], 1);
        assert_eq!(json["launchCount"], 3);
        assert_eq!(json["starred"], false);
    }

    #[test]
    fn unwritable_root_falls_back_and_merges_on_next_writable_launch() {
        let directory = TempDirectory::new("fallback");
        // A file where the root directory should be makes the primary write
        // fail with a non-permission error while the mirror stays writable.
        let blocked_primary_directory = directory.join("blocked");
        fs::write(&blocked_primary_directory, "not a directory").unwrap();
        let primary = blocked_primary_directory.join("启动次数.json");
        let fallback = directory.join("mirror.json");

        assert_eq!(register_launch(&primary, &fallback).launch_count, 1);
        assert_eq!(register_launch(&primary, &fallback).launch_count, 2);
        assert_eq!(read_state(&primary), None);
        assert_eq!(read_state(&fallback).unwrap().launch_count, 2);

        let writable_primary = directory.join("primary.json");
        assert_eq!(
            register_launch(&writable_primary, &fallback).launch_count,
            3
        );
        assert_eq!(read_state(&writable_primary).unwrap().launch_count, 3);
    }

    #[test]
    fn merge_keeps_highest_launch_count_and_permanent_star() {
        let merged = merge_states(
            Some(StarReminderState {
                schema_version: SCHEMA_VERSION,
                launch_count: 5,
                starred: false,
            }),
            Some(StarReminderState {
                schema_version: SCHEMA_VERSION,
                launch_count: 7,
                starred: true,
            }),
        );
        assert_eq!(merged.launch_count, 7);
        assert!(merged.starred);
    }

    #[test]
    fn later_keeps_future_reminders_and_starred_persists_on_the_primary_record() {
        let directory = TempDirectory::new("dismiss");
        let primary = directory.join("启动次数.json");
        let fallback = directory.join("mirror.json");

        register_launch(&primary, &fallback);
        register_launch(&primary, &fallback);
        let third = register_launch(&primary, &fallback);
        assert_eq!(third.launch_count, 3);

        let later = apply_choice(&primary, &fallback, StarReminderAction::Later);
        assert_eq!(later, third);
        assert_eq!(register_launch(&primary, &fallback).launch_count, 4);

        let starred = apply_choice(&primary, &fallback, StarReminderAction::Starred);
        assert!(starred.starred);
        assert!(read_state(&primary).unwrap().starred);
        assert!(read_state(&fallback).is_none());

        let repeated = apply_choice(&primary, &fallback, StarReminderAction::Starred);
        assert_eq!(repeated, starred);
        assert_eq!(register_launch(&primary, &fallback).launch_count, 5);
        assert!(read_state(&primary).unwrap().starred);
    }

    #[test]
    fn corrupt_or_unsupported_records_are_ignored_without_blocking_launches() {
        let directory = TempDirectory::new("corrupt");
        let primary = directory.join("启动次数.json");
        let fallback = directory.join("mirror.json");

        for raw in [
            "not json",
            "null",
            "[]",
            "{\"schemaVersion\":2,\"launchCount\":99,\"starred\":true}",
            "{\"schemaVersion\":1,\"launchCount\":-1,\"starred\":false}",
            "{\"schemaVersion\":1,\"launchCount\":\"4\",\"starred\":false}",
            "{\"schemaVersion\":1,\"launchCount\":4,\"starred\":\"yes\"}",
            "{\"schemaVersion\":1,\"launchCount\":4,\"starred\":false,\"extra\":1}",
        ] {
            fs::write(&primary, raw).unwrap();
            fs::write(&fallback, raw).unwrap();
            let next = register_launch(&primary, &fallback);
            assert_eq!(next.launch_count, 1);
            assert!(!next.starred);
        }
    }

    #[test]
    fn corrupt_root_recovers_from_valid_mirror() {
        let directory = TempDirectory::new("recover");
        let primary = directory.join("启动次数.json");
        let fallback = directory.join("mirror.json");

        fs::write(&primary, "broken").unwrap();
        fs::write(
            &fallback,
            "{\"schemaVersion\":1,\"launchCount\":19,\"starred\":false}",
        )
        .unwrap();

        assert_eq!(register_launch(&primary, &fallback).launch_count, 20);
        assert_eq!(read_state(&primary).unwrap().launch_count, 20);
    }

    #[test]
    fn launch_count_saturates_instead_of_overflowing() {
        let directory = TempDirectory::new("saturate");
        let primary = directory.join("启动次数.json");
        let fallback = directory.join("mirror.json");

        let state = StarReminderState {
            schema_version: SCHEMA_VERSION,
            launch_count: u64::MAX,
            starred: false,
        };
        write_state(&primary, &state).unwrap();
        assert_eq!(register_launch(&primary, &fallback).launch_count, u64::MAX);
    }

    #[test]
    fn icon_reader_returns_data_url_and_rejects_unusable_files() {
        let directory = TempDirectory::new("icon");
        let icon = directory.join("1.ico");
        fs::write(&icon, [0u8, 1, 2, 3]).unwrap();
        assert_eq!(
            read_icon_data_url(&icon).as_deref(),
            Some("data:image/x-icon;base64,AAECAw==")
        );
        assert_eq!(read_icon_data_url(&directory.join("missing.ico")), None);
        fs::write(&icon, []).unwrap();
        assert_eq!(read_icon_data_url(&icon), None);
    }
}
