//! Persistence and validation for user-defined cleanup rules.
//!
//! The shell only stores presentation data here (name, folders, icon and the
//! admin hint). The scan payload handed to Core is built by the WebView from
//! these records, so the engine stays the single owner of cleanup semantics.

use std::collections::HashSet;
use std::fs;
use std::path::{Path, PathBuf};

use base64::Engine as _;
use serde::{Deserialize, Serialize};
use tauri::Manager;

use super::error::{run_blocking, CommandResult};

const RULES_FILE: &str = "custom-rules.json";
const DOCUMENT_SCHEMA_VERSION: u32 = 2;
const MAX_RULES: usize = 20;
const MAX_ROOTS: usize = 15;
const MAX_NAME_CHARS: usize = 40;
const MAX_ICON_BYTES: u64 = 256 * 1024;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CustomRuleIcon {
    /// `default`, `bundled` or `file`.
    pub kind: String,
    #[serde(default)]
    pub value: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CustomRuleRecord {
    pub id: String,
    pub name: String,
    pub roots: Vec<String>,
    #[serde(default)]
    pub requires_admin: bool,
    pub icon: CustomRuleIcon,
    /// A disabled rule stays on disk but is skipped by every scan.
    #[serde(default = "enabled_by_default")]
    pub enabled: bool,
    /// Filter fields are optional so configuration saved by earlier releases
    /// (which only stored name and roots) keeps loading unchanged.
    #[serde(default)]
    pub name_patterns: Option<Vec<String>>,
    #[serde(default)]
    pub extensions: Option<Vec<String>>,
    #[serde(default)]
    pub excluded_names: Option<Vec<String>>,
    #[serde(default)]
    pub excluded_subdirectories: Option<Vec<String>>,
    #[serde(default)]
    pub minimum_bytes: Option<u64>,
    #[serde(default)]
    pub maximum_bytes: Option<u64>,
    #[serde(default)]
    pub modified_time: Option<CustomModifiedTimeRecord>,
    #[serde(default)]
    pub recursive: Option<bool>,
    #[serde(default)]
    pub remove_empty_directories: Option<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "mode", rename_all = "camelCase", deny_unknown_fields)]
pub enum CustomModifiedTimeRecord {
    Any,
    OlderThan { days: u64 },
    NewerThan { days: u64 },
}

fn enabled_by_default() -> bool {
    true
}

/// One built-in rule remembered from the last scan so the editor can list
/// them without scanning again.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct BuiltinRuleEntry {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub group: String,
}

/// Everything the editor owns. Built-in rules can only be disabled, so the
/// disabled set lives next to the user rules instead of a second file.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CustomCleanupDocument {
    pub schema_version: u32,
    #[serde(default)]
    pub rules: Vec<CustomRuleRecord>,
    #[serde(default)]
    pub disabled_builtin_ids: Vec<String>,
    /// Snapshot of the built-in catalog seen during the last scan.
    #[serde(default)]
    pub builtin_catalog: Vec<BuiltinRuleEntry>,
}

fn rules_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let directory = app
        .path()
        .app_local_data_dir()
        .map_err(|error| format!("无法定位应用数据目录：{error}"))?;
    Ok(directory.join(RULES_FILE))
}

fn validate_document(document: &CustomCleanupDocument) -> Result<(), String> {
    validate_records(&document.rules)?;
    if document.disabled_builtin_ids.len() > 500 {
        return Err("禁用的内置清理项过多".to_string());
    }
    if document.builtin_catalog.len() > 2_000 {
        return Err("内置清理项清单过大".to_string());
    }
    for entry in &document.builtin_catalog {
        if entry.id.trim().is_empty() || entry.id.len() > 128 || entry.name.chars().count() > 160 {
            return Err("内置清理项清单里有不合法的条目".to_string());
        }
    }
    for id in &document.disabled_builtin_ids {
        let id = id.trim();
        if id.is_empty() || id.len() > 128 {
            return Err("禁用的内置清理项标识不合法".to_string());
        }
    }
    Ok(())
}

fn validate_records(rules: &[CustomRuleRecord]) -> Result<(), String> {
    if rules.len() > MAX_RULES {
        return Err(format!("最多只能保存 {MAX_RULES} 条自定义清理项"));
    }
    let mut ids = HashSet::new();
    for rule in rules {
        let id = rule.id.trim();
        if id.is_empty()
            || id.len() > 64
            || !id
                .bytes()
                .all(|byte| byte.is_ascii_alphanumeric() || byte == b'-')
        {
            return Err("有一条自定义清理项的标识不合法，请删掉重建".to_string());
        }
        if !ids.insert(id.to_string()) {
            return Err("自定义清理项的标识重复，请删掉重建".to_string());
        }
        let name = rule.name.trim();
        if name.is_empty() {
            return Err("清理项名称不能为空".to_string());
        }
        if name.chars().count() > MAX_NAME_CHARS {
            return Err(format!("名称最多 {MAX_NAME_CHARS} 个字"));
        }
        if rule.roots.is_empty() {
            return Err(format!("「{name}」至少要有一个路径"));
        }
        if rule.roots.len() > MAX_ROOTS {
            return Err(format!("「{name}」最多只能有 {MAX_ROOTS} 个路径"));
        }
        for root in &rule.roots {
            let root = root.trim();
            if root.is_empty() {
                return Err(format!("「{name}」里有空白路径，请删掉那一行"));
            }
            if !Path::new(root).is_absolute() {
                return Err(format!("「{name}」里的路径需要是完整路径（例如 D:\\Cache）"));
            }
        }
        validate_rule_filters(name, rule)?;
        match rule.icon.kind.as_str() {
            "default" => {}
            "bundled" => {
                if rule
                    .icon
                    .value
                    .as_deref()
                    .map(str::trim)
                    .filter(|value| !value.is_empty())
                    .is_none()
                {
                    return Err(format!("「{name}」选了内置图标但没有指定是哪一个"));
                }
            }
            "file" => {
                if rule
                    .icon
                    .value
                    .as_deref()
                    .map(str::trim)
                    .filter(|value| !value.is_empty())
                    .is_none()
                {
                    return Err(format!("「{name}」选了自定义图标但没有选文件"));
                }
            }
            other => {
                return Err(format!("「{name}」的图标类型无法识别：{other}"));
            }
        }
    }
    Ok(())
}

fn validate_rule_filters(name: &str, rule: &CustomRuleRecord) -> Result<(), String> {
    const MAX_VALUES: usize = 16;
    let patterns = rule.name_patterns.as_deref().unwrap_or(&[]);
    if patterns.len() > MAX_VALUES {
        return Err(format!("「{name}」的文件名匹配最多 {MAX_VALUES} 条"));
    }
    for pattern in patterns {
        let pattern = pattern.trim();
        if pattern.is_empty()
            || pattern.chars().count() > 80
            || pattern.contains('/')
            || pattern.contains('\\')
            || pattern.contains("**")
        {
            return Err(format!("「{name}」的文件名匹配写法不合法：{pattern}"));
        }
    }
    let extensions = rule.extensions.as_deref().unwrap_or(&[]);
    if extensions.len() > MAX_VALUES {
        return Err(format!("「{name}」的扩展名最多 {MAX_VALUES} 个"));
    }
    for extension in extensions {
        let extension = extension.trim().trim_start_matches('.');
        if extension.is_empty()
            || extension.len() > 16
            || extension.chars().any(|character| {
                !(character.is_ascii_alphanumeric() || character == '_' || character == '-')
            })
        {
            return Err(format!("「{name}」的扩展名不合法：{extension}"));
        }
    }
    let excluded_names = rule.excluded_names.as_deref().unwrap_or(&[]);
    if excluded_names.len() > MAX_VALUES {
        return Err(format!("「{name}」的排除文件名最多 {MAX_VALUES} 条"));
    }
    for value in excluded_names {
        let value = value.trim();
        if value.is_empty()
            || value.chars().count() > 80
            || value.contains('/')
            || value.contains('\\')
            || value.contains("**")
        {
            return Err(format!("「{name}」的排除文件名不合法：{value}"));
        }
    }
    let excluded_dirs = rule.excluded_subdirectories.as_deref().unwrap_or(&[]);
    if excluded_dirs.len() > MAX_VALUES {
        return Err(format!("「{name}」的排除子目录最多 {MAX_VALUES} 个"));
    }
    for value in excluded_dirs {
        let value = value.trim();
        if value.is_empty()
            || value.chars().count() > 80
            || value.contains('/')
            || value.contains('\\')
            || value.contains(':')
            || matches!(value, "." | "..")
        {
            return Err(format!("「{name}」的排除子目录不合法：{value}"));
        }
    }
    if rule
        .minimum_bytes
        .zip(rule.maximum_bytes)
        .is_some_and(|(minimum, maximum)| minimum > maximum)
    {
        return Err(format!("「{name}」的最小大小不能大于最大大小"));
    }
    match &rule.modified_time {
        Some(CustomModifiedTimeRecord::OlderThan { days })
        | Some(CustomModifiedTimeRecord::NewerThan { days })
            if *days == 0 || *days > 3_650 =>
        {
            return Err(format!("「{name}」的保留天数需要在 1 到 3650 之间"));
        }
        _ => {}
    }
    Ok(())
}

#[tauri::command]
pub async fn load_custom_rules(
    app: tauri::AppHandle,
) -> CommandResult<CustomCleanupDocument> {
    run_blocking(
        "load_custom_rules",
        move || -> Result<CustomCleanupDocument, String> {
            let path = rules_path(&app)?;
            let text = match fs::read_to_string(&path) {
                Ok(text) => text,
                Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
                    return Ok(empty_document())
                }
                Err(error) => return Err(format!("读取自定义清理项失败：{error}")),
            };
            if let Ok(mut document) = serde_json::from_str::<CustomCleanupDocument>(&text) {
                document.schema_version = DOCUMENT_SCHEMA_VERSION;
                return Ok(document);
            }
            // Version 1 stored a bare array of rules.
            if let Ok(rules) = serde_json::from_str::<Vec<CustomRuleRecord>>(&text) {
                log::info!("custom_rules_migrated from_schema=1 count={}", rules.len());
                return Ok(CustomCleanupDocument {
                    schema_version: DOCUMENT_SCHEMA_VERSION,
                    rules,
                    disabled_builtin_ids: Vec::new(),
                    builtin_catalog: Vec::new(),
                });
            }
            // Keep the unreadable file for inspection instead of silently
            // deleting whatever the user had configured.
            let backup = path.with_extension("json.broken");
            let _ = fs::rename(&path, &backup);
            log::warn!(
                "custom_rules_parse_failed path={} backup={}",
                path.display(),
                backup.display()
            );
            Ok(empty_document())
        },
    )
    .await
}

fn empty_document() -> CustomCleanupDocument {
    CustomCleanupDocument {
        schema_version: DOCUMENT_SCHEMA_VERSION,
        rules: Vec::new(),
        disabled_builtin_ids: Vec::new(),
        builtin_catalog: Vec::new(),
    }
}

#[tauri::command]
pub async fn save_custom_rules(
    app: tauri::AppHandle,
    mut document: CustomCleanupDocument,
) -> CommandResult<()> {
    run_blocking("save_custom_rules", move || -> Result<(), String> {
        document.schema_version = DOCUMENT_SCHEMA_VERSION;
        validate_document(&document)?;
        let path = rules_path(&app)?;
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent).map_err(|error| format!("创建配置目录失败：{error}"))?;
        }
        let mut json = serde_json::to_string_pretty(&document)
            .map_err(|error| format!("序列化自定义清理项失败：{error}"))?;
        json.push('\n');
        let temporary = path.with_extension("json.tmp");
        fs::write(&temporary, json).map_err(|error| format!("写入自定义清理项失败：{error}"))?;
        // `fs::rename` replaces the destination atomically on both Windows and
        // Unix, so a crash can never leave the user with neither old nor new config.
        if let Err(error) = fs::rename(&temporary, &path) {
            let _ = fs::remove_file(&temporary);
            return Err(format!("保存自定义清理项失败：{error}"));
        }
        log::info!(
            "custom_rules_saved rules={} disabled_builtin={}",
            document.rules.len(),
            document.disabled_builtin_ids.len()
        );
        Ok(())
    })
    .await
}

/// Checks one folder before it is added to a rule and explains rejections in
/// Chinese. Core remains the authority; this only mirrors its decision early.
#[tauri::command]
pub async fn validate_custom_root(path: String) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || validate_custom_root_blocking(path))
        .await
        .map_err(|error| format!("校验路径失败：{error}"))?
}

fn validate_custom_root_blocking(path: String) -> Result<(), String> {
    let trimmed = path.trim();
    if trimmed.is_empty() {
        return Err("请填写路径".to_string());
    }
    let candidate = Path::new(trimmed);
    if !candidate.is_absolute() {
        return Err("请填写完整路径，例如 D:\\Cache".to_string());
    }
    if !candidate.exists() {
        return Err("这个路径不存在，或者当前权限看不到它".to_string());
    }
    if !candidate.is_dir() {
        return Err("这里需要选文件夹，不是单个文件".to_string());
    }
    mangodisk_core::validate_custom_cleanup_root(candidate).map_err(translate_root_error)?;
    Ok(())
}

fn translate_root_error(message: String) -> String {
    let lower = message.to_lowercase();
    let friendly = if lower.contains("volume root") {
        "不能直接选整个盘符，请选盘里的具体文件夹"
    } else if lower.contains("system protected") {
        "这是系统目录或 Program Files，不能作为清理路径"
    } else if lower.contains("user home directory") {
        "不能选整个用户目录，请选里面的具体子文件夹"
    } else if lower.contains("protected user content") {
        "桌面、文档、下载、图片、视频等个人目录不能作为清理路径"
    } else if lower.contains("must be a directory") {
        "这里需要选文件夹，不是单个文件"
    } else if lower.contains("link") || lower.contains("reparse") {
        "这个路径里包含快捷方式/链接，请换成真实文件夹"
    } else {
        return format!("无法使用这个路径：{message}");
    };
    friendly.to_string()
}

/// Reads a user-selected icon so the WebView can preview it without gaining
/// filesystem access of its own.
#[tauri::command]
pub async fn read_icon_data_url(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || read_icon_data_url_blocking(path))
        .await
        .map_err(|error| format!("读取图标失败：{error}"))?
}

fn read_icon_data_url_blocking(path: String) -> Result<String, String> {
    let trimmed = path.trim();
    if trimmed.is_empty() {
        return Err("没有选择图标文件".to_string());
    }
    let file = Path::new(trimmed);
    let metadata = fs::metadata(file).map_err(|error| format!("读取图标失败：{error}"))?;
    if !metadata.is_file() {
        return Err("图标必须是单个文件".to_string());
    }
    if metadata.len() > MAX_ICON_BYTES {
        return Err("图标文件太大（上限 256 KB）".to_string());
    }
    let bytes = fs::read(file).map_err(|error| format!("读取图标失败：{error}"))?;
    let mime = if bytes.starts_with(&[0x00, 0x00, 0x01, 0x00]) {
        "image/x-icon"
    } else if bytes.starts_with(&[0x89, b'P', b'N', b'G', 0x0d, 0x0a, 0x1a, 0x0a]) {
        "image/png"
    } else if bytes.starts_with(&[0xff, 0xd8, 0xff]) {
        "image/jpeg"
    } else {
        return Err("只支持 .ico / .png / .jpg 图标".to_string());
    };
    let encoded = base64::engine::general_purpose::STANDARD.encode(&bytes);
    Ok(format!("data:{mime};base64,{encoded}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn record(roots: Vec<&str>) -> CustomRuleRecord {
        CustomRuleRecord {
            id: "rule-1".to_string(),
            name: "测试缓存".to_string(),
            roots: roots.into_iter().map(str::to_string).collect(),
            requires_admin: false,
            icon: CustomRuleIcon {
                kind: "default".to_string(),
                value: None,
            },
            enabled: true,
            name_patterns: None,
            extensions: None,
            excluded_names: None,
            excluded_subdirectories: None,
            minimum_bytes: None,
            maximum_bytes: None,
            modified_time: None,
            recursive: None,
            remove_empty_directories: None,
        }
    }

    #[test]
    fn rejects_more_than_fifteen_roots() {
        let roots = (0..16).map(|_| "C:\\Temp").collect();
        assert!(validate_records(&[record(roots)]).is_err());
    }

    #[test]
    fn accepts_fifteen_roots() {
        let roots = (0..15).map(|_| "C:\\Temp").collect();
        assert!(validate_records(&[record(roots)]).is_ok());
    }

    #[test]
    fn rejects_blank_names_and_relative_roots() {
        let mut blank = record(vec!["C:\\Temp"]);
        blank.name = "   ".to_string();
        assert!(validate_records(&[blank]).is_err());

        assert!(validate_records(&[record(vec!["relative\\path"])]).is_err());
    }

    #[test]
    fn translates_core_rejections() {
        assert!(translate_root_error("cleanup root is a volume root".to_string())
            .contains("盘符"));
        assert!(
            translate_root_error("cleanup root is system protected".to_string())
                .contains("系统目录")
        );
    }
}
