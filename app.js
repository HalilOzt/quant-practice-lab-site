import { BANK, BY_ID, DATA_SETS, QUESTIONS, REFRESH_COUNT, TOPICS, TYPES } from './questions.js'
import { SECTIONS, closeSection, correctAnswer, countCorrect, evaluate, isAnswered, isCorrect, makeSection, newAttempt, showAnswer, startSection } from './exam.js'
import { DRILL_MINUTES, DRILL_SIZE, NOTEBOOK_LABELS, estimateQuant, itemsFor, mergeProgress, recordItems, topicStats, weakDrill } from './study.js'
import { drawPlot, plotFor } from './plots.js'

const app = document.querySelector('#app')
const dialog = document.querySelector('#dialog')
const storageKey = 'quant-practice-lab-v1'
const displayKey = 'quant-practice-lab-display'
const progressKey = 'quant-practice-lab-progress-v1'
const drillKey = 'quant-practice-lab-drill-v1'
const poolPdf = 'https://halilozt.github.io/quant-practice-lab-site/gre-quant-question-pool.pdf'
const challengeCount = BANK.Challenge.discrete.length + BANK.Challenge.sets.flatMap(set => set.questions).length
const powerprep = 'https://www.ets.org/gre/test-takers/general-test/prepare/powerprep.html'
const calculator = { open: false, expression: '', memory: 0, result: false }
const sources = [
  ['Test structure', 'https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html'],
  ['Quantitative Reasoning overview', 'https://www.ets.org/gre/test-takers/general-test/prepare/content/quantitative-reasoning.html'],
  ['Published sample questions', 'https://www.ets.org/pdfs/gre/gre-sample-questions.pdf'],
  ['Official GRE Mini Quiz', 'https://www.ets.org/gre/gre-mini-quiz.html'],
  ['Math Review', 'https://www.in.ets.org/content/dam/ets-org/pdfs/gre/gre-math-review.pdf'],
  ['Mathematical conventions', 'https://www.cn.ets.org/pdfs/gre/gre-math-conventions.pdf'],
  ['Quantitative Reasoning diagnostic categories', 'https://grediagnostic.ets.org/GREDWeb/gred/quantitative.jsp'],
  ['On-screen calculator guide', 'https://www.in.ets.org/content/dam/ets-org/pdfs/gre/on-screen-calculator-guidelines.pdf'],
  ['Test-taking strategies', 'https://www.ets.org/gre/test-takers/general-test/prepare/strategies-tips.html'],
  ['GRE score scale', 'https://www.ets.org/gre/test-takers/general-test/scores/get-scores.html'],
  ['Scoring and equating', 'https://www.ets.org/gre/test-takers/general-test/scores/understand-scores.html'],
  ['Official POWERPREP practice', powerprep],
]
let attempt = load()
let drill = readState(drillKey)
let progress = mergeProgress(null, readState(progressKey))
let selectedResult = null
let drillPlan = null
let notebookFilter = 'practice'
let tracking = null
let display = loadDisplay()
let page = 'home'
let clockHidden = false
let previewChoice = null
let previewChecked = false

function readState(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

function load() {
  const saved = readState(storageKey)
  if (saved?.version === 1 && ['ready', 'exam', 'results'].includes(saved.stage) && saved.sections?.length
    && saved.sections.every(section => section.ids.every(id => BY_ID[id]))) {
    saved.id ??= crypto.randomUUID()
    return saved
  }
  return null
}

function writeState(key, state) {
  try {
    if (state) localStorage.setItem(key, JSON.stringify(state))
    else localStorage.removeItem(key)
  } catch {
    // Keep the current session usable when storage is unavailable.
  }
}

function save() {
  writeState(storageKey, attempt)
}

function saveProgress() {
  progress = mergeProgress(readState(progressKey), progress)
  writeState(progressKey, progress)
}

function seenQuestions() {
  progress = mergeProgress(readState(progressKey), progress)
  return new Set(Object.keys(progress.seen))
}

function archiveAttempt(completed, now = Date.now()) {
  progress = mergeProgress(readState(progressKey), progress)
  if (progress.history.some(item => item.id === completed.id)) return
  const items = itemsFor(completed.sections)
  items.filter(item => item.visited).forEach(item => { progress.seen[item.question.id] = true })
  progress.history.push(structuredClone({ ...completed, archivedAt: now }))
  progress.notebook = recordItems(progress.notebook, items, now)
  saveProgress()
}

function activeRun() {
  if (page === 'exam') return attempt
  if (page === 'drill') return drill
  return null
}

function saveRun(run) {
  writeState(run === drill ? drillKey : storageKey, run)
}

function trackQuestion() {
  const run = activeRun()
  if (!run || document.hidden || dialog.open || tracking) return
  const section = run.sections[run.index]
  const id = section.ids[run.cursor]
  section.visited ??= []
  if (!section.visited.includes(id)) {
    section.visited.push(id)
    progress.seen[id] = true
    saveProgress()
    saveRun(run)
  }
  if (run === drill && drill.checked.includes(id)) return
  tracking = { run, section, id, started: performance.now(), wallStart: Date.now() }
}

function stopTracking() {
  if (!tracking) return
  const { run, section, id, started, wallStart } = tracking
  const elapsed = Math.max(0, performance.now() - started)
  const activeMs = run.timed ? Math.min(elapsed, Math.max(0, run.deadline - wallStart)) : elapsed
  section.timeSpent ??= {}
  section.timeSpent[id] = (section.timeSpent[id] ?? 0) + Math.round(activeMs)
  tracking = null
  saveRun(run)
}

function loadDisplay() {
  try {
    return localStorage.getItem(displayKey) === 'focused' ? 'focused' : 'standard'
  } catch {
    return 'standard'
  }
}

function syncDisplay() {
  document.body.dataset.examDisplay = activeRun() ? display : 'standard'
  document.querySelectorAll('[data-display-choice]').forEach(input => {
    input.checked = input.value === display
  })
}

function setDisplay(value) {
  display = value
  syncDisplay()
  try {
    localStorage.setItem(displayKey, display)
  } catch {
    // Keep the selected display for the current page.
  }
}

function html(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
}

function btn(label, action, kind = 'secondary', attributes = '') {
  return `<button type="button" class="btn ${kind}" data-action="${action}" ${attributes}>${label}</button>`
}

function brand(link = false) {
  const label = '<span class="brand-mark" aria-hidden="true">∑</span><span>Quant Practice Lab</span>'
  return link ? `<a class="brand" href="#top" data-action="home">${label}</a>` : `<span class="brand">${label}</span>`
}

function topbar() {
  return `<header class="topbar"><div class="shell">${brand(true)}
    <nav class="top-links" aria-label="Main navigation">
      <a href="#format" class="format-link" data-action="format">Test format</a>
      <button type="button" class="nav-button" data-action="notebook">Mistake notebook</button>
      <button type="button" class="nav-button" data-action="history">Attempt history</button>
      <button type="button" class="nav-button" data-action="display">Exam display</button>
    </nav>
  </div></header>`
}

function home() {
  const topics = ['%', 'ƒ', '△', '▥']
  const hasAttempt = attempt && attempt.stage !== 'results'
  const covered = Object.keys(progress.seen).filter(id => BY_ID[id]).length
  const previewOptions = ['$12', '$24', '$32', '$36', '$40']
  return `${topbar()}<main id="main" class="shell home">
    <div class="hero-grid">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-art" aria-hidden="true"><span class="art-symbol">π</span><i class="art-dot"></i><span class="art-plus">+</span></div>
        <span class="hero-label">GRE General Test · Quantitative Reasoning</span>
        <h1 id="hero-title" tabindex="-1">GRE Quant<br>Simulator</h1>
        <p>Practice under test-day timing with original questions, section-level difficulty, and worked solutions.</p>
        <div class="actions">
          ${hasAttempt ? btn('Resume simulation', 'resume', 'light') : btn('Start timed simulation', 'start-timed', 'light')}
          ${hasAttempt ? btn('New simulation', 'restart', 'on-dark') : btn('Practice untimed', 'start-untimed', 'on-dark')}
          ${hasAttempt ? '' : btn('Start Challenge', 'start-challenge', 'on-dark')}
          ${attempt?.stage === 'results' ? btn('Last results', 'resume', 'on-dark') : ''}
        </div>
      </section>
      <section class="card format" id="format" aria-labelledby="format-title">
        <span class="card-icon" aria-hidden="true">◷</span>
        <h2 id="format-title">Test format</h2>
        <p class="intro">Two Quantitative Reasoning sections</p>
        <div class="format-rows">${SECTIONS.map((section, index) => `
          <div class="format-row"><span class="section-index" aria-hidden="true">0${index + 1}</span>
          <div><strong>Section ${index + 1}</strong><small>${section.count} questions</small></div>
          <span class="time-tag">${section.minutes} min</span></div>`).join('')}</div>
        <div class="format-total"><strong>27 questions total</strong><span>47 min timed</span></div>
        <p class="format-note">Adaptive practice adjusts Section 2. Challenge uses harder questions in both sections.</p>
      </section>
    </div>
    <div class="home-grid">
      <section class="card preview-card" aria-labelledby="preview-title">
        <div class="card-head"><span class="card-icon" aria-hidden="true">✎</span><div>
          <span class="eyebrow">Sample question</span><h2 id="preview-title">Try a warm-up</h2>
        </div></div>
        <p class="preview-question" id="preview-prompt">A bookstore marks down a $48 book by 25%. What is the sale price?</p>
        <div class="preview-choices" role="group" aria-labelledby="preview-prompt">
          ${previewOptions.map((option, i) => `<button class="preview-option ${previewChoice === i ? 'selected' : ''}" type="button" data-action="preview-choice" data-index="${i}" aria-pressed="${previewChoice === i}">${option}</button>`).join('')}
        </div>
        <div class="actions">${btn('Check answer', 'check-preview', 'secondary', previewChoice === null ? 'disabled' : '')}</div>
        <div id="preview-feedback" class="preview-feedback${previewChecked && previewChoice !== 3 ? ' incorrect' : ''}" role="status">${previewChecked ? (previewChoice === 3 ? 'Correct. The book costs 75% of $48, which is $36.' : 'The sale price is $36. Multiply $48 by the remaining 75%.') : ''}</div>
      </section>
      <section class="card" aria-labelledby="bank-title">
        <div class="card-head"><span class="card-icon" aria-hidden="true">▤</span><div><span class="eyebrow">Question bank</span><h2 id="bank-title">${QUESTIONS.length} original questions</h2></div></div>
        <p class="intro bank-note">${REFRESH_COUNT} new practice questions and five new data sets.</p>
        <ul class="topic-list">${TOPICS.map((topic, i) => `<li><span class="topic-symbol" aria-hidden="true">${topics[i]}</span><strong>${topic}</strong><span>${QUESTIONS.filter(q => q.topic === topic).length} questions</span></li>`).join('')}</ul>
        <div class="bank-progress"><span id="bank-coverage">${covered} of ${QUESTIONS.length} seen</span><progress aria-labelledby="bank-coverage" value="${covered}" max="${QUESTIONS.length}"></progress></div>
        <a class="btn secondary pdf-link" href="${poolPdf}" target="_blank" rel="noopener">Download question bank PDF</a>
      </section>
    </div>
  </main><footer class="home-footer"><div class="shell"><span>Independent GRE preparation resource. Unaffiliated with ETS.</span><a href="#sources" data-action="sources">Research &amp; sources</a></div></footer>`
}

function displayChoices(group) {
  return `<fieldset class="setup-options">
    <legend>Exam display</legend>
    <label><input type="radio" name="${group}" value="standard" data-display-choice ${display === 'standard' ? 'checked' : ''}> <span><strong>Standard display</strong><small>Question progress at a glance.</small></span></label>
    <label><input type="radio" name="${group}" value="focused" data-display-choice ${display === 'focused' ? 'checked' : ''}> <span><strong>Focused exam display</strong><small>Fixed controls and a distraction-free question area.</small></span></label>
  </fieldset>`
}

function ready() {
  const config = SECTIONS[attempt.index]
  const expired = attempt.index > 0 && attempt.sections[0].closedBy === 'time'
  const challenge = attempt.mode === 'challenge'
  return `${topbar()}<main id="main" class="shell center-page">
    <section class="card center-card">
      <span class="eyebrow">Quantitative Reasoning · Section ${attempt.index + 1} of 2</span>
      <h1 tabindex="-1">Ready for Section ${attempt.index + 1}?</h1>
      <div class="ready-stats"><span>${config.count} questions</span><span>${attempt.timed ? `${config.minutes} minutes` : 'Untimed'}</span></div>
      ${attempt.index === 1 ? `<p>${expired ? 'Time expired for Section 1 and your responses were submitted.' : 'Section 1 is complete.'} ${challenge ? 'Section 2 continues with Challenge questions.' : 'Difficulty for Section 2 was based on your first-section performance.'}</p>` : ''}
      <p>You can skip questions, change answers, and review marked items within the section. The on-screen calculator is available throughout.</p>
      ${attempt.timed ? '<p>The timer starts when you begin the section and continues while you use the tools.</p>' : ''}
      <div class="setup-grid">
        ${attempt.index === 0 ? `<fieldset class="setup-options">
          <legend>Question difficulty</legend>
          <label><input type="radio" name="difficulty" value="adaptive" ${challenge ? '' : 'checked'}> <span><strong>Adaptive</strong><small>Start at standard difficulty.</small></span></label>
          <label><input type="radio" name="difficulty" value="challenge" ${challenge ? 'checked' : ''}> <span><strong>Challenge</strong><small>Draw both sections from ${challengeCount} harder questions.</small></span></label>
        </fieldset>` : ''}
        ${displayChoices('setup-display')}
      </div>
      ${attempt.index === 0 ? `<label class="fresh-choice"><input type="checkbox" name="prefer-unseen" ${attempt.preferUnseen === false ? '' : 'checked'}><span><strong>Prefer unseen questions</strong><small>Reuse questions when needed to keep the exam balanced.</small></span></label>` : ''}
      <div class="actions">${btn('Begin section', 'begin', 'primary')}${btn('Practice home', 'home', 'text')}</div>
    </section>
  </main>`
}

function table(headers, rows) {
  return `<div class="scroll-table"><table class="data-table"><thead><tr>${headers.map(text => `<th scope="col">${html(text)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([first, ...values]) => `<tr><th scope="row">${html(first)}</th>${values.map(value => `<td>${html(value)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`
}

function stimulus(question, section = null) {
  if (!question.setId) return ''
  const data = DATA_SETS[question.setId]
  const start = section ? section.ids.indexOf(data.questions[0].id) + 1 : 0
  const series = data.series ?? [data.unit]
  const plot = plotFor(data)
  const ticks = data.kind === 'bars' ? Array.from({ length: data.max / data.step + 1 }, (_, i) => i * data.step) : []
  const chart = plot ? `<canvas class="plot-image" width="${plot.width * 2}" height="${plot.height * 2}" data-plot="${data.id}" aria-hidden="true"></canvas>
    <details class="chart-table"><summary>View chart data as a table</summary>${table(data.headers, plot.rows)}</details>` : data.kind === 'bars' ? `
    <div class="chart" aria-hidden="true" style="--step:${100 * data.step / data.max}%">
      <div class="axis"><span>${data.unit}</span><div class="axis-ticks">${ticks.map(tick => `<span>${tick}</span>`).join('')}</div></div>
      ${data.rows.map(([label, ...values]) => `<div class="bar-row"><span class="bar-label">${html(label)}</span><div class="bars">
        ${values.map((value, i) => `<div class="bar ${i === 1 ? 'second' : ''}" style="width:${100 * value / data.max}%"></div>`).join('')}
      </div></div>`).join('')}
    </div>
    ${data.series ? `<div class="chart-legend" aria-hidden="true">${series.map(label => `<span><i></i>${html(label)}</span>`).join('')}</div>` : ''}
    <details class="chart-table"><summary>View chart data as a table</summary>${table(['Category', ...series], data.rows)}</details>` : table(data.headers, data.rows)
  const context = start ? `Questions ${start}–${start + data.questions.length - 1} refer to these data.` : 'Use these data to answer the question.'
  return `<figure class="stimulus"><figcaption>${html(data.title)}</figcaption><p class="data-note">${context}</p>${chart}
    ${data.note ? `<p class="data-note">${html(data.note)}</p>` : ''}</figure>`
}

function prompt(question) {
  return `<p class="question-prompt">${html(question.prompt)}</p>
    ${question.diagram ? `<figure class="diagram"><canvas width="260" height="150" data-diagram="${question.id}" role="img" aria-label="${html(question.diagram.alt)}"></canvas><figcaption>Figure may not be to scale</figcaption></figure>` : ''}
    ${question.quantities ? `<div class="quantities">${question.quantities.map((quantity, i) => `<div class="quantity"><strong>Quantity ${i === 0 ? 'A' : 'B'}</strong>${html(quantity)}</div>`).join('')}</div>` : ''}`
}

function renderDiagrams() {
  document.querySelectorAll('canvas[data-plot]').forEach(canvas => {
    drawPlot(canvas, plotFor(DATA_SETS[canvas.dataset.plot]))
  })
  document.querySelectorAll('canvas[data-diagram]').forEach(canvas => {
    const { kind } = BY_ID[canvas.dataset.diagram].diagram
    const pen = canvas.getContext('2d')
    if (!pen) return
    pen.lineWidth = 2
    pen.strokeStyle = '#5b48c2'
    pen.fillStyle = '#e9e4ff'
    pen.font = '600 16px sans-serif'
    pen.beginPath()
    if (kind === 'parallel-triangle' || kind === 'square-intersection') {
      const parallel = kind === 'parallel-triangle'
      const paths = parallel
        ? [[[130, 22], [38, 120], [222, 120], [130, 22]], [[93.2, 61.2], [166.8, 61.2]]]
        : [[[75, 120], [183, 120], [183, 12], [75, 12], [75, 120]], [[75, 120], [183, 12]], [[75, 12], [129, 120]]]
      const labels = parallel
        ? [['A', 124, 17], ['B', 23, 130], ['C', 227, 130], ['D', 74, 61], ['E', 174, 61]]
        : [['A', 58, 132], ['B', 190, 132], ['C', 190, 19], ['D', 57, 19], ['P', 125, 140], ['Q', 119, 91]]
      paths.forEach(([[x, y], ...remaining]) => {
        pen.moveTo(x, y)
        remaining.forEach(([px, py]) => pen.lineTo(px, py))
      })
      pen.stroke()
      pen.fillStyle = '#272448'
      labels.forEach(([text, x, y]) => pen.fillText(text, x, y))
      return
    }
    if (kind === 'sector') {
      pen.moveTo(80, 120)
      pen.arc(80, 120, 99, -Math.PI * 75 / 180, 0)
      pen.closePath()
      pen.fill()
      pen.stroke()
      pen.beginPath()
      pen.arc(80, 120, 29, -Math.PI * 75 / 180, 0)
      pen.stroke()
      pen.fillStyle = '#272448'
      pen.fillText('75°', 106, 100)
      pen.fillText('12', 122, 141)
      return
    }
    if (kind === 'square') {
      pen.strokeRect(67, 10, 110, 110)
      pen.moveTo(122, 10)
      pen.lineTo(177, 65)
      pen.lineTo(122, 120)
      pen.lineTo(67, 65)
      pen.closePath()
      pen.fill()
      pen.stroke()
      pen.fillStyle = '#272448'
      pen.fillText('10', 112, 142)
      return
    }
    pen.moveTo(22, 120)
    pen.lineTo(102, 23)
    pen.lineTo(231, 120)
    pen.closePath()
    pen.fill()
    pen.stroke()
    pen.setLineDash([5, 4])
    pen.beginPath()
    pen.moveTo(102, 25)
    pen.lineTo(102, 120)
    pen.stroke()
    pen.setLineDash([])
    pen.strokeRect(102, 111, 9, 9)
    pen.fillStyle = '#272448'
    pen.fillText('9', 115, 81)
    pen.fillText('14', 116, 142)
  })
}

function responseControl(question, response, locked) {
  const disabled = locked ? 'disabled' : ''
  if (question.format === 'decimal') {
    return `<div class="numeric"><label>Answer <input data-answer="decimal" type="text" maxlength="32" inputmode="decimal" autocomplete="off" value="${html(response)}" ${disabled}></label></div>`
  }
  if (question.format === 'fraction') {
    return `<div class="numeric fraction-entry">
      <label>Numerator <input data-answer="top" type="text" maxlength="20" inputmode="numeric" autocomplete="off" value="${html(response?.[0])}" ${disabled}></label>
      <label>Denominator <input data-answer="bottom" type="text" maxlength="20" inputmode="numeric" autocomplete="off" value="${html(response?.[1])}" ${disabled}></label>
    </div>`
  }
  const multiple = question.type === 'multiple'
  return `<fieldset class="choices" ${disabled}><legend class="visually-hidden">Answer choices</legend>
    ${question.options.map((option, i) => `<label class="choice"><input type="${multiple ? 'checkbox' : 'radio'}" name="answer" value="${i}" data-answer="choice" ${(multiple ? response?.includes(i) : response === i) ? 'checked' : ''}>
      <span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + i)}.</span><span>${html(option)}</span>
    </label>`).join('')}
  </fieldset>`
}

function calculatorPanel(question, locked) {
  const keys = ['MR', 'MC', 'M+', '(', ')', '7', '8', '9', '÷', 'C', '4', '5', '6', '×', 'CE', '1', '2', '3', '−', '√', '±', '0', '.', '+', '=']
  const names = { MR: 'Memory recall', MC: 'Clear memory', 'M+': 'Add to memory', C: 'Clear', CE: 'Clear entry', '√': 'Square root', '±': 'Change sign', '=': 'Equals', '÷': 'Divide', '×': 'Multiply', '−': 'Subtract', '+': 'Add' }
  return `<aside class="calculator" aria-label="Calculator" ${calculator.open ? '' : 'hidden'}>
    <div class="calc-head"><strong>Calculator</strong>${btn('Close', 'calc', 'text')}</div>
    <output class="calc-display" id="calc-display" aria-label="Calculator display">${html(calculator.expression || '0')}</output>
    <div class="calc-grid">${keys.map(key => btn(key, 'calc-key', key === '=' ? 'primary' : 'secondary', `data-key="${key}" aria-label="${names[key] ?? key}"`)).join('')}</div>
    ${btn('Transfer display', 'transfer', 'secondary', question.format === 'decimal' && !locked ? '' : 'disabled')}
  </aside>`
}

function exam() {
  const run = activeRun()
  const practicing = run === drill
  const section = run.sections[run.index]
  const question = BY_ID[section.ids[run.cursor]]
  const response = section.responses[question.id]
  const checked = practicing && drill.checked.includes(question.id)
  const feedbackMode = practicing && !drill.timed
  const marked = section.marks.includes(question.id)
  const finalQuestion = run.cursor === section.ids.length - 1
  const answered = section.ids.filter(id => isAnswered(BY_ID[id], section.responses[id])).length
  const sectionName = practicing ? (drill.origin === 'notebook' ? 'Notebook retry' : 'Targeted practice') : `Quantitative Reasoning · Section ${run.index + 1} of 2`
  return `<header class="exam-head">
    <div class="shell exam-meta"><div class="meta-left">${brand()}<span class="sub">${sectionName}</span></div>
      <div class="clock">${run.timed
        ? `<time id="clock" aria-label="Time remaining" role="timer"></time>${btn('Hide time', 'clock', 'text', 'id="clock-control"')}`
        : '<span class="time-tag">Untimed practice</span>'}</div>
    </div>
    <nav class="toolbar" aria-label="Section controls"><div class="shell">
      <div class="actions">
        ${btn('Help', 'help')}${btn('Calculator', 'calc', 'secondary', `aria-expanded="${calculator.open}" id="calculator-toggle"`)}
        ${btn(marked ? 'Marked' : 'Mark', 'mark', 'secondary', `aria-pressed="${marked}"`)}${btn('Review', 'review')}
      </div>
      <div class="actions">
        ${btn('Display', 'display', 'text', 'aria-label="Exam display"')}
        ${btn('Back', 'back', 'secondary', run.cursor === 0 ? 'disabled' : '')}
        ${finalQuestion ? btn(practicing ? 'Finish drill' : 'Review section', practicing ? 'end' : 'review', 'primary') : btn('Next', 'next', 'primary')}
      </div>
    </div></nav>
  </header>
  <main id="main" class="shell exam-main">
    <article class="exam-card">
      <div class="question-meta">
        <span class="eyebrow">Question ${run.cursor + 1} of ${section.ids.length}</span>
        <div class="question-progress" aria-hidden="true">${section.ids.map((id, i) => `<i class="progress-segment ${i === run.cursor ? 'current' : isAnswered(BY_ID[id], section.responses[id]) ? 'answered' : ''}"></i>`).join('')}</div>
      </div>
      <div class="question-layout ${question.setId ? 'split' : ''}">${stimulus(question, practicing ? null : section)}
        <div class="question-content">
          <h1 tabindex="-1">${TYPES[question.type]}</h1>${prompt(question)}${responseControl(question, response, checked)}
          ${feedbackMode ? checked
            ? `<div class="drill-feedback" tabindex="-1" id="drill-feedback"><strong class="status ${isCorrect(question, response) ? 'correct' : 'incorrect'}">${isCorrect(question, response) ? 'Correct' : 'Incorrect'}</strong>${answerExplanation(question)}</div>`
            : `<div class="actions drill-check">${btn('Check answer', 'check-drill', 'primary', isAnswered(question, response) ? '' : 'disabled')}</div>` : ''}
        </div>
      </div>
    </article>
    <div class="exam-foot"><span id="answered-count">${answered} of ${section.ids.length} answered</span>${btn(practicing ? 'End drill' : 'End section', 'end', 'text')}</div>
  </main>${calculatorPanel(question, checked)}`
}

function answerExplanation(question) {
  return `<p class="answer-key"><strong>Correct answer</strong> · ${html(correctAnswer(question))}</p><p>${html(question.explanation)}</p>`
}

function elapsed(ms) {
  if (!Number.isFinite(ms)) return '—'
  const seconds = Math.round(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

function solutions(section, { practicing = false } = {}) {
  return section.ids.map((id, i) => {
    const question = BY_ID[id]
    const response = section.responses[id]
    const correct = isCorrect(question, response)
    const answered = isAnswered(question, response)
    const feedback = correct ? 'Correct' : answered ? 'Incorrect' : 'Unanswered'
    const time = section.timeSpent?.[id]
    return `<details class="solution"><summary>Question ${i + 1} · ${question.topic} <span class="status ${correct ? 'correct' : answered ? 'incorrect' : ''}">· ${feedback}</span>${Number.isFinite(time) ? ` <span class="pace-label">· ${elapsed(time)}</span>` : ''}</summary>
      ${stimulus(question, practicing ? null : section)}${prompt(question)}
      <p><strong>Your answer</strong> · ${html(showAnswer(question, response))}</p>
      ${answerExplanation(question)}
    </details>`
  }).join('')
}

function results() {
  const result = selectedResult ?? attempt
  const scores = result.sections.map(countCorrect)
  const items = itemsFor(result.sections)
  const score = estimateQuant(result)
  return `${topbar()}<main id="main" class="shell results">
    <div class="results-title">
      <div><span class="eyebrow">Quantitative Reasoning</span><h1 tabindex="-1">Your practice results</h1><p>Review your pace and accuracy, then practice the topics you missed.</p></div>
      <div class="actions">${btn('Practice home', 'home', 'text')}${btn('New simulation', 'restart')}${btn('Practice weak areas', 'weak-drill', 'primary')}</div>
    </div>
    <div class="result-grid result-grid-wide">
      <section class="card score-panel"><h2>Estimated Quant score</h2><strong class="score">${score ?? 'NS'}</strong><small>${score === null ? 'No score · no valid answers' : '130–170 practice scale'}</small></section>
      <section class="card"><h2>Total correct</h2><strong class="score">${scores[0] + scores[1]} / 27</strong><small>${Math.round((scores[0] + scores[1]) / 27 * 100)}% accuracy</small></section>
      ${result.sections.map((section, i) => `<section class="card"><h2>Section ${i + 1}</h2><strong class="score">${scores[i]} / ${section.ids.length}</strong>
        <small>${section.tier} difficulty${section.closedBy === 'time' ? ' · Time expired' : ''}</small></section>`).join('')}
    </div>
    <p class="report-note">The estimate uses raw accuracy and a small adjustment for your Section 2 difficulty. Official GRE scores use ETS equating.</p>
    <div class="results-content">
      <section class="card"><h2>By topic</h2>${topicBreakdown(topicStats(items))}<p class="report-note">Pace counts time spent on a question across visits. It excludes time in dialogs or away from the tab.</p></section>
      <section class="card"><h2>Worked solutions</h2>${result.sections.map((section, i) => `<div class="solution-section"><h3>Section ${i + 1}</h3>${solutions(section)}</div>`).join('')}</section>
    </div>
  </main>`
}

function topicBreakdown(stats) {
  return stats.filter(row => row.total).map(({ topic, correct, total, averageTime }) => `<div class="topic-score"><strong>${topic}</strong><span>${correct} / ${total}</span>
    <progress max="${total}" value="${correct}" aria-label="${topic} accuracy"></progress>
    ${averageTime === null ? '' : `<small class="pace-label">${elapsed(averageTime)} average per question</small>`}</div>`).join('')
}

function historyView() {
  const recorded = progress.history
  const allItems = recorded.flatMap(item => itemsFor(item.sections))
  const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
  return `${topbar()}<main id="main" class="shell results">
    <div class="results-title"><div><span class="eyebrow">Progress</span><h1 tabindex="-1">Attempt history</h1><p>Full simulations saved in this browser.</p></div>${btn('Practice home', 'home')}</div>
    ${recorded.length ? `<div class="results-content study-content">
      <section class="card"><h2>All attempts by topic</h2>${topicBreakdown(topicStats(allItems))}</section>
      <section class="card"><h2>Completed simulations</h2><div class="scroll-table"><table class="review-table history-table">
        <thead><tr><th scope="col">Completed</th><th scope="col">Raw</th><th scope="col">Quant estimate</th><th scope="col">Average pace</th></tr></thead>
        <tbody>${recorded.map(item => {
          const times = itemsFor(item.sections).map(entry => entry.time).filter(Number.isFinite)
          const average = times.length ? times.reduce((sum, ms) => sum + ms, 0) / times.length : null
          return `<tr><th scope="row"><button type="button" class="review-link" data-action="history-result" data-key="${html(item.id)}">${item.completedAt ? html(date.format(item.completedAt)) : 'Earlier attempt'}</button><small>${item.timed ? 'Timed' : 'Untimed'} · ${item.mode === 'challenge' ? 'Challenge' : 'Adaptive'}</small></th>
            <td>${item.sections.map(countCorrect).reduce((sum, score) => sum + score, 0)} / 27</td><td>${estimateQuant(item) ?? 'NS'}</td><td>${elapsed(average)}</td></tr>`
        }).join('')}</tbody>
      </table></div></section>
    </div>` : '<section class="card study-content"><h2>No completed simulations yet</h2><p class="intro">Finish both sections to see your scores, accuracy, and pace here.</p></section>'}
  </main>`
}

function notebookItems() {
  return Object.entries(progress.notebook).filter(([id, entry]) => BY_ID[id] && (
    notebookFilter === 'all' || (notebookFilter === 'practice' ? !entry.mastered :
      notebookFilter === 'mastered' ? entry.mastered : entry.reasons.includes(notebookFilter))
  )).sort((a, b) => b[1].updatedAt - a[1].updatedAt)
}

function notebookView() {
  const entries = notebookItems()
  const options = { practice: 'Needs practice', all: 'All saved questions', ...NOTEBOOK_LABELS, mastered: 'Mastered' }
  return `${topbar()}<main id="main" class="shell results notebook">
    <div class="results-title"><div><span class="eyebrow">Review</span><h1 tabindex="-1">Mistake notebook</h1><p>Retry saved questions and see the solution after checking your answer.</p></div>${btn('Practice home', 'home')}</div>
    <section class="card study-content">
      <div class="notebook-tools">
        <label>Show <select id="notebook-filter">${Object.entries(options).map(([value, label]) => `<option value="${value}" ${value === notebookFilter ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        ${entries.length ? btn(`Retry ${Math.min(entries.length, DRILL_SIZE)} ${entries.length === 1 ? 'question' : 'questions'}`, 'retry-group', 'primary') : ''}
      </div>
      ${entries.length ? `<ul class="notebook-list">${entries.map(([id, entry]) => {
        const question = BY_ID[id]
        return `<li><div><div class="note-tags"><strong>${question.topic}</strong>
          ${entry.reasons.map(reason => `<span class="note-tag">${NOTEBOOK_LABELS[reason]}</span>`).join('')}
          ${entry.mastered ? '<span class="note-tag mastered">Mastered</span>' : ''}</div>
          <p>${html(question.prompt)}</p></div>${btn('Retry', 'retry-one', 'secondary', `data-key="${id}" aria-label="Retry ${id.toUpperCase()} · ${question.topic}"`)}</li>`
      }).join('')}</ul>` : '<p class="intro">No questions match this filter. Missed, skipped, and flagged questions are saved when you finish a simulation or drill.</p>'}
    </section>
  </main>`
}

function drillResults() {
  const section = drill.sections[0]
  const points = countCorrect(section)
  return `${topbar()}<main id="main" class="shell results">
    <div class="results-title"><div><span class="eyebrow">${drill.origin === 'notebook' ? 'Notebook retry' : 'Targeted practice'}</span><h1 tabindex="-1">Drill results</h1><p>${points} of ${section.ids.length} correct${section.closedBy === 'time' ? ' · Time expired' : ''}</p></div>
      <div class="actions">${btn('Open mistake notebook', 'notebook', 'primary')}${btn('Practice home', 'home')}</div></div>
    <div class="results-content study-content">
      <section class="card"><h2>By topic</h2>${topicBreakdown(topicStats(itemsFor(drill.sections)))}</section>
      <section class="card"><h2>Worked solutions</h2><div class="solution-section">${solutions(section, { practicing: true })}</div></section>
    </div>
  </main>`
}

function render(focus = false) {
  stopTracking()
  document.body.dataset.page = page
  const views = { home, ready, exam, results, history: historyView, notebook: notebookView, drill: exam, 'drill-results': drillResults }
  app.innerHTML = views[page]()
  syncDisplay()
  renderDiagrams()
  updateClock()
  trackQuestion()
  if (focus) {
    window.scrollTo(0, 0)
    app.querySelector('h1')?.focus({ preventScroll: true })
  }
}

function openDialog(title, content) {
  stopTracking()
  dialog.innerHTML = `<div class="dialog-inner"><div class="dialog-head"><h2 id="dialog-title">${title}</h2>${btn('Close', 'close-dialog', 'text')}</div>${content}</div>`
  if (!dialog.open) dialog.showModal()
  else dialog.querySelector('button')?.focus()
}

function showSources() {
  openDialog('Research &amp; sources', `<p>The published test structure, sample questions, diagnostic categories, math conventions, and calculator guidance informed the practice experience. The bank contains ${QUESTIONS.length} original problems, including ${challengeCount} Challenge questions and ${Object.keys(DATA_SETS).length} shared data sets.</p>
    <p>The November 2026 review added original equivalents informed by ETS’s public materials. The new data sets cover line graphs, circle graphs, box plots, scatterplots, and histograms.</p>
    <p>Adaptive practice routes a Section 1 raw correct count of 0–5, 6–8, or 9–12 to foundation, standard, or advanced difficulty. Advanced sections can include Challenge questions. Challenge mode uses the harder bank for both sections. The practice score gives one point per fully correct answer.</p>
    <ul>${sources.map(([name, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${name}</a></li>`).join('')}</ul>`)
}

function showDisplay() {
  openDialog('Exam display', `${displayChoices('dialog-display')}
    <p>The focused display uses Quant Practice Lab’s own design. For the official ETS screen, open <a href="${powerprep}" target="_blank" rel="noopener">ETS POWERPREP</a>.</p>`)
}

function showHelp() {
  openDialog('Section help', `
    <ul>
      <li>Use Back and Next to move within this section. You can change responses until you submit or time expires.</li>
      <li>Mark questions to revisit. Open Review to see answer and mark status and jump to any question in this section.</li>
      <li>For comparisons, choose the relationship that follows from all the information given. For multi-select, choose every correct option.</li>
      <li>Use a decimal or integer in a single answer field. For fraction questions use integer values in the numerator and denominator fields. Follow any rounding directions in the question.</li>
    </ul>`)
}

function showReview() {
  const run = activeRun()
  const section = run.sections[run.index]
  openDialog(run === drill ? 'Review this drill' : 'Review this section', `<p>Select a question number to return to it.</p>
    <table class="review-table"><thead><tr><th scope="col">Question</th><th scope="col">Answer status</th><th scope="col">Marked</th></tr></thead>
    <tbody>${section.ids.map((id, index) => `<tr class="${index === run.cursor ? 'current' : ''}">
      <th scope="row"><button type="button" class="review-link" data-action="jump" data-index="${index}">Question ${index + 1}</button></th>
      <td>${isAnswered(BY_ID[id], section.responses[id]) ? 'Answered' : 'Unanswered'}</td><td>${section.marks.includes(id) ? 'Yes' : '—'}</td>
    </tr>`).join('')}</tbody></table>
    <div class="actions">${btn('Return to question', 'close-dialog')}${btn(run === drill ? 'End drill' : 'End section', 'end', 'primary')}</div>`)
}

function endConfirmation() {
  const run = activeRun()
  const section = run.sections[run.index]
  const remaining = section.ids.filter(id => !isAnswered(BY_ID[id], section.responses[id])).length
  const label = run === drill ? 'drill' : 'section'
  openDialog(`Submit this ${label}?`, `
    <p>${remaining ? `${remaining} question${remaining === 1 ? ' is' : 's are'} unanswered. ` : ''}${run === drill ? 'Submitting opens your drill results and worked solutions.' : 'Submitting locks this section and advances the simulation.'}</p>
    <div class="actions">${btn('Keep working', 'close-dialog')}${btn(`Submit ${label}`, 'submit', 'primary')}</div>`)
}

function chooseWeakDrill() {
  drillPlan = weakDrill(selectedResult ?? attempt, seenQuestions())
  openDialog('Practice weak areas', `<p>${drillPlan.ids.length} practice questions · ${html(drillPlan.topics.join(' and '))}</p>
    <div class="actions">${btn('Untimed with explanations', 'guided-drill', 'primary')}${btn(`Timed drill · ${DRILL_MINUTES} min`, 'timed-drill')}</div>`)
}

function startDrill(ids, timed, origin) {
  if (!ids.length) return
  if (dialog.open) dialog.close()
  drill = {
    stage: 'active', origin, timed, index: 0, cursor: 0, checked: [],
    deadline: timed ? Date.now() + DRILL_MINUTES * 60_000 : null,
    sections: [{ ids, responses: {}, marks: [], timeSpent: {}, visited: [] }],
  }
  page = 'drill'
  resetCalculator()
  saveRun(drill)
  render(true)
}

function checkDrillAnswer() {
  const section = drill.sections[0]
  const id = section.ids[drill.cursor]
  if (drill.checked.includes(id) || !isAnswered(BY_ID[id], section.responses[id])) return
  stopTracking()
  drill.checked.push(id)
  saveRun(drill)
  render()
  app.querySelector('#drill-feedback').focus()
}

function begin(timed, mode) {
  attempt = newAttempt(timed, mode)
  attempt.id = crypto.randomUUID()
  selectedResult = null
  page = 'ready'
  save()
  render(true)
}

function resume() {
  if (!attempt) return
  selectedResult = null
  page = attempt.stage
  if (attempt.stage === 'exam' && attempt.timed && Date.now() >= attempt.deadline) {
    finishSection('time')
    return
  }
  render(true)
}

function goToQuestion(index) {
  const run = activeRun()
  stopTracking()
  run.cursor = index
  saveRun(run)
  render(true)
}

function resetCalculator() {
  Object.assign(calculator, { open: false, expression: '', memory: 0, result: false })
  clockHidden = false
}

function finishSection(reason) {
  const run = activeRun()
  stopTracking()
  if (dialog.open) dialog.close()
  if (run === drill) {
    drill.stage = 'complete'
    drill.sections[0].closedBy = reason
    progress = mergeProgress(readState(progressKey), progress)
    progress.notebook = recordItems(progress.notebook, itemsFor(drill.sections), Date.now(), { includeUnvisited: false, practice: true })
    saveProgress()
    writeState(drillKey, null)
    page = 'drill-results'
  } else {
    closeSection(run, reason, Math.random, seenQuestions())
    page = run.stage
    if (page === 'results') {
      run.completedAt = Date.now()
      archiveAttempt(run, run.completedAt)
    }
    saveRun(run)
  }
  resetCalculator()
  render(true)
  if (reason === 'time' && page.endsWith('results')) openDialog('Time expired', '<p>Your responses were submitted. Your results are ready.</p>')
}

function updateClock() {
  const run = activeRun()
  if (!run?.timed) return
  const seconds = Math.max(0, Math.ceil((run.deadline - Date.now()) / 1000))
  if (seconds === 0) {
    finishSection('time')
    return
  }
  const time = document.querySelector('#clock')
  const control = document.querySelector('#clock-control')
  time.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  time.hidden = clockHidden && seconds > 300
  time.classList.toggle('low', seconds <= 300)
  control.hidden = seconds <= 300
  control.textContent = time.hidden ? 'Show time' : 'Hide time'
}

function updateResponse() {
  const run = activeRun()
  const section = run.sections[run.index]
  const question = BY_ID[section.ids[run.cursor]]
  if (run === drill && drill.checked.includes(question.id)) return
  const fields = [...app.querySelectorAll('[data-answer]')]
  if (question.type === 'multiple') {
    section.responses[question.id] = fields.filter(input => input.checked).map(input => Number(input.value))
  } else if (question.type === 'number') {
    section.responses[question.id] = question.format === 'fraction' ? fields.map(input => input.value) : fields[0].value
  } else {
    const choice = fields.find(input => input.checked)
    if (choice) section.responses[question.id] = Number(choice.value)
  }
  saveRun(run)
  const count = section.ids.filter(id => isAnswered(BY_ID[id], section.responses[id])).length
  document.querySelector('#answered-count').textContent = `${count} of ${section.ids.length} answered`
  const check = app.querySelector('[data-action="check-drill"]')
  if (check) check.disabled = !isAnswered(question, section.responses[question.id])
}

function numberText(value) {
  return Number(value.toPrecision(13)).toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 20 })
}

function applyCalc(key) {
  const state = calculator
  const expression = state.expression
  const value = () => expression ? evaluate(expression) : 0
  const last = expression.match(/(?:^|(?<=[(×÷+−]))(−?(?:\d+\.?\d*|\.\d+))$/)?.[1]
  const show = number => Number.isFinite(number) ? numberText(number).replace('-', '−') : 'ERROR'
  if (key === 'C') state.expression = ''
  else if (key === 'MC') state.memory = 0
  else if (key === 'M+') {
    const result = value()
    if (Number.isFinite(result)) state.memory += result
  } else if (key === '=') {
    state.expression = show(value())
    state.result = true
  } else if (key === 'MR') {
    const memory = show(state.memory)
    const prefix = last ? expression.slice(0, -last.length) : expression
    state.expression = state.result || expression === 'ERROR' ? memory : prefix + memory
    state.result = false
  } else if (key === 'CE') {
    state.expression = expression === 'ERROR' ? '' : last ? expression.slice(0, -last.length) : expression.slice(0, -1)
    state.result = false
  } else if (key === '±' || key === '√') {
    const prefix = last ? expression.slice(0, -last.length) : ''
    const operand = last ? Number(last.replace('−', '-')) : value()
    const result = show(key === '±' ? -operand : Math.sqrt(operand))
    state.expression = result === 'ERROR' ? result : prefix + result
    state.result = !prefix
  } else if (expression.length < 72) {
    const enteringNumber = /^[\d.(]$/.test(key)
    state.expression = (expression === 'ERROR' || (state.result && enteringNumber) ? '' : expression) + key
    state.result = false
  }
  document.querySelector('#calc-display').textContent = state.expression || '0'
}

function toggleCalc() {
  calculator.open = !calculator.open
  app.querySelector('.calculator').hidden = !calculator.open
  const trigger = document.querySelector('#calculator-toggle')
  trigger.setAttribute('aria-expanded', calculator.open)
  if (calculator.open) app.querySelector('.calc-head button').focus()
  else trigger.focus()
}

function transfer() {
  const input = app.querySelector('[data-answer="decimal"]')
  const value = calculator.expression ? evaluate(calculator.expression) : 0
  if (!input || input.disabled || !Number.isFinite(value)) return
  input.value = numberText(value)
  updateResponse()
  toggleCalc()
  input.focus()
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]')
  if (!button) return
  const { action, index, key } = button.dataset
  if (button.tagName === 'A') event.preventDefault()
  const run = activeRun()
  if (run?.timed && Date.now() >= run.deadline) {
    finishSection('time')
    return
  }
  switch (action) {
    case 'home': page = 'home'; render(true); break
    case 'format':
      if (page !== 'home') { page = 'home'; render(true) }
      document.querySelector('#format')?.scrollIntoView({ block: 'nearest' })
      break
    case 'sources': showSources(); break
    case 'display': showDisplay(); break
    case 'history':
    case 'notebook':
      progress = mergeProgress(readState(progressKey), progress)
      page = action
      render(true)
      break
    case 'history-result':
      selectedResult = progress.history.find(item => item.id === key)
      if (selectedResult) { page = 'results'; render(true) }
      break
    case 'weak-drill': chooseWeakDrill(); break
    case 'guided-drill':
    case 'timed-drill': startDrill(drillPlan.ids, action === 'timed-drill', 'weak'); break
    case 'retry-one': startDrill([key], false, 'notebook'); break
    case 'retry-group': startDrill(notebookItems().slice(0, DRILL_SIZE).map(([id]) => id), false, 'notebook'); break
    case 'check-drill': checkDrillAnswer(); break
    case 'preview-choice':
      previewChoice = Number(index)
      previewChecked = false
      app.querySelectorAll('[data-action="preview-choice"]').forEach(option => {
        const selected = option === button
        option.classList.toggle('selected', selected)
        option.setAttribute('aria-pressed', selected)
      })
      app.querySelector('[data-action="check-preview"]').disabled = false
      document.querySelector('#preview-feedback').textContent = ''
      break
    case 'check-preview': {
      previewChecked = true
      const feedback = document.querySelector('#preview-feedback')
      feedback.classList.toggle('incorrect', previewChoice !== 3)
      feedback.textContent = previewChoice === 3 ? 'Correct. The book costs 75% of $48, which is $36.' : 'The sale price is $36. Multiply $48 by the remaining 75%.'
      break
    }
    case 'start-timed': begin(true); break
    case 'start-untimed': begin(false); break
    case 'start-challenge': begin(true, 'challenge'); break
    case 'restart':
      openDialog('Start a new simulation', `<p>${attempt?.stage === 'ready' || attempt?.stage === 'exam' ? 'Starting a new simulation replaces your in-progress attempt.' : 'Your completed simulations are saved in Attempt history.'}</p>
        <div class="actions">${btn('Start timed', 'replace-timed', 'primary')}${btn('Practice untimed', 'replace-untimed')}${btn('Cancel', 'close-dialog', 'text')}</div>`)
      break
    case 'replace-timed':
    case 'replace-untimed': dialog.close(); begin(action === 'replace-timed'); break
    case 'resume': resume(); break
    case 'begin':
      if (attempt.index === 0) {
        const tier = attempt.mode === 'challenge' ? 'Challenge' : 'Standard'
        const seen = attempt.preferUnseen === false ? new Set() : seenQuestions()
        attempt.sections[0] = makeSection(0, tier, [], Math.random, seen)
      }
      startSection(attempt)
      page = 'exam'
      save()
      render(true)
      break
    case 'back': goToQuestion(run.cursor - 1); break
    case 'next': goToQuestion(run.cursor + 1); break
    case 'review': showReview(); break
    case 'jump': dialog.close(); goToQuestion(Number(index)); break
    case 'help': showHelp(); break
    case 'mark': {
      const section = run.sections[run.index]
      const id = section.ids[run.cursor]
      const marked = !section.marks.includes(id)
      section.marks = marked ? [...section.marks, id] : section.marks.filter(item => item !== id)
      button.textContent = marked ? 'Marked' : 'Mark'
      button.setAttribute('aria-pressed', marked)
      saveRun(run)
      break
    }
    case 'end': endConfirmation(); break
    case 'submit': finishSection('submit'); break
    case 'clock': clockHidden = !clockHidden; updateClock(); break
    case 'calc': toggleCalc(); break
    case 'calc-key': applyCalc(key); break
    case 'transfer': transfer(); break
    case 'close-dialog': dialog.close(); break
  }
})

app.addEventListener('input', event => {
  if (event.target.matches('[data-answer]')) {
    const run = activeRun()
    if (run.timed && Date.now() >= run.deadline) finishSection('time')
    else updateResponse()
  }
})
document.addEventListener('change', event => {
  const input = event.target
  if (input.matches('[data-display-choice]')) setDisplay(input.value)
  if (input.id === 'notebook-filter') {
    notebookFilter = input.value
    render()
    document.querySelector('#notebook-filter').focus()
  }
  if (page === 'ready' && attempt.index === 0 && input.matches('[name="difficulty"], [name="prefer-unseen"]')) {
    attempt.preferUnseen = app.querySelector('[name="prefer-unseen"]').checked
    attempt.mode = app.querySelector('[name="difficulty"]:checked').value
    save()
  }
})
setInterval(updateClock, 250)
dialog.addEventListener('close', trackQuestion)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopTracking()
  else { updateClock(); trackQuestion() }
})
window.addEventListener('pagehide', stopTracking)
window.addEventListener('pageshow', () => { updateClock(); trackQuestion() })
if (attempt?.stage === 'results') {
  archiveAttempt(attempt)
  save()
}
if (drill?.stage === 'active') {
  page = 'drill'
  render()
} else if (attempt?.stage === 'exam') resume()
else render()
