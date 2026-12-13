import { test } from "node:test";
import assert from "node:assert/strict";
import { layout, specs, suggest } from "./public/model.js";
for (let format of Object.keys(specs)) {
  test(format, () => {
    let { seats, rows, cols } = layout(format);
    assert.equal(new Set(seats.map((s) => s.id)).size, rows * cols);
    assert.ok(seats.every((s) => s.span > 0 && s.price > 0));
    let pair = suggest(seats, 2, "Centre", (s) => s.sold);
    assert.equal(pair.length, 2);
    assert.equal(pair[0].r, pair[1].r);
    assert.ok(pair[1].x - pair[0].x < 1);
    assert.equal(
      suggest(seats, 1, "Accessible", (s) => s.sold)[0].type,
      "Accessible",
    );
    assert.equal(
      suggest(seats, 2, "Price", () => true),
      undefined,
    );
  });
}
