if (url.origin === window.location.origin) { event.preventDefault(); go(url.pathname, { restoreGarden: url.pathname === '/jardim' && currentPath.startsWith('/obra/') }); }
}
const scroller = event.target.closest('[data-scroll]');
if (scroller) { event.preventDefault(); document.getElementById('caminho')?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
});
window.addEventListener('popstate', () => {
const path = window.location.pathname.replace(//$/,'') || '/';
currentPath = path;
render();
if (path === '/jardim' && gardenScrollY) requestAnimationFrame(() => window.scrollTo({top:gardenScrollY,behavior:'instant'}));
else window.scrollTo({top:0,behavior:'instant'});
});
menuToggle?.addEventListener('click', () => {
const open = menu.classList.toggle('is-open');
menuToggle.setAttribute('aria-expanded', String(open));
});
function makeAudioEngine() {
const Ctx = window.AudioContext || window.webkitAudioContext;
if (!Ctx) return null;
const ctx = new Ctx();
const master = ctx.createGain();
master.gain.value = (Number(volumeControl.value) / 100) * 1.4;
master.connect(ctx.destination);
// Vento suave
const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
const channel = buffer.getChannelData(0);
for (let i = 0; i < channel.length; i++) channel[i] = (Math.random() * 2 - 1) * 0.45;
const noise = ctx.createBufferSource();
noise.buffer = buffer;
noise.loop = true;
const windFilter = ctx.createBiquadFilter();
windFilter.type = 'lowpass';
windFilter.frequency.value = 520;
const windGain = ctx.createGain();
windGain.gain.value = 0.45;
noise.connect(windFilter).connect(windGain).connect(master);
noise.start();
// Base musical (acordes quentes)
const padGain = ctx.createGain();
padGain.gain.value = 0.48;
padGain.connect(master);
const padNotes = new Array(196, 246.94, 293.66);
const padVolumes = new Array(0.32, 0.20, 0.14);
const pads = padNotes.map((freq, i) => {
const o = ctx.createOscillator();
const g = ctx.createGain();
o.type = 'sine';
o.frequency.value = freq;
g.gain.value = padVolumes[i];
o.connect(g).connect(padGain);
o.start();
return o;
});
// Sinos
const chimeNotes = new Array(523.25, 587.33, 659.25, 783.99, 880);
function chime() {
if (!audioEngine || ctx.state === 'closed') return;
const freq = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(freq, ctx.currentTime);
gain.gain.setValueAtTime(0.0001, ctx.currentTime);
gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.04);
gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.1);
osc.connect(gain).connect(master);
osc.start();
osc.stop(ctx.currentTime + 2.15);
}
// Passarinhos
function bird() {
if (!audioEngine || ctx.state === 'closed') return;
const start = ctx.currentTime;
for (let n = 0; n < 2; n++) {
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(1800 + Math.random() * 500, start + n * 0.13);
osc.frequency.exponentialRampToValueAtTime(1050 + Math.random() * 400, start + n * 0.13 + 0.11);
gain.gain.setValueAtTime(0.0001, start + n * 0.13);
gain.gain.exponentialRampToValueAtTime(0.12, start + n * 0.13 + 0.025);
gain.gain.exponentialRampToValueAtTime(0.0001, start + n * 0.13 + 0.15);
osc.connect(gain).connect(master);
osc.start(start + n * 0.13);
osc.stop(start + n * 0.13 + 0.16);
}
}
audioEngine = { ctx, master, noise, pads };
setTimeout(chime, 600);
setTimeout(bird, 2200);
audioTimers.push(setInterval(chime, 5200));
audioTimers.push(setInterval(bird, 7400));
return audioEngine;
}
function stopAudio() {
audioTimers.forEach(clearInterval);
audioTimers.length = 0;
if (audioEngine) {
audioEngine.ctx.close().catch(() => {});
audioEngine = null;
}
}
soundToggle?.addEventListener('click', async () => {
const active = soundToggle.getAttribute('aria-pressed') === 'true';
if (active) {
stopAudio();
soundToggle.setAttribute('aria-pressed', 'false');
soundToggle.setAttribute('aria-label', 'Ativar som ambiente');
soundToggle.querySelector('.sound-text').textContent = 'Som ambiente';
} else {
audioEngine = makeAudioEngine();
if (!audioEngine) {
soundToggle.querySelector('.sound-text').textContent = 'Áudio indisponível';
return;
}
await audioEngine.ctx.resume();
soundToggle.setAttribute('aria-pressed', 'true');
soundToggle.setAttribute('aria-label', 'Silenciar som ambiente');
soundToggle.querySelector('.sound-text').textContent = 'Som ligado';
}
});
volumeControl?.addEventListener('input', () => {
if (audioEngine) {
audioEngine.master.gain.setTargetAtTime((Number(volumeControl.value) / 100) * 1.4, audioEngine.ctx.currentTime, 0.08);
}
});
window.addEventListener('pagehide', stopAudio);
render();
fetch('/data/obras.json', { cache: 'no-cache' })
.then(response => {
if (!response.ok) throw new Error(Falha ao carregar obras.json: HTTP ${response.status});
return response.json();
})
.then(data => {
if (!Array.isArray(data)) throw new Error('O catálogo JSON precisa conter uma lista de obras.');
works = data;
render();
})
.catch(error => {
console.error(error);
if (works.length) render();
else app.innerHTML = 'O jardim está se arrumandoNão foi possível carregar as obras. Confira se a pasta data foi enviada junto com o site.';
});
})();
