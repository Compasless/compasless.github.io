const viewDescriptions = {
  iso: ["isometric view", "The red frame, clear hull and thrusters seen together."],
  bow: ["bow view", "Arati's frame and thruster mounts seen from the front."],
  "low-three": ["low angle", "The frame and underside seen from below and to one side."],
  plan: ["plan view", "Arati's long central hull and thruster layout seen from above."],
  "quarter-aft": ["aft quarter view", "The rear of the frame and stern thruster seen at an angle."],
};

const viewPicker = document.querySelector(".view-picker");
const viewImage = document.querySelector("#vehicle-image");
const viewCaption = document.querySelector("#vehicle-caption");

viewPicker.hidden = false;
viewCaption.setAttribute("aria-live", "polite");
viewPicker.addEventListener("click", (event) => {
  const view = event.target.closest("[data-view]");
  if (!view || view.getAttribute("aria-pressed") === "true") return;

  const [label, description] = viewDescriptions[view.dataset.view];
  viewImage.src = `assets/arati-${view.dataset.view}.webp`;
  viewImage.alt = `CAD assembly of Arati, ${label}. ${description}`;
  viewCaption.textContent = `Arati assembly · ${label}`;
  viewPicker.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
  view.setAttribute("aria-pressed", "true");
});

const mission = document.querySelector("#mission-video");
const filmError = document.querySelector(".film-error");
const chapters = Array.from(document.querySelectorAll(".chapters li"));
const phases = Array.from(document.querySelectorAll("[data-phase]"));
const chapterDetail = document.querySelector("#chapter-detail");
let activeChapter = -1;
let pendingSeek = null;

function updateChapter(index) {
  if (index === activeChapter) return;

  chapters[activeChapter]?.querySelector("a").removeAttribute("aria-current");
  phases[activeChapter]?.classList.remove("active");
  activeChapter = index;
  chapterDetail.textContent = "The pool lights catch Arati and its reflection at the surface.";
  if (index >= 0) {
    chapters[index].querySelector("a").setAttribute("aria-current", "true");
    phases[index].classList.add("active");
    chapterDetail.textContent = chapters[index].querySelector("p").textContent;
  }
}

function syncChapter() {
  const index = chapters.findLastIndex((chapter) => mission.currentTime >= Number(chapter.dataset.time));
  updateChapter(index);
}

chapterDetail.hidden = false;
chapterDetail.textContent = "The pool lights catch Arati and its reflection at the surface.";
chapters.forEach((chapter, index) => {
  chapter.querySelector("p").hidden = true;
  const link = chapter.querySelector("a");
  link.addEventListener("click", (event) => {
    if (mission.error || !filmError.hidden || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;

    event.preventDefault();
    const time = Number(chapter.dataset.time);
    if (mission.readyState === 0) {
      if (pendingSeek === null) mission.load();
      pendingSeek = time;
    } else {
      mission.currentTime = time;
    }
    updateChapter(index);
  });
});

mission.addEventListener("loadedmetadata", () => {
  if (pendingSeek !== null) {
    mission.currentTime = pendingSeek;
    pendingSeek = null;
  }
  syncChapter();
});

function showFilmError() {
  pendingSeek = null;
  filmError.hidden = false;
}

mission.addEventListener("error", showFilmError);
mission.querySelector("source").addEventListener("error", showFilmError);
mission.addEventListener("timeupdate", syncChapter);
mission.addEventListener("seeked", syncChapter);

const release = document.querySelector("#release-motion");
const releaseStill = document.querySelector("#release-still");
const releaseToggle = document.querySelector("#release-toggle");
const releaseLabel = document.querySelector("#release-label");
const releaseDate = document.querySelector("#release-date");

function resetRelease() {
  release.hidden = true;
  releaseStill.hidden = false;
  releaseLabel.textContent = "Arati · Low-angle assembly render";
  releaseDate.hidden = true;
  releaseToggle.textContent = "Play release clip";
}

releaseToggle.hidden = false;
releaseToggle.addEventListener("click", async () => {
  if (!release.paused) {
    release.pause();
    if (!release.hidden) releaseToggle.textContent = "Resume release clip";
    return;
  }
  if (!release.getAttribute("src")) release.src = release.dataset.src;

  try {
    await release.play();
  } catch (error) {
    if (error.name === "AbortError") return;
    resetRelease();
    releaseToggle.textContent = "Release clip unavailable";
    releaseToggle.disabled = true;
  }
});

release.addEventListener("playing", () => {
  if (release.paused) return;
  release.hidden = false;
  releaseStill.hidden = true;
  releaseLabel.textContent = "Arati · Poolside camera";
  releaseDate.hidden = false;
  releaseToggle.textContent = "Pause release clip";
});
release.addEventListener("pause", () => {
  if (!release.hidden && release.paused && !release.ended) {
    releaseToggle.textContent = "Resume release clip";
  }
});
release.addEventListener("ended", resetRelease);
release.addEventListener("error", resetRelease);
