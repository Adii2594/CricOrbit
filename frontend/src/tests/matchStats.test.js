import { describe, expect, it } from "vitest";
import {
  battingCard, bowlingCard, mergeBall, partnerships, progression, projectedScore, winProbability,
} from "../utils/matchStats";

let seq = 0;
const ball = (over = {}) => ({
  seq: ++seq, innings: 1, over_number: 1, runs: 0, extras: 0, extra_type: null, wickets: 0,
  is_legal: true, batter_name: "A", non_striker_name: "B", bowler_name: "Z", ...over,
});

describe("match statistics", () => {
  const over = [
    ball({ runs: 4 }),
    ball({ extras: 1, extra_type: "wide", is_legal: false }),
    ball({ extras: 2, extra_type: "leg_bye" }),
    ball({ wickets: 1, wicket_player: "A", wicket_kind: "bowled" }),
    ball({ runs: 6, batter_name: "C" }),
  ];

  it("credits batters and bowlers by cricket rules", () => {
    const [a, b, c] = battingCard(over);
    expect([a.runs, a.balls, a.fours, a.out]).toEqual([4, 3, 1, "bowled b Z"]);
    expect([b.name, b.balls]).toEqual(["B", 0]);
    expect([c.runs, c.sixes]).toEqual([6, 1]);
    const [z] = bowlingCard(over);
    expect([z.overs, z.runs, z.wickets, z.maidens]).toEqual(["0.4", 11, 1, 0]);
  });

  it("counts a maiden only for a complete scoreless over", () => {
    const dots = Array.from({ length: 6 }, () => ball({ over_number: 2 }));
    expect(bowlingCard(dots)[0].maidens).toBe(1);
  });

  it("records partnerships and fall of wickets", () => {
    const { stands, falls } = partnerships(over);
    expect(falls).toEqual([{ wicket: 1, score: 7, over: "0.3", name: "A" }]);
    expect(stands.map((s) => s.runs)).toEqual([7, 6]);
  });

  it("builds over totals and a projection", () => {
    expect(progression(over, { oversLimit: 20 })[0]).toMatchObject({ overRuns: 13, wickets: 1 });
    expect(projectedScore(60, 60, 20)).toBe(120);
    expect(projectedScore(0, 0, 20)).toBeNull();
  });

  it("gives sensible win estimates at the limits", () => {
    const base = { target: 150, wickets: 2, oversLimit: 20 };
    expect(winProbability({ ...base, runs: 150, legalBalls: 100 })).toBe(100);
    expect(winProbability({ ...base, runs: 140, legalBalls: 120 })).toBe(0);
    expect(winProbability({ ...base, runs: 149, legalBalls: 120 })).toBe(50);
    const easy = winProbability({ ...base, runs: 140, legalBalls: 60 });
    const hard = winProbability({ ...base, runs: 60, legalBalls: 90 });
    expect(easy).toBeGreaterThan(hard);
  });

  it("ignores duplicates and restarts when the demo match loops", () => {
    const first = ball({ innings: 2 });
    const balls = mergeBall([], first);
    expect(mergeBall(balls, first)).toBe(balls);
    const restarted = ball({ innings: 1 });
    expect(mergeBall(balls, restarted)).toEqual([restarted]);
  });
});
