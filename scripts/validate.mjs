// Sanity checks for the letter and memory data. Runs before every build so a
// typo fails the deploy instead of breaking the live site.
//
//   npm run check
import { existsSync } from 'node:fs';
import { LETTERS, UPCOMING } from '../src/data/letters.js';
import { MEMORIES } from '../src/data/memories.js';
import { buildTimeline } from '../src/garden/timeline.js';

const errors = [];
const fail = (msg) => errors.push(msg);

const ids = new Set();
for (const [i, l] of LETTERS.entries()) {
  const where = `LETTERS[${i}] (${l.id ?? 'no id'})`;
  for (const key of ['id', 'date', 'monthLabel', 'title']) {
    if (!l[key] || typeof l[key] !== 'string') fail(`${where}: missing "${key}"`);
  }
  if (!Array.isArray(l.body) || l.body.length === 0) fail(`${where}: "body" must be a non-empty list of paragraphs`);
  if (l.spanish && !Array.isArray(l.spanish)) fail(`${where}: "spanish" must be a list of paragraphs`);
  if (l.dateISO && (!/^\d{4}-\d{2}-\d{2}$/.test(l.dateISO) || Number.isNaN(new Date(l.dateISO).getTime()))) {
    fail(`${where}: dateISO "${l.dateISO}" must look like 2026-06-04`);
  }
  if (ids.has(l.id)) fail(`${where}: duplicate id`);
  ids.add(l.id);
}

for (const [i, u] of UPCOMING.entries()) {
  const where = `UPCOMING[${i}] (${u.id ?? 'no id'})`;
  for (const key of ['id', 'date', 'monthLabel', 'tease']) {
    if (!u[key]) fail(`${where}: missing "${key}"`);
  }
  if (Number.isNaN(new Date(u.date).getTime())) fail(`${where}: date "${u.date}" is not a real date (use e.g. "June 4, 2026")`);
  if (ids.has(u.id)) fail(`${where}: duplicate id`);
  ids.add(u.id);
}

for (const [i, m] of MEMORIES.entries()) {
  const where = `MEMORIES[${i}] (${m.title ?? 'no title'})`;
  for (const key of ['title', 'text', 'tag']) {
    if (!m[key]) fail(`${where}: missing "${key}"`);
  }
  if (m.photo && !existsSync(`photos/${m.photo}`)) fail(`${where}: photos/${m.photo} does not exist`);
  if (m.dateISO && (!/^\d{4}-\d{2}-\d{2}$/.test(m.dateISO) || Number.isNaN(new Date(m.dateISO).getTime()))) {
    fail(`${where}: dateISO "${m.dateISO}" must look like 2025-10-04`);
  }
}

if (!existsSync('photos/jardin-card.jpeg')) fail('photos/jardin-card.jpeg (garden card) is missing');

// The garden path must place every letter, sealed letter and photo once.
const timeline = buildTimeline({ letters: LETTERS, upcoming: UPCOMING, memories: MEMORIES });
const expected = LETTERS.length + UPCOMING.length + MEMORIES.length + 2;
if (timeline.length !== expected) fail(`garden path has ${timeline.length} stops, expected ${expected}`);
if (timeline.some((n) => n.time !== undefined && Number.isNaN(n.time))) fail('garden path has a stop with an unreadable date');

if (errors.length) {
  console.error(`check: ${errors.length} problem(s)\n  - ` + errors.join('\n  - '));
  process.exit(1);
}
console.log(`check: ok (${LETTERS.length} letters, ${UPCOMING.length} upcoming, ${MEMORIES.length} memories, ${timeline.length} garden stops)`);
