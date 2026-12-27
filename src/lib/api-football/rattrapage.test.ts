import { describe, expect, it, vi } from "vitest";
import { rattraperScores } from "./sync";

describe("rattrapage des scores", () => {
  it("demande par lots de 20 et ne compte que les matchs terminés", async () => {
    const ids = Array.from({ length: 45 }, (_, i) => i + 1), maj: unknown[] = [];
    const db = { from: () => ({
      select: (c: string) => { const q: Record<string, unknown> = {}; for (const k of ["not", "lt", "gte", "order"]) q[k] = () => q; let n = 0;
        q.in = (_: string, l: number[]) => (c === "af_fixture_id" && !n++ ? q : Promise.resolve({ data: l.map((x) => ({ id: `m${x}`, af_fixture_id: x, statut: "programme", score_home: null, score_away: null, minute: null, ht_home: null })) }));
        q.limit = () => Promise.resolve({ data: ids.map((x) => ({ af_fixture_id: x })), error: null }); return q; },
      update: (v: unknown) => ({ eq: async () => { maj.push(v); return { error: null }; } }) }) };
    const byIds = vi.fn(async (l: number[]) => l.map((id) => ({ fixture: { id, date: "", status: { short: id === 45 ? "NS" : "FT", elapsed: 90 } }, goals: { home: 2, away: 1 }, score: { fulltime: { home: 2, away: 1 }, halftime: { home: 1, away: 0 } } })));
    const r = await rattraperScores(db as never, { byIds } as never);
    expect(byIds.mock.calls.map((c) => c[0].length)).toEqual([20, 20, 5]);
    expect(r).toEqual({ demandes: 45, termines: 44 }); expect(maj).toHaveLength(44);
  });
});
