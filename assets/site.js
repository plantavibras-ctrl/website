// plantavibras.com · v1. Reads assets/config.js and data/*.json; no build step.
const CFG = window.PV_CONFIG || {}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Settings → links ---------- */
document.querySelectorAll('[data-play]').forEach((a) => {
  if (CFG.playUrl) { a.href = CFG.playUrl; a.target = '_blank'; a.rel = 'noopener' }
  else { a.textContent = a.dataset.soon || 'Aviat a Google Play'; a.href = 'app.html#prova' }
})
document.querySelectorAll('[data-live="globe"]').forEach((a) => { a.href = CFG.globeUrl; a.dataset.src = CFG.globeUrl })
document.querySelectorAll('[data-live="performance"]').forEach((a) => { a.href = CFG.performanceUrl; a.dataset.src = CFG.performanceUrl })
document.querySelectorAll('[data-live="app"]').forEach((a) => { a.href = CFG.appDemoUrl; a.dataset.src = CFG.appDemoUrl })
document.querySelectorAll('[data-contact]').forEach((a) => { a.href = CFG.contactForm; a.target = '_blank'; a.rel = 'noopener' })

/* ---------- Live globe / app in an overlay (Three.js loads only on a click) ---------- */
document.querySelectorAll('[data-live]').forEach((a) => a.addEventListener('click', (e) => {
  if (innerWidth < 700) return // phones: open it full screen as a normal page
  e.preventDefault()
  let live = document.querySelector('.live')
  if (!live) {
    live = document.createElement('div')
    live.className = 'live'
    live.setAttribute('role', 'dialog')
    live.innerHTML = '<iframe title="Plantavibras" allow="autoplay; fullscreen"></iframe><button class="btn" type="button">Tanca ✕</button>'
    const close = () => { live.classList.remove('open'); live.querySelector('iframe').src = 'about:blank' }
    live.querySelector('button').onclick = close
    addEventListener('keydown', (k) => { if (k.key === 'Escape') close() })
    document.body.append(live)
  }
  live.querySelector('iframe').src = a.dataset.src
  live.classList.add('open')
  live.querySelector('button').focus()
}))

/* ---------- Phone: screenshot reel or the live app ---------- */
document.querySelectorAll('[data-phone]').forEach((sw) => {
  const phone = document.getElementById(sw.dataset.phone)
  const reel = phone.innerHTML
  sw.querySelectorAll('.chip').forEach((chip) => chip.addEventListener('click', () => {
    sw.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === chip))
    phone.innerHTML = chip.dataset.app != null ? `<iframe title="L'app Plantavibras" src="${esc(CFG.appDemoUrl)}"></iframe>` : reel
  }))
})

/* ---------- Signup ---------- */
document.querySelectorAll('form.signup-form').forEach((form) => form.addEventListener('submit', (e) => {
  e.preventDefault()
  const ok = form.querySelector('input[type=checkbox]')
  const msg = form.querySelector('.form-msg')
  if (!ok.checked) { msg.textContent = 'Marca la casella per poder-te escriure.'; return }
  if (CFG.groupEmail) {
    const [user, domain] = CFG.groupEmail.split('@')
    location.href = `mailto:${user}+subscribe@${domain}?subject=Subscribe`
    msg.textContent = "S'ha obert el teu correu: envia el missatge i Google et demanarà que ho confirmis."
  } else {
    open(CFG.contactForm, '_blank', 'noopener')
    msg.textContent = "T'hem obert el formulari en una pestanya nova."
  }
}))

/* ---------- Data ---------- */
const getJSON = (url) => fetch(url).then((r) => r.json())

function eventTile(ev, big) {
  const acts = []
  if (ev.wood) acts.push(`<a class="wood" href="${esc(CFG.globeUrl)}" data-src="${esc(CFG.globeUrl)}" data-live="globe">● bosc</a>`)
  if (ev.video) acts.push(`<a href="${esc(ev.video)}" target="_blank" rel="noopener">▶ vídeo</a>`)
  if (ev.info) acts.push(`<a href="${esc(ev.info)}" target="_blank" rel="noopener" aria-label="Informació de #${ev.n}">i</a>`)
  const when = ev.date ? new Date(ev.date).toLocaleDateString('ca', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
  const sub = [when, ev.place || ev.subtitle].filter(Boolean).join(' · ')
  return `<figure class="shot${big ? ' big' : ''}"><img src="assets/img/${esc(ev.img)}" alt="#${ev.n} ${esc(ev.title)}" loading="lazy"><div class="acts">${acts.join('')}</div><figcaption class="t"><b>#${String(ev.n).padStart(2, '0')} ${esc(ev.title)}</b><small>${esc(sub)}</small></figcaption></figure>`
}

function countdown(el, date) {
  const tick = () => {
    const ms = new Date(date) - Date.now()
    if (ms <= 0) { el.textContent = 'Ara!'; clearInterval(t); return }
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60
    el.textContent = `${d}d ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  const t = setInterval(tick, 1000)
  tick()
}

if (document.querySelector('[data-events], [data-next-event]')) {
  getJSON('data/events.json').then(({ events }) => {
    const now = Date.now()
    const future = events.filter((e) => e.date && new Date(e.date) > now).sort((a, b) => new Date(a.date) - new Date(b.date))
    const past = events.filter((e) => !future.includes(e)).sort((a, b) => b.n - a.n)
    document.querySelectorAll('[data-next-event]').forEach((box) => {
      const next = future[0]
      if (!next) return // keeps the "Per anunciar" card from the HTML
      box.querySelector('img').src = `assets/img/${next.img}`
      box.querySelector('h3').textContent = `#${next.n} ${next.title}`
      box.querySelector('p').textContent = [new Date(next.date).toLocaleString('ca', { dateStyle: 'long', timeStyle: 'short' }), next.place].filter(Boolean).join(' · ')
      const c = document.createElement('div'); c.className = 'count'; box.querySelector('div').append(c); countdown(c, next.date)
      const a = box.querySelector('a.btn'); if (next.info) { a.textContent = 'Més informació'; a.href = next.info; a.target = '_blank' }
    })
    document.querySelectorAll('[data-events]').forEach((wall) => {
      const limit = Number(wall.dataset.events) || past.length
      wall.innerHTML = past.slice(0, limit).map((e, i) => eventTile(e, i === 0)).join('')
      wall.querySelectorAll('[data-live]').forEach((a) => a.addEventListener('click', (e) => {
        if (innerWidth < 700) return
        e.preventDefault(); document.querySelector('[data-live="globe"]')?.click()
      }))
    })
  })
}

document.querySelectorAll('[data-team]').forEach((cast) => {
  getJSON('data/team.json').then(({ team }) => {
    const track = cast.querySelector('.cast-track')
    track.innerHTML = team.map((m) => `<article class="char"><video muted loop playsinline preload="none" poster="assets/img/${esc(m.poster)}" data-src="assets/vids/${esc(m.video)}" aria-hidden="true"></video><div class="who"><div class="name">${esc(m.name)}</div><div class="role">${esc(m.role)}</div><div class="tags">${(m.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div>${m.bio ? `<p class="bio">${esc(m.bio)}</p>` : ''}</div></article>`).join('')
    const cards = [...track.children]
    const dots = cast.querySelector('.dots')
    dots.innerHTML = cards.map(() => '<i></i>').join('')
    const seen = new Set()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const v = e.target.querySelector('video')
        if (e.intersectionRatio > 0.9) seen.add(e.target); else seen.delete(e.target)
        if (e.isIntersecting && !still) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}) } else v.pause()
      })
      const first = cards.findIndex((c) => seen.has(c))
      ;[...dots.children].forEach((d, i) => d.classList.toggle('on', i === Math.max(0, first)))
    }, { root: track, threshold: [0, 0.9] })
    cards.forEach((c) => io.observe(c))
    const step = () => cards[0].getBoundingClientRect().width + 20
    cast.querySelector('[data-prev]').onclick = () => track.scrollBy({ left: -step(), behavior: still ? 'auto' : 'smooth' })
    cast.querySelector('[data-next]').onclick = () => track.scrollBy({ left: step(), behavior: still ? 'auto' : 'smooth' })
  })
})
