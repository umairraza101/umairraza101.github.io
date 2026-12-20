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
function toCents(value) {
  const match = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(value.trim())
  return match ? Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0')) : null
}

function invoiceDecision(items, extractedTotal) {
  const charges = items.map(toCents)
  const total = toCents(extractedTotal)
  if (charges.includes(null) || total === null) return {route: 'review', reason: 'unreadable'}
  const subtotal = charges.reduce((sum, amount) => sum + amount, 0)
  const delta = total - subtotal
  return {route: delta === 0 ? 'record' : 'review', subtotal, delta}
}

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

const money = cents => (cents / 100).toLocaleString('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: cents % 100 ? 2 : 0
})

const invoice = document.querySelector('#invoice-demo')
const field = invoice.querySelector('input')
function renderInvoice() {
  const result = invoiceDecision(['120', '80'], field.value)
  const output = invoice.querySelector('output')
  invoice.querySelectorAll('button').forEach(item =>
    item.setAttribute('aria-pressed', String(item.dataset.total === field.value.trim()))
  )
  if (result.reason === 'unreadable') {
    output.textContent = field.value.trim()
      ? 'Review in Slack. Enter a non-negative amount with up to two decimal places.'
      : 'Review in Slack. A person needs to check the missing total on the original invoice.'
  } else if (result.route === 'record') {
    output.textContent = 'Record the invoice. The total matches the ' + money(result.subtotal) + ' subtotal.'
  } else {
    output.textContent = 'Review in Slack. The invoice is ' + money(Math.abs(result.delta)) +
      (result.delta > 0 ? ' above ' : ' below ') + 'the ' + money(result.subtotal) + ' subtotal.'
  }
}
invoice.querySelectorAll('button').forEach(item => item.onclick = () => {
  field.value = item.dataset.total
  renderInvoice()
})
field.addEventListener('input', renderInvoice)
renderInvoice()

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
function showExtraProjects(show) {
  more.hidden = !show
  loadProjects.setAttribute('aria-expanded', String(show))
  loadProjects.textContent = show ? 'Show fewer projects' : 'Load 5 more projects'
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
