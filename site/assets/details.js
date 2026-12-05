// Opens and closes every <details> on the page (FAQ, real screenshot) with a height
// animation instead of the browser's jump. Reduced motion keeps the plain toggle.
(function () {
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)')
  var OPEN_MS = 380
  var CLOSE_MS = 260
  var EASE_OUT = 'cubic-bezier(.2, .8, .2, 1)'
  var EASE_IN = 'cubic-bezier(.4, 0, 1, 1)'

  function contentOf(details) {
    var nodes = []
    for (var child = details.firstElementChild; child; child = child.nextElementSibling) {
      if (child.tagName !== 'SUMMARY') nodes.push(child)
    }
    return nodes
  }

  // Every animation holds its last frame until the toggle is settled, then all are dropped
  // together, so no frame shows the full height or the content again before it closes.
  function settle(details) {
    (details._motions || []).forEach(function (motion) { motion.cancel() })
    details._motions = null
    details.style.overflow = ''
  }

  function animate(details, opening) {
    var summary = details.querySelector('summary')
    var from = details.offsetHeight
    settle(details)
    if (opening) details.open = true
    var to = opening ? details.scrollHeight : summary.offsetHeight
    details.style.overflow = 'hidden'
    var timing = { duration: opening ? OPEN_MS : CLOSE_MS, easing: opening ? EASE_OUT : EASE_IN, fill: 'forwards' }
    var height = details.animate([{ height: from + 'px' }, { height: to + 'px' }], timing)
    var motions = [height]
    contentOf(details).forEach(function (node) {
      motions.push(node.animate(
        opening
          ? [{ opacity: 0, transform: 'translateY(-6px) scale(.985)' }, { opacity: 1, transform: 'none' }]
          : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-4px)' }],
        timing))
    })
    details._motions = motions
    details.classList.toggle('is-closing', !opening)
    height.onfinish = function () {
      if (details._motions !== motions) return
      if (!opening) details.open = false
      details.classList.remove('is-closing')
      settle(details)
    }
  }

  // Start loading a lazy picture as soon as the pointer or focus reaches its summary.
  function warm(event) {
    var summary = event.target.closest && event.target.closest('details > summary')
    if (!summary) return
    summary.parentElement.querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager' })
  }
  document.addEventListener('pointerover', warm)
  document.addEventListener('focusin', warm)

  document.addEventListener('click', function (event) {
    var summary = event.target.closest && event.target.closest('details > summary')
    if (!summary || (calm && calm.matches) || !summary.parentElement.animate) return
    var details = summary.parentElement
    event.preventDefault()
    animate(details, !details.open || details.classList.contains('is-closing'))
  })
})()
