(() => {
  const counter = 115173709
  const contacts = {
    whatsapp_click: 'AW-18638772326/gfDCCM-u4M4dEOaw1LdF',
    phone_click: 'AW-18638772326/ZVtTCNKu4M4dEOaw1LdF'
  }
  let metrikaActive = false

  function setMetrikaConsent(granted) {
    if (granted === metrikaActive) return
    metrikaActive = granted
    if (!granted) {
      window.ym(counter, 'destruct')
      return
    }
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

  function trackContact(name) {
    window.dataLayer.push({event: name})
    // The Google tag in GTM handles Consent Mode and the Ads destination.
    gtag('event', 'conversion', {send_to: contacts[name]})
    if (metrikaActive) window.ym(counter, 'reachGoal', name)
  }

  const panel = document.querySelector('.measurement')
  const settings = document.querySelector('[data-settings]')
  const choices = panel.querySelectorAll('button')
  settings.hidden = false
  panel.hidden = measurementChoice === 'granted' || measurementChoice === 'denied'
  setMetrikaConsent(measurementChoice === 'granted')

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
      setMetrikaConsent(measurementChoice === 'granted')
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
