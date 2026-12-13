import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../chatgpt-auth";
export async function POST(req: Request) {
  const { guest, action, show, list, details, ref, account } = await req.json();
  const user = await getChatGPTUser();
  const owner = account && user ? "u" + user.userId : "g" + guest;
  const db = env.DB!;
  const q = (sql: string, ...args: any[]) => db.prepare(sql).bind(...args);
  const json = Response.json.bind(Response);
  if (action === "history")
    return json({
      name: user?.displayName,
      orders: (
        await q(
          "SELECT DISTINCT details,ticket FROM seats WHERE owner=? AND ticket IS NOT NULL ORDER BY rowid DESC",
          owner,
        ).all()
      ).results,
    });
  if (action === "cancel") {
    await q("DELETE FROM seats WHERE owner=? AND ticket=?", owner, ref).run();
    return json({ ok: true });
  }
  const now = Date.now(),
    expires = now + 300000;
  if (action === "hold") {
    if (!Array.isArray(list) || list.length > 10)
      return json({ error: "Choose up to ten places" });
    try {
      await db.batch([
        q(
          "DELETE FROM seats WHERE show=? AND ticket IS NULL AND (expires<=? OR owner=?)",
          show,
          now,
          owner,
        ),
        ...list.map((id) =>
          q(
            "INSERT INTO seats(id,show,owner,expires) VALUES(?,?,?,?)",
            show + "|" + id,
            show,
            owner,
            expires,
          ),
        ),
      ]);
    } catch {
      return json({ error: "Seat unavailable. Refresh your selection." });
    }
  }
  if (action === "buy") {
    const ticket = crypto.randomUUID().slice(0, 8).toUpperCase();
    if (!list?.length || list.length > 10)
      return json({ error: "Select seats first" });
    const sql =
      "show=? AND owner=? AND ticket IS NULL AND expires>? AND id IN (" +
      list.map(() => "?").join(",") +
      ")";
    const args = [
      show,
      owner,
      now,
      ...list.map((id: string) => show + "|" + id),
    ];
    const result = await q(
      "UPDATE seats SET ticket=?,details=? WHERE " +
        sql +
        " AND (SELECT count(*) FROM seats WHERE " +
        sql +
        ")=?",
      ticket,
      JSON.stringify(details),
      ...args,
      ...args,
      list.length,
    ).run();
    return json(
      result.meta.changes
        ? { ticket }
        : { error: "Hold expired. Select seats again." },
    );
  }
  return json({
    expires,
    rows: (
      await q(
        "SELECT id,ticket IS NOT NULL AS sold,owner=? AS mine,expires FROM seats WHERE show=? AND (ticket IS NOT NULL OR expires>?)",
        owner,
        show,
        now,
      ).all()
    ).results,
  });
}
