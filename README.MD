# Advanced Calculator

A scientific calculator in plain HTML, CSS and JavaScript. No build step or dependencies.

## Setup
Put `index.html`, `style.css` and `script.js` in one folder, then open `index.html` in a current browser.

## Features
- Arithmetic, powers, roots, logs, trigonometry (degrees), π and e
- Memory keys, saved history (last 50), light and dark themes

<details>
<summary><b>Keyboard shortcuts</b></summary>

| Key | Action |
|---|---|
| `0-9 . + - * / ^ ( )` | Type |
| `p`, `e`, `%` | π, e, divide by 100 |
| `Enter` or `=` | Calculate |
| `Backspace`, `Esc` | Delete, clear |
</details>

<details>
<summary><b>Examples</b></summary>

| Input | Result |
|---|---|
| `sin(30)` | 0.5 |
| `2^3^2` | 512 |
| `200×10%` | 20 |
| `√(16)+2` | 6 |
</details>

## Manual test checklist
- [ ] The examples above give the listed results
- [ ] `1÷0` and `tan(90)` show Error
- [ ] History and theme survive a reload
- [ ] Every button is reachable with Tab