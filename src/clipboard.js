import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { readFile } from "node:fs/promises";
import { platform } from "node:os";

const execFileAsync = promisify(execFile);

export async function copyImageToClipboard(imagePath) {
  const os = platform();

  if (os === "darwin") {
    await execFileAsync("osascript", [
      "-e",
      `set the clipboard to (read (POSIX file "${imagePath}") as JPEG picture)`,
    ]);
    return;
  }

  if (os === "win32") {
    const ps = `
Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.Clipboard]::SetImage([System.Drawing.Image]::FromFile('${imagePath.replace(/\\/g, "\\\\")}'))
`;
    await execFileAsync("powershell", ["-Command", ps]);
    return;
  }

  const data = await readFile(imagePath);
  const [cmd, args] = process.env.WAYLAND_DISPLAY
    ? ["wl-copy", ["--type", "image/png"]]
    : ["xclip", ["-selection", "clipboard", "-t", "image/png"]];
  // stdout/stderr ignored: the tool forks to keep owning the selection and would hold the pipes open
  const proc = spawn(cmd, args, { stdio: ["pipe", "ignore", "ignore"] });
  const done = new Promise((res, rej) => {
    proc.on("error", rej);
    proc.on("close", (code) => (code === 0 ? res() : rej(new Error(`${cmd} exit ${code}`))));
  });
  proc.stdin.on("error", () => {});
  proc.stdin.end(data);
  await done;
}
