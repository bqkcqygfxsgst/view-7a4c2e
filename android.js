(() => {
  const steps = [...document.querySelectorAll("[data-merge] button")];
  const note = document.querySelector(".step-note");
  function setStep(current) {
    steps.forEach((step, i) => {
      step.setAttribute("aria-pressed", String(i === current));
      document.getElementById(step.getAttribute("aria-controls")).hidden = i !== current;
    });
    note.textContent = steps[current].querySelector("small").textContent;
  }
  steps.forEach((step, i) => {
    step.addEventListener("click", () => setStep(i));
    step.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const next = (i + (event.key === "ArrowRight" ? 1 : -1) + steps.length) % steps.length;
      steps[next].focus({preventScroll:true});
      setStep(next);
    });
  });
  setStep(0);

  // study.js opens and closes the shared dialog. Keep navigation inside each group.
  const zoom = document.getElementById("zoom");
  const preview = zoom.querySelector("img");
  const count = document.getElementById("zoom-index");
  const previous = document.getElementById("previous");
  const next = document.getElementById("next");
  const stage = document.getElementById("zoom-stage");
  const size = document.getElementById("zoom-size");
  let group, index;
  function resize(large) {
    zoom.classList.toggle("zoom-large", large);
    size.textContent = large ? "适应" : "放大";
    stage.scrollTo(0, 0);
  }
  size.addEventListener("click", () => resize(!zoom.classList.contains("zoom-large")));
  const showIndex = () => {
    count.textContent = group.length > 1 ? `${index + 1} / ${group.length}` : "";
    previous.hidden = next.hidden = group.length < 2;
  };
  document.querySelectorAll(".devices").forEach(devices => {
    const screens = [...devices.querySelectorAll(".screen")];
    screens.forEach((screen, i) => screen.addEventListener("click", () => {
      group = screens;
      index = i;
      showIndex();
    }));
  });
  function move(offset) {
    index = (index + offset + group.length) % group.length;
    const image = group[index].querySelector("img");
    preview.src = image.src;
    preview.alt = image.alt;
    stage.scrollTo(0, 0);
    if (image.closest(".merge-art")) setStep(index);
    showIndex();
  }
  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  zoom.addEventListener("keydown", event => {
    if (event.target === stage && stage.scrollWidth > stage.clientWidth) return;
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });
  zoom.addEventListener("close", () => {
    resize(false);
    group[index].focus({preventScroll:true});
  });
})();
