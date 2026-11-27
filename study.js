import { BANK, BY_ID, QUESTIONS, TOPICS } from './questions.js'
import { isAnswered, isCorrect, shuffle } from './exam.js'

export const DRILL_SIZE = 10
export const DRILL_MINUTES = 18
export const NOTEBOOK_LABELS = { missed: 'Missed', skipped: 'Skipped', flagged: 'Flagged' }

export function itemsFor(sections) {
  return sections.flatMap(section => section.ids.map(id => ({
    question: BY_ID[id],
    response: section.responses[id],
    marked: section.marks.includes(id),
    time: section.timeSpent?.[id],
    visited: section.visited?.includes(id) || Object.hasOwn(section.responses, id) || section.marks.includes(id),
  })))
}

export function topicStats(items) {
  return TOPICS.map(topic => {
    const group = items.filter(item => item.question.topic === topic)
    const timed = group.filter(item => Number.isFinite(item.time))
    return {
      topic, total: group.length,
      correct: group.filter(item => isCorrect(item.question, item.response)).length,
      averageTime: timed.length ? timed.reduce((sum, item) => sum + item.time, 0) / timed.length : null,
    }
  })
}

export function estimateQuant(attempt) {
  const items = itemsFor(attempt.sections)
  if (!items.some(item => isAnswered(item.question, item.response))) return null
  const ratio = items.filter(item => isCorrect(item.question, item.response)).length / items.length
  const adjustment = { Foundation: -2, Standard: 0, Advanced: 2, Challenge: 2 }[attempt.sections[1].tier] ?? 0
  // Taper the route adjustment to zero at both ends of the practice scale.
  return Math.round(130 + 40 * ratio + adjustment * 4 * ratio * (1 - ratio))
}

function bankItems(tier) {
  const bank = BANK[tier]
  return [...bank.discrete, ...bank.sets.flatMap(set => set.questions)]
}

export function weakDrill(attempt, seen, random = Math.random) {
  const stats = topicStats(itemsFor(attempt.sections))
  const ranked = stats.filter(row => row.total > row.correct).sort((a, b) =>
    a.correct / a.total - b.correct / b.total || (b.total - b.correct) - (a.total - a.correct))
  const topics = ranked.length ? ranked.slice(0, 2).map(row => row.topic) : TOPICS
  const tier = attempt.sections[1].tier
  const sourceTiers = {
    Foundation: ['Foundation', 'Standard'],
    Standard: ['Standard', 'Advanced'],
    Advanced: ['Advanced', 'Challenge'],
    Challenge: ['Challenge'],
  }[tier]
  const eligible = sourceTiers ? sourceTiers.flatMap(bankItems) : QUESTIONS
  const pools = topics.map(topic => shuffle(eligible.filter(q => q.topic === topic), random)
    .sort((a, b) => Number(seen.has(a.id)) - Number(seen.has(b.id))))
  const ids = []
  for (let index = 0; index < DRILL_SIZE && pools.some(pool => pool.length); index++) {
    const pool = pools[index % pools.length].length ? pools[index % pools.length] : pools.find(list => list.length)
    ids.push(pool.shift().id)
  }
  return { ids, topics }
}

export function recordItems(notebook, items, now, { includeUnvisited = true, practice = false } = {}) {
  const next = { ...notebook }
  for (const item of items) {
    if (!includeUnvisited && !item.visited) continue
    const { question, response, marked } = item
    const correct = isCorrect(question, response)
    const reasons = []
    if (!isAnswered(question, response)) reasons.push('skipped')
    else if (!correct) reasons.push('missed')
    if (marked) reasons.push('flagged')
    const previous = next[question.id]
    if (previous && !reasons.length && !practice) continue
    if (!previous && !reasons.length) continue
    next[question.id] = {
      updatedAt: now,
      reasons: [...new Set([...(previous?.reasons ?? []), ...reasons])],
      mastered: practice && correct && !marked,
    }
  }
  return next
}

export function mergeProgress(earlier, current) {
  const history = new Map([...(earlier?.history ?? []), ...(current?.history ?? [])]
    .map(attempt => [attempt.id, attempt]))
  const notebook = { ...earlier?.notebook }
  for (const [id, entry] of Object.entries(current?.notebook ?? {})) {
    const previous = notebook[id]
    const newest = !previous || entry.updatedAt >= previous.updatedAt ? entry : previous
    notebook[id] = { ...newest, reasons: [...new Set([...(previous?.reasons ?? []), ...entry.reasons])] }
  }
  return {
    seen: { ...earlier?.seen, ...current?.seen },
    history: [...history.values()].sort((a, b) => b.archivedAt - a.archivedAt),
    notebook,
  }
}
