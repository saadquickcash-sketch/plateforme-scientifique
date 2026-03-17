 document.addEventListener("DOMContentLoaded", () => {
    const chronoDisplay = document.getElementById('chrono-display');
    if (!chronoDisplay) return; // Sécurité vitale

    // ================= AUDIO =================
    let audioCtx = null;
    function playAlarm() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        const playNote = (freq, start, dur) => {
            const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
            osc.type = 'sine'; osc.frequency.value = freq;
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.5, start + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
            osc.connect(gain); gain.connect(audioCtx.destination);
            osc.start(start); osc.stop(start + dur);
        };
        playNote(880, now, 1.5);
        playNote(1318.51, now + 0.15, 2.0);
    }

    const pad = (n) => n.toString().padStart(2, '0');

    // ================= CHRONOMÈTRE =================
    let chStart = 0, chElapsed = 0, chRunning = false, chAnimId = null, lapCount = 0, lastLap = 0;
    const btnChStart = document.getElementById('btn-chrono-start');
    const btnChLap = document.getElementById('btn-chrono-lap');
    const btnChReset = document.getElementById('btn-chrono-reset');
    const lapsList = document.getElementById('laps-list');

    function updateChrono() {
        let ms = chElapsed, h = pad(Math.floor(ms / 3600000)), m = pad(Math.floor((ms % 3600000) / 60000)), s = pad(Math.floor((ms % 60000) / 1000)), centi = pad(Math.floor((ms % 1000) / 10));
        chronoDisplay.innerHTML = `${h === "00" ? '' : h + ':'}${m}:${s}<span class="ms">.${centi}</span>`;
    }

    function loopChrono() {
        if (!chRunning) return;
        chElapsed = Date.now() - chStart;
        updateChrono();
        chAnimId = requestAnimationFrame(loopChrono);
    }

    btnChStart.addEventListener('click', () => {
        if (chRunning) {
            chRunning = false; cancelAnimationFrame(chAnimId);
            btnChStart.textContent = "Reprendre"; btnChStart.className = "btn-time primary";
            btnChLap.style.display = "none"; btnChReset.style.display = "block";
        } else {
            chRunning = true; chStart = Date.now() - chElapsed;
            chAnimId = requestAnimationFrame(loopChrono);
            btnChStart.textContent = "Arrêter"; btnChStart.className = "btn-time danger";
            btnChLap.style.display = "block"; btnChReset.style.display = "none";
        }
    });

    btnChLap.addEventListener('click', () => {
        if (!chRunning) return;
        lapCount++;
        let diff = chElapsed - lastLap; lastLap = chElapsed;
        lapsList.innerHTML = `<div style="display:flex; justify-content:space-between; color:#888; font-family:monospace; padding:5px 0; border-bottom:1px solid #333;"><span>Tour ${pad(lapCount)}</span><span style="color:#fff;">+${Math.floor(diff/1000)}.${pad(Math.floor((diff%1000)/10))}s</span></div>` + lapsList.innerHTML;
    });

    btnChReset.addEventListener('click', () => {
        chRunning = false; cancelAnimationFrame(chAnimId);
        chElapsed = 0; lastLap = 0; lapCount = 0; updateChrono();
        btnChStart.textContent = "Démarrer"; btnChStart.className = "btn-time primary";
        lapsList.innerHTML = "";
    });

    // ================= MINUTEUR =================
    let tmrInt = null, tmrTotal = 0, tmrInit = 0, tmrRunning = false, alarmLp = null;
    const btnTmStart = document.getElementById('btn-timer-start');
    const btnTmReset = document.getElementById('btn-timer-reset');
    const tmrDisplay = document.getElementById('timer-display');
    const tmrSetup = document.getElementById('timer-setup');
    const tmrRing = document.getElementById('timer-ring');
    const circ = tmrRing.r.baseVal.value * 2 * Math.PI;

    tmrRing.style.strokeDasharray = `${circ} ${circ}`;
    function setRing(pct) { tmrRing.style.strokeDashoffset = circ - (pct / 100) * circ; }

    function updateTimer() {
        let h = Math.floor(tmrTotal / 3600), m = pad(Math.floor((tmrTotal % 3600) / 60)), s = pad(tmrTotal % 60);
        tmrDisplay.innerHTML = h > 0 ? `${pad(h)}:${m}:${s}` : `${m}:${s}`;
        if (tmrInit > 0) setRing((tmrTotal / tmrInit) * 100);
    }

    btnTmStart.addEventListener('click', () => {
        if (alarmLp) { clearInterval(alarmLp); alarmLp = null; btnTmReset.click(); return; }
        if (tmrRunning) {
            clearInterval(tmrInt); tmrRunning = false;
            btnTmStart.textContent = "Reprendre"; btnTmStart.className = "btn-time primary";
        } else {
            if (tmrTotal === 0) {
                tmrTotal = (parseInt(document.getElementById('t-hours').value||0)*3600) + (parseInt(document.getElementById('t-minutes').value||0)*60) + parseInt(document.getElementById('t-seconds').value||0);
                tmrInit = tmrTotal;
                if (tmrTotal <= 0) return;
            }
            tmrSetup.style.display = "none"; tmrDisplay.style.display = "block"; updateTimer();
            tmrInt = setInterval(() => {
                tmrTotal--; updateTimer();
                if (tmrTotal <= 0) {
                    clearInterval(tmrInt); tmrRunning = false; tmrDisplay.innerHTML = "00:00"; setRing(0);
                    btnTmStart.textContent = "Arrêter l'alarme"; btnTmStart.className = "btn-time danger";
                    playAlarm(); alarmLp = setInterval(playAlarm, 2500);
                }
            }, 1000);
            tmrRunning = true; btnTmStart.textContent = "Pause"; btnTmStart.className = "btn-time danger";
        }
    });

    btnTmReset.addEventListener('click', () => {
        clearInterval(tmrInt); if (alarmLp) clearInterval(alarmLp); alarmLp = null;
        tmrRunning = false; tmrTotal = 0; tmrInit = 0; setRing(100);
        tmrSetup.style.display = "flex"; tmrDisplay.style.display = "none";
        btnTmStart.textContent = "Démarrer"; btnTmStart.className = "btn-time primary";
    });
});