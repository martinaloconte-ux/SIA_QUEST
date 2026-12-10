const CODES = ["8462", "0030", "TUTELA", "0125", "E4"];
const clues = [
    ["MISSIONE 01 · SISTEMA COMPROMESSO", "Qui le macchine elaborano informazioni, le tastiere diventano strumenti e le idee si trasformano in istruzioni."],
    ["MISSIONE 02 · BILANCIO MISTERIOSO", "Qui nascono immagini, colori e progetti. La creatività incontra la tecnologia e ogni dettaglio ha la sua importanza."],
    ["MISSIONE 03 · DATI SCOMPARSI", "Qui le parole viaggiano, le voci si ascoltano e le lingue aprono finestre sul mondo."],
    ["MISSIONE 04 · ARCHIVIO AZIENDALE", "Non sono un'aula e non sono una destinazione. Collego tanti luoghi, vedo passare tutti, ma nessuno si ferma a lungo."],
    ["MISSIONE 05 · ALGORITMO IMPAZZITO", "Qui non servono mouse e tastiera: servono movimento, equilibrio e spirito di squadra."]
];
const key = "siaquest_" + location.pathname;

function load() {
    try {
        return JSON.parse(localStorage.getItem(key) || "{}");
    } catch (e) {
        return {};
    }
}

let saved = load();

let team = "";
let started = false;
let penalties = saved.penalties || 0;
let usedHints = saved.usedHints || [];
let justWon = false;   // true solo nel momento in cui si completa l'ultima missione
let justDone = -1;     // ultima missione completata (per l'animazione della scheda)
const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

function persist() { localStorage.setItem(key, JSON.stringify(saved)) }
function startGame() { team = document.getElementById("team").value.trim(); if (!team) { alert("Inserite il nome della squadra."); return } started = true; saved.team = team; saved.start = Date.now(); saved.done = saved.done || []; persist(); render() }
function render() {
    const app = document.getElementById("app");
    if (!saved.start) { app.innerHTML = `<section class="panel"><h1>IL MISTERO DELL'ARCHIVIO PERDUTO</h1><p>Il sistema informatico della scuola è stato compromesso. Cinque settori hanno perso i propri dati: recuperate i codici e ripristinate l'archivio centrale.</p><label>Nome squadra</label><input id="team" maxlength="24" placeholder="Es. Cyber Team"><button onclick="startGame()">AVVIA LA MISSIONE</button><p class="muted small">Avrete 30 minuti. Cercate i QR code seguendo gli indizi e risolvete le cinque prove in qualsiasi ordine.</p></section>`; return }
    team = saved.team; let done = saved.done || [];
    // il tempo si ferma quando la squadra completa l'ultima missione
    let elapsed = Math.floor(((saved.end || Date.now()) - saved.start) / 1000); let mins = String(Math.floor(elapsed / 60)).padStart(2, "0"), secs = String(elapsed % 60).padStart(2, "0");
    const win = justWon, popped = justDone; justWon = false; justDone = -1;
    app.innerHTML = `<section class="panel"><div class="row"><div><h1>MISSION CONTROL</h1><p class="muted">Squadra: <b>${escapeHtml(team)}</b></p></div><div style="text-align:right"><div class="tag">TEMPO TRASCORSO</div><div class="code">${mins}:${secs}</div></div></div><div class="notice">Recuperate i cinque codici. Le missioni possono essere completate in qualsiasi ordine.</div><div class="grid">${clues.map((m, i) => `<article class="mission ${done.includes(i) ? "completed" : ""} ${i === popped ? "pop" : ""} ${win ? "wave" : ""}" style="${win ? "animation-delay:" + (i * 0.15) + "s" : ""}"><h3>${m[0]}</h3><p>${m[1]}</p><label>Codice recuperato</label><input id="code${i}" placeholder="Inserisci codice" ${done.includes(i) ? "disabled" : ""}><button ${done.includes(i) ? "disabled" : ""} onclick="checkCode(${i})">${done.includes(i) ? "COMPLETATA" : "VERIFICA CODICE"}</button><p>${done.includes(i) ? '<span class="status">✓ DATI RIPRISTINATI</span>' : '<span class="muted">In attesa del codice</span>'}</p></article>`).join("")}</div><p class="muted small">Missioni completate: ${done.length}/5 · Suggerimenti usati: ${penalties}</p><button class="secondary" onclick="showHints()">RICHIEDI UN SUGGERIMENTO</button> <button class="secondary" onclick="resetGame()">NUOVA SQUADRA / RESET</button></section>${done.length === 5 ? finish(elapsed, win) : ""}`;
    if (win) {
        celebrate();
        const v = document.querySelector(".victory");
        if (v && v.scrollIntoView) v.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
    }
    const sc = document.getElementById("score");
    if (sc && win && !reduceMotion()) countUp(sc, Number(sc.dataset.score));
}
function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])) }
function checkCode(i) {
    let v = document.getElementById("code" + i).value.trim().toUpperCase();
    if (v === CODES[i]) {
        saved.done = saved.done || [];
        if (!saved.done.includes(i)) {
            saved.done.push(i); justDone = i;
            if (saved.done.length === 5 && !saved.end) { saved.end = Date.now(); justWon = true; }
        }
        persist(); render()
    } else { alert("Codice non corretto. Controllate la soluzione della prova.") }
}
function showHints() { let i = prompt("Per quale missione vuoi un suggerimento? Inserisci un numero da 1 a 5."); i = Number(i) - 1; if (i < 0 || i > 4 || !Number.isInteger(i)) return; let hints = ["Abbinate ogni strumento alla sua funzione: non cercate coppie di parole uguali.", "Prima distinguete ciò che entra da ciò che esce. Poi calcolate il risultato.", "Partite dalle definizioni più lunghe: le parole aiutano a controllare le altre.", "Applicate entrambi i filtri prima di confrontare gli importi.", "Ricostruite l'ordine delle istruzioni prima di muovere il robot."]; if (!usedHints.includes(i)) { usedHints.push(i); penalties++; saved.penalties = penalties; saved.usedHints = usedHints; persist(); } alert(hints[i] + " (penalità: -20 punti)") }

function finish(elapsed, animate) {
    let bonus = elapsed <= 1800 ? 50 : 0; let score = 500 - 20 * penalties + bonus;
    const rank = score >= 520 ? ["🏆", "Hacker leggendari"] : score >= 450 ? ["🥇", "Squadra d'élite"] : score >= 350 ? ["🥈", "Ottimi detective"] : ["🥉", "Archivisti coraggiosi"];
    const stars = score >= 520 ? 3 : score >= 400 ? 2 : 1;
    return `<section class="panel victory"><div class="trophy">${rank[0]}</div><h1 class="status glow">ARCHIVIO RIPRISTINATO!</h1><p class="rankname">${rank[1]}</p><div class="stars">${[1, 2, 3].map(n => `<span class="${n <= stars ? "on" : "off"}" style="animation-delay:${0.6 + n * 0.25}s">★</span>`).join("")}</div><p>Complimenti, ${escapeHtml(team)}. Avete recuperato tutti i dati.</p><p>Tempo: <b>${Math.floor(elapsed / 60)} min ${elapsed % 60} sec</b></p><p>Punteggio: <span class="code" id="score" data-score="${score}">${animate && !reduceMotion() ? 0 : score}</span> / 550</p><p class="muted">Calcolo: 100 punti per missione, -20 per ogni suggerimento, +50 bonus se completate entro 30 minuti.</p><button class="secondary" onclick="celebrate()">🎉 FESTEGGIA ANCORA</button></section>`
}

// Il punteggio sale da 0 al valore finale
function countUp(el, target) {
    const t0 = performance.now(), dur = 1800;
    (function f(t) {
        const k = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(f);
    })(t0);
}

// Pioggia di coriandoli a schermo intero (dura circa 5 secondi)
function celebrate() {
    if (reduceMotion() || document.getElementById("confetti")) return;
    const cv = document.createElement("canvas"); cv.id = "confetti";
    const ctx = cv.getContext && cv.getContext("2d");
    if (!ctx) return;
    document.body.appendChild(cv);
    const W = cv.width = innerWidth, H = cv.height = innerHeight;
    const colors = ["#25d9ff", "#72f5b5", "#ffd166", "#ff647c", "#ffffff"];
    const ps = Array.from({ length: 170 }, () => ({ x: Math.random() * W, y: -20 - Math.random() * H * 0.6, w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, vx: -2 + Math.random() * 4, vy: 2 + Math.random() * 4, rot: Math.random() * 6, vr: -0.2 + Math.random() * 0.4, c: colors[Math.floor(Math.random() * colors.length)] }));
    const t0 = performance.now();
    (function frame(t) {
        const age = t - t0;
        ctx.clearRect(0, 0, W, H);
        ps.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.rot += p.vr;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.globalAlpha = age > 4000 ? Math.max(0, 1 - (age - 4000) / 1000) : 1;
            ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
        });
        if (age < 5000) requestAnimationFrame(frame); else cv.remove();
    })(t0);
}

function resetGame() { if (confirm("Cancellare i progressi su questo computer?")) { localStorage.removeItem(key); saved = {}; penalties = 0; usedHints = []; justWon = false; justDone = -1; render() } }
render();
setInterval(() => { if (saved.start && (saved.done || []).length < 5) { const el = document.querySelector(".code"); if (el && el.parentElement && el.parentElement.textContent.includes("TEMPO TRASCORSO")) { const t = Math.floor((Date.now() - saved.start) / 1000); el.textContent = String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); } } }, 1000);