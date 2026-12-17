const $ = (id) => document.getElementById(id);
const audio = $('audio');
const contenedor = $('music-container');

const songs = ['hey', 'summer', 'ukulele'].map((t) => ({ titulo: t, duracion: 0, reproducciones: 0 }));
let songIndex = 2;

function loadSong(song) {
  $('title').textContent = song.titulo;
  audio.src = `music/${song.titulo}.mp3`;
  $('cover').src = `images/${song.titulo}.jpg`;
}

function setPlaying(activo) {
  contenedor.classList.toggle('play', activo);
  $('play').querySelector('i').className = activo ? 'fas fa-pause' : 'fas fa-play';
}

function playSong() {
  setPlaying(true);
  audio.play();
}

function pauseSong() {
  setPlaying(false);
  audio.pause();
}

// paso = 1 (siguiente) o -1 (anterior); el módulo hace la lista circular
function cambiar(paso) {
  songIndex = (songIndex + paso + songs.length) % songs.length;
  loadSong(songs[songIndex]);
  playSong();
}

function formato(seg) {
  if (!Number.isFinite(seg)) return '00:00';
  const m = String(Math.floor(seg / 60)).padStart(2, '0');
  const s = String(Math.floor(seg % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

function pintarLista() {
  $('lista').innerHTML = '';
  for (const s of songs) {
    const li = document.createElement('li');
    li.textContent = `${s.titulo} · ${formato(s.duracion)} · ${s.reproducciones} reproducciones`;
    $('lista').appendChild(li);
  }
  $('total').textContent =
    `Total iterativo: ${formato(totalIterativo(songs))} | recursivo: ${formato(totalRecursivo(songs))}`;
}

function ordenar(clave) {
  const actual = songs[songIndex].titulo;
  const { resultado, ms } = medir(() => bubbleSort(songs, clave));
  songIndex = buscarIterativo(songs, actual); // la canción actual cambió de posición
  $('metricas').textContent =
    `Comparaciones: ${resultado.comparaciones} | Intercambios: ${resultado.intercambios} | ${ms} ms`;
  pintarLista();
}

function buscar() {
  const texto = $('busqueda').value.trim().toLowerCase();
  const it = medir(() => buscarIterativo(songs, texto));
  const rec = medir(() => buscarRecursivo(songs, texto));
  $('metricas').textContent =
    `Iterativa: índice ${it.resultado} (${it.ms} ms) | Recursiva: índice ${rec.resultado} (${rec.ms} ms)`;
}

// Prueba con datos grandes para ver el crecimiento O(n²)
function benchmark() {
  let texto = '';
  for (const n of [1000, 2000, 4000]) {
    const datos = Array.from({ length: n }, () => ({ duracion: Math.random() }));
    const { resultado, ms } = medir(() => bubbleSort(datos, 'duracion'));
    texto += `n=${n}: ${resultado.comparaciones} comparaciones, ${ms} ms. `;
  }
  $('metricas').textContent = texto;
}

$('play').addEventListener('click', () => (audio.paused ? playSong() : pauseSong()));
$('prev').addEventListener('click', () => cambiar(-1));
$('next').addEventListener('click', () => cambiar(1));
audio.addEventListener('ended', () => cambiar(1));
audio.addEventListener('play', () => {
  if (audio.currentTime === 0) {
    songs[songIndex].reproducciones++;
    pintarLista();
  }
});
audio.addEventListener('timeupdate', () => {
  $('progress').style.width = `${(audio.currentTime / audio.duration) * 100 || 0}%`;
  $('currTime').textContent = formato(audio.currentTime);
});
audio.addEventListener('loadedmetadata', () => ($('durTime').textContent = formato(audio.duration)));
$('progress-container').addEventListener('click', function (e) {
  if (audio.duration) audio.currentTime = (e.offsetX / this.clientWidth) * audio.duration;
});

// Lee la duración real de cada archivo
for (const song of songs) {
  const a = new Audio(`music/${song.titulo}.mp3`);
  a.addEventListener('loadedmetadata', () => {
    song.duracion = a.duration;
    pintarLista();
  });
}

loadSong(songs[songIndex]);
pintarLista();
