export const specs = {
  "2D": [
    9,
    14,
    13,
    5.6,
    0.29,
    1.22,
    7,
    "Wide projection · classic raked stalls",
  ],
  "3D": [
    8,
    12,
    12,
    6.5,
    0.35,
    1.32,
    8,
    "Silver screen concept · theatrical glasses required. Browser preview is flat.",
  ],
  IMAX: [
    12,
    18,
    21,
    11,
    0.51,
    1.22,
    7,
    "Illustrative 1.91:1 giant screen · steep stadium seating",
  ],
  "4DX": [
    7,
    12,
    14,
    6,
    0.36,
    1.62,
    8,
    "Motion pods · simulated wind, light and movement only",
  ],
  "Infinity Vision": [
    10,
    20,
    23,
    8,
    0.38,
    1.38,
    9,
    "Concept only · panoramic curved screen and twin aisles",
  ],
  "End stage": [
    13,
    24,
    18,
    8,
    0.46,
    1.35,
    5,
    "Floor, VIP, lower bowl, balcony and boxes",
  ],
  "Thrust stage": [
    13,
    24,
    16,
    7,
    0.51,
    1.4,
    7,
    "Extended central runway · floor and balcony",
  ],
};
export function layout(format) {
  let [rows, cols, w, h, rise, pitch, start, note] = specs[format],
    live = format.includes("stage"),
    aisles =
      format === "4DX"
        ? [4, 8]
        : [Math.round(cols * 0.25), cols - Math.round(cols * 0.25)],
    seats = [];
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < cols; i++) {
      let side = i - cols / 2 + 0.5,
        x =
          side * 0.81 +
          Math.sign(side) * (i < aisles[0] || i >= aisles[1] ? 1.1 : 0),
        floor = live && r < 3;
      let y = live ? (floor ? 0 : (r - 2) * rise + (r >= 9 ? 2 : 0)) : r * rise,
        z =
          start +
          pitch * r +
          (live ? 0 : format === "Infinity Vision" ? -0.018 * x * x : 0);
      let access = r === (live ? 3 : 0) && [0, cols - 1].includes(i),
        buddy = r === (live ? 3 : 0) && [1, cols - 2].includes(i);
      let type = access
        ? "Accessible"
        : buddy
          ? "Companion"
          : live
            ? floor
              ? r === 0
                ? "VIP floor"
                : "Standing"
              : r >= 11
                ? "Box"
                : r >= 9
                  ? "Balcony"
                  : "Lower tier"
            : r === rows - 1
              ? "Recliner"
              : r >= rows * 0.45
                ? "Premium"
                : "Classic";
      let price = live
        ? { Box: 3200, "VIP floor": 2600, Standing: 1200, Balcony: 850 }[
            type
          ] || 1500
        : [180, 230, 350, 400, 380][Object.keys(specs).indexOf(format)] +
          ({ Premium: 100, Recliner: 250 }[type] || 0);
      let id = String.fromCharCode(65 + r) + (i + 1),
        angle = Math.atan2(x, z) * 57.296,
        span = (Math.atan2(w / 2 - x, z) + Math.atan2(w / 2 + x, z)) * 57.296;
      seats.push({
        id,
        i,
        r,
        x,
        y,
        z,
        angle,
        span,
        vertical: Math.atan2(h / 2 + 0.45 - y, Math.hypot(x, z)) * 57.296,
        price,
        type,
        floor,
        aisle: [0, cols - 1, ...aisles.flatMap((a) => [a - 1, a])].includes(i),
        sold: !access && !buddy && (r * 17 + i * 13 + 5) % 23 < 3,
      });
    }
  return {
    seats,
    cols,
    rows,
    w,
    h,
    rise,
    pitch,
    start,
    note,
    live,
    format,
    aisles,
  };
}
export function restoreWishlist(raw, catalogueSize) {
  let ids;
  try {
    ids = JSON.parse(raw ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(ids)) return [];
  const valid = ids.filter(
    (id) => Number.isInteger(id) && id >= 0 && id < catalogueSize,
  );
  return [...new Set(valid)];
}

export const priorities = {
  Centre: (s) => Math.abs(s.angle) + Math.abs(s.span - 52) * 0.1,
  Immersion: (s) => -s.span,
  Distance: (s) => Math.abs(s.span - 45) + Math.abs(s.vertical),
  Price: (s) => s.price,
  Aisle: (s) => (s.aisle ? 0 : 100),
  Accessible: (s) => (s.type === "Accessible" ? 0 : Infinity),
  Premium: (s) => (/Premium|VIP|Box/.test(s.type) ? 0 : Infinity),
};
export function suggest(seats, n, p, blocked) {
  return seats
    .map((s, i) => seats.slice(i, i + n))
    .filter(
      (g) =>
        g.length === n &&
        g.every(
          (s, i) =>
            !blocked(s) && s.r === g[0].r && (!i || s.x - g[i - 1].x < 1),
        ),
    )
    .map((g) => [
      g,
      (p === "Accessible"
        ? Math.min(...g.map(priorities[p]))
        : g.reduce((a, s) => a + priorities[p](s), 0)) +
        Math.abs(g.reduce((a, s) => a + s.angle, 0)) * 0.001,
    ])
    .filter((g) => isFinite(g[1]))
    .sort((a, b) => a[1] - b[1])[0]?.[0];
}
