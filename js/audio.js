/* Ambient sound generated with the Web Audio API. No audio downloads, no
   autoplay: the AudioContext is only created after a tap. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";

  var ctx = null, master = null, channels = {}, cricketsTimer = null;
  var suspended = false;

  function storeSounds() {
    return (SN.store && SN.store.get("sounds")) || { rain: 0, hum: 0, crickets: 0, brown: 0, muted: false, enabled: false };
  }
  function saveSounds(s) { if (SN.store) SN.store.set("sounds", s); }

  function noiseBuffer(kind) {
    var len = ctx.sampleRate * 3;
    var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) {
      var white = Math.random() * 2 - 1;
      if (kind === "brown") {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      } else data[i] = white;
    }
    return buffer;
  }

  function makeNoiseChannel(kind, filterType, freq, q, scale) {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer(kind);
    src.loop = true;
    var filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    if (q) filter.Q.value = q;
    var gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter); filter.connect(gain); gain.connect(master);
    src.start();
    return { gain: gain, scale: scale };
  }

  function build() {
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    channels.rain = makeNoiseChannel("white", "bandpass", 1400, 0.6, 0.5);
    channels.hum = makeNoiseChannel("brown", "lowpass", 320, 0.5, 0.6);
    channels.brown = makeNoiseChannel("brown", "lowpass", 900, 0.4, 0.7);

    /* Library hum gets a quiet low tone under the filtered noise. */
    var humOsc = ctx.createOscillator();
    humOsc.frequency.value = 55;
    var humGain = ctx.createGain();
    humGain.gain.value = 0.012;
    humOsc.connect(humGain); humGain.connect(master);
    humOsc.start();
    channels.hum.extra = humGain;
  }

  function ensure() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    build();
    return ctx;
  }

  function targetGain(name) {
    var s = storeSounds();
    if (!s.enabled || s.muted || suspended) return 0;
    var v = Number(s[name] || 0) / 100;
    var ch = channels[name];
    return v * (ch ? ch.scale : 0.4);
  }

  function apply() {
    var s = storeSounds();
    if (!ctx) return;
    Object.keys(channels).forEach(function (name) {
      var ch = channels[name];
      var g = targetGain(name);
      ch.gain.gain.cancelScheduledValues(ctx.currentTime);
      ch.gain.gain.linearRampToValueAtTime(g, ctx.currentTime + 0.25);
      if (ch.extra) ch.extra.gain.linearRampToValueAtTime(g ? g * 0.03 : 0, ctx.currentTime + 0.25);
    });
    if (s.crickets > 0 && s.enabled && !s.muted && !suspended) startCrickets();
    else stopCrickets();
    var level = s.enabled && !s.muted && !suspended ? 0.9 : 0;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(level, ctx.currentTime + 0.3);
  }

  function startCrickets() {
    if (cricketsTimer) return;
    var vol = Number(storeSounds().crickets || 0) / 100 * 0.05;
    function chirp() {
      if (!ctx || vol <= 0) return;
      var t = ctx.currentTime;
      for (var i = 0; i < 3; i++) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.frequency.value = 4200 + Math.random() * 500;
        g.gain.setValueAtTime(0, t + i * 0.09);
        g.gain.linearRampToValueAtTime(vol, t + i * 0.09 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.06);
        osc.connect(g); g.connect(master);
        osc.start(t + i * 0.09); osc.stop(t + i * 0.09 + 0.08);
      }
    }
    cricketsTimer = setInterval(chirp, 1100);
  }
  function stopCrickets() { if (cricketsTimer) { clearInterval(cricketsTimer); cricketsTimer = null; } }

  function pauseAmbient() {
    suspended = true;
    if (ctx) apply();
  }
  function resumeAmbient() {
    suspended = false;
    if (ctx) apply();
  }

  /* Short, warm end-of-session chime. */
  function chime() {
    if (!ensure()) return;
    var s = storeSounds();
    if (s.muted) return;
    [523.25, 659.25, 783.99].forEach(function (f, i) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      var t = ctx.currentTime + i * 0.14;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + 1.2);
    });
  }

  function toggle() {
    var s = storeSounds();
    s.enabled = !s.enabled;
    saveSounds(s);
    if (s.enabled) ensure();
    apply();
    return s.enabled;
  }
  function setVolume(name, value) {
    var s = storeSounds();
    s[name] = Number(value);
    saveSounds(s);
    ensure();
    if (!s.enabled) { s.enabled = true; saveSounds(s); }
    apply();
  }
  function setMuted(muted) {
    var s = storeSounds();
    s.muted = !!muted;
    saveSounds(s);
    if (ctx) apply();
  }

  SN.audio = {
    ensure: ensure, apply: apply, chime: chime, toggle: toggle,
    setVolume: setVolume, setMuted: setMuted,
    pauseAmbient: pauseAmbient, resumeAmbient: resumeAmbient,
    isEnabled: function () { return !!storeSounds().enabled; }
  };

  /* ---------------- mixer component ---------------- */
  var LABELS = { rain: "Rain", hum: "Library hum", crickets: "Night crickets", brown: "Brown noise" };

  SN.mixer = {
    html: function () {
      var s = storeSounds();
      return '<div class="mixer">' +
        '<div class="mixer__head"><b>Ambient sound</b>' +
          '<button class="btn btn--sm ' + (s.enabled ? "btn--secondary" : "btn--primary") + '" data-sound-toggle>' + (s.enabled ? "Stop" : "Start sound") + '</button></div>' +
        Object.keys(LABELS).map(function (k) {
          return '<div class="mixer__row"><label for="mix-' + k + '">' + LABELS[k] + '</label>' +
            '<input id="mix-' + k + '" type="range" min="0" max="100" value="' + (s[k] || 0) + '" data-mix="' + k + '">' +
            '<output data-mix-out="' + k + '">' + (s[k] || 0) + '</output></div>';
        }).join("") +
        '<label class="checkrow" style="margin-top:8px"><input type="checkbox" data-mute ' + (s.muted ? "checked" : "") + '> Mute everything</label>' +
        '<p class="faint" style="font-size:11px;margin:8px 0 0">Generated in your browser. Starts only after you tap.</p>' +
      '</div>';
    },
    mount: function (root) {
      var toggle = root.querySelector("[data-sound-toggle]");
      if (toggle) toggle.addEventListener("click", function () {
        var on = SN.audio.toggle();
        toggle.textContent = on ? "Stop" : "Start sound";
        toggle.classList.toggle("btn--primary", !on);
        toggle.classList.toggle("btn--secondary", on);
      });
      root.querySelectorAll("[data-mix]").forEach(function (el) {
        el.addEventListener("input", function () {
          var k = el.getAttribute("data-mix");
          SN.audio.setVolume(k, el.value);
          var out = root.querySelector('[data-mix-out="' + k + '"]');
          if (out) out.textContent = el.value;
          var t = root.querySelector("[data-sound-toggle]");
          if (t) { t.textContent = "Stop"; t.classList.remove("btn--primary"); t.classList.add("btn--secondary"); }
        });
      });
      var mute = root.querySelector("[data-mute]");
      if (mute) mute.addEventListener("change", function () { SN.audio.setMuted(mute.checked); });
    }
  };
})(window.SN);
