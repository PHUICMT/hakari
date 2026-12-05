// Page behaviour: scroll reveals, the animated mocks, sound buttons and the copy button.
// Everything that moves checks prefers-reduced-motion; mocks only run while they are on screen.
(function () {
  'use strict'

  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  function reduced() { return reduceQuery.matches }

  function easeOutQuint(t) { return 1 - Math.pow(1 - t, 5) }

  function money(value, decimals) {
    return '$' + value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  }

  function countTo(element, from, to, durationMs, format) {
    if (reduced() || durationMs <= 0) { element.textContent = format(to); return }
    var started = null
    function frame(now) {
      if (started === null) started = now
      var t = Math.min(1, (now - started) / durationMs)
      element.textContent = format(from + (to - from) * easeOutQuint(t))
      if (t < 1) requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  function lang() { return document.documentElement.getAttribute('data-lang') === 'th' ? 'th' : 'en' }

  /* Reading progress for browsers without scroll-driven animations. */
  if (!(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'))) {
    var progress = document.querySelector('.scroll-progress')
    var pending = false
    var update = function () {
      pending = false
      var room = document.documentElement.scrollHeight - window.innerHeight
      progress.style.setProperty('--scroll', room > 0 ? String(window.scrollY / room) : '0')
    }
    if (progress) {
      window.addEventListener('scroll', function () {
        if (!pending) { pending = true; requestAnimationFrame(update) }
      }, { passive: true })
      update()
    }
  }

  /* Scroll reveal: siblings come in one after another. */
  function setUpReveals() {
    var items = document.querySelectorAll('.reveal')
    var groups = new Map()
    items.forEach(function (item) {
      var list = groups.get(item.parentElement) || []
      list.push(item)
      groups.set(item.parentElement, list)
    })
    groups.forEach(function (list) {
      list.forEach(function (item, index) { item.style.setProperty('--i', String(Math.min(index, 6))) })
    })
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (item) { item.classList.add('is-in') })
      return
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-in')
        observer.unobserve(entry.target)
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
    items.forEach(function (item) { observer.observe(item) })
  }

  /* Runs `onChange(visible)` whenever the element enters or leaves the screen. */
  function watchVisibility(element, onChange, threshold) {
    if (!('IntersectionObserver' in window)) { onChange(true); return }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { onChange(entry.isIntersecting) })
    }, { threshold: threshold || 0.2 }).observe(element)
  }

  /* 1. Hero: the taskbar widget takes turns between two accounts. */
  function setUpHero() {
    var hero = document.querySelector('[data-hero]')
    if (!hero) return
    var ring = hero.querySelector('[data-ring]')
    var text = hero.querySelector('[data-w-text]')
    var costEl = hero.querySelector('[data-w-cost]')
    var pctEl = hero.querySelector('[data-w-pct]')
    var resetEl = hero.querySelector('[data-w-reset]')
    var turns = hero.querySelectorAll('[data-turn]')
    var accounts = [
      { pct: 86.0, cost: 142.18, resetMinutes: 108 },
      { pct: 15.0, cost: 412.80, resetMinutes: 192 }
    ]
    var TICK_MS = 250
    var TURN_MS = 5000
    var LIVE_MS = 1500
    var current = 0
    var onScreen = false
    var turnClock = 0
    var liveClock = 0
    var liveTicks = 0
    var started = false

    function ringColor(pct) {
      if (pct >= 100) return 'var(--mock-critical)'
      if (pct >= 80) return 'var(--mock-warn)'
      return 'var(--mock-accent)'
    }
    function resetText(minutes) {
      var hours = Math.floor(minutes / 60)
      var rest = minutes % 60
      return hours + ':' + (rest < 10 ? '0' : '') + rest
    }
    function paint(account, animateCost, fromCost) {
      ring.style.setProperty('--p', String(Math.min(100, account.pct)))
      ring.style.setProperty('--ring-color', ringColor(account.pct))
      pctEl.textContent = account.pct.toFixed(1) + '%'
      resetEl.textContent = resetText(account.resetMinutes)
      if (animateCost) countTo(costEl, fromCost, account.cost, 1100, function (v) { return money(v, 2) })
      else costEl.textContent = money(account.cost, 2)
      turns.forEach(function (turn) { turn.classList.toggle('on', Number(turn.getAttribute('data-turn')) === current) })
    }
    function swap() {
      current = (current + 1) % accounts.length
      var account = accounts[current]
      if (!text.animate) { paint(account, false); return }
      var shift = reduced() ? 0 : 6
      var out = text.animate(
        [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(' + -shift + 'px)' }],
        { duration: 140, easing: 'cubic-bezier(.3, 0, 1, 1)', fill: 'forwards' })
      out.onfinish = function () {
        paint(account, true, account.cost * 0.97)
        text.animate(
          [{ opacity: 0, transform: 'translateY(' + shift + 'px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 220, easing: 'cubic-bezier(0, 0, 0, 1)', fill: 'forwards' })
      }
    }
    function liveTick() {
      liveTicks++
      accounts.forEach(function (account, index) {
        account.cost += 0.08 + ((liveTicks * 7 + index * 3) % 5) * 0.09
        if (account.pct < 99.8) account.pct = Math.round((account.pct + 0.1) * 10) / 10
        if (liveTicks % 4 === 0 && account.resetMinutes > 1) account.resetMinutes--
      })
      var account = accounts[current]
      ring.style.setProperty('--p', String(Math.min(100, account.pct)))
      ring.style.setProperty('--ring-color', ringColor(account.pct))
      pctEl.textContent = account.pct.toFixed(1) + '%'
      resetEl.textContent = resetText(account.resetMinutes)
      costEl.textContent = money(account.cost, 2)
    }
    function active() { return onScreen && !document.hidden }

    setInterval(function () {
      if (!active()) return
      if (!started) {
        started = true
        // Start from an empty ring so the first fill is visible.
        ring.style.setProperty('--p', '0')
        requestAnimationFrame(function () { requestAnimationFrame(function () { paint(accounts[current], true, 0) }) })
        return
      }
      turnClock += TICK_MS
      liveClock += TICK_MS
      if (turnClock >= TURN_MS) { turnClock = 0; liveClock = 0; swap(); return }
      if (liveClock >= LIVE_MS) { liveClock = 0; liveTick() }
    }, TICK_MS)

    paint(accounts[current], false)
    watchVisibility(hero, function (visible) { onScreen = visible }, 0.25)
  }

  /* 2. Flyout opens and its numbers count up when it comes into view. */
  function setUpFlyout() {
    var stage = document.querySelector('[data-flyout]')
    if (!stage) return
    stage.querySelectorAll('.fo-item').forEach(function (item, index) { item.style.setProperty('--i', String(index)) })
    var formats = {
      pct: function (v) { return v.toFixed(1) + '%' },
      money2: function (v) { return money(v, 2) },
      money0: function (v) { return money(Math.round(v), 0) }
    }
    var opened = false
    watchVisibility(stage, function (visible) {
      if (!visible || opened) return
      opened = true
      stage.classList.add('is-open')
      stage.querySelectorAll('[data-count]').forEach(function (element) {
        var to = Number(element.getAttribute('data-count'))
        var format = formats[element.getAttribute('data-format')]
        element.textContent = format(0)
        setTimeout(function () { countTo(element, 0, to, 1000, format) }, reduced() ? 0 : 300)
      })
    }, 0.35)
  }

  /* 3. Dashboard: the daily cost chart, drawn bar by bar once it is seen. */
  function setUpDashboard() {
    var chart = document.querySelector('[data-chart]')
    if (!chart) return
    var dailyCost = [62, 88, 140, 122, 35, 18, 97, 132, 150, 118, 140, 22, 8, 105, 127,
      162, 140, 155, 40, 26, 118, 146, 170, 133, 160, 52, 30, 148, 215, 143]
    var highest = 250
    var fragment = document.createDocumentFragment()
    dailyCost.forEach(function (value, index) {
      var bar = document.createElement('i')
      bar.style.setProperty('--h', String(value / highest * 100))
      bar.style.setProperty('--n', String(index))
      fragment.appendChild(bar)
    })
    chart.appendChild(fragment)
    document.querySelectorAll('.stack i').forEach(function (part, index) { part.style.setProperty('--n', String(index)) })
  }

  /* 4. Terminal: Hakari's note typed out into a Claude Code session. */
  function setUpTerminal() {
    var stage = document.querySelector('[data-term]')
    if (!stage) return
    var target = stage.querySelector('[data-note-typed]')
    var replay = stage.querySelector('[data-term-replay]')
    var full = stage.querySelector('[data-note-full]').textContent.replace(/\s+/g, ' ').trim()
    var CHAR_MS = 16
    var PAUSE_MS = 220
    var shown = 0
    var timer = null
    var onScreen = false
    var begun = false

    function step() {
      timer = null
      if (!onScreen || document.hidden) { stage.classList.remove('is-typing'); return }
      shown++
      target.textContent = full.slice(0, shown)
      if (shown >= full.length) { stage.classList.remove('is-typing'); return }
      var last = full.charAt(shown - 1)
      timer = setTimeout(step, /[.:,)]/.test(last) ? PAUSE_MS : CHAR_MS)
    }
    function resume() {
      if (timer || shown >= full.length) return
      if (reduced()) { shown = full.length; target.textContent = full; return }
      stage.classList.add('is-typing')
      timer = setTimeout(step, CHAR_MS)
    }
    function start() {
      begun = true
      shown = 0
      target.textContent = ''
      if (timer) { clearTimeout(timer); timer = null }
      setTimeout(resume, reduced() ? 0 : 500)
    }
    watchVisibility(stage, function (visible) {
      onScreen = visible
      if (!visible) return
      if (!begun) start()
      else resume()
    }, 0.35)
    document.addEventListener('visibilitychange', function () { if (!document.hidden && onScreen && begun) resume() })
    replay.addEventListener('click', start)
  }

  /* 5. Alert sounds: each melody's loudness drawn as bars, lit while it plays. */
  function setUpSounds() {
    var grid = document.querySelector('[data-sounds]')
    var sounds = window.HakariSounds
    if (!grid || !sounds) return
    var volumeInput = document.querySelector('[data-volume]')
    var volumeOut = document.querySelector('[data-volume-out]')
    var BARS = 36
    var TAIL_SECONDS = 0.35

    // How loud the melody is over time: each note starts at full strength and fades.
    function envelope(melody) {
      var total = 0
      melody.forEach(function (n) { total = Math.max(total, n.start + n.length) })
      total += TAIL_SECONDS
      var levels = []
      for (var i = 0; i < BARS; i++) {
        var time = (i + .5) / BARS * total
        var level = 0
        melody.forEach(function (n) {
          if (time < n.start) return
          var fade = n.length * (n.timbre === 'bell' ? .7 : .45)
          level += Math.exp(-(time - n.start) / fade)
        })
        levels.push(level)
      }
      var loudest = Math.max.apply(null, levels) || 1
      return levels.map(function (level) { return .12 + .88 * Math.min(1, level / loudest) })
    }

    function barsFor(levels, className) {
      var row = document.createElement('span')
      row.className = 's-bars ' + className
      levels.forEach(function (level, index) {
        var bar = document.createElement('i')
        bar.style.setProperty('--h', level.toFixed(3))
        bar.style.setProperty('--i', String(index))
        row.appendChild(bar)
      })
      return row
    }

    grid.querySelectorAll('[data-sound]').forEach(function (button) {
      var name = button.getAttribute('data-sound')
      var levels = envelope(sounds.melodies[name])
      var wave = button.querySelector('.s-notes')
      wave.className = 's-wave'
      wave.appendChild(barsFor(levels, 's-base'))
      var lit = barsFor(levels, 's-lit')
      wave.appendChild(lit)
      var icon = document.createElement('span')
      icon.className = 's-play'
      icon.setAttribute('aria-hidden', 'true')
      icon.innerHTML = '<svg viewBox="0 0 16 16"><path class="tri" d="M5.5 3.8v8.4L12.3 8z"/>'
        + '<g class="eq"><rect x="3" y="5" width="2" height="6" rx="1"/>'
        + '<rect x="7" y="3" width="2" height="10" rx="1"/>'
        + '<rect x="11" y="6" width="2" height="4" rx="1"/></g></svg>'
      button.insertBefore(icon, button.firstChild)
      var label = document.createElement('span')
      label.className = 's-name'
      button.querySelectorAll('b, small').forEach(function (node) { label.appendChild(node) })
      button.insertBefore(label, wave)
      var endTimer = null
      var sweep = null

      button.addEventListener('click', function () {
        var seconds = sounds.play(name, Number(volumeInput.value))
        if (!seconds) { document.querySelector('[data-audio-note]').hidden = false; return }
        button.classList.remove('is-playing')
        void button.offsetWidth
        button.classList.add('is-playing')
        if (sweep) sweep.cancel()
        if (lit.animate) {
          var frames = reduced()
            ? [{ clipPath: 'inset(0 0 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 0 0)', opacity: 0 }]
            : [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }]
          sweep = lit.animate(frames, { duration: (seconds + TAIL_SECONDS) * 1000, easing: 'linear' })
        }
        clearTimeout(endTimer)
        endTimer = setTimeout(function () { button.classList.remove('is-playing') },
          (seconds + TAIL_SECONDS) * 1000)
      })
    })

    // Volume: the fill, the speaker's waves and the number follow the slider; the speaker
    // button mutes and brings back the last level; letting go plays a short sample.
    var volumeBox = volumeInput.closest('.volume')
    var muteButton = document.querySelector('[data-volume-mute]')
    var lastAudible = Number(volumeInput.value)
    function showVolume() {
      var value = Number(volumeInput.value)
      volumeInput.style.setProperty('--v', value + '%')
      volumeOut.textContent = String(value)
      volumeBox.setAttribute('data-level', value === 0 ? '0' : value < 34 ? '1' : value < 67 ? '2' : '3')
      muteButton.setAttribute('aria-pressed', String(value === 0))
    }
    function sample() { if (Number(volumeInput.value) > 0) sounds.play('ping', Number(volumeInput.value)) }
    volumeInput.addEventListener('input', function () {
      if (Number(volumeInput.value) > 0) lastAudible = Number(volumeInput.value)
      showVolume()
    })
    volumeInput.addEventListener('change', sample)
    muteButton.addEventListener('click', function () {
      volumeInput.value = Number(volumeInput.value) === 0 ? String(lastAudible || 60) : '0'
      showVolume()
      sample()
    })
    showVolume()
    if (!sounds.supported()) document.querySelector('[data-audio-note]').hidden = false
  }

  /* 8. Copy the winget command. */
  function setUpCopy() {
    var button = document.querySelector('[data-copy]')
    if (!button) return
    var source = document.querySelector('[data-copy-source]')
    var idle = button.querySelector('[data-copy-idle]')
    var done = button.querySelector('[data-copy-done]')
    var status = document.querySelector('[data-copy-status]')
    var timer = null

    function fallbackCopy(text) {
      var range = document.createRange()
      range.selectNodeContents(source)
      var selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      var ok = false
      try { ok = document.execCommand('copy') } catch (e) { ok = false }
      selection.removeAllRanges()
      return ok ? Promise.resolve() : Promise.reject(new Error('copy failed: ' + text))
    }
    function showDone() {
      idle.hidden = true
      done.hidden = false
      status.textContent = lang() === 'th' ? 'คัดลอกคำสั่งแล้ว' : 'Command copied'
      clearTimeout(timer)
      timer = setTimeout(function () { idle.hidden = false; done.hidden = true; status.textContent = '' }, 1800)
    }
    button.addEventListener('click', function () {
      var text = source.textContent.trim()
      var attempt = navigator.clipboard && window.isSecureContext
        ? navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text) })
        : fallbackCopy(text)
      attempt.then(showDone, function () {
        status.textContent = lang() === 'th' ? 'คัดลอกไม่ได้ ให้เลือกคำสั่งแล้วคัดลอกเอง' : 'Could not copy. Select the command and copy it manually.'
      })
    })
  }

  function start() {
    setUpReveals()
    setUpHero()
    setUpFlyout()
    setUpDashboard()
    setUpTerminal()
    setUpSounds()
    setUpCopy()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
})()
