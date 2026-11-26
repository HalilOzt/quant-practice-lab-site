export const TOPICS = ['Arithmetic', 'Algebra', 'Geometry', 'Data analysis']
export const COMPARISONS = [
  'Quantity A is greater.',
  'Quantity B is greater.',
  'The quantities are equal.',
  'There is insufficient information to compare the quantities.',
]

export function compare(id, topic, prompt, quantities, key, explanation, diagram) {
  return { id, topic, prompt, quantities, type: 'comparison', options: COMPARISONS, key, explanation, diagram }
}
export function select(id, topic, prompt, options, answer, explanation, diagram) {
  return { id, topic, prompt, options, type: 'single', key: options.indexOf(answer), explanation, diagram }
}
export function multi(id, topic, prompt, options, answers, explanation) {
  return { id, topic, prompt, options, type: 'multiple', key: answers.map(answer => options.indexOf(answer)).sort(), explanation }
}
export function num(id, topic, prompt, key, explanation) {
  return { id, topic, prompt, type: 'number', format: Array.isArray(key) ? 'fraction' : 'decimal', key, explanation }
}
export function set(id, title, display, questions) {
  return { id, title, ...display, questions: questions.map(question => ({ ...question, setId: id })) }
}
