import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync("drizzle/0000_flawless_sue_storm.sql", "utf8"));
const DB = {
  prepare(query) {
    let q = sql.prepare(query);
    return {
      bind(...args) {
        return {
          run() {
            return { meta: q.run(...args) };
          },
          all() {
            return { results: q.all(...args) };
          },
        };
      },
    };
  },
  batch(arr) {
    sql.exec("BEGIN");
    try {
      arr.forEach((q) => q.run());
      sql.exec("COMMIT");
    } catch (e) {
      sql.exec("ROLLBACK");
      throw e;
    }
  },
};
let source = stripTypeScriptTypes(
  readFileSync("app/api/route.ts", "utf8")
    .replace(/^import .*$/gm, "")
    .replace("export async", "async"),
);
let post = new Function("env", "getChatGPTUser", source + ";return POST")(
  { DB },
  async () => null,
);
async function call(guest, action, list, ref) {
  return (
    await post({
      json: async () => ({ guest, action, list, show: "A", ref, details: {} }),
    })
  ).json();
}
test("Competing holds, rollback, expiration, confirmation and cancellation", async () => {
  let first = await call("A", "hold", ["F1"]);
  assert.equal(first.rows.length, 1);
  await call("B", "hold", ["F2"]);
  assert.ok((await call("B", "hold", ["F3", "F1"])).error);
  assert.equal((await call("B", "state")).rows.find((r) => r.mine).id, "A|F2");
  assert.ok((await call("A", "buy", ["F1", "F2"])).error);
  let { ticket } = await call("A", "buy", ["F1"]);
  assert.ok(ticket);
  assert.ok((await call("A", "buy", ["F1"])).error);
  await call("B", "cancel", [], ticket);
  assert.equal((await call("A", "history")).orders.length, 1);
  await call("A", "cancel", [], ticket);
  assert.equal((await call("A", "history")).orders.length, 0);
  sql.exec("UPDATE seats SET expires=1");
  assert.ok((await call("B", "buy", ["F2"])).error);
  assert.equal((await call("A", "hold", ["F2"])).rows.length, 1);
});
