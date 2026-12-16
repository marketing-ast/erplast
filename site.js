'use strict'

const find = selector => document.querySelector(selector)
const menu = find('.menu')
const nav = find('#navigation')
const viewer = find('dialog')
const track = find('.track')
const photos = Array.from(track.querySelectorAll('figure'))
const picture = viewer.querySelector('.photo')
const bill = find('.flat .bill')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})

function calculate() {
  bill.classList.remove('calc')
  void bill.offsetWidth
  bill.classList.add('calc')
}
find('.replay').addEventListener('click', calculate)
if (!reduced.matches) calculate()

// The dialog reuses the estimate so the two sets of amounts cannot drift apart.
function showEstimate() {
  const copy = bill.cloneNode(true)
  copy.classList.remove('calc')
  copy.querySelector('button').remove()
  find('.bill-view').replaceChildren(copy)
  find('#photo-label').textContent = 'Условный пример'
  viewer.classList.add('bill-mode')
  viewer.showModal()
}
find('.enlarge').addEventListener('click', showEstimate)
find('.full-bill').addEventListener('click', showEstimate)

let selectedPhoto = 0
function openPhoto(index) {
  selectedPhoto = (index + photos.length) % photos.length
  const item = photos[selectedPhoto]
  const image = item.querySelector('img')
  picture.src = image.src
  picture.alt = image.alt
  find('#photo-label').textContent = item.querySelector('figcaption').textContent
  viewer.classList.remove('bill-mode')
  if (!viewer.open) viewer.showModal()
}
photos.forEach((figure, index) => {
  figure.querySelector('a').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    openPhoto(index)
  })
})
viewer.querySelector('.close').addEventListener('click', () => viewer.close())
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close()
})
viewer.addEventListener('keydown', event => {
  if (viewer.classList.contains('bill-mode')) return
  if (event.key === 'ArrowLeft') openPhoto(selectedPhoto - 1)
  if (event.key === 'ArrowRight') openPhoto(selectedPhoto + 1)
})
viewer.querySelector('.prev').onclick = () => openPhoto(selectedPhoto - 1)
viewer.querySelector('.next').onclick = () => openPhoto(selectedPhoto + 1)

const bar = find('.gallery-bar')
const previous = bar.querySelector('.prev')
const next = bar.querySelector('.next')
function photoStep() {
  return photos[1].offsetLeft - photos[0].offsetLeft
}
function reportPhotos() {
  const step = photoStep()
  if (!step) return
  const limit = track.scrollWidth - track.clientWidth
  const visible = Math.max(1, Math.round(track.clientWidth / step))
  const first = Math.min(photos.length - visible, Math.max(0, Math.round(track.scrollLeft / step)))
  previous.disabled = track.scrollLeft < 2
  next.disabled = track.scrollLeft >= limit - 2
  const range = visible > 1 ? (first + 1) + '–' + (first + visible) : first + 1
  const label = range + ' из ' + photos.length
  if (find('.counter').textContent !== label) find('.counter').textContent = label
  find('.progress span').style.width = ((first + visible) / photos.length * 100) + '%'
}
previous.onclick = () => track.scrollBy({left: -photoStep()})
next.onclick = () => track.scrollBy({left: photoStep()})
track.addEventListener('scroll', reportPhotos, {passive: true})
window.addEventListener('resize', reportPhotos)
reportPhotos()

let review = 0
const quotes = Array.from(document.querySelectorAll('.quotes figure'))
function displayReview(index) {
  review = (index + quotes.length) % quotes.length
  quotes.forEach((item, i) => {
    item.style.visibility = i === review ? 'visible' : 'hidden'
    item.setAttribute('aria-hidden', String(i !== review))
  })
}
displayReview(0)
find('.quotes').setAttribute('aria-live', 'polite')
find('.review-nav .prev').onclick = () => displayReview(review - 1)
find('.review-nav .next').onclick = () => displayReview(review + 1)

// Keep one contact visible on phones without covering another WhatsApp button.
if ('IntersectionObserver' in window) {
  const floating = find('.floating')
  const shown = new Set()
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) shown.add(entry.target)
      else shown.delete(entry.target)
    }
    floating.classList.toggle('visible', !shown.size)
  }, {rootMargin: '0px 0px 20px 0px'})
  document.querySelectorAll('.hero, .ask, #contact, footer').forEach(el => observer.observe(el))
}
