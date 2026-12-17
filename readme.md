
# 🎵 Music Player with Algorithm Analysis

Practical implementation of algorithm design and analysis fundamentals integrated into a functional web music player (HTML5, CSS3, and JavaScript).

This project replaces native language methods with custom implementations from scratch to manage playlists, compute statistics, and empirically measure computational efficiency in real time.

---

## 🎯 Academic Objectives & Implemented Topics

1. **Sorting Algorithms (****`Bubble Sort`****)**
   - **Application:** Dynamic sorting of the playback queue by track title (A–Z), duration, or play count.
   - **Implementation:** Optimized version featuring an early-exit swap flag (`swapped`) to achieve linear time complexity in the best-case scenario.
2. **Recursion vs. Iteration**
   - **Application:** Calculating total playlist duration and performing sequential track searches within the catalog.
   - **Implementation:** Dual implementation of each routine (iterative approach using `for`/`while` loops vs. recursive approach with base case and recursive step) to contrast code clarity and Call Stack memory usage.
3. **Algorithmic Complexity (Asymptotic Big-****$O$****Notation)**
   - **Application:** Live telemetry and performance metrics panel built into the UI and browser console.
   - **Implementation:** Code instrumentation with elementary operation counters (comparisons and swaps) and execution timers (`performance.now()`) to validate theoretical complexity against empirical behavior.

---

## 📊 Computational Complexity Summary

| Feature | Algorithm / Approach | Time (Best Case) | Time (Worst Case) | Auxiliary Space |
| --- | --- | --- | --- | --- |
| **Sort Playlist** | Bubble Sort (Optimized) | $O(n)$ | $O(n^2)$ | $O(1)$ |
| **Total Duration** | Iterative (`for`) | $O(n)$ | $O(n)$ | $O(1)$ |
| **Total Duration** | Recursive | $O(n)$ | $O(n)$ | $O(n)$ |
| **Track Search** | Linear (Iterative / Recursive) | $O(1)$ | $O(n)$ | $O(1)$ / $O(n)$ |

---

## 📂 Project Structure

```
├── readme.md               # Project documentation
└── music-player/
    ├── index.html          # Player interface, playlist and metrics dashboard
    ├── style.css           # Visual styling and responsive layout
    ├── script.js           # HTML5 Audio controller (Play, Pause, Next, Prev, progress bar),
    │                       # playback queue, sorting/search UI and benchmark
    ├── algoritmos.js       # Core module with custom algorithm implementations and counters
    ├── readme.md           # Original player specification
    ├── images/             # Album cover artwork (.jpg)
    └── music/              # Audio files (.mp3)
```

To run it, open `music-player/index.html` in a browser (no build step or dependencies required).

---

## 👥 Team Members

1. Paul Cumbal
2. Cristian Espinosa
3. Carlos Chiluisa
4. Gabriela Chuquimarca
