export const GRADES = ["KG", "1", "2", "3", "4", "5", "6"];

// Conservative starting pace for the pacing guide before a reader has history.
export const GRADE_START_WPM = {
  KG: 30,
  "1": 45,
  "2": 70,
  "3": 90,
  "4": 105,
  "5": 120,
  "6": 130,
};

// Hasbrouck & Tindal (2006) spring 50th-percentile oral reading fluency (WCPM).
// Shown only as a rough reference: HelpReader times self-paced silent reading.
export const ORF_SPRING_50TH = {
  "1": 53,
  "2": 89,
  "3": 107,
  "4": 123,
  "5": 139,
  "6": 150,
};

const PHRASE_STARTERS = new Set([
  "and", "but", "or", "so", "because", "when", "while", "then", "after",
  "before", "until", "if", "that", "who", "which", "where", "to", "in", "on",
  "at", "with", "for", "of", "from", "by", "into", "under", "over", "near",
  "behind", "across", "through", "around", "past", "up", "down",
]);

export function tokenize(text) {
  const words = [];
  const pattern = /\S+/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    words.push({
      text: match[0],
      start: match.index,
      end: match.index + match[0].length,
      index: words.length,
    });
  }
  return words;
}

export function countWords(text) {
  return tokenize(text).length;
}

function bareWord(word) {
  return word.toLowerCase().replace(/[^a-z']/g, "");
}

const ATTACHES_FORWARD = new Set([
  "a", "an", "the", "my", "your", "his", "her", "its", "our", "their", "this",
  "that", "these", "those", "some", "very", "too", "so", "more", "most", "to",
  "and", "or", "but", "not", "will", "can", "is", "are", "was", "were",
]);

// Phrase-cued text: break at punctuation and before common phrase starters.
export function chunkPhrases(words, { min = 2, max = 5 } = {}) {
  const chunks = [];
  let current = [];
  words.forEach((word, position) => {
    current.push(word.index);
    const next = words[position + 1];
    const endsClause = /[,.;:!?]["')\]]*$/.test(word.text);
    const nextStartsPhrase =
      next && PHRASE_STARTERS.has(bareWord(next.text)) && current.length >= min;
    const tooLong =
      current.length >= max + 2 ||
      (current.length >= max && !ATTACHES_FORWARD.has(bareWord(word.text)));
    if (!next || endsClause || nextStartsPhrase || tooLong) {
      chunks.push(current);
      current = [];
    }
  });
  if (chunks.length > 1 && chunks.at(-1).length === 1) {
    const previous = chunks.at(-2);
    const previousLastWord = words[previous.at(-1)].text;
    if (!/[.!?]["')\]]*$/.test(previousLastWord) && previous.length < max) {
      previous.push(...chunks.pop());
    }
  }
  return chunks;
}

export function chunkWords(words) {
  return words.map((word) => [word.index]);
}

export function calculateWpm(words, seconds) {
  if (!words || !seconds || seconds < 1) return null;
  return Math.round(words / (seconds / 60));
}

// Speed weighted by understanding, so skimming does not look like progress.
export function effectiveRate(wpm, correct, total) {
  if (wpm === null || wpm === undefined || !total) return null;
  return Math.round((wpm * correct) / total);
}

export function median(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
}

// Pacing guide target: slightly above the reader's recent comfortable speed,
// raised only while comprehension stays high and lowered when it drops.
export function getPacerTarget(sessions, grade) {
  const fallback = GRADE_START_WPM[grade] ?? 90;
  const recent = sessions
    .filter((session) => session.grade === grade && Number.isFinite(session.wpm))
    .slice(-3);
  if (!recent.length) return fallback;
  const understood = recent.filter(
    (session) => session.correct / session.total >= 0.6
  );
  const base = understood.length
    ? median(understood.map((session) => session.wpm))
    : Math.round(fallback * 0.9);
  const last = recent.at(-1);
  const lastAccuracy = last.correct / last.total;
  const factor = lastAccuracy >= 0.8 ? 1.05 : lastAccuracy < 0.6 ? 0.9 : 1;
  return Math.min(400, Math.max(20, Math.round(base * factor)));
}

export function chunkDurationMs(wordCount, wpm) {
  return Math.max(250, Math.round((wordCount * 60000) / wpm));
}

// Level changes use comprehension accuracy (instructional level), not speed.
export function calculateMastery(current, grade, accuracy) {
  const gradeIndex = GRADES.indexOf(grade);
  const next =
    current.level === grade
      ? { ...current }
      : { level: grade, highStreak: 0, lowStreak: 0 };
  let decision = "Level unchanged";

  if (accuracy >= 80) {
    next.highStreak += 1;
    next.lowStreak = 0;
    if (next.highStreak >= 3) {
      if (gradeIndex < GRADES.length - 1) {
        next.level = GRADES[gradeIndex + 1];
        decision = `Moved up to Grade ${next.level}`;
      } else {
        decision = "Highest grade maintained";
      }
      next.highStreak = 0;
    } else {
      decision = `High-accuracy streak: ${next.highStreak} of 3`;
    }
  } else if (accuracy < 60) {
    next.lowStreak += 1;
    next.highStreak = 0;
    if (next.lowStreak >= 2) {
      if (gradeIndex > 0) {
        next.level = GRADES[gradeIndex - 1];
        decision = `Moved down to Grade ${next.level}`;
      } else {
        decision = "Starting grade maintained";
      }
      next.lowStreak = 0;
    } else {
      decision = "Low-accuracy session: 1 of 2";
    }
  } else {
    next.highStreak = 0;
    next.lowStreak = 0;
  }
  return { mastery: next, decision };
}

export function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

export function shuffleOptions(question, random = Math.random) {
  const options = shuffle(
    question.options.map((text, originalIndex) => ({ text, originalIndex })),
    random
  );
  return {
    ...question,
    options: options.map((option) => option.text),
    answer: options.findIndex(
      (option) => option.originalIndex === question.answer
    ),
  };
}

export function splitIntoParts(text, targetWords = 35, maxParts = 12) {
  const sentences = text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?]["')\]]?)\s+/)
    .filter(Boolean);
  const parts = [];
  let current = "";
  sentences.forEach((sentence) => {
    current = current ? `${current} ${sentence}` : sentence;
    if (countWords(current) >= targetWords) {
      parts.push(current);
      current = "";
    }
  });
  if (current) {
    if (parts.length && countWords(current) < targetWords / 3) {
      parts[parts.length - 1] = `${parts.at(-1)} ${current}`;
    } else {
      parts.push(current);
    }
  }
  return parts.slice(0, maxParts);
}

const FALLBACK_DISTRACTORS = ["window", "quickly", "yellow", "under", "basket", "listen"];

function stripTrailing(word) {
  return word.replace(/[^A-Za-z']+$/, "");
}

// Maze-style item (curriculum-based measurement): pick the word that fits.
export function makeMazeQuestion(passage, poolText, random = Math.random) {
  const words = tokenize(passage);
  const candidates = words.filter(
    (word, position) =>
      position > 0 && /^[A-Za-z']{3,}$/.test(stripTrailing(word.text))
  );
  if (!candidates.length) return null;
  const target = candidates[Math.floor(random() * candidates.length)];
  const answerWord = stripTrailing(target.text);
  const trailing = target.text.slice(answerWord.length);
  const lowerAnswer = answerWord.toLowerCase();
  const pool = [
    ...new Set(
      tokenize(poolText)
        .map((word) => word.text.replace(/[^A-Za-z']/g, "").toLowerCase())
        .filter((word) => word.length >= 3 && word !== lowerAnswer)
    ),
  ];
  const sortedPool = shuffle(pool, random).sort(
    (left, right) =>
      Math.abs(left.length - answerWord.length) -
      Math.abs(right.length - answerWord.length)
  );
  const distractors = [...new Set([...sortedPool, ...FALLBACK_DISTRACTORS])]
    .filter((word) => word !== lowerAnswer)
    .slice(0, 2);
  const prompt = words
    .map((word) => (word === target ? `_____${trailing}` : word.text))
    .join(" ");
  const matchCase = (word) =>
    /^[A-Z]/.test(answerWord) ? word[0].toUpperCase() + word.slice(1) : word;
  return {
    question: "Which word fits in the blank?",
    prompt,
    passage,
    options: [answerWord, ...distractors.map(matchCase)],
    answer: 0,
  };
}

export function createOwnStory(title, text, random = Math.random) {
  const parts = splitIntoParts(text);
  const questions = [];
  parts.forEach((part) => {
    const question = makeMazeQuestion(part, text, random);
    if (question) {
      questions.push(question);
    } else if (questions.length) {
      const previous = questions.at(-1);
      previous.passage = `${previous.passage} ${part}`;
    }
  });
  return {
    title: title.trim() || "My own text",
    skill: "Your text · fill-in-the-blank checks",
    source: "own",
    questions,
  };
}

// Alternating-treatments schedule: each block contains every condition once in
// random order, avoiding the same condition twice in a row across blocks.
export function makeConditionSchedule(conditionIds, blocks, random = Math.random) {
  const schedule = [];
  for (let block = 0; block < blocks; block += 1) {
    const order = shuffle(conditionIds, random);
    if (order.length > 1 && order[0] === schedule.at(-1)) {
      [order[0], order[1]] = [order[1], order[0]];
    }
    schedule.push(...order);
  }
  return schedule;
}

export function summarizeByCondition(sessions) {
  const groups = new Map();
  sessions.forEach((session) => {
    const key = session.preset || "custom";
    if (!groups.has(key)) {
      groups.set(key, { key, label: session.presetLabel || key, sessions: [] });
    }
    groups.get(key).sessions.push(session);
  });
  return [...groups.values()]
    .map((group) => {
      const correct = group.sessions.reduce((sum, item) => sum + item.correct, 0);
      const total = group.sessions.reduce((sum, item) => sum + item.total, 0);
      return {
        key: group.key,
        label: group.label,
        count: group.sessions.length,
        comprehension: total ? Math.round((correct / total) * 100) : null,
        wpm: median(group.sessions.map((item) => item.wpm)),
        effectiveRate: median(group.sessions.map((item) => item.effectiveRate)),
      };
    })
    .sort((left, right) => (right.effectiveRate ?? -1) - (left.effectiveRate ?? -1));
}

export function countSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const groups = clean
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "")
    .replace(/^y/, "")
    .match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

// Flesch-Kincaid grade level: a standard, rough readability estimate.
export function textStats(text) {
  const words = tokenize(text).map((word) => word.text);
  const sentences = Math.max(1, (text.match(/[.!?]+/g) || []).length);
  const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0);
  const wordCount = words.length;
  const fkGrade = wordCount
    ? 0.39 * (wordCount / sentences) + 11.8 * (syllables / wordCount) - 15.59
    : 0;
  return {
    words: wordCount,
    sentences,
    syllablesPerWord: wordCount ? syllables / wordCount : 0,
    fkGrade: Math.round(fkGrade * 10) / 10,
  };
}
