// Slim MangoDisk shell: one window, cleanup commands only.

mod commands;
mod events;
mod runtime_diagnostics;
mod services;

use log::LevelFilter;
use mangodisk_core::{configure_application_paths, ApplicationPaths};
use tauri::Manager;
use tauri_plugin_log::RotationStrategy;

const LOG_FILE_MAX_BYTES: u128 = 10 * 1024 * 1024;
const LOG_ARCHIVE_FILE_COUNT: usize = 4;

fn configure_core_storage(app: &tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    let local_data_directory = app.path().app_local_data_dir()?;
    let cache_directory = app.path().app_cache_dir()?;
    let paths = ApplicationPaths::from_base_directories(local_data_directory, cache_directory)?;
    configure_application_paths(paths)?;
    Ok(())
}

pub fn run() {
    // The elevated handoff resumes this process as a child of the standard-user
    // instance. Preparing that environment before Tauri parses argv keeps the
    // elevated window from starting while its parent still owns the data files.
    #[cfg(windows)]
    let startup_environment = match services::application_restart::prepare_startup_environment() {
        Ok(environment) => environment,
        Err(error) => {
            eprintln!("administrator_restart_startup_failed error={error}");
            std::process::exit(1);
        }
    };

    let builder = tauri::Builder::default()
        // Registered first: a second launch must hand focus back to the running
        // window instead of opening a competing shell over the same data files.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }));
    #[cfg(windows)]
    let builder = builder.manage(startup_environment);

    let app = builder
        .plugin(tauri_plugin_dialog::init())
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(LevelFilter::Info)
                .max_file_size(LOG_FILE_MAX_BYTES)
                .rotation_strategy(RotationStrategy::KeepSome(LOG_ARCHIVE_FILE_COUNT))
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            commands::volumes::get_system_disk,
            commands::volumes::list_disks,
            commands::cleanup::scan_cleanup_candidates,
            commands::cleanup::cancel_cleanup_scan,
            commands::cleanup::cancel_cleanup_execution,
            commands::cleanup::close_cleanup_applications,
            commands::cleanup::execute_cleanup,
            commands::application_restart::restart_application_as_administrator,
            commands::app_state::app_privilege_state,
            commands::window_layout::set_window_layout,
            commands::custom_rules::load_custom_rules,
            commands::custom_rules::save_custom_rules,
            commands::custom_rules::validate_custom_root,
            commands::custom_rules::read_icon_data_url,
            commands::star_reminder::register_star_reminder_launch,
            commands::star_reminder::dismiss_star_reminder,
            commands::star_reminder::read_star_reminder_icon,
            commands::star_reminder::open_star_reminder_project,
        ])
        .setup(move |app| {
            runtime_diagnostics::install_panic_logging();
            configure_core_storage(app)?;
            log::info!(
                "application_started version={} process_id={} build_profile={}",
                app.package_info().version,
                std::process::id(),
                if cfg!(debug_assertions) { "debug" } else { "release" }
            );
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("MangoDisk failed to start");

    app.run(|_app, _event| {
        if matches!(&_event, tauri::RunEvent::Exit) {
            log::info!("application_exited process_id={}", std::process::id());
        }
    });
}
