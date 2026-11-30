import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateMastery,
  calculateWpm,
  chunkPhrases,
  createOwnStory,
  effectiveRate,
  getPacerTarget,
  makeConditionSchedule,
  makeMazeQuestion,
  summarizeByCondition,
  tokenize,
} from "./reading.js";

function seeded(seed = 1) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

test("wpm and effective rate", () => {
  assert.equal(calculateWpm(50, 30), 100);
  assert.equal(calculateWpm(50, 0), null);
  assert.equal(effectiveRate(100, 4, 5), 80);
  assert.equal(effectiveRate(null, 4, 5), null);
});

test("phrase chunks break at punctuation and phrase starters, covering every word once", () => {
  const words = tokenize("The red hen sat in the sun, and she had six eggs in a nest.");
  const chunks = chunkPhrases(words);
  assert.deepEqual(chunks.flat(), words.map((word) => word.index));
  const text = chunks.map((chunk) => chunk.map((index) => words[index].text).join(" "));
  assert.deepEqual(text, [
    "The red hen sat",
    "in the sun,",
    "and she had six eggs",
    "in a nest.",
  ]);
  assert.ok(chunks.every((chunk) => chunk.length <= 7));
});

test("phrase chunks do not split a determiner from its noun", () => {
  const words = tokenize("Jade and Mike rode their bikes to a cave by the lake.");
  const text = chunkPhrases(words).map((chunk) =>
    chunk.map((index) => words[index].text).join(" ")
  );
  assert.ok(!text.some((chunk) => / their$/.test(chunk)), text.join(" / "));
  const more = tokenize("When the pressure grows too strong, the volcano erupts.");
  const moreText = chunkPhrases(more).map((chunk) =>
    chunk.map((index) => more[index].text).join(" ")
  );
  assert.ok(!moreText.some((chunk) => / too$/.test(chunk)), moreText.join(" / "));
});

test("pacer starts at grade default and only speeds up with high comprehension", () => {
  assert.equal(getPacerTarget([], "3"), 90);
  const good = [{ grade: "3", wpm: 100, correct: 5, total: 5 }];
  assert.equal(getPacerTarget(good, "3"), 105);
  const poor = [{ grade: "3", wpm: 100, correct: 2, total: 5 }];
  assert.ok(getPacerTarget(poor, "3") < 90);
  const middling = [{ grade: "3", wpm: 100, correct: 3, total: 5 }];
  assert.equal(getPacerTarget(middling, "3"), 100);
});

test("mastery moves on accuracy streaks", () => {
  let state = { level: "2", highStreak: 2, lowStreak: 0 };
  let result = calculateMastery(state, "2", 90);
  assert.equal(result.mastery.level, "3");
  state = { level: "2", highStreak: 0, lowStreak: 1 };
  result = calculateMastery(state, "2", 40);
  assert.equal(result.mastery.level, "1");
});

test("maze question keeps the answer and two different distractors", () => {
  const question = makeMazeQuestion(
    "The ship sailed across the stormy ocean tonight.",
    "The ship sailed across the stormy ocean tonight. Captains watch weather maps carefully.",
    seeded(3)
  );
  assert.equal(question.answer, 0);
  assert.equal(new Set(question.options.map((option) => option.toLowerCase())).size, 3);
  assert.match(question.prompt, /_____/);
  assert.ok(!question.prompt.includes(` ${question.options[0]} `));
});

test("own story splits long text into parts with one question each", () => {
  const sentence = "Volcanoes form where hot rock rises through cracks in the crust. ";
  const story = createOwnStory("", sentence.repeat(12), seeded(5));
  assert.equal(story.title, "My own text");
  assert.ok(story.questions.length >= 3);
  story.questions.forEach((question) => assert.ok(question.passage.length > 0));
});

test("condition schedule is balanced and never repeats back-to-back", () => {
  for (let seed = 1; seed < 40; seed += 1) {
    const schedule = makeConditionSchedule(["a", "b", "c"], 4, seeded(seed));
    assert.equal(schedule.length, 12);
    ["a", "b", "c"].forEach((id) =>
      assert.equal(schedule.filter((item) => item === id).length, 4)
    );
    schedule.forEach((item, index) => assert.notEqual(item, schedule[index - 1]));
  }
});

test("condition summary ranks by median effective rate", () => {
  const rows = summarizeByCondition([
    { preset: "plain", presetLabel: "Plain", wpm: 80, effectiveRate: 60, correct: 3, total: 4 },
    { preset: "pace", presetLabel: "Pace", wpm: 100, effectiveRate: 90, correct: 9, total: 10 },
    { preset: "pace", presetLabel: "Pace", wpm: 110, effectiveRate: 100, correct: 10, total: 10 },
  ]);
  assert.equal(rows[0].key, "pace");
  assert.equal(rows[0].effectiveRate, 95);
  assert.equal(rows[0].comprehension, 95);
});
