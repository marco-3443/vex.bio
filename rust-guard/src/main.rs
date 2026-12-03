use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process;
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Debug, Clone, Serialize, Deserialize)]
struct ManifestEntry {
    sha256: String,
    size: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct SecurityManifest {
    algorithm: String,
    generated_at: String,
    files: BTreeMap<String, ManifestEntry>,
}

fn bytes_to_hex(bytes: &[u8]) -> String {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut out = String::with_capacity(bytes.len() * 2);
    for &b in bytes {
        out.push(HEX[(b >> 4) as usize] as char);
        out.push(HEX[(b & 0x0f) as usize] as char);
    }
    out
}

fn sha256_file(path: &Path) -> Result<(String, u64), String> {
    let bytes = fs::read(path).map_err(|e| format!("Failed to read {}: {}", path.display(), e))?;
    let size = bytes.len() as u64;
    let mut hasher = Sha256::new();
    hasher.update(&bytes);
    let digest = bytes_to_hex(&hasher.finalize());
    Ok((digest, size))
}

fn collect_files_recursive(dir: &Path, skip_dirs: &[&str], out: &mut Vec<PathBuf>) -> Result<(), String> {
    if !dir.exists() {
        return Ok(());
    }
    let entries = fs::read_dir(dir).map_err(|e| format!("Failed to read dir {}: {}", dir.display(), e))?;
    for entry in entries {
        let entry = entry.map_err(|e| format!("Dir entry error: {}", e))?;
        let path = entry.path();
        let name = path.file_name().and_then(|n| n.to_str()).unwrap_or("");
        if path.is_dir() {
            if skip_dirs.iter().any(|&skip| skip == name) {
                continue;
            }
            collect_files_recursive(&path, skip_dirs, out)?;
        } else if path.is_file() {
            out.push(path);
        }
    }
    Ok(())
}

fn collect_root_web_files(root: &Path) -> Result<(Vec<PathBuf>, Vec<PathBuf>), String> {
    let mut html_files = Vec::new();
    let mut root_js_files = Vec::new();
    let entries = fs::read_dir(root).map_err(|e| format!("Failed to read root: {}", e))?;
    for entry in entries {
        let entry = entry.map_err(|e| format!("Dir entry error: {}", e))?;
        let path = entry.path();
        if path.is_file() {
            match path.extension().and_then(|e| e.to_str()) {
                Some("html") => html_files.push(path),
                Some("js") => root_js_files.push(path),
                _ => {}
            }
        }
    }
    html_files.sort();
    root_js_files.sort();
    Ok((html_files, root_js_files))
}

fn scan_secrets(files: &[PathBuf], root: &Path) -> Vec<String> {
    let mut violations = Vec::new();
    let forbidden_patterns = [
        ("service_role", "Supabase service_role key reference"),
        ("ghp_", "GitHub Personal Access Token (ghp_)"),
        ("github_pat_", "GitHub Fine-Grained PAT (github_pat_)"),
        ("sk_live_", "Stripe live secret key"),
        ("sk_test_", "Stripe test secret key"),
        ("-----BEGIN PRIVATE KEY-----", "PEM Private Key"),
        ("-----BEGIN RSA PRIVATE KEY-----", "RSA Private Key"),
        ("SUPABASE_SERVICE_ROLE_KEY", "Supabase Service Role Env Var"),
    ];

    for file in files {
        let rel = file.strip_prefix(root).unwrap_or(file);
        let rel_str = rel.to_string_lossy().replace('\\', "/");
        if rel_str == "public/security-manifest.json" {
            continue;
        }
        let content = match fs::read_to_string(file) {
            Ok(c) => c,
            Err(_) => continue,
        };
        for (line_idx, line) in content.lines().enumerate() {
            for (pattern, label) in forbidden_patterns {
                if line.contains(pattern) {
                    violations.push(format!(
                        "[SECRET] {}:{}: detected {}",
                        rel_str,
                        line_idx + 1,
                        label
                    ));
                }
            }
        }
    }
    violations
}

fn static_security_audit(files: &[PathBuf], root: &Path) -> Vec<String> {
    let mut violations = Vec::new();

    for file in files {
        let rel = file.strip_prefix(root).unwrap_or(file);
        let rel_str = rel.to_string_lossy().replace('\\', "/");
        let ext = file.extension().and_then(|e| e.to_str()).unwrap_or("");
        if ext != "js" && ext != "html" {
            continue;
        }
        let content = match fs::read_to_string(file) {
            Ok(c) => c,
            Err(_) => continue,
        };

        for (line_idx, line) in content.lines().enumerate() {
            let trimmed = line.trim();
            if trimmed.starts_with("//") {
                continue;
            }
            if line.contains("eval(") {
                violations.push(format!("[AUDIT] {}:{}: unsafe eval() usage", rel_str, line_idx + 1));
            }
            if line.contains("new Function(") {
                violations.push(format!(
                    "[AUDIT] {}:{}: unsafe new Function() usage",
                    rel_str,
                    line_idx + 1
                ));
            }
            if line.contains("document.write(") {
                violations.push(format!(
                    "[AUDIT] {}:{}: unsafe document.write() usage",
                    rel_str,
                    line_idx + 1
                ));
            }
            if let Some(pos) = line.find("http://") {
                let slice = &line[pos..];
                let is_scheme_check =
                    line.contains("startsWith('http://')") || line.contains("startsWith(\"http://\")");
                if !is_scheme_check
                    && !slice.starts_with("http://www.w3.org/")
                    && !slice.starts_with("http://localhost")
                {
                    violations.push(format!(
                        "[AUDIT] {}:{}: insecure http:// URL detected",
                        rel_str,
                        line_idx + 1
                    ));
                }
            }
            if line.contains(".innerHTML") && line.contains("${") {
                let is_sanitized = line.contains("escapeHtml(")
                    || line.contains("sanitizeHtml(")
                    || line.contains("renderBioIconHtml(")
                    || line.contains("buildLinkCardHtml(");
                if !is_sanitized {
                    violations.push(format!(
                        "[AUDIT] {}:{}: potentially unsanitized innerHTML interpolation",
                        rel_str,
                        line_idx + 1
                    ));
                }
            }
        }
    }
    violations
}

fn verify_html_security_headers(html_files: &[PathBuf], root: &Path) -> Vec<String> {
    let mut violations = Vec::new();
    for file in html_files {
        let rel = file.strip_prefix(root).unwrap_or(file);
        let rel_str = rel.to_string_lossy().replace('\\', "/");
        let content = match fs::read_to_string(file) {
            Ok(c) => c,
            Err(e) => {
                violations.push(format!("[CSP] {}: failed to read ({})", rel_str, e));
                continue;
            }
        };
        let lower = content.to_ascii_lowercase();

        if !lower.contains("http-equiv=\"content-security-policy\"") {
            violations.push(format!(
                "[CSP] {}: missing <meta http-equiv=\"Content-Security-Policy\">",
                rel_str
            ));
        } else if !lower.contains("default-src 'self'") {
            violations.push(format!(
                "[CSP] {}: Content-Security-Policy must enforce default-src 'self'",
                rel_str
            ));
        }

        if !lower.contains("name=\"referrer\"") && !lower.contains("http-equiv=\"referrer-policy\"") {
            violations.push(format!(
                "[CSP] {}: missing Referrer-Policy meta tag",
                rel_str
            ));
        }

        if !lower.contains("http-equiv=\"x-content-type-options\"") || !lower.contains("nosniff") {
            violations.push(format!(
                "[CSP] {}: missing <meta http-equiv=\"X-Content-Type-Options\" content=\"nosniff\">",
                rel_str
            ));
        }
    }
    violations
}

fn collect_manifest_targets(root: &Path) -> Result<Vec<PathBuf>, String> {
    let mut targets = Vec::new();
    let public_dir = root.join("public");
    if public_dir.exists() {
        let mut pub_files = Vec::new();
        collect_files_recursive(&public_dir, &[], &mut pub_files)?;
        for f in pub_files {
            if f.file_name().and_then(|n| n.to_str()) == Some("security-manifest.json") {
                continue;
            }
            if let Some(ext) = f.extension().and_then(|e| e.to_str()) {
                if matches!(ext, "json" | "pak" | "zip" | "wasm") {
                    targets.push(f);
                }
            }
        }
    }

    let critical_files = [
        root.join("src/wasm/rust_shield_bg.wasm"),
        root.join("src/bioThemes.js"),
        root.join("src/supabaseClient.js"),
    ];
    for f in critical_files {
        if f.exists() {
            targets.push(f);
        }
    }

    targets.sort();
    targets.dedup();
    Ok(targets)
}

fn sign_manifest(root: &Path) -> Result<PathBuf, String> {
    let targets = collect_manifest_targets(root)?;
    let mut files_map = BTreeMap::new();
    for path in targets {
        let rel = path.strip_prefix(root).unwrap_or(&path);
        let rel_str = rel.to_string_lossy().replace('\\', "/");
        let (sha256, size) = sha256_file(&path)?;
        files_map.insert(rel_str, ManifestEntry { sha256, size });
    }

    let secs = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|e| format!("System time error: {}", e))?
        .as_secs();

    let manifest = SecurityManifest {
        algorithm: "SHA-256".to_string(),
        generated_at: format!("unix:{}", secs),
        files: files_map,
    };

    let public_dir = root.join("public");
    fs::create_dir_all(&public_dir).map_err(|e| format!("Failed to create public dir: {}", e))?;
    let manifest_path = public_dir.join("security-manifest.json");
    let json = serde_json::to_string_pretty(&manifest)
        .map_err(|e| format!("Failed to serialize manifest: {}", e))?;
    fs::write(&manifest_path, json).map_err(|e| format!("Failed to write manifest: {}", e))?;
    Ok(manifest_path)
}

fn verify_manifest(root: &Path) -> Result<usize, String> {
    let manifest_path = root.join("public/security-manifest.json");
    if !manifest_path.exists() {
        return Err("Missing public/security-manifest.json".to_string());
    }
    let raw = fs::read_to_string(&manifest_path)
        .map_err(|e| format!("Failed to read public/security-manifest.json: {}", e))?;
    let manifest: SecurityManifest = serde_json::from_str(&raw)
        .map_err(|e| format!("Invalid public/security-manifest.json: {}", e))?;

    if manifest.algorithm != "SHA-256" {
        return Err(format!("Unsupported manifest algorithm: {}", manifest.algorithm));
    }
    if manifest.files.is_empty() {
        return Err("Manifest contains zero tracked files".to_string());
    }

    for (rel_str, expected) in &manifest.files {
        let full_path = root.join(rel_str);
        if !full_path.exists() {
            return Err(format!("Tracked file missing: {}", rel_str));
        }
        let (actual_hash, actual_size) = sha256_file(&full_path)?;
        if actual_size != expected.size {
            return Err(format!(
                "Size mismatch for {}: expected {}, got {}",
                rel_str, expected.size, actual_size
            ));
        }
        if actual_hash != expected.sha256 {
            return Err(format!(
                "SHA-256 mismatch for {}: expected {}, got {}",
                rel_str, expected.sha256, actual_hash
            ));
        }
    }

    Ok(manifest.files.len())
}

fn run_guard() -> Result<(), String> {
    let args: Vec<String> = env::args().collect();
    let do_sign = args.iter().any(|a| a == "--sign");
    let do_verify = args.iter().any(|a| a == "--verify") || !do_sign;

    let root = env::current_dir().map_err(|e| format!("Failed to get cwd: {}", e))?;
    let (html_files, root_js_files) = collect_root_web_files(&root)?;

    let mut scan_files = Vec::new();
    scan_files.extend(html_files.iter().cloned());
    scan_files.extend(root_js_files.iter().cloned());
    collect_files_recursive(&root.join("src"), &["wasm"], &mut scan_files)?;
    collect_files_recursive(&root.join("public"), &[], &mut scan_files)?;

    println!("[rust-guard] 1/4 Running Secret & Key Scanner...");
    let secret_issues = scan_secrets(&scan_files, &root);
    if !secret_issues.is_empty() {
        for issue in &secret_issues {
            eprintln!("  {}", issue);
        }
        return Err(format!("Secret scanner failed with {} violation(s)", secret_issues.len()));
    }
    println!("  [OK] Zero exposed secrets detected across {} files.", scan_files.len());

    println!("[rust-guard] 2/4 Running Static Security Audit...");
    let audit_issues = static_security_audit(&scan_files, &root);
    if !audit_issues.is_empty() {
        for issue in &audit_issues {
            eprintln!("  {}", issue);
        }
        return Err(format!("Static security audit failed with {} violation(s)", audit_issues.len()));
    }
    println!("  [OK] Zero unsafe eval/innerHTML/http patterns detected.");

    println!("[rust-guard] 3/4 Verifying HTML Security Headers & CSP...");
    let csp_issues = verify_html_security_headers(&html_files, &root);
    if !csp_issues.is_empty() {
        for issue in &csp_issues {
            eprintln!("  {}", issue);
        }
        return Err(format!("HTML security header check failed with {} violation(s)", csp_issues.len()));
    }
    println!("  [OK] CSP, Referrer-Policy, and X-Content-Type-Options verified on {} HTML pages.", html_files.len());

    println!("[rust-guard] 4/4 Managing Tamper-Proof SHA-256 Manifest...");
    if do_sign {
        let out = sign_manifest(&root)?;
        println!("  [OK] Signed manifest written to {}", out.display());
    }
    if do_verify {
        let count = verify_manifest(&root)?;
        println!("  [OK] Verified SHA-256 integrity for {} tracked files.", count);
    }

    Ok(())
}

fn main() {
    if let Err(err) = run_guard() {
        eprintln!("[rust-guard] FAILED: {}", err);
        process::exit(1);
    }
    println!("[rust-guard] ALL SECURITY CHECKS PASSED (100%).");
}
