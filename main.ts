// Reverse the order of lines, preserving every byte of each line exactly.
// Plain JavaScript in a .ts file (Node 22), no imports beyond node:fs/node:path.
//
// Lines are separated by LF; a final LF ends the last line (no extra empty
// line after it). Empty input -> empty output; single LF -> single LF.
// Each reversed line is followed by LF (adding a final LF if the input
// lacked one). CR inside a line is ordinary content and is preserved.
const fs = require("node:fs");
const path = require("node:path");

function resolvePaths() {
  if (process.env.INPUT_PATH && process.env.OUTPUT_PATH) {
    return { input: process.env.INPUT_PATH, output: process.env.OUTPUT_PATH };
  }
  const entries = fs.readdirSync("/input");
  if (entries.length !== 1) {
    throw new Error("expected exactly one file in /input, got " + entries.length);
  }
  const name = entries[0];
  const id = name.endsWith(".in") ? name.slice(0, -3) : name;
  return {
    input: process.env.INPUT_PATH || path.join("/input", name),
    output: process.env.OUTPUT_PATH || path.join("/output", id + ".out"),
  };
}

function main() {
  const { input, output } = resolvePaths();
  const buf = fs.readFileSync(input);

  // Collect [start, end) offsets per line (end excludes the LF) in growing
  // Uint32Arrays: at 1,000,000 lines this is far lighter than JS arrays of
  // boxed numbers, and Buffer.indexOf finds each LF natively.
  let starts = new Uint32Array(1 << 16);
  let ends = new Uint32Array(1 << 16);
  let nLines = 0;
  const pushLine = (s, e) => {
    if (nLines === starts.length) {
      const ns = new Uint32Array(starts.length * 2);
      const ne = new Uint32Array(ends.length * 2);
      ns.set(starts);
      ne.set(ends);
      starts = ns;
      ends = ne;
    }
    starts[nLines] = s;
    ends[nLines] = e;
    nLines++;
  };

  let start = 0;
  for (;;) {
    const nl = buf.indexOf(0x0a, start);
    if (nl === -1) break;
    pushLine(start, nl);
    start = nl + 1;
  }
  const hasTrailingLf = buf.length === 0 || start === buf.length;
  if (start < buf.length) pushLine(start, buf.length); // no trailing LF

  // Revision: copy slices into one preallocated output buffer in reverse
  // order, instead of Buffer.concat over ~2 parts per line (2M parts at
  // 1M lines). Output size is input size, plus one LF if input lacked a
  // trailing LF; empty input stays empty.
  const outSize = buf.length === 0 ? 0 : buf.length + (hasTrailingLf ? 0 : 1);
  const out = Buffer.allocUnsafe(outSize);
  let pos = 0;
  for (let i = nLines - 1; i >= 0; i--) {
    const len = ends[i] - starts[i];
    buf.copy(out, pos, starts[i], ends[i]);
    pos += len;
    out[pos++] = 0x0a;
  }

  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, out);
}

main();
