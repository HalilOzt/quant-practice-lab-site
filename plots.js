const WIDTH = 480
const HEIGHT = 212
const LEFT = 55
const RIGHT = 435
const TOP = 33
const BOTTOM = 165
const INK = '#262944'
const GRID = '#dadce9'
const COLORS = ['#5140a5', '#0b746d', '#ab422f', '#ad6a12', '#3d6497']

const builders = { line: linePlot, pie: piePlot, box: boxPlot, scatter: scatterPlot, histogram: histogramPlot }

export function plotFor(data) {
  const build = builders[data.kind]
  if (!build) return null
  const commands = []
  const add = command => commands.push(command)
  build(data, {
    line: (x, y, x2, y2, color = INK, stroke = 1, dash = []) => add({ kind: 'line', x, y, x2, y2, color, stroke, dash }),
    rect: (x, y, width, height, color, border) => add({ kind: 'rect', x, y, width, height, color, border }),
    circle: (x, y, radius, color) => add({ kind: 'circle', x, y, radius, color }),
    polygon: (points, color) => add({ kind: 'polygon', points, color }),
    text: (text, x, y, align = 'left', color = INK) => add({ kind: 'text', text: String(text), x, y, align, color }),
  })
  const rows = data.kind === 'pie' ? data.rows.map(([label, percent]) => [label, `${percent}%`]) : data.rows
  return { width: WIDTH, height: HEIGHT, commands, rows }
}

function yAxis(pen, { yLabel, yMax, yStep }) {
  const y = value => BOTTOM - (BOTTOM - TOP) * value / yMax
  for (let value = 0; value <= yMax; value += yStep) {
    pen.line(LEFT, y(value), RIGHT, y(value), GRID)
    pen.text(value, LEFT - 8, y(value), 'right')
  }
  pen.line(LEFT, TOP, LEFT, BOTTOM)
  pen.line(LEFT, BOTTOM, RIGHT, BOTTOM)
  pen.text(yLabel, LEFT, 16)
  return y
}

function xAxis(pen, label, ticks, grid = false) {
  const [min] = ticks
  const max = ticks.at(-1)
  const x = value => LEFT + (RIGHT - LEFT) * (value - min) / (max - min)
  for (const tick of ticks) {
    if (grid && tick > min) pen.line(x(tick), TOP, x(tick), BOTTOM, GRID)
    pen.line(x(tick), BOTTOM, x(tick), BOTTOM + 4)
    pen.text(tick, x(tick), BOTTOM + 16, 'center')
  }
  pen.line(LEFT, BOTTOM, RIGHT, BOTTOM)
  pen.text(label, (LEFT + RIGHT) / 2, 201, 'center')
  return x
}

function ticks(max, step) {
  return Array.from({ length: max / step + 1 }, (_, index) => index * step)
}

function linePlot(data, pen) {
  const y = yAxis(pen, data)
  const x = index => LEFT + 15 + (RIGHT - LEFT - 30) * index / (data.rows.length - 1)
  data.rows.forEach(([label], index) => pen.text(label, x(index), BOTTOM + 16, 'center'))
  data.headers.slice(1).forEach((name, series) => {
    const color = COLORS[series]
    const dash = series === 0 ? [] : [6, 4]
    const marker = series === 0
      ? (x, y) => pen.circle(x, y, 4, color)
      : (x, y) => pen.rect(x - 4, y - 4, 8, 8, color)
    for (let index = 1; index < data.rows.length; index++) {
      pen.line(x(index - 1), y(data.rows[index - 1][series + 1]), x(index), y(data.rows[index][series + 1]), color, 2, dash)
    }
    data.rows.forEach((row, index) => marker(x(index), y(row[series + 1])))
    const legendX = 112 + series * 148
    pen.line(legendX, 201, legendX + 24, 201, color, 2, dash)
    marker(legendX + 12, 201)
    pen.text(name, legendX + 32, 201)
  })
}

function piePlot(data, pen) {
  const center = [142, 106]
  const radius = 87
  let start = -Math.PI / 2
  data.rows.forEach(([name, percent], index) => {
    const sweep = 2 * Math.PI * percent / 100
    const points = [center]
    const segments = Math.ceil(percent)
    for (let part = 0; part <= segments; part++) {
      const angle = start + sweep * part / segments
      points.push([center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)])
    }
    pen.polygon(points, COLORS[index])
    pen.text(`${percent}%`, center[0] + 60 * Math.cos(start + sweep / 2), center[1] + 60 * Math.sin(start + sweep / 2), 'center', '#ffffff')
    const legendY = 50 + index * 28
    pen.rect(272, legendY - 5, 10, 10, COLORS[index])
    pen.text(`${name} · ${percent}%`, 290, legendY)
    start += sweep
  })
}

function boxPlot(data, pen) {
  const x = xAxis(pen, data.xLabel, ticks(data.xMax, data.xStep), true)
  data.rows.forEach(([name, minimum, first, median, third, maximum], index) => {
    const y = 47 + index * 44
    pen.text(name, LEFT - 8, y, 'right')
    pen.line(x(minimum), y, x(maximum), y, INK, 1.5)
    for (const end of [minimum, maximum]) pen.line(x(end), y - 7, x(end), y + 7, INK, 1.5)
    pen.rect(x(first), y - 12, x(third) - x(first), 24, '#e2dcf8', INK)
    pen.line(x(median), y - 12, x(median), y + 12, COLORS[0], 2)
  })
}

function scatterPlot(data, pen) {
  const y = yAxis(pen, data)
  const x = xAxis(pen, data.xLabel, ticks(data.xMax, data.xStep), true)
  data.rows.forEach(([name, xx, yy]) => {
    pen.circle(x(xx), y(yy), 4.5, COLORS[0])
    pen.text(name, x(xx) + 9, y(yy) - 6)
  })
}

function histogramPlot(data, pen) {
  const y = yAxis(pen, data)
  const x = xAxis(pen, data.xLabel, data.boundaries)
  data.rows.forEach(([, count], index) => {
    const left = x(data.boundaries[index])
    const right = x(data.boundaries[index + 1])
    pen.rect(left, y(count), right - left, BOTTOM - y(count), COLORS[0], '#ffffff')
  })
}

export function drawPlot(canvas, plot) {
  const pen = canvas.getContext('2d')
  if (!pen) return
  pen.scale(canvas.width / plot.width, canvas.height / plot.height)
  pen.font = '600 13px "Segoe UI", sans-serif'
  pen.textBaseline = 'middle'
  for (const command of plot.commands) {
    const { x, y, color } = command
    pen.fillStyle = color
    if (command.kind === 'text') {
      pen.textAlign = command.align
      pen.fillText(command.text, x, y)
    } else if (command.kind === 'line') {
      pen.beginPath()
      pen.strokeStyle = color
      pen.lineWidth = command.stroke
      pen.setLineDash(command.dash)
      pen.moveTo(x, y)
      pen.lineTo(command.x2, command.y2)
      pen.stroke()
      pen.setLineDash([])
    } else if (command.kind === 'rect') {
      pen.fillRect(x, y, command.width, command.height)
      if (command.border) {
        pen.strokeStyle = command.border
        pen.lineWidth = 1
        pen.strokeRect(x, y, command.width, command.height)
      }
    } else if (command.kind === 'circle') {
      pen.beginPath()
      pen.arc(x, y, command.radius, 0, 2 * Math.PI)
      pen.fill()
    } else if (command.kind === 'polygon') {
      const [[firstX, firstY], ...points] = command.points
      pen.beginPath()
      pen.moveTo(firstX, firstY)
      points.forEach(([xx, yy]) => pen.lineTo(xx, yy))
      pen.closePath()
      pen.fill()
      pen.strokeStyle = '#ffffff'
      pen.lineWidth = 1
      pen.stroke()
    }
  }
}
