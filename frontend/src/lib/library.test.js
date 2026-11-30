import { test } from "node:test";
import assert from "node:assert/strict";
import { assignStories, findStory, libraryFor, matchedPool, pickNextStory } from "./library.js";
import { GRADES, makeConditionSchedule, textStats } from "./reading.js";

function seeded(seed = 1) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

test("every grade has enough valid, unique stories for a 4x3 study", () => {
  GRADES.forEach((grade) => {
    const stories = libraryFor(grade);
    assert.ok(stories.length >= 12, `grade ${grade} has ${stories.length}`);
    assert.equal(new Set(stories.map((story) => story.id)).size, stories.length);
    stories.forEach((story) => {
      assert.equal(story.questions.length, 5, story.title);
      story.questions.forEach((question) => {
        assert.equal(new Set(question.options).size, question.options.length, story.title);
        assert.ok(question.options[question.answer], story.title);
      });
    });
  });
});

test("matched study pool stays within 20% of typical length", () => {
  GRADES.forEach((grade) => {
    const words = matchedPool(grade, 12).map((story) => story.words);
    assert.ok(Math.max(...words) / Math.min(...words) <= 1.3, `grade ${grade}: ${words}`);
  });
});

test("story assignment never repeats and balances difficulty across conditions", () => {
  for (let seed = 1; seed < 15; seed += 1) {
    const random = seeded(seed);
    const schedule = makeConditionSchedule(["plain", "listen", "pace", "focus"], 3, random);
    const ids = assignStories(schedule, "4", random);
    assert.equal(new Set(ids).size, 12);
    const means = {};
    schedule.forEach((condition, index) => {
      (means[condition] ??= []).push(findStory(ids[index]).words);
    });
    const averages = Object.values(means).map(
      (values) => values.reduce((sum, value) => sum + value, 0) / values.length
    );
    assert.ok(Math.max(...averages) - Math.min(...averages) <= 3, averages.join(","));
  }
});

test("assignment refuses a study that would need repeated stories", () => {
  const schedule = makeConditionSchedule(["plain", "listen", "pace", "focus"], 5);
  assert.throws(() => assignStories(schedule, "4"));
});

test("next story is unread first, then least recently read", () => {
  const stories = libraryFor("2");
  const first = pickNextStory("2", []);
  assert.equal(first.id, stories[0].id);
  const allRead = stories.map((story) => ({ storyId: story.id }));
  assert.equal(pickNextStory("2", allRead, stories.at(-1).id).id, stories[0].id);
  const someRead = [{ storyId: stories[0].id }, { storyId: stories[1].id }];
  assert.equal(pickNextStory("2", someRead).id, stories[2].id);
});

test("readability rises with grade", () => {
  const easy = textStats("The cat sat on a mat.").fkGrade;
  const hard = textStats("Scientists investigate extraordinary phenomena systematically.").fkGrade;
  assert.ok(hard > easy);
});
