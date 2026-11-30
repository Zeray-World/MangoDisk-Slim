/// Reports whether this process already runs with administrator rights so the
/// shell can hide or disable its elevation button instead of re-launching.
#[tauri::command]
pub fn app_privilege_state() -> bool {
    #[cfg(windows)]
    {
        mangodisk_platform::windows_process_is_elevated().unwrap_or(false)
    }
    #[cfg(not(windows))]
    {
        false
    }
}
