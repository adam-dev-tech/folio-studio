// Desktop companion. Accept only same-origin loopback actions, never a shell command.
use std::{
    env,
    io::{self, BufRead, BufReader, Read, Write},
    net::{TcpListener, TcpStream},
    process::{Command, Stdio},
    time::Duration,
};
const UI: &[u8] = include_bytes!("../Folio-Studio.html");
fn call(mut cmd: Command, body: Vec<u8>) -> Result<Vec<u8>, String> {
    let mut p = cmd
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| format!("Local engine unavailable. Check setup in README. {e}"))?;
    let mut pipe = p.stdin.take().unwrap();
    let writer = std::thread::spawn(move || pipe.write_all(&body));
    let out = p.wait_with_output().map_err(|e| e.to_string())?;
    let _ = writer.join();
    if !out.status.success() {
        return Err(String::from_utf8_lossy(&out.stderr)
            .chars()
            .rev()
            .take(850)
            .collect::<String>()
            .chars()
            .rev()
            .collect());
    }
    Ok(out.stdout)
}
fn action(route: &str, data: Vec<u8>) -> Result<Vec<u8>, String> {
    match route {
        "/ocr" => {
            let mut c = Command::new("tesseract");
            c.args([
                "stdin",
                "stdout",
                "-l",
                &env::var("FOLIO_LANG").unwrap_or("eng".into()),
            ]);
            call(c, data)
        }
        "/ask" => {
            let model = env::var("FOLIO_GGUF")
                .map_err(|_| "Set FOLIO_GGUF to a local GGUF file and install llama-cli.")?;
            let mut c = Command::new("llama-cli");
            c.args([
                "-m",
                &model,
                "-n",
                "320",
                "-c",
                "4096",
                "--no-display-prompt",
                "-no-cnv",
                "--temp",
                "0.2",
            ]);
            let mut input = String::from_utf8_lossy(&data).to_string();
            if env::var_os("FOLIO_CHATML").is_some() {
                input = format!(
                    "<|im_start|>user\n{}<|im_end|>\n<|im_start|>assistant\n",
                    input
                );
            }
            if cfg!(unix) {
                c.args(["-f", "/dev/stdin"]);
                call(c, input.into_bytes())
            } else {
                c.args(["-p", &input]);
                call(c, vec![])
            }
        }
        "/audio" => {
            let model = env::var("FOLIO_WHISPER").map_err(|_| {
                "Set FOLIO_WHISPER to a local Whisper model and install whisper-cli."
            })?;
            let mut c = Command::new("whisper-cli");
            c.args([
                "-m", &model, "-l", "auto", "-nt", "-otxt", "-of", "-", "-f", "-",
            ]);
            call(c, data)
        }
        "/sav" | "/sem" | "/write-sav" => {
            let mut c = Command::new(
                env::var("FOLIO_PYTHON")
                    .unwrap_or(if cfg!(windows) { "python" } else { "python3" }.into()),
            );
            c.args(["-c", include_str!("../analysis.py"), route]);
            call(c, data)
        }
        _ => Err("Unknown tool".into()),
    }
}
fn response(s: &mut TcpStream, code: u16, kind: &str, data: &[u8]) -> io::Result<()> {
    write!(s,"HTTP/1.1 {code} Response\r\nConnection: close\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nX-Content-Type-Options: nosniff\r\nContent-Type: {kind}\r\nContent-Length: {}\r\n\r\n",data.len())?;
    s.write_all(data)
}
fn serve(mut s: TcpStream, host: &str) -> io::Result<()> {
    s.set_read_timeout(Some(Duration::from_secs(8)))?;
    let mut r = BufReader::new((&mut s).take(32_000_000));
    let mut first = String::new();
    r.read_line(&mut first)?;
    let mut headers = std::collections::HashMap::new();
    for line in (&mut r).lines().take(80) {
        let l = line?;
        if l.is_empty() {
            break;
        }
        if let Some((k, v)) = l.split_once(':') {
            headers.insert(k.to_ascii_lowercase(), v.trim().to_owned());
        }
    }
    let h = |k: &str| headers.get(k).map(String::as_str).unwrap_or("");
    if h("host") != host {
        return Ok(());
    }
    if first.starts_with("GET / HTTP/") {
        return response(&mut s, 200, "text/html; charset=utf-8", UI);
    }
    if !first.starts_with("POST /")
        || h("origin") != format!("http://{host}")
        || h("x-folio") != "1"
    {
        return response(&mut s, 403, "text/plain", b"Forbidden");
    }
    let n = h("content-length").parse().unwrap_or(0);
    if n == 0 || n > 31_000_000 {
        return response(&mut s, 400, "text/plain", b"Invalid size");
    }
    let mut data = vec![0; n];
    r.read_exact(&mut data)?;
    match action(first.split_whitespace().nth(1).unwrap_or(""), data) {
        Ok(v) => response(&mut s, 200, "application/octet-stream", &v),
        Err(e) => response(&mut s, 422, "text/plain", e.as_bytes()),
    }
}
fn main() -> io::Result<()> {
    let server = TcpListener::bind("127.0.0.1:0")?;
    let host = server.local_addr()?.to_string();
    let url = format!("http://{host}/");
    println!("Folio Studio  •  Open {url}   •   Ctrl+C to quit");
    if env::var_os("FOLIO_NO_OPEN").is_none() {
        #[cfg(target_os = "windows")]
        let mut c = Command::new("explorer.exe");
        #[cfg(target_os = "macos")]
        let mut c = Command::new("open");
        #[cfg(not(any(target_os = "macos", target_os = "windows")))]
        let mut c = Command::new("xdg-open");
        let _ = c.arg(&url).spawn();
    }
    for s in server.incoming().flatten() {
        let host = host.clone();
        std::thread::spawn(move || {
            let _ = serve(s, &host);
        });
    }
    Ok(())
}
