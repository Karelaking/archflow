use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Component, Path, PathBuf};
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::Manager;

const FILE_EXT: &str = ".archflow.json";

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct VaultEntry {
    id: String,
    name: String,
    path: String,
    created_at: String,
    updated_at: String,
    storage_kind: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct VaultRegistry {
    schema_version: u32,
    vaults: Vec<VaultEntry>,
    active_vault_id: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct VaultMetaFile {
    schema_version: u32,
    id: String,
    name: String,
    created_at: String,
    updated_at: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct RawFolder {
    name: String,
    relative_path: String,
    parent_relative_path: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct RawFile {
    name: String,
    relative_path: String,
    folder_relative_path: Option<String>,
    content: String,
    updated_at: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct VaultContents {
    folders: Vec<RawFolder>,
    files: Vec<RawFile>,
}

fn now_iso_millis() -> String {
    let ms = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis();
    format!("{ms}")
}

fn make_id(prefix: &str) -> String {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_nanos();
    format!("{prefix}_{:x}", nanos & 0xffff_ffff_ffff)
}

fn slugify(name: &str) -> String {
    let mut out = String::new();
    let mut prev_dash = false;
    for ch in name.trim().chars() {
        let lower = ch.to_ascii_lowercase();
        if lower.is_ascii_alphanumeric() || lower == '_' {
            out.push(lower);
            prev_dash = false;
        } else if (lower.is_whitespace() || lower == '-') && !prev_dash && !out.is_empty() {
            out.push('-');
            prev_dash = true;
        }
    }
    let trimmed = out.trim_matches('-').to_string();
    if trimmed.is_empty() {
        "archflow-vault".to_string()
    } else {
        trimmed
    }
}

fn safe_relative_path(vault_path: &str, relative_path: &str) -> Result<PathBuf, String> {
    let base = PathBuf::from(vault_path);
    let rel = Path::new(relative_path);
    let mut full = base.clone();
    for comp in rel.components() {
        match comp {
            Component::Normal(part) => full.push(part),
            Component::CurDir => {}
            _ => return Err("Invalid path component outside vault.".to_string()),
        }
    }
    Ok(full)
}

fn to_posix_rel(base: &Path, target: &Path) -> Option<String> {
    let rel = target.strip_prefix(base).ok()?;
    let parts: Vec<String> = rel
        .components()
        .filter_map(|c| match c {
            Component::Normal(os) => Some(os.to_string_lossy().to_string()),
            _ => None,
        })
        .collect();
    if parts.is_empty() {
        None
    } else {
        Some(parts.join("/"))
    }
}

fn registry_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Could not locate app data directory: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Could not create app data directory: {e}"))?;
    Ok(dir.join("vaults.json"))
}

#[tauri::command]
fn get_default_vault_root(app: tauri::AppHandle) -> String {
    if let Ok(docs) = app.path().document_dir() {
        return docs.join("ArchFlow").to_string_lossy().to_string();
    }
    if let Ok(home) = app.path().home_dir() {
        return home.join("ArchFlow").to_string_lossy().to_string();
    }
    String::new()
}

#[tauri::command]
fn pick_vault_directory() -> Result<Option<String>, String> {
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x08000000;
        let script = r#"
Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.Application]::EnableVisualStyles()
$owner = New-Object System.Windows.Forms.Form
$owner.TopMost = $true
$owner.StartPosition = 'CenterScreen'
$dialog = New-Object System.Windows.Forms.FolderBrowserDialog
$dialog.Description = 'Select a folder for your ArchFlow vault'
$dialog.ShowNewFolderButton = $true
if ($dialog.ShowDialog($owner) -eq [System.Windows.Forms.DialogResult]::OK) {
  [Console]::Out.Write($dialog.SelectedPath)
}
$owner.Dispose()
"#;
        let output = Command::new("powershell")
            .args(["-NoProfile", "-Sta", "-Command", script])
            .creation_flags(CREATE_NO_WINDOW)
            .output()
            .map_err(|e| format!("Failed to launch folder picker: {e}"))?;
        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
            return Err(if stderr.is_empty() {
                "Folder picker exited with an error.".to_string()
            } else {
                format!("Folder picker error: {stderr}")
            });
        }
        let path = String::from_utf8_lossy(&output.stdout).trim().to_string();
        Ok(if path.is_empty() { None } else { Some(path) })
    }

    #[cfg(target_os = "macos")]
    {
        let output = Command::new("osascript")
            .args([
                "-e",
                "POSIX path of (choose folder with prompt \"Select a folder for your ArchFlow vault\")",
            ])
            .output()
            .map_err(|e| format!("Failed to launch folder picker: {e}"))?;
        if !output.status.success() {
            return Ok(None);
        }
        let path = String::from_utf8_lossy(&output.stdout).trim().to_string();
        Ok(if path.is_empty() { None } else { Some(path) })
    }

    #[cfg(target_os = "linux")]
    {
        if let Ok(output) = Command::new("zenity")
            .args([
                "--file-selection",
                "--directory",
                "--title=Select ArchFlow Vault Folder",
            ])
            .output()
        {
            if output.status.success() {
                let path = String::from_utf8_lossy(&output.stdout).trim().to_string();
                if !path.is_empty() {
                    return Ok(Some(path));
                }
            } else {
                return Ok(None);
            }
        }
        if let Some(output) = Command::new("kdialog")
            .args([
                "--getexistingdirectory",
                "--title",
                "Select ArchFlow Vault Folder",
            ])
            .output()
            .ok()
            .filter(|o| o.status.success())
        {
            let path = String::from_utf8_lossy(&output.stdout).trim().to_string();
            if !path.is_empty() {
                return Ok(Some(path));
            }
        }
        Ok(None)
    }
}

#[tauri::command]
fn load_vault_registry(app: tauri::AppHandle) -> Result<VaultRegistry, String> {
    let path = registry_path(&app)?;
    if !path.exists() {
        return Ok(VaultRegistry {
            schema_version: 1,
            vaults: Vec::new(),
            active_vault_id: None,
        });
    }
    let content = fs::read_to_string(&path).map_err(|e| format!("Read registry error: {e}"))?;
    let parsed: VaultRegistry = serde_json::from_str(&content).unwrap_or(VaultRegistry {
        schema_version: 1,
        vaults: Vec::new(),
        active_vault_id: None,
    });
    Ok(parsed)
}

#[tauri::command]
fn save_vault_registry(app: tauri::AppHandle, registry: VaultRegistry) -> Result<(), String> {
    let path = registry_path(&app)?;
    let content =
        serde_json::to_string_pretty(&registry).map_err(|e| format!("Serialize error: {e}"))?;
    fs::write(&path, content).map_err(|e| format!("Write registry error: {e}"))
}

#[tauri::command]
fn create_vault(name: String, parent_path: String) -> Result<VaultEntry, String> {
    let clean_name = if name.trim().is_empty() {
        "My Vault".to_string()
    } else {
        name.trim().to_string()
    };
    let parent = PathBuf::from(parent_path.trim());
    let vault_dir = parent.join(slugify(&clean_name));
    let meta_dir = vault_dir.join(".archflow");
    fs::create_dir_all(&meta_dir).map_err(|e| format!("Could not create vault folder: {e}"))?;

    let now = now_iso_millis();
    let id = make_id("vault");
    let meta = VaultMetaFile {
        schema_version: 1,
        id: id.clone(),
        name: clean_name.clone(),
        created_at: now.clone(),
        updated_at: now.clone(),
    };
    let meta_json =
        serde_json::to_string_pretty(&meta).map_err(|e| format!("Serialize error: {e}"))?;
    fs::write(meta_dir.join("vault.json"), meta_json)
        .map_err(|e| format!("Could not write vault metadata: {e}"))?;

    Ok(VaultEntry {
        id,
        name: clean_name,
        path: vault_dir.to_string_lossy().to_string(),
        created_at: now.clone(),
        updated_at: now,
        storage_kind: "tauri-fs".to_string(),
    })
}

#[tauri::command]
fn open_vault(path: String) -> Result<VaultEntry, String> {
    let vault_dir = PathBuf::from(path.trim());
    if !vault_dir.exists() || !vault_dir.is_dir() {
        return Err("Selected folder does not exist.".to_string());
    }
    let meta_dir = vault_dir.join(".archflow");
    let meta_path = meta_dir.join("vault.json");
    let now = now_iso_millis();

    if let Some(meta) = fs::read_to_string(&meta_path)
        .ok()
        .and_then(|raw| serde_json::from_str::<VaultMetaFile>(&raw).ok())
    {
        return Ok(VaultEntry {
            id: meta.id,
            name: meta.name,
            path: vault_dir.to_string_lossy().to_string(),
            created_at: meta.created_at,
            updated_at: now,
            storage_kind: "tauri-fs".to_string(),
        });
    }

    fs::create_dir_all(&meta_dir).map_err(|e| format!("Could not initialize vault folder: {e}"))?;
    let inferred_name = vault_dir
        .file_name()
        .map(|s| s.to_string_lossy().to_string())
        .unwrap_or_else(|| "ArchFlow Vault".to_string());
    let id = make_id("vault");
    let meta = VaultMetaFile {
        schema_version: 1,
        id: id.clone(),
        name: inferred_name.clone(),
        created_at: now.clone(),
        updated_at: now.clone(),
    };
    let meta_json =
        serde_json::to_string_pretty(&meta).map_err(|e| format!("Serialize error: {e}"))?;
    fs::write(&meta_path, meta_json)
        .map_err(|e| format!("Could not write vault metadata: {e}"))?;

    Ok(VaultEntry {
        id,
        name: inferred_name,
        path: vault_dir.to_string_lossy().to_string(),
        created_at: now.clone(),
        updated_at: now,
        storage_kind: "tauri-fs".to_string(),
    })
}

fn walk_vault_dir(
    root: &Path,
    current: &Path,
    folders: &mut Vec<RawFolder>,
    files: &mut Vec<RawFile>,
) -> Result<(), String> {
    let entries = fs::read_dir(current).map_err(|e| format!("Read dir error: {e}"))?;
    for entry in entries.flatten() {
        let entry_path = entry.path();
        let file_name = entry.file_name().to_string_lossy().to_string();
        if file_name.starts_with('.') || file_name == "node_modules" {
            continue;
        }
        let Some(rel) = to_posix_rel(root, &entry_path) else {
            continue;
        };
        if entry_path.is_dir() {
            let parent_rel = entry_path.parent().and_then(|p| to_posix_rel(root, p));
            folders.push(RawFolder {
                name: file_name,
                relative_path: rel,
                parent_relative_path: parent_rel,
            });
            walk_vault_dir(root, &entry_path, folders, files)?;
        } else if entry_path.is_file() {
            let lower = file_name.to_ascii_lowercase();
            if lower.ends_with(FILE_EXT) || lower.ends_with(".json") {
                let folder_rel = entry_path.parent().and_then(|p| to_posix_rel(root, p));
                let content = fs::read_to_string(&entry_path).unwrap_or_default();
                let updated_at = entry_path
                    .metadata()
                    .and_then(|m| m.modified())
                    .ok()
                    .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
                    .map(|d| d.as_millis().to_string())
                    .unwrap_or_else(now_iso_millis);
                files.push(RawFile {
                    name: file_name,
                    relative_path: rel,
                    folder_relative_path: folder_rel,
                    content,
                    updated_at,
                });
            }
        }
    }
    Ok(())
}

#[tauri::command]
fn load_vault_contents(vault_path: String) -> Result<VaultContents, String> {
    let root = PathBuf::from(vault_path.trim());
    if !root.exists() {
        return Ok(VaultContents {
            folders: Vec::new(),
            files: Vec::new(),
        });
    }
    let mut folders = Vec::new();
    let mut files = Vec::new();
    walk_vault_dir(&root, &root, &mut folders, &mut files)?;
    Ok(VaultContents { folders, files })
}

#[tauri::command]
fn create_vault_folder(vault_path: String, relative_path: String) -> Result<(), String> {
    let full = safe_relative_path(&vault_path, &relative_path)?;
    fs::create_dir_all(&full).map_err(|e| format!("Could not create folder: {e}"))
}

#[tauri::command]
fn rename_vault_folder(
    vault_path: String,
    relative_path: String,
    new_name: String,
) -> Result<(), String> {
    let from = safe_relative_path(&vault_path, &relative_path)?;
    let parent = from
        .parent()
        .ok_or_else(|| "Cannot rename vault root.".to_string())?;
    let to = parent.join(new_name.trim());
    fs::rename(&from, &to).map_err(|e| format!("Could not rename folder: {e}"))
}

#[tauri::command]
fn delete_vault_folder(vault_path: String, relative_path: String) -> Result<(), String> {
    let full = safe_relative_path(&vault_path, &relative_path)?;
    if full.exists() {
        fs::remove_dir_all(&full).map_err(|e| format!("Could not delete folder: {e}"))?;
    }
    Ok(())
}

#[tauri::command]
fn write_vault_file(
    vault_path: String,
    relative_path: String,
    content: String,
) -> Result<(), String> {
    let full = safe_relative_path(&vault_path, &relative_path)?;
    if let Some(parent) = full.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Could not create parent folder: {e}"))?;
    }
    fs::write(&full, content).map_err(|e| format!("Could not write diagram file: {e}"))
}

#[tauri::command]
fn rename_vault_file(
    vault_path: String,
    old_relative_path: String,
    new_relative_path: String,
) -> Result<(), String> {
    let from = safe_relative_path(&vault_path, &old_relative_path)?;
    let to = safe_relative_path(&vault_path, &new_relative_path)?;
    if let Some(parent) = to.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Could not create target folder: {e}"))?;
    }
    if from.exists() {
        fs::rename(&from, &to).map_err(|e| format!("Could not move/rename file: {e}"))?;
    }
    Ok(())
}

#[tauri::command]
fn delete_vault_file(vault_path: String, relative_path: String) -> Result<(), String> {
    let full = safe_relative_path(&vault_path, &relative_path)?;
    if full.exists() {
        fs::remove_file(&full).map_err(|e| format!("Could not delete file: {e}"))?;
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_default_vault_root,
            pick_vault_directory,
            load_vault_registry,
            save_vault_registry,
            create_vault,
            open_vault,
            load_vault_contents,
            create_vault_folder,
            rename_vault_folder,
            delete_vault_folder,
            write_vault_file,
            rename_vault_file,
            delete_vault_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
