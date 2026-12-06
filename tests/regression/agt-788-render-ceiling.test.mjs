// DeepBench v7.0.1195 | tests/regression/agt-788-render-ceiling.test.mjs | AGT-788 -- the render
// ceiling binds at the ASSEMBLED prompt, not per task_context key.
// Kickoff: docs/kickoffs/v7.0.1195-AGT-788-render-ceiling-binds-at-assembly.md section 5, T2.
//
//   A  PURE -- RENDER_BYTE_CEILING is 393216; fitRecords() returns the records untouched and a null
//      cut when they already fit, and otherwise bisects to a per-key budget: the rows kept are the
//      ones rankTrim ranks, handed back in STORED order, with `cut` naming the before and after
//      sizes. With a query, the row carrying the query's stems survives a budget that would have
//      dropped it on recency alone -- which is the whole reason the cut takes a query at all.
//   B  SOURCE -- render() measures the WHOLE painted text against the ceiling, cuts
//      task_context.records through fitRecords, prints the cut on the lane line, and names the
//      still-over refusal. Each of the four strings appears exactly once in the script.
//   C  LIVE (SUPABASE_URL + SUPABASE_SERVICE_KEY, else notRun) -- harry/strategy-advise and
//      laura/writing-draft render at exit 0 with prompt_bytes inside the ceiling and equal to the
//      out-file's own size; where a cut happened the file announces it in its first three lines and
//      its `records: ` line is exactly the cut's `to` bytes. A TRIM IS NEVER ASSERTED: the ceiling
//      binding is the claim, and a render that fits is the ceiling working, not the test failing.
//      Both prompt_bytes are printed either way.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { selfRun, notRun } from "./_lib/self-run.js";
import { fitRecords, RENDER_BYTE_CEILING } from "../../scripts/personal-agent.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const AGENT = path.join(ROOT, "scripts", "personal-agent.js");
const QUERY = "procurement analytics ";

// A fresh fixture every call -- fitRecords hands back the rows it was given, so a shared object
// would let one arm's cut decide the next arm's input.
const row = (k, i) => ({ id: k + i, head: "x".repeat(100) });
const FX = () => ({
  gap: Array.from({ length: 20 }, (_, i) => row("gap", i)),
  offer: Array.from({ length: 10 }, (_, i) => row("offer", i)),
  rule: [row("rule", 0)],
});
const ids = records => Object.values(records).flatMap(list => list.map(r => r.id));
const bytes = v => Buffer.byteLength(typeof v === "string" ? v : JSON.stringify(v), "utf8");

async function run() {
  const failures = [];
  const arm = async (name, fn) => {
    try { await fn(); console.log(`    [arm ${name}] ok`); }
    catch (e) { failures.push(`${name}: ${e.message}`); console.log(`    [arm ${name}] FAIL -- ${e.message}`); }
  };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "agt788-"));

  try {
    await arm("A pure fitRecords", async () => {
      assert.equal(RENDER_BYTE_CEILING, 393216, "the ceiling is 1.5 x SECTION_BYTE_CEILING");
      assert.equal(bytes(FX()), 3903, "the fixture is 3903 bytes");

      const whole = FX();
      const fits = fitRecords(whole, 3903);
      assert.equal(fits.cut, null, "records already inside the budget are not cut");
      assert.equal(fits.records, whole, "and are handed back as the same object");

      const trimmed = fitRecords(FX(), 2000);
      assert.deepEqual(trimmed.cut, { from: 3903, to: 1910 }, "the cut names the before and after sizes");
      assert.equal(bytes(trimmed.records), 1910, "and `to` is the cut records' own size");
      assert.deepEqual(ids(trimmed.records),
        ["gap13", "gap14", "gap15", "gap16", "gap17", "gap18", "gap19",
          "offer3", "offer4", "offer5", "offer6", "offer7", "offer8", "offer9", "rule0"],
        "with no query the newest rows survive, in stored order");

      // The one row the query reaches is gap2 -- the oldest kept row, which recency alone drops.
      const asked = FX();
      asked.gap[2].head = QUERY + asked.gap[2].head;
      assert.equal(bytes(asked), 3925, "the queried fixture is 3925 bytes");
      const ranked = fitRecords(asked, 2000, QUERY);
      assert.deepEqual(ranked.cut, { from: 3925, to: 1931 }, "the queried cut's sizes");
      assert.deepEqual(ids(ranked.records),
        ["gap2", "gap14", "gap15", "gap16", "gap17", "gap18", "gap19",
          "offer3", "offer4", "offer5", "offer6", "offer7", "offer8", "offer9", "rule0"],
        "the query's row is kept and the next-oldest gap row yields for it, still in stored order");
    });

    await arm("B source", async () => {
      const src = fs.readFileSync(AGENT, "utf8");
      for (const needle of [
        "const next = fitRecords(task_context.records,",
        "len(out.text) - RENDER_BYTE_CEILING",
        "# trimmed: records ",
        "-byte ceiling with records at ",
      ]) {
        assert.equal(src.split(needle).length - 1, 1, `the script holds \`${needle}\` exactly once`);
      }
    });

    const url = (process.env.SUPABASE_URL ?? "").replace(/\/+$/, "");
    const key = process.env.SUPABASE_SERVICE_KEY ?? "";
    const live = Boolean(url && key);

    await arm("C live renders", async () => {
      if (!live) {
        notRun("AGT-788 arm C (live renders inside the ceiling)",
          "SUPABASE_URL + SUPABASE_SERVICE_KEY absent -- nothing assembles here, so the ceiling's live half is UNVERIFIED. Arms A-B DID run. Credentialed run: STANDARDS.md Section 2 rule 5");
        return;
      }
      for (const [agent, capability] of [["harry", "strategy-advise"], ["laura", "writing-draft"]]) {
        const out = path.join(tmp, `${agent}-${capability}.md`);
        const r = spawnSync(process.execPath,
          [AGENT, "--render", `--agent=${agent}`, `--capability=${capability}`, "--ask=test", `--out=${out}`, "--json"],
          { encoding: "utf8", env: process.env, maxBuffer: 1 << 26, timeout: 240000 });
        assert.equal(r.status, 0, `${agent}/${capability} renders (got ${r.status}: ${(r.stderr ?? "").slice(-400)})`);
        const json = JSON.parse(r.stdout.trim().split("\n").pop());
        const text = fs.readFileSync(out, "utf8");
        console.log(`    C ${agent}/${capability} prompt_bytes ${json.prompt_bytes}; trimmed ${JSON.stringify(json.trimmed)}`);
        assert.ok(json.prompt_bytes <= RENDER_BYTE_CEILING,
          `${capability} prompt_bytes ${json.prompt_bytes} is inside the ${RENDER_BYTE_CEILING}-byte ceiling`);
        assert.equal(json.prompt_bytes, bytes(text), `${capability} prompt_bytes is the out-file's own size`);

        const lines = text.split("\n");
        if (json.trimmed) {
          assert.equal(json.trimmed.ceiling, RENDER_BYTE_CEILING, `${capability} trimmed.ceiling`);
          assert.ok(json.trimmed.to < json.trimmed.from,
            `${capability} the cut shrank records (${json.trimmed.from} -> ${json.trimmed.to})`);
          const announce = `# trimmed: records ${json.trimmed.from} -> ${json.trimmed.to} bytes`;
          assert.ok(lines.slice(0, 3).some(l => l.startsWith(announce)),
            `${capability} announces the cut in its first three lines (${announce})`);
          const block = lines.find(l => l.startsWith("records: "));
          assert.ok(block, `${capability} carries a records block`);
          assert.equal(bytes(block.slice("records: ".length)), json.trimmed.to,
            `${capability} the rendered records block is the cut's ${json.trimmed.to} bytes`);
        } else {
          assert.ok(!lines.some(l => l.startsWith("# trimmed:")),
            `${capability} fit inside the ceiling, so nothing announces a cut`);
        }
      }
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  if (failures.length) throw new Error(failures.join(" | "));
}

selfRun(import.meta.url, run);
export default run;
