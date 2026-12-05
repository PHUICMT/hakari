// Small line icons for list items, chips, install options and buttons. Any element with
// data-icon="name" gets the matching icon at its start. Every stroked shape is given
// pathLength=1 so site.css can draw it in when its section scrolls into view.
(function () {
  var ICONS = {
    pace: '<rect x="3" y="9" width="18" height="6" rx="3"/><path d="M15 6v12"/>',
    forecast: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9 2.5h6"/>',
    split: '<path d="M12 3v6M12 9l-6 6v5M12 9l6 6v5"/>',
    power: '<path d="M12 3v8M6.4 6.8a8 8 0 1 0 11.2 0"/>',
    gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4.5-5"/>',
    steps: '<path d="M3 20h5v-4h4v-4h4V8h5"/><path d="M17 3l3 3-3 3"/>',
    braces: '<path d="M9 4C7 4 6.5 5 6.5 7v2.5c0 1.3-.9 2.5-2.5 2.5 1.6 0 2.5 1.2 2.5 2.5V17'
      + 'c0 2 .5 3 2.5 3M15 4c2 0 2.5 1 2.5 3v2.5c0 1.3.9 2.5 2.5 2.5-1.6 0-2.5 1.2-2.5 2.5V17'
      + 'c0 2-.5 3-2.5 3"/>',
    note: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    wallet: '<path d="M4 7h15a1 1 0 0 1 1 1v11H5a1 1 0 0 1-1-1z"/>'
      + '<path d="M4 7l11-3v3M16 13h1.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    branch: '<circle cx="7" cy="5.5" r="2.2"/><circle cx="7" cy="18.5" r="2.2"/>'
      + '<circle cx="17" cy="8.5" r="2.2"/><path d="M7 7.7v8.6M17 10.7c0 4-10 3-10 5.6"/>',
    heat: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/>'
      + '<rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    scale: '<path d="M12 4v16M8 20h8M5 7h14M7 7l-3 6a3 3 0 0 0 6 0zM17 7l-3 6a3 3 0 0 0 6 0z"/>',
    table: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 10v10"/>',
    terminal: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M7 10l3 2.5L7 15M12.5 15h4.5"/>',
    archive: '<rect x="3.5" y="4" width="17" height="4" rx="1"/><path d="M5 8v11h14V8M10 12h4"/>',
    store: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9'
      + 'A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  }
  var SVG_OPEN = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'

  function drawable(svg) {
    svg.querySelectorAll('path, rect, circle, line, polyline').forEach(function (shape) {
      shape.setAttribute('pathLength', '1')
    })
  }

  document.querySelectorAll('[data-icon]').forEach(function (host, index) {
    var shapes = ICONS[host.getAttribute('data-icon')]
    if (!shapes) return
    host.insertAdjacentHTML('afterbegin', SVG_OPEN + shapes + '</svg>')
    var svg = host.firstElementChild
    drawable(svg)
    var siblings = host.parentElement ? host.parentElement.children : []
    svg.style.setProperty('--k', String(Array.prototype.indexOf.call(siblings, host)))
  })
  document.querySelectorAll('.card-i').forEach(drawable)
})()
