import { quizByGrade } from "../quizData.js";
import additionalStories from "../additionalStories.js";
import studyStories from "../studyStories.js";
import { GRADES, median, shuffle, textStats } from "./reading.js";

function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function withStats(story, grade) {
  const stats = textStats(story.questions.map((question) => question.passage).join(" "));
  return {
    ...story,
    id: story.id || `${grade}-${slug(story.title)}`,
    grade,
    source: "library",
    words: stats.words,
    fkGrade: stats.fkGrade,
  };
}

export function buildLibrary(grade) {
  return [
    { id: `${grade}-first-story`, title: "The first story", skill: "Reading comprehension", questions: quizByGrade[grade] },
    ...additionalStories[grade],
    ...(studyStories[grade] || []),
  ].map((story) => withStats(story, grade));
}

const LIBRARY = Object.fromEntries(GRADES.map((grade) => [grade, buildLibrary(grade)]));

export function libraryFor(grade) {
  return LIBRARY[grade] || [];
}

function spread(values) {
  const mid = median(values);
  return median(values.map((value) => Math.abs(value - mid))) || 1;
}

// Stories closest to the grade's typical length and readability, so conditions
// are compared on similar texts.
export function matchedPool(grade, size) {
  const stories = libraryFor(grade);
  const words = stories.map((story) => story.words);
  const fk = stories.map((story) => story.fkGrade);
  const [midWords, midFk] = [median(words), median(fk.map((value) => value * 10)) / 10];
  const [wordScale, fkScale] = [spread(words), spread(fk)];
  const distance = (story) =>
    Math.abs(story.words - midWords) / wordScale + Math.abs(story.fkGrade - midFk) / fkScale;
  // Stories more than 20% longer or shorter than typical are only used if needed.
  const outOfRange = (story) => (Math.abs(story.words - midWords) / midWords > 0.2 ? 1 : 0);
  return [...stories]
    .sort(
      (left, right) =>
        outOfRange(left) - outOfRange(right) || distance(left) - distance(right)
    )
    .slice(0, size);
}

export function poolSummary(stories) {
  const words = stories.map((story) => story.words);
  const fk = stories.map((story) => story.fkGrade);
  return {
    count: stories.length,
    minWords: Math.min(...words),
    maxWords: Math.max(...words),
    minFk: Math.min(...fk),
    maxFk: Math.max(...fk),
  };
}

// Every session gets a different story. Stories are ranked by difficulty (length
// plus readability) and split into bands; each condition gets one story from
// every band, choosing the most balanced of many random deals.
export function assignStories(schedule, grade, random = Math.random) {
  const conditions = [...new Set(schedule)];
  const pool = matchedPool(grade, schedule.length);
  const wordMid = median(pool.map((story) => story.words));
  const fkMid = median(pool.map((story) => story.fkGrade * 10)) / 10;
  const [wordScale, fkScale] = [spread(pool.map((story) => story.words)), spread(pool.map((story) => story.fkGrade))];
  const difficulty = (story) =>
    (story.words - wordMid) / wordScale + (story.fkGrade - fkMid) / fkScale;
  pool.sort((left, right) => difficulty(left) - difficulty(right));
  if (pool.length < schedule.length) {
    throw new Error(
      `Grade ${grade} has ${pool.length} stories, but this study needs ${schedule.length}.`
    );
  }
  const perCondition = schedule.length / conditions.length;
  const imbalance = (buckets) => {
    const means = Object.values(buckets).map(
      (stories) => stories.reduce((sum, story) => sum + difficulty(story), 0) / stories.length
    );
    return Math.max(...means) - Math.min(...means);
  };
  // Try many random deals (each condition gets one story per difficulty band)
  // and keep the most balanced one.
  let best = null;
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const buckets = Object.fromEntries(conditions.map((id) => [id, []]));
    for (let band = 0; band < perCondition; band += 1) {
      const bandStories = shuffle(
        pool.slice(band * conditions.length, (band + 1) * conditions.length),
        random
      );
      conditions.forEach((id, index) => buckets[id].push(bandStories[index]));
    }
    const score = imbalance(buckets);
    if (!best || score < best.score) best = { buckets, score };
  }
  const buckets = Object.fromEntries(
    Object.entries(best.buckets).map(([id, stories]) => [
      id,
      shuffle(stories.map((story) => story.id), random),
    ])
  );
  return schedule.map((condition) => buckets[condition].shift());
}

export function findStory(id) {
  for (const grade of GRADES) {
    const story = LIBRARY[grade].find((item) => item.id === id);
    if (story) return story;
  }
  return null;
}

// Next unread story at this level; once all are read, the least recently read.
export function pickNextStory(grade, sessions, currentId) {
  const stories = libraryFor(grade);
  const lastRead = new Map();
  sessions.forEach((session, index) => {
    if (session.storyId) lastRead.set(session.storyId, index);
  });
  const candidates = stories.filter((story) => story.id !== currentId);
  const unread = candidates.find((story) => !lastRead.has(story.id));
  if (unread) return unread;
  return [...candidates].sort(
    (left, right) => (lastRead.get(left.id) ?? -1) - (lastRead.get(right.id) ?? -1)
  )[0] || stories[0];
}
