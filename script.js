const mundo = document.getElementById('mundo');
const contenedorPopups = document.getElementById('contenedor-popups');
const totalMarcos = 10; 
const distanciaZ = 600;
const profundidadTotal = totalMarcos * distanciaZ;

let baseVideos = [
    { url: 'videos/julio2005_236.mp4', usos: 0 },
    { url: 'videos/julio2005-188.mp4', usos: 0 },
    { url: 'videos/20060205-087.mp4', usos: 0 },
    { url: 'WhatsApp Video 2026-02-18 at 17.47.50.mp4', usos: 0 },
    { url: 'videos/Diegopatinando.mp4', usos: 0 },
    { url: 'videos/VIDEO-2026-02-18-17-29-18.mp4', usos: 0 } // Nuevo video añadido
];

const frasesTextos = ["¿Es esto un recuerdo?", "Te quiero papi", "aquel lugar, era mi lugar favorito", "aún tengo sueños", "sigo soñando despierto", "¿Quién eras?", "a donde voy", "quisiera regresar al pasado"];
const modosBlending = ['screen', 'exclusion', 'difference', 'lighten', 'color-dodge', 'overlay', 'plus-lighter'];
const escalaMusical = [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00, 523.25];

let avanceAutomatico = 0;
let scrollManual = -6000; 
let escalaIntro = 0.01;
let introFinalizada = false;
let tiempo = 0;
let marcos = [];
let frasesObjetos = [];
let contadorVentanas = 0;
let audioCtx;

function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function tocarNota(f, v=0.05, t='triangle', d=5) {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = t; 
    osc.frequency.setValueAtTime(f, audioCtx.currentTime);
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(v, audioCtx.currentTime + 0.1); 
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + d); 
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + d + 0.1);
}

function obtenerRecuerdoMenosUsado(lista) {
    lista.sort((a, b) => a.usos - b.usos);
    const minUsos = lista[0].usos;
    const candidatos = lista.filter(r => r.usos === minUsos);
    const elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
    elegido.usos++;
    return elegido.url;
}

function crearTunel() {
    mundo.innerHTML = ""; marcos = [];
    for (let i = 0; i < totalMarcos; i++) {
        const marco = document.createElement('div');
        marco.className = 'marco';
        const dir = (i % 2 === 0) ? 1 : -1;
        ['techo', 'suelo', 'izq', 'der'].forEach(lado => {
            const cara = document.createElement('div');
            cara.className = `cara ${lado}`;
            for (let c = 0; c < 9; c++) {
                const celda = document.createElement('div');
                celda.className = 'celda';
                if (Math.random() > .9) {
                    const urlVideo = obtenerRecuerdoMenosUsado(baseVideos);
                    const vid = document.createElement('video');
                    vid.src = urlVideo; vid.autoplay = true; vid.loop = true; vid.muted = true; vid.className = 'video-celda';
                    celda.appendChild(vid);
                    // Todos los videos son clickeables
                    celda.onmousedown = (e) => { e.stopPropagation(); crearPopup(urlVideo, true); };
                } else {
                    celda.onmousedown = (e) => {
                        e.stopPropagation();
                        tocarNota(escalaMusical[Math.floor(Math.random() * escalaMusical.length)], 0.08, 'sine', 1.5);
                    };
                }
                cara.appendChild(celda);
            }
            marco.appendChild(cara);
        });
        mundo.appendChild(marco);
        marcos.push({ el: marco, zBase: i * -distanciaZ, dir: dir });
    }
}

function obtenerPosPeriferica() {
    const w = window.innerWidth, h = window.innerHeight;
    const pw = 340, ph = 280; 
    const zonas = ['top', 'bottom', 'left', 'right'];
    const zona = zonas[Math.floor(Math.random() * zonas.length)];
    let x, y;
    if (zona === 'top') { x = Math.random() * (w - pw); y = Math.random() * (h * 0.15); }
    else if (zona === 'bottom') { x = Math.random() * (w - pw); y = (h * 0.85) - Math.random() * (h * 0.15); }
    else if (zona === 'left') { x = Math.random() * (w * 0.15); y = Math.random() * (h - ph); }
    else { x = (w * 0.85) - Math.random() * (w * 0.15); y = Math.random() * (h - ph); }
    return { x, y };
}

function crearPopup(url, esVideo) {
    contadorVentanas++;
    if (contadorVentanas >= 15) { dispararGiro(); return; }
    const win = document.createElement('div');
    win.className = 'popup-ventana';
    win.style.mixBlendMode = modosBlending[Math.floor(Math.random() * modosBlending.length)];
    const pos = obtenerPosPeriferica();
    win.style.left = pos.x + "px"; win.style.top = pos.y + "px";
    win.innerHTML = `<div class="popup-header"><button class="btn-cerrar">✕</button></div>
                     ${esVideo ? `<video src="${url}" autoplay loop muted playsinline style="width:100%"></video>` : `<img src="${url}" style="width:100%">`}`;
    
    const nota = escalaMusical[Math.floor(Math.random() * escalaMusical.length)];
    const ritmo = [3000, 4500, 6000][Math.floor(Math.random() * 3)];
    tocarNota(nota, 0.05, 'triangle', 5);
    
    const loopMusical = setInterval(() => {
        tocarNota(nota, 0.05, 'triangle', 5);
        win.style.transform = "scale(1.02)";
        setTimeout(() => win.style.transform = "scale(1)", 200);
    }, ritmo);

    win.querySelector('.btn-cerrar').onclick = (e) => {
        e.stopPropagation(); clearInterval(loopMusical); win.remove(); contadorVentanas--;
    };
    contenedorPopups.appendChild(win);
    habilitarArrastre(win);
}

function crearFrases() {
    frasesTextos.forEach((texto, i) => {
        const span = document.createElement('span');
        span.className = 'frase-onirica';
        span.innerText = texto;
        mundo.appendChild(span);
        frasesObjetos.push({
            el: span, x: (Math.random() - 0.5) * 1200, y: (Math.random() - 0.5) * 800,
            zBase: i * -(profundidadTotal / frasesTextos.length)
        });
    });
}

const modReal = (n, m) => ((n % m) + m) % m;

function animar() {
    if (!introFinalizada) {
        scrollManual += 120; escalaIntro += 0.02; 
        if (escalaIntro >= 1) escalaIntro = 1;
        if (scrollManual >= 0) { scrollManual = 0; introFinalizada = true; }
        const g = document.getElementById('guia-z');
        if(g && escalaIntro > 0.5) g.style.opacity = "1";
        mundo.style.transform = `scale(${escalaIntro})`;
    } else { mundo.style.transform = `scale(1)`; }

    avanceAutomatico += 3.5; tiempo += 0.008;
    let desplaza = avanceAutomatico + scrollManual;

    marcos.forEach(m => {
        let zPos = modReal(m.zBase + desplaza + 600, profundidadTotal) - (profundidadTotal - 600);
        m.el.style.transform = `translate3d(0, 0, ${zPos}px) rotateZ(${tiempo * 4 * m.dir}deg)`;
    });
    frasesObjetos.forEach(f => {
        let zPos = modReal(f.zBase + desplaza + 600, profundidadTotal) - (profundidadTotal - 600);
        f.el.style.opacity = Math.max(0, 1 - Math.abs(zPos / 1500));
        f.el.style.transform = `translate3d(${f.x}px, ${f.y}px, ${zPos}px)`;
    });
    requestAnimationFrame(animar);
}

function dispararGiro() {
    const pantalla = document.getElementById('pantalla-blanca');
    const textoEl = document.getElementById('texto-typeado');
    pantalla.style.display = 'flex';
    let index = 0; const mensaje = "MEMORIA LLENA..\nREGRESA\nAL           PRESENTE";
    function tipear() {
        if (index < mensaje.length) { textoEl.innerHTML += mensaje.charAt(index); index++; setTimeout(tipear, 40); }
        else { document.getElementById('btn-cerrar-final').style.opacity = "1"; }
    }
    tipear();
    document.getElementById('btn-cerrar-final').onclick = () => location.reload();
}

function habilitarArrastre(v) {
    const h = v.querySelector('.popup-header');
    h.onmousedown = (e) => {
        let x = e.clientX - v.offsetLeft, y = e.clientY - v.offsetTop;
        document.onmousemove = (ev) => { v.style.left = (ev.clientX - x) + "px"; v.style.top = (ev.clientY - y) + "px"; };
        document.onmouseup = () => { document.onmousemove = null; };
    };
}

window.onwheel = (e) => { 
    if(introFinalizada) scrollManual += e.deltaY * 0.8; 
    const g = document.getElementById('guia-z'); if(g) g.style.opacity = "0";
};

document.getElementById('upload-input').onchange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    const nuevosRecuerdos = files.map(file => ({ url: URL.createObjectURL(file), type: file.type, usos: 0 }));
    const todasLasCeldas = Array.from(document.querySelectorAll('.celda'));
    for (let i = 0; i < Math.min(todasLasCeldas.length, files.length * 3); i++) {
        const urlElegida = obtenerRecuerdoMenosUsado(nuevosRecuerdos);
        const celdaAzar = todasLasCeldas[Math.floor(Math.random() * todasLasCeldas.length)];
        const esVideo = nuevosRecuerdos.find(r => r.url === urlElegida).type.includes('video');
        celdaAzar.innerHTML = "";
        const el = document.createElement(esVideo ? 'video' : 'img');
        el.src = urlElegida; el.className = esVideo ? 'video-celda' : 'img-celda';
        if (esVideo) { el.autoplay = true; el.loop = true; el.muted = true; }
        celdaAzar.appendChild(el);
        celdaAzar.onmousedown = (ev) => { ev.stopPropagation(); crearPopup(urlElegida, esVideo); };
    }
};

document.addEventListener('mousedown', initAudio, { once: true });
crearTunel();
crearFrases();
animar();