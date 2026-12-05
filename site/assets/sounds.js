// Hakari's built-in alert sounds, made the same way the app makes them.
// Ported from src/Hakari.Core/Sound/ToneSynth.cs and AlertSoundFiles.cs: same notes, overtones, 6 ms rise,
// exponential fade (steepness 4.6), pitch slides by integrated phase, and the mix scaled so its peak is 0.5.
(function () {
  'use strict'

  var SAMPLE_RATE = 44100
  var ATTACK_SECONDS = 0.006
  var FADE_STEEPNESS = 4.6
  var PEAK = 0.5

  // [multiple of the pitch, share of its loudness, how much faster than the note it fades]
  var OVERTONES = {
    warm: [[1, 1, 1], [2, 0.25, 1], [3, 0.08, 1]],
    pure: [[1, 1, 1]],
    bell: [[1, 1, 1], [2.76, 0.5, 2], [5.4, 0.25, 3], [8.93, 0.12, 4]],
    wood: [[1, 1, 1], [4, 0.4, 4], [9.2, 0.1, 6]]
  }

  function note(frequency, startMs, lengthMs, timbre, endFrequency) {
    return {
      frequency: frequency,
      start: startMs / 1000,
      length: lengthMs / 1000,
      timbre: timbre || 'warm',
      endFrequency: endFrequency == null ? null : endFrequency
    }
  }

  var MELODIES = {
    chime: [note(659.25, 0, 700), note(880.00, 130, 800)],
    soft: [note(392.00, 0, 1000)],
    ping: [note(1318.51, 0, 380)],
    bell: [note(880.00, 0, 1800, 'bell')],
    marimba: [note(523.25, 0, 450, 'wood'), note(659.25, 95, 450, 'wood'), note(783.99, 190, 600, 'wood')],
    droplet: [note(700.00, 0, 260, 'pure', 1500)],
    sparkle: [
      note(1046.50, 0, 350, 'pure'), note(1318.51, 70, 350, 'pure'),
      note(1567.98, 140, 350, 'pure'), note(2093.00, 210, 600, 'pure')
    ],
    doorbell: [note(659.25, 0, 900, 'bell'), note(523.25, 420, 1300, 'bell')],
    knock: [note(196.00, 0, 180, 'wood'), note(196.00, 170, 220, 'wood')]
  }

  // The angle the wave has turned through by `seconds`; a sliding pitch adds up its changing speed.
  function phase(n, seconds) {
    var slide = (n.endFrequency == null ? n.frequency : n.endFrequency) - n.frequency
    return 2 * Math.PI * (n.frequency * seconds + slide * seconds * seconds / (2 * n.length))
  }

  function addNote(mixed, n) {
    var first = Math.floor(n.start * SAMPLE_RATE)
    var count = Math.floor(n.length * SAMPLE_RATE)
    var attack = ATTACK_SECONDS * SAMPLE_RATE
    var overtones = OVERTONES[n.timbre]
    for (var position = 0; position < count && first + position < mixed.length; position++) {
      var rise = Math.min(1, position / attack)
      var progress = position / count
      var angle = phase(n, position / SAMPLE_RATE)
      var wave = 0
      for (var k = 0; k < overtones.length; k++) {
        var o = overtones[k]
        wave += o[1] * Math.exp(-FADE_STEEPNESS * o[2] * progress) * Math.sin(angle * o[0])
      }
      mixed[first + position] += wave * rise
    }
  }

  function render(notes) {
    var end = 0
    for (var i = 0; i < notes.length; i++) end = Math.max(end, notes[i].start + notes[i].length)
    var mixed = new Float64Array(Math.floor(end * SAMPLE_RATE))
    for (var j = 0; j < notes.length; j++) addNote(mixed, notes[j])
    var loudest = 1
    for (var s = 0; s < mixed.length; s++) loudest = Math.max(loudest, Math.abs(mixed[s]))
    var out = new Float32Array(mixed.length)
    for (var t = 0; t < mixed.length; t++) out[t] = mixed[t] / loudest * PEAK
    return out
  }

  var context = null
  var buffers = {}

  function audioContext() {
    if (context) return context
    var Ctor = window.AudioContext || window.webkitAudioContext
    if (!Ctor) return null
    context = new Ctor()
    return context
  }

  // Plays a sound by name; returns its length in seconds, or 0 if the browser has no Web Audio.
  function play(name, volume) {
    var melody = MELODIES[name]
    var ctx = audioContext()
    if (!melody || !ctx) return 0
    if (ctx.state === 'suspended') ctx.resume()
    var buffer = buffers[name]
    if (!buffer) {
      var samples = render(melody)
      buffer = ctx.createBuffer(1, samples.length, SAMPLE_RATE)
      buffer.getChannelData(0).set(samples)
      buffers[name] = buffer
    }
    var source = ctx.createBufferSource()
    var gain = ctx.createGain()
    gain.gain.value = Math.max(0, Math.min(100, volume)) / 100
    source.buffer = buffer
    source.connect(gain).connect(ctx.destination)
    source.start()
    return buffer.duration
  }

  window.HakariSounds = {
    melodies: MELODIES,
    play: play,
    render: render,
    supported: function () { return !!(window.AudioContext || window.webkitAudioContext) }
  }
})()
