# EnchantPath 🪄⚔️

EnchantPath is a modern, blazing-fast web tool for Minecraft players. It calculates the most XP-efficient way to combine enchantments on an anvil, saving you hundreds of levels and bypassing the dreaded "Too Expensive!" limit.

Built with a custom, minimalist Minecraft-inspired UI, it runs entirely in your browser and evaluates millions of combinations in milliseconds.

## ✨ Features

- **Smart Optimizer:** Uses a custom Bitmask Dynamic Programming (DP) algorithm to find the lowest-cost combination tree instead of brute-forcing millions of inefficient permutations.
- **No UI Freezing:** All heavy lifting is done in a background Web Worker, keeping the interface smooth even with 10+ enchantments.
- **Accurate Math:** Fully simulates Minecraft's Prior Work Penalty (PWP), enchantment weights, and the 39-level anvil cap.
- **Modern UI:** Custom dropdown, interactive enchantment grid, and pixel-perfect item icons.
- **Dark/Light Mode:** A sliding toggle that respects your system preference and remembers your choice.
- **Auto-Save:** Your item and enchantment selections are saved to LocalStorage, so you won't lose progress if you refresh the page.
- **Responsive:** Works on desktop, tablet, and mobile.

## 🚀 How to Run Locally

EnchantPath uses ES Modules (`import`/`export`) and Web Workers, so it must be served through a local web server. You can't simply double-click `index.html`.

1. **Clone the repository:**

   ```bash
   git clone https://github.com/AmirmasoudAbedi/enchantpath.git
   cd enchantpath
   ```

2. **Start a local server** (use whichever you have installed):

   ```bash
   # Node.js
   npx serve .

   # Python
   python -m http.server 5500
   ```

3. **Open it in your browser:**
   Go to `http://localhost:3000` if you used `serve`, or `http://localhost:5500` if you used Python. If your server prints a different address, use that one.

> **Tip:** If you use VS Code, you can install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**.

## 🧠 How the Algorithm Works

Naively trying every possible order to combine 10 books means evaluating tens of millions of combinations, which would freeze a browser. EnchantPath avoids this with **Bitmask Dynamic Programming**:

1. Each book is assigned a bit in a binary number (e.g. `0001`, `0010`, `0100`).
2. The algorithm finds the cheapest way to combine every possible subset of books, starting with pairs, then triples, and so on.
3. Results are stored in a `dp` array. Because the anvil treats the left item (target) and right item (sacrifice) differently, both `Left + Right` and `Right + Left` are checked to find the cheapest path.

This reduces the time complexity from `O(N!)` to `O(3^N)`, finding the optimal answer in about 50 ms for 10 books.

## 📁 Project Structure

```text
enchantpath/
├── assets/
│   └── images/items/     # Drop Minecraft item .png files here
├── css/
│   ├── components.css    # UI elements (buttons, grid, solution)
│   ├── layout.css        # Page structure
│   ├── reset.css         # CSS reset
│   └── variables.css     # Colors, fonts, spacing (theme)
├── js/
│   ├── core/
│   │   ├── anvil.js      # Minecraft anvil math (PWP, XP costs)
│   │   └── optimizer.js  # Bitmask DP algorithm
│   ├── ui/               # UI rendering logic
│   ├── worker/           # Web Worker for background calculations
│   ├── main.js           # App entry point
│   └── data.js           # Enchantment and item metadata
└── index.html
```

## 🛠️ Tech Stack

- **HTML5 / CSS3** (custom properties, Flexbox, CSS Grid)
- **Vanilla JavaScript** (ES6+ modules, Web Workers, LocalStorage)
- [**Feather Icons**](https://feathericons.com/) for minimalist SVG icons
- [**Google Fonts**](https://fonts.google.com/): Pixelify Sans for the Minecraft feel, Inter for readability

## 🙏 Acknowledgments

- Inspiration and data structure logic from [iamcal/enchant-order](https://github.com/iamcal/enchant-order).
- Item textures belong to Mojang. This project is not affiliated with or endorsed by Mojang Studios.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
