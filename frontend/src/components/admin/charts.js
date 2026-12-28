// Chart.js (free, MIT licence). Only the parts the dashboard uses are loaded.
import { BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js'

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip)

const font = { family: '"Hanken Grotesk Variable", system-ui, sans-serif', size: 12 }

/** Chart.js draws on a canvas, so it cannot use the CSS variables and has its own copy. */
const PALETTES = {
  dark: { text: '#A3ABAD', line: '#262B2D', raised: '#171B1C', fg: '#FFFFFF', bar: '#5DA82A', barHover: '#7BC947' },
  light: { text: '#4F5854', line: '#D4DAD2', raised: '#FFFFFF', fg: '#111614', bar: '#4C9420', barHover: '#2F6B08' },
}
export function chartStyle(theme) {
  const c = PALETTES[theme]
  return {
    bar: { backgroundColor: c.bar, hoverBackgroundColor: c.barHover, borderRadius: 4 },
    ticks: { color: c.text, font },
    grid: { color: c.line, drawTicks: false },
    tooltip: {
      backgroundColor: c.raised, borderColor: c.line, borderWidth: 1, cornerRadius: 2, padding: 10, displayColors: false,
      titleColor: c.fg, bodyColor: c.text, titleFont: { ...font, size: 14, weight: 600 }, bodyFont: { ...font, size: 13 },
    },
  }
}
export const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
