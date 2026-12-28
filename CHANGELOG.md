# Changelog

## [Unreleased]

### Fixed
- MCP `take_screenshot`, `capture_url`, and `capture_command` returned `{ type: "resource", resource: { uri } }` which Cursor rejects as an invalid tools/call result. Those tools now return an inline base64 `image` block plus the saved path, matching `read_screenshot`. Video tools no longer emit resource URIs. (`src/mcp_content.js`, `src/server.js`)
- **Screenshots on WSLg/Weston captured the wrong desktop entirely.** Root-window capture
  (scrot, xwd, ffmpeg x11grab) returns solid black under Xwayland — the X11 root framebuffer
  is a stub there; real pixels only exist per-window via `XComposite`. With none of those
  tools installed, every capture silently fell through to the WSL-PowerShell fallback and
  grabbed the *Windows host desktop* instead of the actual Linux GUI app, with no indication
  anything had gone wrong. New `src/xcomposite.js` + `src/native/xcomposite_capture.py`
  redirect one window's real rendering via the `Composite` X extension (the same mechanism
  `import -window`/`maim -i` use) and read it back — no desktop-permission dialogs, no extra
  system packages, just a lazily-created venv (`python-xlib` + `Pillow`) cached under
  `~/.rudycanshoot/venv`. `window` mode now captures the correct window; `fullscreen` mode
  degrades to the same window with a clear stderr note, rather than silently substituting the
  wrong surface. Window targeting falls back from `_NET_ACTIVE_WINDOW` (Weston under WSLg
  doesn't set it — confirmed, not assumed) to the largest *named* visible top-level window,
  filtering out WSLg's own unnamed internal surfaces (observed: an unnamed window at the full
  virtual-screen size) which would otherwise win "largest" outright and aren't even valid
  `XComposite` redirect targets. (`src/xcomposite.js`, `src/screenshot.js`)

### Added
- **Webcam capture** — new `webcam [name]` CLI grabs one JPEG frame from a camera via ffmpeg:
  `v4l2` on Linux, `dshow` on Windows and on WSL2 (through the Windows-side `ffmpeg.exe`).
  Device, ffmpeg path, size and backend are configurable by flag or `RUDYCANSHOOT_CAM_*` /
  `RUDYCANSHOOT_FFMPEG` env vars; the device auto-detects to the first video device, and
  `--list` prints what is available. (`src/webcam.js`)
### Fixed
- Linux/X11: `--mode window` (and MCP `mode: "window"`) silently captured the whole screen when xdotool was missing or the ffmpeg/xwd fallback was used. The active window's rectangle now comes from `xprop` + `xwininfo` (x11-utils) and goes through the area path, so every backend crops to the window.
- `import` fallback ignored `--area`; it now crops. The `xwd -root` fallback (no area support) is skipped when an area is set, so ffmpeg x11grab handles it.

### Added
- `capture --title <text>` / MCP `window_title`: capture the window whose title contains the text (X11).
- `capture --raise` / MCP `raise`: bring the window to the front first (EWMH `_NET_ACTIVE_WINDOW` via libX11 ctypes, no xdotool/wmctrl). A covered window otherwise shows whatever covers it.

## [1.3.1] - 2026-08-06

### Changed
- Release 1.3.1

## [1.3.0] - 2026-08-05

### Added
- **Terminal-session recording** — new `record_terminal` MCP tool + `record-terminal <command>` CLI.
  Runs a command, samples its terminal output over time, and renders a GIF of the session. Unlike
  `record_video` (which screen-captures the whole desktop), this records **only the terminal** — no
  desktop, no private windows — and works **headless** (WSL, SSH, CI). Long unchanged stretches
  (e.g. a model load) are idle-capped so the GIF stays short. Reuses `terminal_render.py` for
  frame rendering. (`src/terminal_record.js`)

## [1.2.1] - 2026-07-29

### Fixed
- Republish after npm CDN missed 1.2.0/1.1.8/1.1.9 tarballs

## [1.2.0] - 2026-07-29

### Changed
- Linux silent screenshot/video capture (no portal prompts)
- xwd+ffmpeg PNG; ffmpeg x11grab / wf-recorder for video

## [1.1.9] - 2026-07-29

### Changed
- Republish silent Linux screenshot/video capture (1.1.8 CDN tarball missing)

## [1.1.8] - 2026-07-29

### Changed
- Linux silent capture: xwd+ffmpeg PNG, no portal prompts
- Silent video via ffmpeg x11grab / wf-recorder (no ScreenCast UI)

## [1.1.7] - 2026-07-29

### Changed
- Publish via npm pack + publish tarball so the registry blob is uploaded
- GitHub release always attaches the local pack

## [1.1.6] - 2026-07-29

### Changed
- Add automated publish script (scripts/publish.sh)

## [1.1.5] - 2026-07-29

### Fixed
- Ensure npm tarball publishes correctly (1.1.4 metadata existed but tarball 404'd on the CDN)

## [1.1.4] - 2026-07-29

### Fixed
- MCP server often starts with no `DISPLAY`; now auto-detects the active X11/Wayland session (and `XAUTHORITY`) so `take_screenshot` / `record_video` work when launched by Cursor/Claude

## [1.1.3] - 2026-07-29

### Fixed
- Linux screen recordings encoded as `yuv444p` appeared black in VLC/thumbnails; now use `libx264` + `yuv420p` for playable MP4s

## [1.1.2] - 2026-07-29

### Fixed
- MCP configs and `install` no longer hardcode absolute machine paths; use `rudycanshoot` on PATH or `npx -y rudycanshoot serve`

## [1.1.1] - 2026-07-29

### Changed
- Published to npm: [`rudycanshoot`](https://www.npmjs.com/package/rudycanshoot)
- Author contact email updated to `jrb00013wvu@gmail.com`
- Package metadata: correct GitHub homepage/repository, `files` whitelist for npm publish

### Fixed
- MCP failed to load when `node_modules` was missing; install now wires absolute local paths into Cursor (`rudycanshoot` + legacy `screenshot-mcp`)
- WSL hosts without Linux screenshot tools now fall back to Windows PowerShell desktop capture

### Added
- Screen video recording for AI visual monitoring: `record_video`, `read_video`, `list_videos`, `cleanup_videos`
- CLI: `record`, `videos`, `cleanup-videos`
- Frame extraction returns images so the model can watch recordings (default up to 12 frames)
- Temporary videos under `~/.rudycanshoot/videos/tmp/` with cleanup
- Optional `ffmpeg-static`; MP4 encode with GIF fallback; even-dimension scale for libx264

## [1.1.0] - 2026-06-24

### Added
- Renamed to **rudycanshoot** — package name, CLI binary, and all docs updated
- capture_command MCP tool — headless terminal-to-PNG rendering
- annotate, diff, compare, highlight, redact, watermark, border, crop, resize, stitch, makeGrid, makeGif
- Pipeline class — chainable image processing API
- OCR via Tesseract, clipboard copy, Imgur upload
- Watch mode (ScreenshotWatcher) — periodic capture with EventEmitter
- Theme system — dark/light/monokai/dracula/solarized
- Capture history with tagging and filtering
- Persistent config at ~/.rudycanshoot/config.json
- generateReport — Markdown summary of capture history
- compareScreenshots — pixel-level similarity metrics
- CI workflow (GitHub Actions) with Node 18/20/22 matrix
- Test suite using node:test (no extra framework)
- Docs: API reference, recipes, AI tool setup, headless capture guide
- CONTRIBUTING.md, SECURITY.md, LICENSE
- .continue/config.json, .vscode/extensions.json


### Added
- `capture_command` MCP tool — render shell command output as terminal PNG, no display required
- `annotate_screenshot` MCP tool — add text labels to captured images
- `diff_screenshots` MCP tool — compare before/after screenshots (highlight, heatmap, side-by-side modes)
- `ocr_screenshot` MCP tool — extract text from images via Tesseract
- Theme system: dark, light, monokai, dracula, solarized
- Watch mode: `ScreenshotWatcher` class for periodic capture
- Clipboard support: `copyImageToClipboard` for Linux (xclip/wl-copy), macOS, Windows
- Image grid: `makeGrid` for compositing multiple screenshots into one
- Crop and resize utilities
- Image metadata extraction
- Capture history with tagging
- Config system (`~/.rudycanshoot/config.json`)
- GitHub Actions CI workflow
- Full test suite using `node:test`
- Docs: MCP tools reference, AI tool setup guide, headless terminal capture guide

## [1.0.0] - 2026-06-24

### Added
- Initial release
- MCP server with `take_screenshot`, `read_screenshot`, `list_screenshots` tools
- CLI: `capture`, `serve`, `install`, `list` commands
- Auto-installer for Claude Code, Cursor, Windsurf, Codex, Gemini, OpenCode, Continue, Cline, Aider, GitHub Copilot
- Linux screenshot backends: grim, scrot, maim, ImageMagick import, xwd
- macOS: `screencapture`
- Windows: PowerShell + System.Windows.Forms
- AI tool config files: CLAUDE.md, AGENTS.md, GEMINI.md, .cursor/mcp.json, .mcp.json, .windsurfrules, .clinerules/, .claude/commands/, .opencode/agents/
