// Algoritmos propios: sin .sort(), .reduce() ni .find()

// Bubble Sort optimizado. Ordena el mismo arreglo (espacio O(1)).
function bubbleSort(lista, clave) {
  let comparaciones = 0, intercambios = 0;
  for (let i = 0; i < lista.length - 1; i++) {
    let swapped = false;
    // Los últimos i elementos ya están en su sitio
    for (let j = 0; j < lista.length - 1 - i; j++) {
      comparaciones++;
      if (lista[j][clave] > lista[j + 1][clave]) {
        const temp = lista[j];
        lista[j] = lista[j + 1];
        lista[j + 1] = temp;
        intercambios++;
        swapped = true;
      }
    }
    if (!swapped) break; // ya está ordenado: mejor caso O(n)
  }
  return { comparaciones, intercambios };
}

// Duración total, iterativa: O(n) tiempo, O(1) espacio
function totalIterativo(lista) {
  let total = 0;
  for (let i = 0; i < lista.length; i++) total += lista[i].duracion;
  return total;
}

// Duración total, recursiva: O(n) tiempo, O(n) pila
function totalRecursivo(lista, i = 0) {
  if (i === lista.length) return 0; // caso base
  return lista[i].duracion + totalRecursivo(lista, i + 1);
}

// Búsqueda lineal iterativa: devuelve el índice o -1
function buscarIterativo(lista, titulo) {
  for (let i = 0; i < lista.length; i++) {
    if (lista[i].titulo === titulo) return i;
  }
  return -1;
}

// Búsqueda lineal recursiva
function buscarRecursivo(lista, titulo, i = 0) {
  if (i === lista.length) return -1;
  if (lista[i].titulo === titulo) return i;
  return buscarRecursivo(lista, titulo, i + 1);
}

// Mide el tiempo de ejecución de una función
function medir(fn) {
  const inicio = performance.now();
  const resultado = fn();
  return { resultado, ms: (performance.now() - inicio).toFixed(3) };
}
