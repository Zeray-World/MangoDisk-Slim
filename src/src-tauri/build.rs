use std::path::PathBuf;

/// Keeps the executable icon in sync with `src/script.ico`.
///
/// `tauri-build` embeds `icons/icon.ico` into the Windows resource, so the
/// editable master lives one level up in the frontend folder: replace
/// `src/script.ico` and the next build produces an exe with that icon.
fn sync_app_icon() {
    let manifest = PathBuf::from(std::env::var("CARGO_MANIFEST_DIR").unwrap_or_default());
    let Some(project_root) = manifest.parent() else {
        return;
    };
    let source = project_root.join("script.ico");
    let target = manifest.join("icons").join("icon.ico");
    println!("cargo:rerun-if-changed={}", source.display());
    println!("cargo:rerun-if-changed={}", target.display());
    let Ok(source_metadata) = std::fs::metadata(&source) else {
        return;
    };
    if !source_metadata.is_file() {
        return;
    }
    // Copy when sizes differ or the master is newer, so swapping in a new icon
    // always wins without rewriting the file on every build.
    let needs_copy = match std::fs::metadata(&target) {
        Ok(target_metadata) => {
            let size_differs = target_metadata.len() != source_metadata.len();
            match (source_metadata.modified(), target_metadata.modified()) {
                (Ok(source_time), Ok(target_time)) => size_differs || source_time > target_time,
                _ => true,
            }
        }
        Err(_) => true,
    };
    if !needs_copy {
        return;
    }
    if let Some(parent) = target.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    match std::fs::copy(&source, &target) {
        Ok(_) => println!("cargo:warning=app icon taken from {}", source.display()),
        Err(error) => println!("cargo:warning=could not copy script.ico: {error}"),
    }
}

fn main() {
    sync_app_icon();
    // Icon-only changes do not always invalidate the generated context in every
    // development workflow, so watch the directory explicitly.
    println!("cargo:rerun-if-changed=icons");
    tauri_build::build();
}
