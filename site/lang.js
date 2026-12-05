// Thai or English: the visitor's own choice if they made one, else their browser's language. Every bilingual
// element carries lang="th" or lang="en"; site.css shows the one that matches <html data-lang>.
(function () {
  document.documentElement.classList.add('js')
  var KEY = 'hakari.site.lang'
  function saved() { try { return localStorage.getItem(KEY) } catch (e) { return null } }
  function remember(v) { try { localStorage.setItem(KEY, v) } catch (e) { /* private window: just this visit */ } }
  function use(v) {
    if (v !== 'th' && v !== 'en') v = 'en'
    document.documentElement.setAttribute('data-lang', v)
    document.documentElement.setAttribute('lang', v)
    var buttons = document.querySelectorAll('[data-set-lang]')
    for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-set-lang') === v))
    var title = document.querySelector('meta[name="title-' + v + '"]')
    if (title) document.title = title.getAttribute('content')
    document.dispatchEvent(new CustomEvent('hakari:lang', { detail: v }))
  }
  var first = saved() || ((navigator.language || '').toLowerCase().indexOf('th') === 0 ? 'th' : 'en')
  use(first)
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-set-lang]')
    if (!b) return
    var v = b.getAttribute('data-set-lang')
    remember(v)
    use(v)
  })
  document.addEventListener('DOMContentLoaded', function () { use(document.documentElement.getAttribute('data-lang')) })
})()
