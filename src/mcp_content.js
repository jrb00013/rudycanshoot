import { readFile } from "node:fs/promises";
import { extname } from "node:path";

/** MIME type for a capture file Cursor/Claude can render as an MCP image block. */
export function mimeForPath(path) {
  const ext = extname(path).slice(1).toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "gif") return "image/gif";
  if (ext === "webp") return "image/webp";
  return "image/png";
}

/** MCP image content block (base64). Cursor rejects `{ type: "resource" }` URI payloads. */
export async function imageBlock(path) {
  const data = await readFile(path);
  return {
    type: "image",
    data: data.toString("base64"),
    mimeType: mimeForPath(path),
  };
}

/** Text path + inline image so hosts can both save and view the capture. */
export async function captureResult(label, path) {
  return {
    content: [
      { type: "text", text: `${label}: ${path}` },
      await imageBlock(path),
    ],
  };
}
