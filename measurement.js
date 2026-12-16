(() => {
  const panel = document.querySelector('.measurement')
  const settings = document.querySelector('[data-settings]')
  const choices = panel.querySelectorAll('button')
  settings.hidden = false
  panel.hidden = measurementChoice === 'granted' || measurementChoice === 'denied'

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
      try { localStorage.setItem('erplast.measurement', measurementChoice) } catch {}
      setMeasurementConsent('update', measurementChoice)
      panel.hidden = true
      if (panel.nextElementSibling?.matches('footer')) settings.focus()
    })
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]')
    if (!link) return
    if (link.id === 'whatsapp' && link.hostname === 'wa.me') {
      window.dataLayer.push({event: 'whatsapp_click'})
    } else if (link.protocol === 'tel:') {
      window.dataLayer.push({event: 'phone_click'})
    }
  })
})()
