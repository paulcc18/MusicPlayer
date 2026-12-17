<img src="https://aka-cdn.uce.edu.ec/ares/tmp/logo_load.png" width="500" alt="Logo">

# 🎵 Music Player with Algorithms

A web music player built with HTML5, CSS3 and JavaScript that applies algorithm design fundamentals. Playlist sorting and total duration use our own implementations.

Based on the [Music Player by Brad Traversy](https://github.com/bradtraversy/vanillawebprojects/tree/master/music-player). We added the playlist, sorting, search box, algorithms and a new design.

---

## ✨ Features

- Play, pause, previous, next and clickable progress bar.
- Playlist with duration and play count (play counts reset when the page reloads).
- Sort by title (A–Z), duration (shortest first) or plays (least played first).
- Search box that filters the list as you type.
- Total playlist duration.

---

## 🎯 Implemented Topics

1. **Bubble Sort:** sorts the playlist without `.sort()`. A `swapped` flag stops early when the list is already sorted.
2. **Recursion vs. iteration:** `algoritmos.js` includes both versions of total duration and linear search. The app shows the total using the recursive version and uses the iterative search to change songs. The search box uses a loop with the native `includes()` method.
3. **Big O notation:** complexity of each algorithm is summarized below.

---

## 📊 Computational Complexity

| Feature | Approach | Best Case | Worst Case | Auxiliary Space |
| --- | --- | --- | --- | --- |
| Sort playlist | Bubble Sort (optimized) | O(n) | O(n²) | O(1) |
| Total duration | Iterative | O(n) | O(n) | O(1) |
| Total duration | Recursive | O(n) | O(n) | O(n) |
| Linear search | Iterative | O(1) | O(n) | O(1) |
| Linear search | Recursive | O(1) | O(n) | O(n) |

---

## 📂 Project Structure

```text
music-player/
├── index.html       # Player and playlist
├── style.css        # Visual design
├── script.js        # Audio controls, playlist and search
├── algoritmos.js    # Bubble Sort, recursion and linear search
├── music/           # Audio files (.mp3)
└── images/          # Album covers (.jpg)
```

---

## 🚀 How to Run

Open `index.html` in a browser (internet is needed for icons and fonts).
To add a song, put `name.mp3` in `music/`, `name.jpg` in `images/`, and add `'name'` to the `songs` list in `script.js`.

---

## 👥 Team Members

1. Paul Cumbal
2. Cristian Espinosa
3. Carlos Chiluisa
4. Gabriela Chuquimarca
