import { GRADES } from "./reading.js";
import { LEGACY_PRESETS, PRESETS, SUPPORTS } from "../evidence.js";

export const KEYS = {
  sessions: "helpreader.sessions.v2",
  legacySessions: "helpreader.studySessions",
  legacyNormal: "helpreader.normalTextSessions",
  legacyGuided: "helpreader.adhdDyslexiaSessions",
  mastery: "helpreader.mastery",
  supports: "helpreader.supports",
  font: "helpreader.readingFont",
  textSize: "helpreader.readingTextSize",
  study: "helpreader.study",
};

const DEFAULT_MASTERY = { level: "KG", highStreak: 0, lowStreak: 0 };

function read(key) {
  const saved = window.localStorage.getItem(key);
  return saved === null ? null : JSON.parse(saved);
}

export function save(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isValidSession(session) {
  return (
    session &&
    typeof session === "object" &&
    typeof session.grade === "string" &&
    Number.isInteger(session.correct) &&
    Number.isInteger(session.total) &&
    session.total > 0 &&
    session.correct >= 0 &&
    session.correct <= session.total &&
    typeof session.completedAt === "string"
  );
}

function migrateLegacy(session, fallbackVersion) {
  const presetId = LEGACY_PRESETS[session.version || fallbackVersion] || "plain";
  return {
    grade: session.grade,
    story: session.story || "Earlier story",
    source: "library",
    preset: presetId,
    presetLabel: PRESETS.find((preset) => preset.id === presetId).label,
    supports: [],
    correct: session.correct,
    total: session.total,
    accuracy: Math.round((session.correct / session.total) * 100),
    wpm: null,
    effectiveRate: null,
    points: Number.isInteger(session.points) ? session.points : 0,
    breaks: Number.isInteger(session.breaks) ? session.breaks : 0,
    durationMinutes: session.durationMinutes || 0,
    completedAt: session.completedAt,
    decision: session.decision || "Earlier session",
    legacy: true,
  };
}

export function loadSessions() {
  try {
    const current = read(KEYS.sessions);
    if (current !== null) {
      if (!Array.isArray(current) || !current.every(isValidSession)) {
        return { sessions: [], error: "Saved reading history could not be read." };
      }
      return { sessions: current, error: "" };
    }
    const legacy = [
      ...(read(KEYS.legacySessions) || []).map((item) => migrateLegacy(item)),
      ...(read(KEYS.legacyNormal) || []).map((item) => migrateLegacy(item, "A")),
      ...(read(KEYS.legacyGuided) || []).map((item) => migrateLegacy(item, "C")),
    ]
      .filter(isValidSession)
      .sort((left, right) => left.completedAt.localeCompare(right.completedAt));
    return { sessions: legacy, error: "" };
  } catch {
    return { sessions: [], error: "Reading history could not be loaded from this device." };
  }
}

export function loadMastery() {
  try {
    const parsed = read(KEYS.mastery);
    if (parsed === null) return { mastery: DEFAULT_MASTERY, error: "" };
    if (
      !GRADES.includes(parsed.level) ||
      !Number.isInteger(parsed.highStreak) ||
      !Number.isInteger(parsed.lowStreak)
    ) {
      throw new Error("bad mastery");
    }
    return { mastery: parsed, error: "" };
  } catch {
    return { mastery: DEFAULT_MASTERY, error: "Level progress could not be loaded." };
  }
}

export function loadSupports(fallback) {
  try {
    const parsed = read(KEYS.supports);
    if (!parsed || typeof parsed !== "object") return fallback;
    return Object.fromEntries(
      SUPPORTS.map(({ id }) => [id, Boolean(parsed[id])])
    );
  } catch {
    return fallback;
  }
}

export function loadString(key, allowed, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function loadStudy() {
  try {
    const parsed = read(KEYS.study);
    if (
      parsed &&
      typeof parsed.participant === "string" &&
      Array.isArray(parsed.schedule) &&
      parsed.schedule.length &&
      Number.isInteger(parsed.position) &&
      Array.isArray(parsed.stories) &&
      parsed.stories.length === parsed.schedule.length &&
      GRADES.includes(parsed.grade)
    ) {
      return parsed;
    }
  } catch {
    // Fall through to no active study.
  }
  return null;
}

export function clearAll() {
  Object.values(KEYS).forEach((key) => window.localStorage.removeItem(key));
}

export { DEFAULT_MASTERY };
