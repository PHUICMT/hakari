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

  function animate(details, opening) {
    var summary = details.querySelector('summary')
    if (details._motion) details._motion.cancel()
    var from = details.offsetHeight
    if (opening) details.open = true
    var to = opening ? details.scrollHeight : summary.offsetHeight
    details.style.overflow = 'hidden'
    var motion = details.animate(
      [{ height: from + 'px' }, { height: to + 'px' }],
      { duration: opening ? OPEN_MS : CLOSE_MS, easing: opening ? EASE_OUT : EASE_IN })
    details._motion = motion
    contentOf(details).forEach(function (node) {
      node.animate(
        opening
          ? [{ opacity: 0, transform: 'translateY(-6px) scale(.985)' }, { opacity: 1, transform: 'none' }]
          : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-4px)' }],
        { duration: opening ? OPEN_MS : CLOSE_MS * .8, easing: opening ? EASE_OUT : EASE_IN, fill: 'both' })
        .onfinish = function (event) { event.target.cancel() }
    })
    motion.onfinish = function () {
      details._motion = null
      details.style.overflow = ''
      if (!opening) details.open = false
      details.classList.remove('is-closing')
    }
    motion.oncancel = function () { details.style.overflow = '' }
    details.classList.toggle('is-closing', !opening)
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
