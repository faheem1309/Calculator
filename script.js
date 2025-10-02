/* Responsive Calculator - full keyboard support */
const screen = document.getElementById("screen");   // bottom line = result
const historyEl = document.getElementById("history"); // top line = expression
const tapeList = document.getElementById("tape-list");
const clearHistoryBtn = document.getElementById("clear-history");
const memoryIndicator = document.getElementById("memory-indicator");

let currentInput = "";
let memory = 0;

// Update display
function updateScreen(resultOnly = false) {
  historyEl.textContent = currentInput || "";
  if (!resultOnly) screen.textContent = "0";
}

// Handle button clicks
document.querySelectorAll(".key").forEach(btn => {
  btn.addEventListener("click", () => {
    const digit = btn.dataset.digit;
    const action = btn.dataset.action;

    if (digit !== undefined) {
      currentInput += digit;
    } else if (action) {
      handleAction(action);
    }
    updateScreen();
  });
});

// Handle actions
function handleAction(action) {
  switch (action) {
    // Arithmetic
    case "add": currentInput += "+"; break;
    case "subtract": currentInput += "-"; break;
    case "multiply": currentInput += "*"; break;
    case "divide": currentInput += "/"; break;

    // Clear / delete
    case "clear": currentInput = ""; screen.textContent = "0"; break;
    case "delete": currentInput = currentInput.slice(0, -1); break;

    // Decimal
    case "decimal": currentInput += "."; break;

    // Sign toggle
    case "sign":
      if (currentInput.startsWith("-")) {
        currentInput = currentInput.slice(1);
      } else {
        currentInput = "-" + currentInput;
      }
      break;

    // Percentage
    case "percent": currentInput += "/100"; break;

    // Constants
    case "pi": currentInput += Math.PI.toFixed(8); break;
    case "e": currentInput += Math.E.toFixed(8); break;

    // Scientific functions
    case "sin": currentInput += "sin("; break;
    case "cos": currentInput += "cos("; break;
    case "tan": currentInput += "tan("; break;
    case "sqrt": currentInput += "sqrt("; break;
    case "log": currentInput += "log10("; break;
    case "ln": currentInput += "ln("; break;
    case "pow": currentInput += "**"; break;

    // Equals
    case "equals":
      try {
        const expression = currentInput;

        // Replace functions with Math equivalents
        let evalExpr = expression
          .replace(/sin\(/g, "Math.sin(toRadians(")
          .replace(/cos\(/g, "Math.cos(toRadians(")
          .replace(/tan\(/g, "Math.tan(toRadians(")
          .replace(/sqrt\(/g, "Math.sqrt(")
          .replace(/log10\(/g, "Math.log10(")
          .replace(/ln\(/g, "Math.log(");

        const result = eval(evalExpr);

        // Top = expression, Bottom = result
        historyEl.textContent = expression;
        screen.textContent = "= " + result;

        addHistory(`${expression} = ${result}`);
        currentInput = result.toString(); // allow chaining
      } catch {
        screen.textContent = "Error";
      }
      return; // prevent double update
  }

  updateScreen();
}

// Degrees to radians
function toRadians(deg) {
  return deg * (Math.PI / 180);
}

// Update memory display
function updateMemory() {
  memoryIndicator.textContent = `M: ${memory}`;
}

// Add to history
function addHistory(entry) {
  const li = document.createElement("li");
  li.textContent = entry;
  tapeList.appendChild(li);
  saveHistory();
}

// Clear history
clearHistoryBtn.addEventListener("click", () => {
  tapeList.innerHTML = "";
  localStorage.removeItem("calc-history");
});

// Save history
function saveHistory() {
  localStorage.setItem("calc-history", tapeList.innerHTML);
}

// Load history on start
window.onload = () => {
  tapeList.innerHTML = localStorage.getItem("calc-history") || "";
  updateScreen();
  updateMemory();
};



document.addEventListener("DOMContentLoaded", () => {
  const keysContainer = document.getElementById("keys");
  const historyDisplay = document.getElementById("history");
  const screenDisplay = document.getElementById("screen");
  const memoryIndicator = document.getElementById("memory-indicator");

  let expression = "";
  let result = "";
  let memory = 0;

  function updateDisplay() {
    historyDisplay.textContent = expression || "";
    screenDisplay.textContent = result ? `= ${result}` : "";
    memoryIndicator.textContent = `M: ${memory}`;
  }

  function evaluateExpression(expr) {
    try {
      // Replace with Math equivalents
      expr = expr
        .replace(/π/g, "Math.PI")
        .replace(/\be\b/g, "Math.E")
        .replace(/sin\(/g, "Math.sin(")
        .replace(/cos\(/g, "Math.cos(")
        .replace(/tan\(/g, "Math.tan(")
        .replace(/sqrt\(/g, "Math.sqrt(")
        .replace(/log\(/g, "Math.log10(")
        .replace(/ln\(/g, "Math.log(");

      // Handle power operator
      expr = expr.replace(/\^/g, "**");

      return eval(expr);
    } catch {
      return "Error";
    }
  }

  keysContainer.addEventListener("click", (event) => {
    const key = event.target.closest("button");
    if (!key) return;

    const digit = key.dataset.digit;
    const action = key.dataset.action;

    if (digit !== undefined) {
      expression += digit;
    } else if (action) {
      switch (action) {
        case "add": expression += "+"; break;
        case "subtract": expression += "-"; break;
        case "multiply": expression += "*"; break;
        case "divide": expression += "/"; break;
        case "decimal": expression += "."; break;

        // Scientific
        case "sqrt": expression += "sqrt("; break;
        case "sin": expression += "sin("; break;
        case "cos": expression += "cos("; break;
        case "tan": expression += "tan("; break;
        case "log": expression += "log("; break;
        case "ln": expression += "ln("; break;
        case "pow": expression += "^"; break;
        case "pi": expression += "π"; break;
        case "e": expression += "e"; break;

        // Utilities
        case "percent": expression += "/100"; break;
        case "sign":
          if (expression) expression = `(-1*(${expression}))`;
          break;
        case "clear":
          expression = "";
          result = "";
          break;
        case "delete":
          expression = expression.slice(0, -1);
          break;

        case "equals":
          result = evaluateExpression(expression).toString();
          break;

        // Memory functions
        case "mc":
          memory = 0;
          break;
        case "mr":
          expression += memory.toString();
          break;
        case "mplus":
          if (result && !isNaN(result)) memory += parseFloat(result);
          break;
        case "mminus":
          if (result && !isNaN(result)) memory -= parseFloat(result);
          break;
      }
    }

    updateDisplay();
  });

  updateDisplay();
});


document.addEventListener("DOMContentLoaded", () => {
  const keysContainer = document.getElementById("keys");
  const historyDisplay = document.getElementById("history");
  const screenDisplay = document.getElementById("screen");
  const memoryIndicator = document.getElementById("memory-indicator");

  let expression = "";
  let result = "";
  let memory = 0;

  function updateDisplay() {
    historyDisplay.textContent = expression || "";
    screenDisplay.textContent = result ? `= ${result}` : "";
    memoryIndicator.textContent = `M: ${memory}`;
  }

  function evaluateExpression(expr) {
    try {
      // Replace scientific tokens with JS equivalents
      expr = expr
        .replace(/π/g, "Math.PI")
        .replace(/\be\b/g, "Math.E")
        // wrap sin, cos, tan so input is in degrees
        .replace(/sin\(([^)]+)\)/g, "Math.sin(($1)*Math.PI/180)")
        .replace(/cos\(([^)]+)\)/g, "Math.cos(($1)*Math.PI/180)")
        .replace(/tan\(([^)]+)\)/g, "Math.tan(($1)*Math.PI/180)")
        .replace(/sqrt\(/g, "Math.sqrt(")
        .replace(/log\(/g, "Math.log10(") // log base 10
        .replace(/ln\(/g, "Math.log(")   // natural log
        .replace(/(\d+)\^(\d+)/g, "Math.pow($1,$2)") // simple a^b
        .replace(/\^/g, "**"); // fallback power operator

      // Evaluate safely
      let val = Function(`"use strict"; return (${expr})`)();
      if (typeof val === "number" && !isNaN(val) && isFinite(val)) {
        return val;
      }
      return "Error";
    } catch (e) {
      return "Error";
    }
  }


  keysContainer.addEventListener("click", (event) => {
    const key = event.target.closest("button");
    if (!key) return;

    const digit = key.dataset.digit;
    const action = key.dataset.action;

    if (digit !== undefined) {
      expression += digit;
    } else if (action) {
      switch (action) {
        // Basic operators
        case "add": expression += "+"; break;
        case "subtract": expression += "-"; break;
        case "multiply": expression += "*"; break;
        case "divide": expression += "/"; break;
        case "decimal": expression += "."; break;

        // Scientific
        case "sqrt": expression += "sqrt("; break;
        case "sin": expression += "sin("; break;
        case "cos": expression += "cos("; break;
        case "tan": expression += "tan("; break;
        case "log": expression += "log("; break;
        case "ln": expression += "ln("; break;
        case "pow": expression += "^"; break;
        case "pi": expression += "π"; break;
        case "e": expression += "e"; break;

        // Utility
        case "percent": expression += "/100"; break;
        case "sign":
          if (expression) expression = `(-1*(${expression}))`;
          break;
        case "clear":
          expression = "";
          result = "";
          break;
        case "delete":
          expression = expression.slice(0, -1);
          break;

        case "equals":
          result = evaluateExpression(expression).toString();
          break;

        // Memory
        case "mc": memory = 0; break;
        case "mr": expression += memory.toString(); break;
        case "mplus":
          if (result && !isNaN(result)) memory += parseFloat(result);
          break;
        case "mminus":
          if (result && !isNaN(result)) memory -= parseFloat(result);
          break;
      }
    }

    updateDisplay();
  });

  updateDisplay();
});

