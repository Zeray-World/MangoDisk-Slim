use serde::Deserialize;
use tauri::{LogicalSize, WebviewWindow};

/// Compact is the launch state; expanded is the scan-result workspace. Sizes
/// are fixed so the window never leaves the user with a half-empty layout.
const COMPACT: (f64, f64) = (420.0, 420.0);
const EXPANDED: (f64, f64) = (880.0, 560.0);
const EDITOR: (f64, f64) = (760.0, 584.0);

#[derive(Debug, Clone, Copy, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum LayoutMode {
    Compact,
    Expanded,
    Editor,
}

#[tauri::command]
pub fn set_window_layout(window: WebviewWindow, mode: LayoutMode) -> Result<(), String> {
    let (width, height) = match mode {
        LayoutMode::Compact => COMPACT,
        LayoutMode::Expanded => EXPANDED,
        LayoutMode::Editor => EDITOR,
    };
    // The window is not user-resizable, so the configured minimum never clamps
    // this programmatic resize.
    window
        .set_size(LogicalSize::new(width, height))
        .map_err(|error| error.to_string())?;
    window.center().map_err(|error| error.to_string())?;
    Ok(())
}
