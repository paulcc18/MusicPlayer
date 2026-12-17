/*
 * algoritmos.js
 * Implementaciones propias (sin Array.sort, reduce, find, indexOf, etc.)
 * con contadores de operaciones elementales para validar la complejidad
 * teórica contra el comportamiento empírico.
 *
 * Cada track tiene la forma: { id, file, title, duration (segundos), plays }
 */

/* ------------------------------------------------------------------ */
/* Contadores de operaciones elementales                               */
/* ------------------------------------------------------------------ */

const contadores = {
  comparaciones: 0,
  intercambios: 0,
  llamadas: 0, // llamadas recursivas realizadas
  profundidadMax: 0, // profundidad máxima alcanzada en la pila de llamadas
};

function reiniciarContadores() {
  contadores.comparaciones = 0;
  contadores.intercambios = 0;
  contadores.llamadas = 0;
  contadores.profundidadMax = 0;
}

/**
 * Ejecuta fn() con los contadores en cero y la mide con performance.now().
 * Devuelve { resultado, ms, ...copia de los contadores }.
 * Si fn lanza RangeError (desbordamiento de pila) se devuelve desbordo: true.
 */
function medir(fn) {
  reiniciarContadores();
  const inicio = performance.now();
  let resultado;
  let desbordo = false;
  try {
    resultado = fn();
  } catch (e) {
    if (e instanceof RangeError) {
      desbordo = true;
    } else {
      throw e;
    }
  }
  const ms = performance.now() - inicio;
  return {
    resultado,
    ms,
    desbordo,
    comparaciones: contadores.comparaciones,
    intercambios: contadores.intercambios,
    llamadas: contadores.llamadas,
    profundidadMax: contadores.profundidadMax,
  };
}

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

/** Copia un arreglo con un for (sin slice ni spread). O(n). */
function copiarArreglo(arr) {
  const copia = [];
  for (let i = 0; i < arr.length; i++) {
    copia[i] = arr[i];
  }
  return copia;
}

/** Convierte a minúsculas (ASCII) usando códigos de caracter. O(len). */
function aMinusculas(texto) {
  let salida = '';
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    salida += c >= 65 && c <= 90 ? String.fromCharCode(c + 32) : texto[i];
  }
  return salida;
}

/**
 * Compara dos cadenas sin distinguir mayúsculas.
 * Devuelve <0 si a<b, 0 si son iguales, >0 si a>b.
 */
function compararTexto(a, b) {
  const x = aMinusculas(a);
  const y = aMinusculas(b);
  const limite = x.length < y.length ? x.length : y.length;
  for (let i = 0; i < limite; i++) {
    const diff = x.charCodeAt(i) - y.charCodeAt(i);
    if (diff !== 0) return diff;
  }
  return x.length - y.length;
}

/** Formatea segundos como mm:ss (o h:mm:ss si pasa de una hora). */
function formatearDuracion(segundos) {
  const total = Math.floor(segundos);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = s < 10 ? '0' + s : '' + s;
  if (h > 0) {
    const mm = m < 10 ? '0' + m : '' + m;
    return h + ':' + mm + ':' + ss;
  }
  return m + ':' + ss;
}

/* ------------------------------------------------------------------ */
/* 1. Bubble Sort optimizado                                           */
/* ------------------------------------------------------------------ */

/**
 * Criterios de ordenamiento. Cada uno devuelve >0 si a debe ir DESPUÉS de b
 * en orden ascendente.
 */
const criterios = {
  titulo: (a, b) => compararTexto(a.title, b.title),
  duracion: (a, b) => a.duration - b.duration,
  reproducciones: (a, b) => a.plays - b.plays,
};

/**
 * Bubble Sort con salida anticipada (bandera `huboIntercambio`).
 *
 * - No modifica el arreglo original: trabaja sobre una copia.
 * - Es estable: solo intercambia cuando la comparación es estrictamente > 0.
 * - Cada pasada deja el mayor elemento restante en su posición final, por eso
 *   el recorrido interno se acorta en cada vuelta (n-1-i).
 *
 * Tiempo:  mejor caso O(n) (ya ordenado), peor caso O(n^2).
 * Espacio: O(1) auxiliar (más la copia de O(n) que se devuelve).
 */
function bubbleSort(tracks, criterio, ascendente) {
  if (ascendente === undefined) ascendente = true;
  const comparar = criterios[criterio];
  const arr = copiarArreglo(tracks);
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    let huboIntercambio = false;

    for (let j = 0; j < n - 1 - i; j++) {
      contadores.comparaciones++;
      const diff = comparar(arr[j], arr[j + 1]);
      const fueraDeOrden = ascendente ? diff > 0 : diff < 0;

      if (fueraDeOrden) {
        const tmp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = tmp;
        contadores.intercambios++;
        huboIntercambio = true;
      }
    }

    // Si en una pasada completa no se intercambió nada, ya está ordenado.
    if (!huboIntercambio) break;
  }

  return arr;
}

/* ------------------------------------------------------------------ */
/* 2. Duración total: iterativo vs recursivo                           */
/* ------------------------------------------------------------------ */

/** Iterativo: un solo marco de pila. Tiempo O(n), espacio O(1). */
function duracionTotalIterativa(tracks) {
  let total = 0;
  for (let i = 0; i < tracks.length; i++) {
    total += tracks[i].duration;
  }
  return total;
}

/**
 * Recursivo: caso base = índice fuera del arreglo (suma 0).
 * Paso recursivo = duración del track i + suma del resto.
 * Tiempo O(n), espacio O(n) por los n marcos en la pila de llamadas.
 */
function duracionTotalRecursiva(tracks, i, profundidad) {
  if (i === undefined) i = 0;
  if (profundidad === undefined) profundidad = 1;

  contadores.llamadas++;
  if (profundidad > contadores.profundidadMax) {
    contadores.profundidadMax = profundidad;
  }

  if (i >= tracks.length) return 0; // caso base
  return (
    tracks[i].duration + duracionTotalRecursiva(tracks, i + 1, profundidad + 1)
  );
}

/* ------------------------------------------------------------------ */
/* 3. Búsqueda secuencial: iterativa vs recursiva                      */
/* ------------------------------------------------------------------ */

/** Devuelve true si `texto` contiene `fragmento` (sin distinguir mayúsculas). */
function contiene(texto, fragmento) {
  const t = aMinusculas(texto);
  const f = aMinusculas(fragmento);
  if (f.length === 0) return true;

  for (let i = 0; i <= t.length - f.length; i++) {
    let coincide = true;
    for (let k = 0; k < f.length; k++) {
      if (t[i + k] !== f[k]) {
        coincide = false;
        break;
      }
    }
    if (coincide) return true;
  }
  return false;
}

/**
 * Búsqueda lineal iterativa por título (coincidencia parcial).
 * Devuelve el índice del primer track que coincide, o -1.
 * Mejor caso O(1) (está primero), peor caso O(n). Espacio O(1).
 */
function buscarIterativa(tracks, consulta) {
  for (let i = 0; i < tracks.length; i++) {
    contadores.comparaciones++;
    if (contiene(tracks[i].title, consulta)) return i;
  }
  return -1;
}

/**
 * Búsqueda lineal recursiva por título.
 * Caso base 1: fin del arreglo -> -1. Caso base 2: encontrado -> i.
 * Mejor caso O(1), peor caso O(n). Espacio O(n) en el peor caso (pila).
 */
function buscarRecursiva(tracks, consulta, i, profundidad) {
  if (i === undefined) i = 0;
  if (profundidad === undefined) profundidad = 1;

  contadores.llamadas++;
  if (profundidad > contadores.profundidadMax) {
    contadores.profundidadMax = profundidad;
  }

  if (i >= tracks.length) return -1; // caso base: no se encontró
  contadores.comparaciones++;
  if (contiene(tracks[i].title, consulta)) return i; // caso base: encontrado
  return buscarRecursiva(tracks, consulta, i + 1, profundidad + 1);
}

/* ------------------------------------------------------------------ */
/* Datos sintéticos para el benchmark                                  */
/* ------------------------------------------------------------------ */

/**
 * Genera n tracks sintéticos en tres escenarios:
 *  - 'ordenado':  ya ordenado por duración   -> mejor caso de Bubble Sort
 *  - 'inverso':   orden descendente           -> peor caso de Bubble Sort
 *  - 'aleatorio': orden aleatorio             -> caso promedio
 */
function generarTracks(n, escenario) {
  const tracks = [];
  for (let i = 0; i < n; i++) {
    let duracion;
    if (escenario === 'ordenado') duracion = i + 1;
    else if (escenario === 'inverso') duracion = n - i;
    else duracion = 1 + Math.floor(Math.random() * 100000);

    tracks[i] = {
      id: 'sint-' + i,
      file: '',
      title: 'Track ' + i,
      duration: duracion,
      plays: 0,
    };
  }
  return tracks;
}

/* Exportación opcional para pruebas en Node (no afecta al navegador). */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    contadores,
    reiniciarContadores,
    medir,
    bubbleSort,
    duracionTotalIterativa,
    duracionTotalRecursiva,
    buscarIterativa,
    buscarRecursiva,
    generarTracks,
    formatearDuracion,
    compararTexto,
  };
}
