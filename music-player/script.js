const musicContainer = document.getElementById('music-container');
const playBtn = document.getElementById('play');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');

const audio = document.getElementById('audio');
const progress = document.getElementById('progress');
const progressContainer = document.getElementById('progress-container');
const title = document.getElementById('title');
const cover = document.getElementById('cover');
const currTime = document.querySelector('#currTime');
const durTime = document.querySelector('#durTime');

// Elementos de la lista, búsqueda y métricas
const playlistEl = document.getElementById('playlist');
const sortCriterio = document.getElementById('sort-criterio');
const sortDirBtn = document.getElementById('sort-dir');
const sortBtn = document.getElementById('sort-btn');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const searchStatus = document.getElementById('search-status');
const totalIterEl = document.getElementById('total-iter');
const totalRecEl = document.getElementById('total-rec');
const telemetriaBody = document.getElementById('telemetria-body');
const benchBtn = document.getElementById('bench-btn');
const benchStatus = document.getElementById('bench-status');
const benchSortBody = document.getElementById('bench-sort-body');
const benchSumBody = document.getElementById('bench-sum-body');

/* ------------------------------------------------------------------ */
/* Catálogo y cola de reproducción                                     */
/* ------------------------------------------------------------------ */

// Catálogo original (el orden de este arreglo no cambia nunca).
// duration está en segundos (leída de los .mp3).
const catalogo = [
  { id: 'hey', file: 'hey', title: 'Hey', duration: 172, plays: 0 },
  { id: 'summer', file: 'summer', title: 'Summer', duration: 217, plays: 0 },
  { id: 'ukulele', file: 'ukulele', title: 'Ukulele', duration: 146, plays: 0 },
];

// Cola de reproducción: es la que se reordena con Bubble Sort.
// Next/Prev recorren esta cola, no el catálogo.
let cola = copiarArreglo(catalogo);

// Posición actual en la cola (empieza en Ukulele, como el original)
let songIndex = 2;

// Evita contar dos veces la misma reproducción al pausar y reanudar
let reproduccionContada = false;

let ascendente = true;
let idEncontrado = null;


/* ------------------------------------------------------------------ */
/* Reproductor                                                         */
/* ------------------------------------------------------------------ */

// Update song details
function loadSong(song) {
  title.innerText = song.title;
  audio.src = `music/${song.file}.mp3`;
  cover.src = `images/${song.file}.jpg`;
  reproduccionContada = false;
  renderPlaylist();
}

// Play song
function playSong() {
  musicContainer.classList.add('play');
  playBtn.querySelector('i.fas').classList.remove('fa-play');
  playBtn.querySelector('i.fas').classList.add('fa-pause');

  if (!reproduccionContada) {
    cola[songIndex].plays++;
    reproduccionContada = true;
    renderPlaylist();
  }

  audio.play();
}

// Pause song.
function pauseSong() {
  musicContainer.classList.remove('play');
  playBtn.querySelector('i.fas').classList.add('fa-play');
  playBtn.querySelector('i.fas').classList.remove('fa-pause');

  audio.pause();
}

// Previous song
function prevSong() {
  songIndex--;

  if (songIndex < 0) {
    songIndex = cola.length - 1;
  }

  loadSong(cola[songIndex]);

  playSong();
}

// Next song
function nextSong() {
  songIndex++;

  if (songIndex > cola.length - 1) {
    songIndex = 0;
  }

  loadSong(cola[songIndex]);

  playSong();
}

// Update progress bar
function updateProgress(e) {
  const { duration, currentTime } = e.srcElement;
  const progressPercent = (currentTime / duration) * 100;
  progress.style.width = `${progressPercent}%`;
}

// Set progress bar
function setProgress(e) {
  const width = this.clientWidth;
  const clickX = e.offsetX;
  const duration = audio.duration;

  audio.currentTime = (clickX / width) * duration;
}

// Tiempo actual / duración (usa formatearDuracion de algoritmos.js)
function DurTime(e) {
  const { duration, currentTime } = e.srcElement;
  currTime.innerHTML = formatearDuracion(currentTime || 0);
  durTime.innerHTML = isNaN(duration) ? '0:00' : formatearDuracion(duration);
}

// Event listeners
playBtn.addEventListener('click', () => {
  const isPlaying = musicContainer.classList.contains('play');

  if (isPlaying) {
    pauseSong();
  } else {
    playSong();
  }
});

// Change song
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);

// Time/song update
audio.addEventListener('timeupdate', updateProgress);

// Click on progress bar
progressContainer.addEventListener('click', setProgress);

// Song ends
audio.addEventListener('ended', nextSong);

// Time of song
audio.addEventListener('timeupdate', DurTime);

/* ------------------------------------------------------------------ */
/* Lista de reproducción                                               */
/* ------------------------------------------------------------------ */

function renderPlaylist() {
  playlistEl.innerHTML = '';

  for (let i = 0; i < cola.length; i++) {
    const t = cola[i];
    const li = document.createElement('li');
    if (i === songIndex) li.classList.add('actual');
    if (t.id === idEncontrado) li.classList.add('encontrada');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'track';
    btn.addEventListener('click', () => {
      songIndex = i;
      loadSong(cola[songIndex]);
      playSong();
    });

    const nombre = document.createElement('span');
    nombre.className = 'track-title';
    nombre.textContent = t.title;

    const dur = document.createElement('span');
    dur.className = 'track-meta';
    dur.textContent = formatearDuracion(t.duration);

    const reps = document.createElement('span');
    reps.className = 'track-meta';
    reps.textContent = t.plays + (t.plays === 1 ? ' reproducción' : ' reproducciones');

    btn.appendChild(nombre);
    btn.appendChild(dur);
    btn.appendChild(reps);
    li.appendChild(btn);
    playlistEl.appendChild(li);
  }
}

/** Posición de un track en la cola, buscado por id (recorrido lineal). */
function posicionEnCola(id) {
  for (let i = 0; i < cola.length; i++) {
    if (cola[i].id === id) return i;
  }
  return -1;
}

/* ------------------------------------------------------------------ */
/* Telemetría                                                          */
/* ------------------------------------------------------------------ */

const OPERACIONES = [
  { clave: 'sort', nombre: 'Bubble Sort' },
  { clave: 'sum-iter', nombre: 'Duración total (iterativa)' },
  { clave: 'sum-rec', nombre: 'Duración total (recursiva)' },
  { clave: 'busq-iter', nombre: 'Búsqueda (iterativa)' },
  { clave: 'busq-rec', nombre: 'Búsqueda (recursiva)' },
];

function renderTelemetriaInicial() {
  telemetriaBody.innerHTML = '';
  for (let i = 0; i < OPERACIONES.length; i++) {
    const tr = document.createElement('tr');
    tr.id = 'tel-' + OPERACIONES[i].clave;
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = OPERACIONES[i].nombre;
    tr.appendChild(th);
    for (let c = 0; c < 6; c++) {
      const td = document.createElement('td');
      td.textContent = '–';
      tr.appendChild(td);
    }
    telemetriaBody.appendChild(tr);
  }
}

function formatearMs(ms) {
  return ms.toFixed(3);
}

/**
 * Escribe una fila de telemetría y la manda a la consola.
 * `esIterativa` fuerza la profundidad de pila a 1 (un solo marco de pila).
 */
function registrarTelemetria(clave, n, m, esIterativa) {
  const tr = document.getElementById('tel-' + clave);
  const celdas = tr.querySelectorAll('td');
  const profundidad = esIterativa ? 1 : m.profundidadMax;

  celdas[0].textContent = n;
  celdas[1].textContent = m.comparaciones;
  celdas[2].textContent = m.intercambios;
  celdas[3].textContent = m.llamadas;
  celdas[4].textContent = profundidad;
  celdas[5].textContent = formatearMs(m.ms);

  console.log(
    `[${clave}] n=${n} comparaciones=${m.comparaciones} intercambios=${m.intercambios}` +
      ` llamadas=${m.llamadas} profundidadPila=${profundidad} tiempo=${formatearMs(m.ms)}ms`
  );
}

/* ------------------------------------------------------------------ */
/* Duración total (iterativa y recursiva)                              */
/* ------------------------------------------------------------------ */

function actualizarTotales() {
  const mi = medir(() => duracionTotalIterativa(cola));
  const mr = medir(() => duracionTotalRecursiva(cola));

  totalIterEl.textContent = formatearDuracion(mi.resultado);
  totalRecEl.textContent = formatearDuracion(mr.resultado);

  registrarTelemetria('sum-iter', cola.length, mi, true);
  registrarTelemetria('sum-rec', cola.length, mr, false);
}

/* ------------------------------------------------------------------ */
/* Ordenar                                                             */
/* ------------------------------------------------------------------ */

sortDirBtn.addEventListener('click', () => {
  ascendente = !ascendente;
  sortDirBtn.textContent = ascendente ? 'Ascendente' : 'Descendente';
});

sortBtn.addEventListener('click', () => {
  const idActual = cola[songIndex].id;
  const criterio = sortCriterio.value;

  const m = medir(() => bubbleSort(cola, criterio, ascendente));
  cola = m.resultado;

  // La canción que suena sigue siendo la misma, solo cambia su posición.
  songIndex = posicionEnCola(idActual);

  renderPlaylist();
  registrarTelemetria('sort', cola.length, m, true);
});

/* ------------------------------------------------------------------ */
/* Buscar                                                              */
/* ------------------------------------------------------------------ */

function buscar() {
  const consulta = searchInput.value;
  if (consulta === '') {
    idEncontrado = null;
    searchStatus.textContent = 'Escribe parte de un título para buscar.';
    renderPlaylist();
    return;
  }

  const mi = medir(() => buscarIterativa(cola, consulta));
  const mr = medir(() => buscarRecursiva(cola, consulta));
  registrarTelemetria('busq-iter', cola.length, mi, true);
  registrarTelemetria('busq-rec', cola.length, mr, false);

  const pos = mi.resultado;
  if (pos === -1) {
    idEncontrado = null;
    searchStatus.textContent =
      `Sin resultados para «${consulta}» (se revisaron ${mi.comparaciones} canciones).`;
  } else {
    idEncontrado = cola[pos].id;
    searchStatus.textContent =
      `«${cola[pos].title}» está en la posición ${pos + 1} ` +
      `(${mi.comparaciones} ${mi.comparaciones === 1 ? 'comparación' : 'comparaciones'}).`;
  }
  renderPlaylist();
}

searchBtn.addEventListener('click', buscar);
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') buscar();
});

/* ------------------------------------------------------------------ */
/* Benchmark                                                           */
/* ------------------------------------------------------------------ */

const TAMANOS_SORT = [100, 500, 1000, 2000];
const ESCENARIOS = [
  { clave: 'ordenado', nombre: 'Ya ordenado (mejor caso)' },
  { clave: 'aleatorio', nombre: 'Aleatorio (caso promedio)' },
  { clave: 'inverso', nombre: 'Inverso (peor caso)' },
];
const TAMANOS_SUMA = [1000, 5000, 100000];

function fila(valores, claseUltima) {
  const tr = document.createElement('tr');
  for (let i = 0; i < valores.length; i++) {
    const td = document.createElement('td');
    td.textContent = valores[i];
    tr.appendChild(td);
  }
  if (claseUltima) tr.className = claseUltima;
  return tr;
}

function ejecutarBenchmark() {
  benchBtn.disabled = true;
  benchStatus.textContent = 'Calculando…';

  // setTimeout deja que el navegador pinte «Calculando…» antes de bloquearse.
  setTimeout(() => {
    benchSortBody.innerHTML = '';
    benchSumBody.innerHTML = '';
    const consola = [];

    // --- Bubble Sort ---
    for (let a = 0; a < TAMANOS_SORT.length; a++) {
      const n = TAMANOS_SORT[a];
      for (let b = 0; b < ESCENARIOS.length; b++) {
        const esc = ESCENARIOS[b];
        const datos = generarTracks(n, esc.clave);
        const m = medir(() => bubbleSort(datos, 'duracion', true));

        const esperado =
          esc.clave === 'ordenado'
            ? `n−1 = ${n - 1}`
            : esc.clave === 'inverso'
            ? `n(n−1)/2 = ${(n * (n - 1)) / 2}`
            : `≤ ${(n * (n - 1)) / 2}`;

        benchSortBody.appendChild(
          fila([n, esc.nombre, m.comparaciones, esperado, m.intercambios, formatearMs(m.ms)])
        );
        consola.push({ n, caso: esc.clave, comparaciones: m.comparaciones, intercambios: m.intercambios, ms: formatearMs(m.ms) });
      }
    }
    console.table(consola);

    // --- Suma: iterativa vs recursiva ---
    const consolaSuma = [];
    for (let a = 0; a < TAMANOS_SUMA.length; a++) {
      const n = TAMANOS_SUMA[a];
      const datos = generarTracks(n, 'ordenado');
      const mi = medir(() => duracionTotalIterativa(datos));
      const mr = medir(() => duracionTotalRecursiva(datos));

      const msRec = mr.desbordo ? '—' : formatearMs(mr.ms);
      const prof = mr.desbordo
        ? `Desbordamiento (RangeError) tras ${mr.profundidadMax} llamadas`
        : mr.profundidadMax;
      const resultado = mr.desbordo
        ? `Solo la iterativa terminó: ${mi.resultado}`
        : mi.resultado === mr.resultado
        ? `${mi.resultado} (coinciden)`
        : 'No coinciden';

      benchSumBody.appendChild(
        fila([n, formatearMs(mi.ms), msRec, prof, resultado], mr.desbordo ? 'overflow' : '')
      );
      consolaSuma.push({ n, iterativa_ms: formatearMs(mi.ms), recursiva_ms: msRec, profundidad: prof });
    }
    console.table(consolaSuma);

    benchStatus.textContent = 'Listo.';
    benchBtn.disabled = false;
  }, 30);
}

benchBtn.addEventListener('click', ejecutarBenchmark);

/* ------------------------------------------------------------------ */
/* Inicialización (al final, cuando todo lo anterior ya está definido) */
/* ------------------------------------------------------------------ */

renderTelemetriaInicial();
loadSong(cola[songIndex]); // también dibuja la lista
actualizarTotales();
