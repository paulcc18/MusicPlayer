const $ = (id) => document.getElementById(id);
const audio = $('audio'), card = $('music-container');

const songs = [
  'hey', 'summer', 'ukulele', 'Aquél Viejo Motel', 'Benzi Box - DANGERDOOM',
  'Doomsday - MF DOOM', "Hit 'Em Up -2Pac", 'No podemos ser amigos - Alvaro Diaz', 'Otro Atardecer - Bad Bunny',
  'Quiero Morir en Tu Piel - Willie Gonzalez', 'Zamba Surreal - Guardarraya', 'Mr. Blue Sky',
  'Trueno, DJ Premier - 344', 'LA GRACIOSA - Quevedo ', 'Paranormal - Tainy, Alvaro Díaz'
].map((titulo) => ({ titulo, duracion: 0, reproducciones: 0 }));
let current = songs[2];
let contada = false;

const formato = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function pintarLista() {
  $('list').innerHTML = '';
  const texto = $('search').value.trim().toLowerCase();
  $('total').textContent = `${songs.length} canciones, ${formato(totalRecursivo(songs))} en total`;
  for (const song of songs) {
    if (!song.titulo.toLowerCase().includes(texto)) continue;
    const li = document.createElement('li');
    li.className = song === current ? 'active' : '';
    li.tabIndex = 0;
    li.textContent = `${song.titulo} · ${formato(song.duracion)} · reproducciones: ${song.reproducciones}`;
    li.onclick = () => { load(song); audio.play(); };
    li.onkeydown = (e) => { if (e.key === 'Enter') li.click(); };
    $('list').appendChild(li);
  }
}

function load(song) {
  current = song;
  contada = false;
  $('title').textContent = song.titulo;
  $('cover').src = `images/${song.titulo}.jpg`;
  audio.src = `music/${song.titulo}.mp3`;
  pintarLista();
}

function setPlaying(on) {
  card.classList.toggle('play', on);
  $('play').querySelector('i').className = on ? 'fas fa-pause' : 'fas fa-play';
}

function cambiar(paso) {
  const i = buscarIterativo(songs, current.titulo);
  load(songs[(i + paso + songs.length) % songs.length]);
  audio.play();
}

$('play').onclick = () => (audio.paused ? audio.play() : audio.pause());
$('prev').onclick = () => cambiar(-1);
$('next').onclick = () => cambiar(1);
audio.onpause = () => setPlaying(false);
audio.onplay = () => {
  setPlaying(true);
  if (!contada) { current.reproducciones++; contada = true; pintarLista(); }
};
audio.onended = () => cambiar(1);
audio.ontimeupdate = () => {
  $('progress').style.width = `${(audio.currentTime / audio.duration) * 100 || 0}%`;
  $('currTime').textContent = formato(audio.currentTime);
  $('durTime').textContent = formato(audio.duration || 0);
};
$('progress-container').onclick = function (e) {
  if (audio.duration) audio.currentTime = (e.offsetX / this.clientWidth) * audio.duration;
};

for (const boton of document.querySelectorAll('[data-sort]')) {
  boton.onclick = () => {
    bubbleSort(songs, boton.dataset.sort);
    pintarLista();
  };
}

$('search').oninput = () => pintarLista();

// Lee la duración real de cada canción
for (const song of songs) {
  const temp = new Audio(`music/${song.titulo}.mp3`);
  temp.onloadedmetadata = () => { song.duracion = temp.duration; pintarLista(); };
}


load(current);
