/** How customers reach the shop. Change it here: the footer and the Contact us page both read it. */
export const CONTACT = {
  email: 'sadaammohamud@gmail.com',
  phone: '613797589',
  phoneLink: '+252613797589',
  place: 'Hodan, KM4, Mogadishu',
}

export const TOPICS = { problem: 'A problem on the website', order: 'My order', product: 'A product', other: 'Something else' }

const KEY = 'kickzone_problem'
/** Remember what went wrong, so the Contact us page can add it to the message. */
export function rememberProblem(error) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ page: window.location.pathname + window.location.search, error_text: String(error?.message || error || '').slice(0, 300) }))
  } catch { /* private mode: the customer can still describe it */ }
}
export function readProblem() {
  try { return JSON.parse(sessionStorage.getItem(KEY)) } catch { return null }
}
export function forgetProblem() {
  try { sessionStorage.removeItem(KEY) } catch { /* nothing was saved */ }
}
