(() => {
  const counter = 115173709
  const contacts = {
    whatsapp_click: 'AW-18638772326/gfDCCM-u4M4dEOaw1LdF',
    phone_click: 'AW-18638772326/ZVtTCNKu4M4dEOaw1LdF'
  }
  let recording = false

  function startMetrika() {
    if (!window.ym) {
      window.ym = function () {
        window.ym.a.push(arguments)
      }
      window.ym.a = []
      window.ym.l = Date.now()
      const tag = document.createElement('script')
      tag.async = true
      tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + counter
      document.head.append(tag)
    }
    window.ym(counter, 'init', {
      ssr: true, webvisor: true, clickmap: true, trackLinks: true,
      accurateTrackBounce: true, referrer: document.referrer, url: location.href
    })
  }

  function startClarity() {
    if (!window.clarity) {
      window.clarity = function () {
        window.clarity.q.push(arguments)
      }
      window.clarity.q = []
      const tag = document.createElement('script')
      tag.async = true
      tag.src = 'https://www.clarity.ms/tag/zunk9jueqe'
      document.head.append(tag)
    }
    window.clarity('consentv2', {ad_Storage: 'denied', analytics_Storage: 'granted'})
  }

  function setRecording(granted) {
    if (recording === granted) return
    recording = granted
    if (granted) {
      startMetrika()
      startClarity()
      return
    }
    window.ym(counter, 'destruct')
    window.clarity('consentv2', {ad_Storage: 'denied', analytics_Storage: 'denied'})
    // Cookie denial alone allows cookieless collection. Unload both scripts.
    location.reload()
  }

  function trackContact(name) {
    window.dataLayer.push({event: name})
    // The Google tag in GTM handles Consent Mode and the Ads destination.
    gtag('event', 'conversion', {send_to: contacts[name]})
    if (recording) {
      window.ym(counter, 'reachGoal', name)
      window.clarity('event', name)
    }
  }

  const panel = document.querySelector('.measurement')
  const settings = document.querySelector('[data-settings]')
  const choices = panel.querySelectorAll('button')
  settings.hidden = false
  panel.hidden = measurementChoice === 'granted' || measurementChoice === 'denied'
  setRecording(measurementChoice === 'granted')

  // Honour withdrawal and clearing site data in other open tabs as well.
  window.addEventListener('storage', event => {
    if (event.key !== measurementKey && event.key !== null) return
    if (recording && event.newValue !== 'granted') location.reload()
  })

  settings.addEventListener('click', () => {
    panel.hidden = false
    settings.closest('footer').before(panel)
    for (const button of choices) {
      button.setAttribute('aria-pressed', String(button.value === measurementChoice))
    }
    choices[0].focus()
  })

  for (const button of choices) {
    button.addEventListener('click', () => {
      measurementChoice = button.value
      try { localStorage.setItem(measurementKey, measurementChoice) } catch {}
      setMeasurementConsent('update', measurementChoice)
      setRecording(measurementChoice === 'granted')
      panel.hidden = true
      if (panel.nextElementSibling?.matches('footer')) settings.focus()
    })
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]')
    if (!link || event.defaultPrevented) return
    if (link.id === 'whatsapp' && link.hostname === 'wa.me') {
      trackContact('whatsapp_click')
    } else if (link.protocol === 'tel:') {
      trackContact('phone_click')
    }
  })
})()
