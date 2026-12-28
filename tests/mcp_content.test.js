import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mimeForPath, imageBlock, captureResult } from "../src/mcp_content.js";

test("mimeForPath maps common capture extensions", () => {
  assert.equal(mimeForPath("/tmp/a.png"), "image/png");
  assert.equal(mimeForPath("/tmp/a.JPG"), "image/jpeg");
  assert.equal(mimeForPath("/tmp/a.gif"), "image/gif");
});

test("captureResult returns MCP image blocks, not resource URIs", async () => {
  const dir = await mkdtemp(join(tmpdir(), "rudy-mcp-"));
  const path = join(dir, "shot.png");
  // 1x1 PNG
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64"
  );
  await writeFile(path, png);
  try {
    const result = await captureResult("Screenshot saved", path);
    assert.equal(result.content.length, 2);
    assert.equal(result.content[0].type, "text");
    assert.match(result.content[0].text, /shot\.png/);
    assert.equal(result.content[1].type, "image");
    assert.equal(result.content[1].mimeType, "image/png");
    assert.equal(typeof result.content[1].data, "string");
    assert.ok(result.content[1].data.length > 8);
    assert.equal(result.content.some((c) => c.type === "resource"), false);

    const img = await imageBlock(path);
    assert.equal(img.type, "image");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
