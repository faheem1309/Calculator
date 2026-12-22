"use strict";

const $ = (id) => document.getElementById(id);
const HISTORY_KEY = "calc-history";
const THEME_KEY = "calc-theme";
const OPERATORS = { add: "+", subtract: "-", multiply: "*", divide: "/", pow: "^" };
const TOKENS = { open: "(", close: ")", pi: "π", e: "e",
  sin: "sin(", cos: "cos(", tan: "tan(", sqrt: "sqrt(", log: "log(", ln: "ln(" };

const rad = (d) => d * Math.PI / 180;
const snap = (n) => Math.abs(n) < 1e-12 ? 0 : n;
const FUNCTIONS = {
  sin: (d) => snap(Math.sin(rad(d))),
  cos: (d) => snap(Math.cos(rad(d))),
  tan: (d) => snap(Math.cos(rad(d))) === 0 ? NaN : snap(Math.tan(rad(d))),
  sqrt: Math.sqrt, log: Math.log10, ln: Math.log,
};

let expr = "";
let answer = null; // set only straight after a successful "="
let message = "";
let memory = 0;
let entries = loadHistory();

// Safe recursive-descent parser: no eval, no Function
function evaluate(source) {
  const t = source.match(/(?:\d+\.?\d*|\.\d+)(?:E[+-]?\d+)?|sqrt|sin|cos|tan|log|ln|\S/g) || [];
  let i = 0;
  const eat = (x) => t[i] === x && ++i > 0;

  function sum() {
    let v = product();
    while (t[i] === "+" || t[i] === "-") v = t[i++] === "+" ? v + product() : v - product();
    return v;
  }
  function product() {
    let v = unary();
    for (;;) {
      if (eat("*")) v *= unary();
      else if (eat("/")) v /= unary();
      else if (/^(\(|π|e|sin|cos|tan|sqrt|log|ln)$/.test(t[i])) v *= unary(); // 2π, 3(4)
      else return v;
    }
  }
  function unary() {
    if (eat("-")) return -unary();
    if (eat("+")) return unary();
    const base = primary();
    return eat("^") ? base ** unary() : base;
  }
  function group() {
    const v = sum();
    if (!eat(")") && i < t.length) throw new Error("Syntax");
    return v; // missing ")" at the very end is allowed
  }
  function primary() {
    const x = t[i++];
    if (x === "(") return group();
    if (x === "π") return Math.PI;
    if (x === "e") return Math.E;
    if (Object.hasOwn(FUNCTIONS, x) && eat("(")) return FUNCTIONS[x](group());
    if (/^\.?\d/.test(x)) return Number(x);
    throw new Error("Syntax");
  }

  const value = sum();
  if (i < t.length || !Number.isFinite(value)) throw new Error("Math");
  return value;
}

// "E" keeps exponents distinct from the constant e
const format = (n) => String(Number(n.toPrecision(14))).replace("e", "E");
const operand = (s) => s.startsWith("-") ? `(${s})` : s;
const pretty = (s) => s.replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−");

function toggleSign(s) {
  if (s.startsWith("-(") && s.endsWith(")")) {
    let depth = 0;
    let i = 1;
    for (; i < s.length; i++) {
      if (s[i] === "(") depth++;
      if (s[i] === ")" && --depth === 0) break;
    }
    if (i === s.length - 1) return s.slice(2, -1);
  }
  return s ? `-(${s})` : "-";
}

function append(token) {
  const isOperator = "+-*/^".includes(token);
  if (answer !== null) expr = isOperator || token === "/100" ? operand(answer) : "";
  answer = null;
  if (expr.length + token.length > 200) return;

  if (isOperator) {
    if (!expr || expr.endsWith("(")) { if (token !== "-") return; }
    else if (!(token === "-" && /[*/^]$/.test(expr))) expr = expr.replace(/[+\-*/^]+$/, "");
    if (!expr && token !== "-") return;
  }
  if (token === "/100" && !/[\d.)πe]$/.test(expr)) return;
  if (token === ".") {
    if (/\.\d*$/.test(expr)) return;
    if (!/\d$/.test(expr)) token = "0.";
  }
  expr += token;
}

function handle(action) {
  message = "";
  if (action in OPERATORS) append(OPERATORS[action]);
  else if (action in TOKENS) append(TOKENS[action]);
  else if (action === "decimal") append(".");
  else if (action === "percent") append("/100");
  else if (action === "clear") { expr = ""; answer = null; }
  else if (action === "delete") { expr = expr.replace(/((sqrt|sin|cos|tan|log|ln)\(|.)$/, ""); answer = null; }
  else if (action === "sign") { expr = toggleSign(answer ?? expr); answer = null; }
  else if (action === "mc") memory = 0;
  else if (action === "mr") append(operand(format(memory)));
  else if (["equals", "mplus", "mminus"].includes(action) && expr) {
    try {
      const value = answer !== null ? Number(answer) : evaluate(expr);
      if (action === "mplus") memory += value;
      else if (action === "mminus") memory -= value;
      else if (answer === null) {
        answer = format(value);
        addHistory(`${pretty(expr)} = ${pretty(answer)}`);
      }
    } catch {
      message = "Error";
    }
  }
  render();
}

function render() {
  $("history").textContent = pretty(expr);
  $("screen").textContent = message || (answer !== null ? `= ${pretty(answer)}` : "0");
  $("memory-indicator").textContent = `M: ${format(memory)}`;
}

function loadHistory() {
  try {
    const saved = localStorage.getItem(HISTORY_KEY) || "[]";
    let list;
    if (saved.startsWith("<")) { // migrate the old HTML format without executing it
      const doc = new DOMParser().parseFromString(saved, "text/html");
      list = [...doc.querySelectorAll("li")].map((li) => li.textContent);
    } else list = JSON.parse(saved);
    return Array.isArray(list) ? list.filter((x) => typeof x === "string").slice(-50) : [];
  } catch {
    return [];
  }
}

function store(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage blocked or full */ }
}

function renderHistory() {
  $("tape-list").replaceChildren(...entries.map((text) =>
    Object.assign(document.createElement("li"), { textContent: text })));
  $("tape-list").scrollTop = $("tape-list").scrollHeight;
}

function addHistory(entry) {
  entries = [...entries, entry].slice(-50);
  store(HISTORY_KEY, JSON.stringify(entries));
  renderHistory();
}

function setTheme(light) {
  document.body.classList.toggle("light", light);
  $("theme-toggle").textContent = light ? "☀️" : "🌙";
  $("theme-toggle").setAttribute("aria-pressed", String(light));
}

$("keys").addEventListener("click", (event) => {
  const key = event.target.closest("button");
  if (!key) return;
  if (key.dataset.digit !== undefined) {
    message = "";
    append(key.dataset.digit);
    render();
  } else handle(key.dataset.action);
});

$("clear-history").addEventListener("click", () => {
  entries = [];
  store(HISTORY_KEY, "[]");
  renderHistory();
});

$("theme-toggle").addEventListener("click", () => {
  const light = !document.body.classList.contains("light");
  setTheme(light);
  store(THEME_KEY, light ? "light" : "dark");
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  // let Enter activate a button reached with Tab
  if (event.key === "Enter" && event.target.matches("button:focus-visible")) return;

  const map = { "+": "add", "-": "subtract", "*": "multiply", "/": "divide", "^": "pow",
    "(": "open", ")": "close", "%": "percent", ".": "decimal", p: "pi", e: "e",
    Enter: "equals", "=": "equals", Backspace: "delete", Escape: "clear" };

  if (/^\d$/.test(event.key)) {
    message = "";
    append(event.key);
    render();
  } else if (Object.hasOwn(map, event.key)) handle(map[event.key]);
  else return;
  event.preventDefault();
});

try { setTheme(localStorage.getItem(THEME_KEY) === "light"); } catch { setTheme(false); }
renderHistory();
render();