function enableSelector(id, panelAttribute, update) {
  const selector = document.getElementById(id);
  const panels = document.querySelectorAll(`[data-${panelAttribute}]`);

  function render() {
    const value = selector.querySelector("input:checked").value;
    panels.forEach((panel) => {
      panel.hidden = panel.getAttribute(`data-${panelAttribute}`) !== value;
    });
    update?.(value);
  }

  render();
  selector.hidden = false;
  selector.addEventListener("change", render);
  window.addEventListener("pageshow", render);
}

enableSelector("path-selector", "stage");
enableSelector("heave-selector", "heave", (value) => {
  document.querySelectorAll("[data-bar]").forEach((bar) => {
    bar.classList.toggle("current", bar.dataset.bar === value);
  });
});

const scrubber = document.getElementById("scrubber");
const indexControl = document.getElementById("sample-index");
const timeLabel = document.getElementById("sample-time");
const depthLabel = document.getElementById("sample-depth");
const modeLabel = document.getElementById("sample-mode");
const cursor = document.getElementById("depth-cursor");
const samples = [...document.querySelectorAll(".depth-point")];
let previousSample;

function renderSample(index) {
  const sample = samples[index];
  const { depth, time, armed, mode } = sample.dataset;
  const x = sample.getAttribute("cx");
  const depthText = `${(Number(depth) * 100).toFixed(1)} cm`;
  const modeText = `${armed === "armed" ? "Armed" : "Disarmed"} · ${mode === "Auto" ? "AUTO" : mode}`;

  previousSample?.classList.remove("selected");
  sample.classList.add("selected");
  previousSample = sample;
  cursor.setAttribute("x1", x);
  cursor.setAttribute("x2", x);
  timeLabel.textContent = time;
  depthLabel.textContent = depthText;
  modeLabel.textContent = modeText;
  indexControl.setAttribute("aria-valuetext", `${time}, ${depthText}, ${modeText}`);
}

renderSample(Number(indexControl.value));
scrubber.hidden = false;
indexControl.addEventListener("input", () => renderSample(Number(indexControl.value)));
window.addEventListener("pageshow", () => renderSample(Number(indexControl.value)));

document.querySelectorAll("[data-sample]").forEach((button) => {
  button.addEventListener("click", () => {
    indexControl.value = button.dataset.sample;
    renderSample(Number(indexControl.value));
    indexControl.focus();
  });
});

const copyToolbar = document.getElementById("code-toolbar");
const copyButton = document.getElementById("copy-commands");
const copyStatus = document.getElementById("copy-status");
const quickstart = document.getElementById("quickstart-code");

copyToolbar.hidden = !navigator.clipboard;
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(quickstart.textContent);
    copyStatus.textContent = "Copied.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(quickstart);
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = "Commands selected. Copy with your keyboard.";
  }
});
