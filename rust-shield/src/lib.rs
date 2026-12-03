use hmac::{Hmac, Mac};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use wasm_bindgen::prelude::*;

type HmacSha256 = Hmac<Sha256>;

const AUTHORIZED_ADMIN_EMAIL: &str = "fortnite136we@gmail.com";

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ManifestEntry {
    pub sha256: String,
    pub size: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SecurityManifest {
    pub algorithm: String,
    pub generated_at: String,
    pub files: BTreeMap<String, ManifestEntry>,
}

fn bytes_to_hex(bytes: &[u8]) -> String {
    const HEX_CHARS: &[u8; 16] = b"0123456789abcdef";
    let mut out = String::with_capacity(bytes.len() * 2);
    for &b in bytes {
        out.push(HEX_CHARS[(b >> 4) as usize] as char);
        out.push(HEX_CHARS[(b & 0x0f) as usize] as char);
    }
    out
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut diff: u8 = 0;
    for (&x, &y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

fn strip_case_insensitive_pattern(input: &str, pattern_lower: &str) -> String {
    let mut current = input.to_string();
    loop {
        let lower = current.to_ascii_lowercase();
        if let Some(idx) = lower.find(pattern_lower) {
            let end = idx + pattern_lower.len();
            let mut next = String::with_capacity(current.len());
            next.push_str(&current[..idx]);
            next.push_str(&current[end..]);
            current = next;
        } else {
            break;
        }
    }
    current
}

#[wasm_bindgen]
pub fn escape_html_strict(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for ch in input.chars() {
        match ch {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#39;"),
            _ => out.push(ch),
        }
    }
    out
}

#[wasm_bindgen]
pub fn sanitize_html_text(input: &str) -> String {
    let blocked_patterns = [
        "<script",
        "</script>",
        "javascript:",
        "vbscript:",
        "data:text/html",
        "onerror=",
        "onload=",
        "onclick=",
        "onmouseover=",
        "onfocus=",
        "onblur=",
        "<iframe",
        "<object",
        "<embed",
    ];

    let mut cleaned = input.replace('\0', "");
    for pat in blocked_patterns {
        cleaned = strip_case_insensitive_pattern(&cleaned, pat);
    }
    escape_html_strict(&cleaned)
}

#[wasm_bindgen]
pub fn sanitize_external_url(raw_url: &str) -> String {
    let trimmed = raw_url.trim();
    if trimmed.is_empty() {
        return String::new();
    }

    if trimmed.chars().any(|c| c.is_control()) {
        return String::new();
    }

    let lower = trimmed.to_ascii_lowercase();
    let dangerous_tokens = [
        "javascript:",
        "data:",
        "vbscript:",
        "file:",
        "<script",
        "onerror=",
        "onload=",
        "onclick=",
    ];
    if dangerous_tokens.iter().any(|tok| lower.contains(tok)) {
        return String::new();
    }

    if lower.starts_with("mailto:") {
        let addr = trimmed[7..].split('?').next().unwrap_or("").trim();
        if addr.is_empty() || !addr.contains('@') || addr.contains(' ') {
            return String::new();
        }
        return trimmed.to_string();
    }

    let after_scheme = if lower.starts_with("https://") {
        &trimmed[8..]
    } else if lower.starts_with("http://") {
        &trimmed[7..]
    } else {
        return String::new();
    };

    let host_part = after_scheme.split(['/', '?', '#']).next().unwrap_or("");
    if host_part.is_empty() || !host_part.contains('.') || host_part.contains('@') {
        return String::new();
    }

    trimmed.to_string()
}

#[wasm_bindgen]
pub fn sha256_hex(data: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(data);
    let digest = hasher.finalize();
    bytes_to_hex(&digest)
}

#[wasm_bindgen]
pub fn verify_sha256_hex(data: &[u8], expected_hex: &str) -> bool {
    let actual = sha256_hex(data);
    let expected_norm = expected_hex.trim().to_ascii_lowercase();
    constant_time_eq(actual.as_bytes(), expected_norm.as_bytes())
}

#[wasm_bindgen]
pub fn hmac_sha256_hex(key: &str, message: &str) -> String {
    let mut mac = match HmacSha256::new_from_slice(key.as_bytes()) {
        Ok(m) => m,
        Err(_) => return String::new(),
    };
    mac.update(message.as_bytes());
    let result = mac.finalize().into_bytes();
    bytes_to_hex(&result)
}

#[wasm_bindgen]
pub fn verify_hmac_sha256_hex(key: &str, message: &str, expected_hex: &str) -> bool {
    let actual = hmac_sha256_hex(key, message);
    if actual.is_empty() {
        return false;
    }
    let expected_norm = expected_hex.trim().to_ascii_lowercase();
    constant_time_eq(actual.as_bytes(), expected_norm.as_bytes())
}

#[wasm_bindgen]
pub fn verify_manifest_json(manifest_json: &str) -> bool {
    let parsed: SecurityManifest = match serde_json::from_str(manifest_json) {
        Ok(m) => m,
        Err(_) => return false,
    };

    if parsed.algorithm != "SHA-256" || parsed.files.is_empty() {
        return false;
    }

    parsed.files.values().all(|entry| {
        entry.sha256.len() == 64 && entry.sha256.bytes().all(|b| b.is_ascii_hexdigit())
    })
}

#[wasm_bindgen]
pub fn generate_admin_nonce() -> String {
    let mut buf = [0u8; 24];
    if getrandom::getrandom(&mut buf).is_err() {
        return String::new();
    }
    bytes_to_hex(&buf)
}

#[wasm_bindgen]
pub fn is_authorized_admin_email(email: &str) -> bool {
    let normalized = email.trim().to_ascii_lowercase();
    constant_time_eq(normalized.as_bytes(), AUTHORIZED_ADMIN_EMAIL.as_bytes())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sanitize_html_text_blocks_xss() {
        let dirty = "<script>alert(1)</script><img src=x onerror=alert(2)>";
        let clean = sanitize_html_text(dirty);
        assert!(!clean.to_lowercase().contains("<script"));
        assert!(!clean.to_lowercase().contains("onerror="));
        assert!(clean.contains("&lt;"));
    }

    #[test]
    fn test_sanitize_external_url() {
        assert_eq!(
            sanitize_external_url("https://github.com/marco-3443"),
            "https://github.com/marco-3443"
        );
        assert_eq!(
            sanitize_external_url("http://example.com/page"),
            "http://example.com/page"
        );
        assert_eq!(
            sanitize_external_url("mailto:test@example.com"),
            "mailto:test@example.com"
        );
        assert_eq!(sanitize_external_url("javascript:alert(1)"), "");
        assert_eq!(sanitize_external_url("data:text/html,<script>"), "");
    }

    #[test]
    fn test_sha256_and_hmac() {
        let digest = sha256_hex(b"wessam-bio");
        assert_eq!(digest.len(), 64);
        assert!(verify_sha256_hex(b"wessam-bio", &digest));
        assert!(!verify_sha256_hex(b"tampered", &digest));

        let mac = hmac_sha256_hex("secret-key", "payload");
        assert!(verify_hmac_sha256_hex("secret-key", "payload", &mac));
        assert!(!verify_hmac_sha256_hex("wrong-key", "payload", &mac));
    }

    #[test]
    fn test_admin_email_and_nonce() {
        assert!(is_authorized_admin_email("Fortnite136WE@gmail.com"));
        assert!(!is_authorized_admin_email("attacker@example.com"));
        let n1 = generate_admin_nonce();
        let n2 = generate_admin_nonce();
        assert_eq!(n1.len(), 48);
        assert_ne!(n1, n2);
    }
}
