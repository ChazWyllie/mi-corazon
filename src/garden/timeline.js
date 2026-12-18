// Orders everything that stands along the garden path.
//
//   start sign (June 7, 2025)
//   -> letters, sealed letters and photos with a date, oldest first
//   -> photos without a date are spread evenly between them, in list order
//   -> letters without a date (the bonus letter)
//   -> the heart tree at the end
//
// Pure data, no three.js, so scripts/validate.mjs can run it too.

export const FIRST_MEETING = { iso: '2025-06-07', label: '7 de junio, 2025' };

const toTime = (iso) => new Date(iso + 'T00:00:00').getTime();

export function buildTimeline({ letters, upcoming, memories }) {
  const dated = [];
  const undatedMemories = [];
  const undatedLetters = [];

  for (const l of letters) {
    const node = { id: `letter:${l.id}`, kind: 'letter', title: l.monthLabel, subtitle: l.title, data: l };
    if (l.dateISO) dated.push({ ...node, time: toTime(l.dateISO) });
    else undatedLetters.push(node);
  }
  for (const u of upcoming) {
    dated.push({
      id: `upcoming:${u.id}`, kind: 'upcoming', title: u.monthLabel, subtitle: u.tease, data: u,
      time: new Date(u.date).getTime(),
    });
  }
  memories.forEach((m, i) => {
    const node = { id: `memory:${i}`, kind: 'memory', title: m.title, subtitle: m.tag, data: m };
    if (m.dateISO) dated.push({ ...node, time: toTime(m.dateISO) });
    else undatedMemories.push(node);
  });

  // Stable sort: equal dates keep their list order.
  dated.sort((a, b) => a.time - b.time);

  const middle = [...dated];
  const u = undatedMemories.length;
  for (let i = u - 1; i >= 0; i--) {
    const at = Math.round(((i + 1) * dated.length) / (u + 1));
    middle.splice(at, 0, undatedMemories[i]);
  }

  return [
    { id: 'start', kind: 'start', title: FIRST_MEETING.label, subtitle: 'aquí empezó todo' },
    ...middle,
    ...undatedLetters,
    { id: 'heart', kind: 'heart', title: 'siempre', subtitle: 'nuestro corazón' },
  ];
}
