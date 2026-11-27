import { BANK, BY_ID, TOPICS } from './questions.js'

export const SECTIONS = [
  { count: 12, minutes: 21 },
  { count: 15, minutes: 26 },
]
const advancedDraw = {
  discrete: [...BANK.Advanced.discrete, ...BANK.Challenge.discrete],
  sets: [...BANK.Advanced.sets, ...BANK.Challenge.sets],
}

export function shuffle(items, random = Math.random) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function makeSection(index, tier, excluded = [], random = Math.random, seen = new Set()) {
  const { discrete, sets } = tier === 'Advanced' ? advancedDraw : BANK[tier]
  const countSeen = group => group.questions.filter(q => seen.has(q.id)).length
  const set = shuffle(sets.filter(group => group.questions.every(q => !excluded.includes(q.id))), random)
    .sort((a, b) => countSeen(a) - countSeen(b))[0]
  const counts = index === 0 ? [3, 4, 1, 1] : [4, 4, 2, 2]
  const groups = ['comparison', 'single', 'multiple', 'number'].map(type =>
    discrete.filter(q => q.type === type && !excluded.includes(q.id)))

  // Search each format group for a draw that also represents all four content areas.
  function draw(groupIndex, chosen) {
    if (groupIndex === groups.length) {
      const balanced = TOPICS.every(topic => chosen.some(q => q.topic === topic))
      return balanced ? chosen : null
    }
    const pool = shuffle(groups[groupIndex], random).sort((a, b) => Number(seen.has(a.id)) - Number(seen.has(b.id)))
    function choose(start, remaining, selection) {
      if (remaining === 0) return draw(groupIndex + 1, [...chosen, ...selection])
      for (let i = start; i <= pool.length - remaining; i++) {
        const candidate = pool[i]
        // Leave topic coverage for the second section when it draws from the same pool.
        if (index === 0 && [...chosen, ...selection].filter(q => q.topic === candidate.topic).length >= 3) continue
        const result = choose(i + 1, remaining - 1, [...selection, candidate])
        if (result) return result
      }
      return null
    }
    return choose(0, counts[groupIndex], [])
  }

  const chosen = draw(0, [])
  const comparisons = chosen.filter(q => q.type === 'comparison')
  const problems = shuffle(chosen.filter(q => q.type !== 'comparison'), random)
  const ordered = [...comparisons, ...problems.slice(0, -2), ...set.questions, ...problems.slice(-2)]
  return { tier, ids: ordered.map(q => q.id), responses: {}, marks: [], timeSpent: {}, closedBy: null }
}

export function newAttempt(timed, mode = 'adaptive', random = Math.random, seen = new Set()) {
  return {
    version: 1, timed, mode, stage: 'ready', index: 0, cursor: 0, deadline: null,
    preferUnseen: true,
    sections: [makeSection(0, mode === 'challenge' ? 'Challenge' : 'Standard', [], random, seen)],
  }
}

export function parseDecimal(text) {
  const value = (text ?? '').trim().replaceAll('−', '-')
  if (!/^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)$/.test(value)) return null
  const clean = value.replaceAll(',', '')
  const [whole, fractional = ''] = clean.split('.')
  const int = BigInt(whole.replace(/^[+-]/, '') || '0')
  const scale = 10n ** BigInt(fractional.length)
  const numerator = int * scale + BigInt(fractional || '0')
  return [clean.startsWith('-') ? -numerator : numerator, scale]
}

function parseFraction(value) {
  if (!Array.isArray(value) || value.length !== 2) return null
  const [top, bottom] = value.map(part => part.trim().replaceAll('−', '-'))
  if (!/^[+-]?\d+$/.test(top) || !/^[+-]?\d+$/.test(bottom) || BigInt(bottom) === 0n) return null
  return [BigInt(top), BigInt(bottom)]
}

export function isAnswered(question, response) {
  if (question.type === 'multiple') return Array.isArray(response) && response.length > 0
  if (question.format === 'fraction') return parseFraction(response) !== null
  if (question.format === 'decimal') return parseDecimal(response) !== null
  return Number.isInteger(response) && response >= 0 && response < question.options.length
}

export function isCorrect(question, response) {
  if (!isAnswered(question, response)) return false
  if (question.type === 'multiple') {
    return response.length === question.key.length && question.key.every(option => response.includes(option))
  }
  if (question.type === 'number') {
    const [actualTop, actualBottom] = question.format === 'fraction' ? parseFraction(response) : parseDecimal(response)
    const [keyTop, keyBottom] = question.format === 'fraction' ? question.key.map(BigInt) : parseDecimal(question.key)
    return actualTop * keyBottom === keyTop * actualBottom
  }
  return response === question.key
}

export function countCorrect(section) {
  return section.ids.filter(id => isCorrect(BY_ID[id], section.responses[id])).length
}

export function nextTier(firstScore) {
  if (firstScore <= 5) return 'Foundation'
  if (firstScore <= 8) return 'Standard'
  return 'Advanced'
}

export function startSection(attempt, now = Date.now()) {
  attempt.stage = 'exam'
  attempt.cursor = 0
  attempt.deadline = attempt.timed ? now + SECTIONS[attempt.index].minutes * 60_000 : null
}

export function closeSection(attempt, reason, random = Math.random, seen = new Set()) {
  if (attempt.stage !== 'exam') return
  const current = attempt.sections[attempt.index]
  current.closedBy = reason
  attempt.deadline = null
  if (attempt.index === 0) {
    const tier = attempt.mode === 'challenge' ? 'Challenge' : nextTier(countCorrect(current))
    attempt.sections.push(makeSection(1, tier, current.ids, random, attempt.preferUnseen === false ? new Set() : seen))
    attempt.index = 1
    attempt.cursor = 0
    attempt.stage = 'ready'
  } else {
    attempt.stage = 'results'
  }
}

export function showAnswer(question, response) {
  if (!isAnswered(question, response)) return 'No valid answer'
  if (question.type === 'multiple') return [...response].sort((a, b) => a - b).map(index => question.options[index]).join(' • ')
  if (question.format === 'fraction') return response.join('/')
  if (question.format === 'decimal') return response
  return question.options[response]
}

export function correctAnswer(question) {
  if (question.format === 'fraction') return question.key.join('/')
  return showAnswer(question, question.key)
}

export function evaluate(expression) {
  const tokens = expression.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[+−×÷()]/gi) ?? []
  if (tokens.join('') !== expression) return NaN
  let position = 0
  function take() {
    const token = tokens[position++]
    if (token === '−' || token === '+') return (token === '−' ? -1 : 1) * take()
    if (token === '(') {
      const value = sum()
      return tokens[position++] === ')' ? value : NaN
    }
    return token !== undefined && /^\.?\d/.test(token) ? Number(token) : NaN
  }
  function product() {
    let value = take()
    while (tokens[position] === '×' || tokens[position] === '÷') {
      const operator = tokens[position++]
      const operand = take()
      value = operator === '×' ? value * operand : value / operand
    }
    return value
  }
  function sum() {
    let value = product()
    while (tokens[position] === '+' || tokens[position] === '−') {
      const operator = tokens[position++]
      const operand = product()
      value = operator === '+' ? value + operand : value - operand
    }
    return value
  }
  const value = sum()
  return position === tokens.length && Number.isFinite(value) ? value : NaN
}
