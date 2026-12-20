const toggle = document.querySelector('.toggle')
const links = [...document.querySelectorAll('nav a')]
const closeMenu = () => toggle.setAttribute('aria-expanded','false')
toggle.onclick = () => toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) closeMenu()
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu()
    toggle.focus()
  }
})
const sections = links.map(link => document.querySelector(link.hash))
function highlight() {
  let index = sections.findLastIndex(section => section.getBoundingClientRect().top <= 160)
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3) index = links.length-1
  links.forEach((link,i) => i === index ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'))
}
window.addEventListener('scroll',highlight,{passive:true})
highlight()

const booking = document.querySelector('#booking-demo')
const conflict = booking.querySelector('input')
const times = [...booking.querySelectorAll('button')]
function renderBooking() {
  const chosen = times.find(button => button.getAttribute('aria-pressed') === 'true')
  const time = chosen.textContent
  const alternatives = times.filter(button => button !== chosen).map(button => button.textContent)
  booking.querySelector('output').textContent = conflict.checked
    ? 'Friday at ' + time + ' is taken. Keep the first booking and offer ' + alternatives.join(' or ') + ' instead.'
    : 'Friday at ' + time + ' is available. Book the visit and send a confirmation.'
}
times.forEach(button => button.onclick = () => {
  times.forEach(slot => slot.setAttribute('aria-pressed', String(slot === button)))
  renderBooking()
})
conflict.addEventListener('change', renderBooking)
renderBooking()

function orderDecision(events) {
  const seen = new Set()
  const actions = []
  for (const {id, response} of events) {
    if (seen.has(id)) continue
    seen.add(id)
    actions.push(({yes: 'confirm', stop: 'stop', timeout: 'call'})[response] || 'review')
  }
  return {actions, ignored: events.length - seen.size}
}

const order = document.querySelector('#order-demo')
const replay = order.querySelector('input')
const messages = {
  confirm: 'Mark the order as confirmed. No follow-up call is needed.',
  stop: 'Stop automated contact and flag the order for manual review.',
  call: 'Call once. If the order is still unconfirmed, send it for review.',
  review: 'Send the order for review.'
}
function renderOrder() {
  const response = order.querySelector('[aria-pressed="true"]').dataset.reply
  const event = {id:'order-1042-event-1', response}
  const result = orderDecision(replay.checked ? [event, {...event}] : [event])
  order.querySelector('output').textContent = messages[result.actions[0]] +
    (result.ignored ? ' Duplicate ignored. No second action.' : '')
}
order.querySelectorAll('button').forEach(item => item.onclick = () => {
  order.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(item === button)))
  renderOrder()
})
replay.addEventListener('change',renderOrder)
renderOrder()

const more = document.getElementById('more-projects')
const loadProjects = document.getElementById('load-projects')
const extraProjectCount = more.querySelectorAll('article').length
function showExtraProjects(show) {
  more.hidden = !show
  loadProjects.setAttribute('aria-expanded', String(show))
  loadProjects.textContent = show ? 'Show fewer projects' : `Load ${extraProjectCount} more projects`
}
loadProjects.addEventListener('click', () => {
  showExtraProjects(more.hidden)
  if (!more.hidden) {
    more.focus({preventScroll:true})
    loadProjects.scrollIntoView({block:'start'})
  }
})
window.addEventListener('hashchange', () => {
  if (location.hash === '#more-projects') {
    showExtraProjects(true)
    loadProjects.scrollIntoView({block:'start'})
  }
})
showExtraProjects(location.hash === '#more-projects')
loadProjects.hidden = false
