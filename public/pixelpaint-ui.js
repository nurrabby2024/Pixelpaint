
(function () {
  const GRID_SIZE = 16;
  const STORAGE_KEY = "pixelpaint-v1";

  const gridEl = document.getElementById("pixel-grid");
  const colorInput = document.getElementById("color-input");
  const paintedLabelEl = document.getElementById("painted-label");
  const modeLabelEl = document.getElementById("mode-label");
  const sizeLabelEl = document.getElementById("size-label");
  const toggleEraserBtn = document.getElementById("toggle-eraser-btn");
  const clearBtn = document.getElementById("clear-btn");
  const exportBtn = document.getElementById("export-btn");

  let isEraser = false;
  let isPointerDown = false;
  let pixels = []; // 1D array length = GRID_SIZE * GRID_SIZE

  function defaultState() {
    return {
      pixels: Array(GRID_SIZE * GRID_SIZE).fill(null)
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.pixels)) {
        return defaultState();
      }
      if (parsed.pixels.length !== GRID_SIZE * GRID_SIZE) {
        return defaultState();
      }
      return parsed;
    } catch (e) {
      console.warn("[PixelPaint] failed to load state", e);
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ pixels }));
    } catch (e) {
      console.warn("[PixelPaint] failed to save state", e);
    }
  }

  function paintedCount() {
    return pixels.filter((c) => c && c !== "transparent").length;
  }

  function renderStats() {
    if (paintedLabelEl) {
      const count = paintedCount();
      paintedLabelEl.textContent = count + (count === 1 ? " pixel painted" : " pixels painted");
    }
    if (modeLabelEl) {
      modeLabelEl.textContent = "Mode: " + (isEraser ? "Eraser" : "Paint");
    }
    if (sizeLabelEl) {
      sizeLabelEl.textContent = "Grid: " + GRID_SIZE + " × " + GRID_SIZE;
    }
    if (toggleEraserBtn) {
      toggleEraserBtn.textContent = isEraser ? "Eraser on" : "Eraser off";
    }
  }

  function applyColorToIndex(idx, color) {
    if (idx < 0 || idx >= pixels.length) return;
    pixels[idx] = color;
    const pixelEl = gridEl.children[idx];
    if (pixelEl) {
      pixelEl.style.background = color && color !== "transparent" ? color : "#020617";
    }
    renderStats();
    saveState();
  }

  function handlePixelPaint(target) {
    if (!target || !target.classList.contains("pixel")) return;
    const idx = Number(target.dataset.index || "-1");
    if (Number.isNaN(idx)) return;
    const color = isEraser ? "transparent" : (colorInput ? colorInput.value : "#22c55e");
    applyColorToIndex(idx, color);
  }

  function initGrid() {
    if (!gridEl) return;
    gridEl.innerHTML = "";
    const state = loadState();
    pixels = state.pixels.slice();
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
      const div = document.createElement("div");
      div.className = "pixel";
      div.dataset.index = String(i);
      const color = pixels[i];
      if (color && color !== "transparent") {
        div.style.background = color;
      } else {
        div.style.background = "#020617";
      }
      div.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        isPointerDown = true;
        handlePixelPaint(div);
      });
      div.addEventListener("pointerenter", (e) => {
        if (!isPointerDown) return;
        e.preventDefault();
        handlePixelPaint(div);
      });
      gridEl.appendChild(div);
    }

    gridEl.addEventListener("pointerup", () => {
      isPointerDown = false;
    });
    gridEl.addEventListener("pointerleave", () => {
      isPointerDown = false;
    });

    window.addEventListener("pointerup", () => {
      isPointerDown = false;
    });

    renderStats();
  }

  function clearGrid() {
    pixels = Array(GRID_SIZE * GRID_SIZE).fill(null);
    for (let i = 0; i < gridEl.children.length; i++) {
      gridEl.children[i].style.background = "#020617";
    }
    renderStats();
    saveState();
  }

  function toggleEraser() {
    isEraser = !isEraser;
    renderStats();
  }

  function exportImage() {
    const canvas = document.createElement("canvas");
    canvas.width = GRID_SIZE;
    canvas.height = GRID_SIZE;
    const ctx = canvas.getContext("2d");
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const idx = y * GRID_SIZE + x;
        const color = pixels[idx];
        ctx.fillStyle = color && color !== "transparent" ? color : "#020617";
        ctx.fillRect(x, y, 1, 1);
      }
    }
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "pixelpaint.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function init() {
    initGrid();

    if (toggleEraserBtn) {
      toggleEraserBtn.addEventListener("click", toggleEraser);
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (confirm("Clear the grid?")) {
          clearGrid();
        }
      });
    }
    if (exportBtn) {
      exportBtn.addEventListener("click", exportImage);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
