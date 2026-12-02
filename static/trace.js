"use strict";

(() => {
  const traces = window.rulerEditTraces.text;
  const carousel = $("agent-cases");
  const slides = $("s1-slides");
  const casePrev = $("s1-prev");
  const caseNext = $("s1-next");
  const caseZoom = $("s1-zoom");
  const list = $("agent-steps");
  const stage = $("agent-source");
  const previous = $("agent-prev");
  const next = $("agent-next");
  const play = $("agent-play");
  const raw = $("agent-raw");
  const [input, output] = document.querySelectorAll(".trace-content");
  const detail = input.closest(".replay-detail");
  const layout = detail.closest(".agent-layout");
  const panes = [input, output].map((content) => ({
    content, scroll: content.parentElement, pane: content.closest(".trace-pane"),
  }));
  const { element, icon, toolIcon, format, pre, render } = traceCards;
  const svgNS = "http://www.w3.org/2000/svg";
  const colors = {
    reference: "#ff92be", axis: "#c5acf8", "projection axis": "#c5acf8",
    measurement: "#adf18a", "candidate axis": "#c5acf8", move: "#5cf3ec",
    resize: "#ffe47c", locator: "#64beff", anchor: "#ffe47c", auxiliary: "#adf18a",
  };
  let caseIndex, entry, overlay, index, timer;

  function svg(tag, attributes, title) {
    const node = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (title) {
      const tip = document.createElementNS(svgNS, "title");
      tip.textContent = title;
      node.append(tip);
    }
    return node;
  }

  function role(point) {
    if (point === "R0" || point === "R1") return "reference";
    if (point === "P") return "anchor";
    if (point === "A" || point === "B" || point.startsWith("candidate_")) return "axis";
    return point === "locator" ? point : "auxiliary";
  }

  const pointName = (id) => id.replaceAll("_", " ");

  function mainPoint(labels) {
    return labels.find((label) => role(label) !== "auxiliary") || labels[0];
  }

  function pixelKey([x, y]) {
    return `${Math.round(x)},${Math.round(y)}`;
  }

  function paint(step) {
    const [x0, y0, x1, y1] = entry.frameBox || [0, 0, ...entry.size];
    const factor = Math.min(1, (x1 - x0) / 650);
    const size = 20 * factor;
    const marks = [];
    const marker = svg("marker", {
      id: "move-tip", viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 5, markerHeight: 5, orient: "auto-start-reverse",
    });
    marker.append(svg("path", { d: "M 0 0 L 10 5 L 0 10 Z", fill: colors.move }));
    const defs = svg("defs", {});
    defs.append(marker);
    marks.push(defs);
    if (step.region) {
      const [x, y, r, b] = step.region;
      marks.push(svg("rect", { x, y, width: r-x, height: b-y, fill: "none", stroke: "white",
        "stroke-width": 2, "stroke-dasharray": "6 4", class: "overlay-region" }, "Inspected region"));
    }
    for (const [name, [[x, y], [u, v]]] of Object.entries(step.lines)) {
      const color = colors[name];
      const coords = { x1: x, y1: y, x2: u, y2: v, "stroke-linecap": "round" };
      marks.push(svg("line", { ...coords, stroke: "#172020", "stroke-width": 5 * factor }));
      marks.push(svg("line", { ...coords, stroke: color, "stroke-width": 2.6 * factor,
        ...(name.includes("axis") && { "stroke-dasharray": `${8*factor} ${5*factor}` }),
        ...(name === "move" && { "marker-end": "url(#move-tip)" }),
      }, name));
      if (name === "resize") {
        const d = Math.hypot(u - x, v - y) || 1;
        const dx = 8 * (v - y) / d * factor;
        const dy = 8 * (x - u) / d * factor;
        for (const [a, b] of [[x, y], [u, v]]) {
          marks.push(svg("line", { x1: a-dx, x2: a+dx, y1: b-dy, y2: b+dy, stroke: color, "stroke-width": 3 * factor }));
        }
      }
    }
    const groups = new Map();
    for (const [label, [x, y]] of Object.entries(step.points)) {
      const key = pixelKey([x, y]);
      if (!groups.has(key)) groups.set(key, { x, y, labels: [] });
      groups.get(key).labels.push(label);
    }
    const occupied = [];
    for (const { x, y, labels } of groups.values()) {
      const main = mainPoint(labels);
      const text = [...new Set(labels.map(pointName))].join(" / ");
      const title = `${text}: (${x}, ${y})`;
      const color = colors[role(main)];
      const width = text.length * size * .58;
      const clamp = (n, l, r) => Math.min(Math.max(n, l), Math.max(l, r));
      const px = clamp(x + size * .6, x0 + 4, x1 - width - 5);
      let py = clamp(y - size * .62, y0 + size + 2, y1 - 5);
      for (const delta of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
        const line = clamp(y - size*.62 + delta*size*1.2, y0+size+2, y1-5);
        if (!occupied.some(([a, b, w]) => px < a+w && px+width > a && Math.abs(line-b) < size)) {
          py = line;
          break;
        }
      }
      occupied.push([px, py, width]);
      marks.push(svg("circle", { cx: x, cy: y, r: 4.8 * factor, fill: color, stroke: "#172020",
        "stroke-width": 1.8, "data-point": main }, title));
      if (Math.hypot(px-x, py-y) > size*1.7) {
        const labelX = clamp(x, px, px+width);
        marks.push(svg("line", { x1: x, y1: y, x2: labelX, y2: py-size*.4, stroke: color,
          "stroke-width": 1.4*factor, opacity: .8 }));
      }
      const label = svg("text", { x: px, y: py, fill: color, "font-size": size, class: "overlay-label" });
      label.textContent = text;
      marks.push(label);
    }
    overlay.replaceChildren(...marks);
    $("agent-overlay-caption").textContent = step.region ? "Selected region" : groups.size ? "Logged points and rulers" : "No points selected yet";
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    setPlayback(false);
  }

  function setPlayback(running) {
    play.replaceChildren(icon(running ? "pause" : "play"));
    const label = running ? "Pause trace" : "Play trace";
    play.title = label;
    play.setAttribute("aria-label", label);
    play.setAttribute("aria-pressed", String(running));
  }

  function imageFigure(asset) {
    const figure = document.createElement("figure");
    const caption = document.createElement("figcaption");
    caption.textContent = asset.label;
    if (asset.missing) {
      const p = document.createElement("p");
      p.textContent = asset.missing;
      figure.append(p);
    } else {
      const link = media(asset, asset.label, false, "(max-width: 760px) 90vw, 320px");
      figure.append(link);
    }
    figure.append(caption);
    return figure;
  }

  function fitPanes() {
    const gap = parseFloat(getComputedStyle(detail).rowGap);
    const chrome = detail.querySelector(".trace-tool-header").offsetHeight + 2 * gap;
    const available = detail.clientHeight - chrome;
    if (available <= 0) return;
    const [wantedIn, wantedOut] = panes.map(({ content, pane }) =>
      Math.ceil(content.getBoundingClientRect().height) + pane.firstElementChild.offsetHeight + 2 * pane.clientTop);
    // Keep short panes at their natural height; split the space when both need scrolling.
    const inputHeight = Math.min(wantedIn, Math.max(available / 2, available - wantedOut));
    const outputHeight = Math.min(wantedOut, available - inputHeight);
    detail.style.setProperty("--input-height", `${inputHeight}px`);
    detail.style.setProperty("--output-height", `${outputHeight}px`);
    detail.style.setProperty("--used-height", `${chrome + inputHeight + outputHeight}px`);
  }

  const paneObserver = new ResizeObserver(fitPanes);
  for (const node of [detail, input, output]) paneObserver.observe(node);

  function renderCard() {
    const step = entry.steps[index];
    input.replaceChildren();
    output.replaceChildren();
    if (raw.getAttribute("aria-pressed") === "true") {
      input.append(pre(JSON.stringify(step.args, null, 2), "trace-json"));
      output.append(pre(JSON.stringify(step.result, null, 2), "trace-json"));
    } else {
      const reference = entry.steps.slice(0, index).findLast((s) =>
        s.tool === "set_reference" && s.args.id === step.args.reference_id)?.result;
      const colorFor = (id) => {
        const target = step.tool === "measure_points" && step.points[id];
        if (!target) return colors[role(id)];
        const group = Object.keys(step.points).filter((key) => pixelKey(step.points[key]) === pixelKey(target));
        return colors[role(mainPoint(group))];
      };
      const script = step.tool === "run_python"
        ? entry.steps.slice(0, index).findLast((s) =>
          s.ok && s.tool === "write_file" && s.args.path === step.args.path)?.args.content
        : undefined;
      render(step, input, output, { colorFor, pointName, submission: entry.submission, reference, script });
    }
    for (const { scroll } of panes) scroll.scrollTo(0, 0);
  }

  function activate(i) {
    index = i;
    const step = entry.steps[i];
    layout.dataset.tool = step.tool;
    const buttons = list.querySelectorAll("button");
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    previous.disabled = i === 0;
    next.disabled = i === entry.steps.length - 1;
    $("agent-progress").textContent = `Step ${i+1} / ${entry.steps.length}`;
    $("agent-tool").replaceChildren(toolIcon(step.tool), step.tool);
    raw.setAttribute("aria-pressed", "false");
    renderCard();
    const hasCommentary = step.commentary?.trim() && step.commentary.trim() !== "not logged";
    $("agent-commentary-label").textContent = hasCommentary ? "Agent commentary" : "Step summary";
    $("agent-commentary").querySelector("p").textContent = hasCommentary ? step.commentary : step.note;
    const active = buttons[i].getBoundingClientRect();
    const timeline = list.getBoundingClientRect();
    const left = timeline.left + list.clientLeft + 3;
    const right = timeline.left + list.clientLeft + list.clientWidth - 3;
    if (active.left < left) list.scrollLeft += active.left - left;
    else if (active.right > right) list.scrollLeft += active.right - right;
    paint(step);
    const figures = step.images.map(imageFigure);
    let inset;
    if (step.region) {
      inset = figures.shift();
    }
    if (step.region && !inset) {
      const [x, y, r, b] = step.region;
      const [w, h] = entry.size;
      const region = document.createElement("figure");
      const crop = document.createElement("div");
      crop.className = "region-crop";
      crop.style.aspectRatio = `${r-x} / ${b-y}`;
      crop.style.backgroundImage = `url("${entry.source.src}")`;
      crop.style.backgroundSize = `${100*w/(r-x)}% ${100*h/(b-y)}%`;
      crop.style.backgroundPosition = `${100*x/(w-(r-x))}% ${100*y/(h-(b-y))}%`;
      const caption = document.createElement("figcaption");
      caption.textContent = "Floor sampling region";
      region.append(crop, caption);
      inset = region;
    }
    $("agent-inset").replaceChildren(...(inset ? [inset] : []));
    $("agent-inset").hidden = !inset;
    const mediaRow = $("agent-media");
    mediaRow.replaceChildren(...figures);
    mediaRow.hidden = !figures.length;
    mediaRow.classList.toggle("is-result", step.tool === "submit_plan" && figures.length === 1);
  }

  function showCase() {
    stop();
    entry = traces[caseIndex];
    $("agent-request").textContent = entry.request;
    const source = media(entry.source, `Source: ${entry.title}`, false, "(max-width: 760px) 93vw, 570px");
    const [x, y, r, b] = entry.frameBox || [0, 0, ...entry.size];
    stage.closest(".replay-stage").style.setProperty("--frame-ratio", `${(r-x)/(b-y)}`);
    overlay = svg("svg", { class: "agent-overlay", viewBox: `${x} ${y} ${r-x} ${b-y}`,
      preserveAspectRatio: "none", role: "img", "aria-label": "Logged point and ruler overlay" });
    stage.replaceChildren(source, overlay, $("agent-inset"));
    list.replaceChildren(...entry.steps.map((step, i) => {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      const number = document.createElement("span");
      number.className = "step-number";
      number.textContent = i+1;
      const title = element("span", "step-text", step.tool);
      button.title = step.note;
      button.append(number, toolIcon(step.tool), title);
      button.addEventListener("click", () => { stop(); activate(i); });
      row.append(button);
      return row;
    }));
    activate(0);
  }

  const caseImages = [["tabletop", 588], ["yellow-cube", 590], ["sofa", 553], ["roller-blind", 546]];
  let gestureScroll = false;
  let scrollTimer;
  const caseImage = (i, small = false) => `static/hd/figures/s1-${caseImages[i][0]}${small ? "-sm" : ""}.webp?v=8`;
  const caseButtons = traces.map(({ title }, i) => {
    const button = element("button", "case-slide");
    button.type = "button";
    button.setAttribute("aria-label", `${title}, ${i + 1} of ${traces.length}`);
    button.setAttribute("aria-controls", "agent-replay");
    const picture = element("picture");
    const mobile = element("source");
    mobile.media = "(max-width: 760px)";
    mobile.srcset = caseImage(i, true);
    const img = element("img");
    img.alt = "";
    img.width = 2230;
    img.height = caseImages[i][1];
    img.draggable = false;
    img.src = caseImage(i);
    picture.append(mobile, img);
    button.append(picture);
    return button;
  });
  slides.append(...caseButtons);

  function centerOffset(button) {
    const slide = button.getBoundingClientRect();
    const viewport = slides.getBoundingClientRect();
    return slide.left + slide.width / 2 - (viewport.left + slides.clientWidth / 2);
  }

  function selectCase(i, move = true) {
    i = Math.max(0, Math.min(traces.length - 1, i));
    if (move) {
      gestureScroll = false;
      clearTimeout(scrollTimer);
      slides.scrollTo({
        left: caseButtons[i].offsetLeft + (caseButtons[i].offsetWidth - slides.clientWidth) / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
    if (caseIndex === i) return;
    caseIndex = i;
    caseButtons.forEach((button, j) => {
      button.setAttribute("aria-pressed", String(j === i));
      button.tabIndex = j === i ? 0 : -1;
    });
    $("s1-title").textContent = traces[i].title;
    $("s1-count").textContent = `${i + 1} / ${traces.length}`;
    casePrev.disabled = i === 0;
    caseNext.disabled = i === traces.length - 1;
    caseZoom.href = caseImage(i);
    caseZoom.setAttribute("aria-label", `Enlarge case: ${traces[i].title}`);
    caseZoom.dataset.zoomCaption = traces[i].title;
    showCase();
  }

  caseButtons.forEach((button, i) => button.addEventListener("click", () => selectCase(i)));
  for (const event of ["touchstart", "wheel"]) {
    slides.addEventListener(event, () => { gestureScroll = true; }, { passive: true });
  }
  slides.addEventListener("scroll", () => {
    if (!gestureScroll) return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      gestureScroll = false;
      const offsets = caseButtons.map((button) => Math.abs(centerOffset(button)));
      selectCase(offsets.indexOf(Math.min(...offsets)), false);
    }, 130);
  }, { passive: true });
  carousel.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home") selectCase(0);
    else if (event.key === "End") selectCase(traces.length - 1);
    else selectCase(caseIndex + (event.key === "ArrowRight" ? 1 : -1));
    if (caseButtons.includes(event.target) || event.target.disabled) {
      caseButtons[caseIndex].focus({ preventScroll: true });
    }
  });
  casePrev.replaceChildren(icon("back"));
  caseNext.replaceChildren(icon("next"));
  caseZoom.replaceChildren(icon("zoom"));
  for (const [button, direction] of [[casePrev, -1], [caseNext, 1]]) {
    button.addEventListener("click", () => {
      selectCase(caseIndex + direction);
      if (button.disabled) caseZoom.focus({ preventScroll: true });
    });
  }
  raw.addEventListener("click", () => {
    stop();
    raw.setAttribute("aria-pressed", String(raw.getAttribute("aria-pressed") !== "true"));
    renderCard();
  });
  previous.replaceChildren(icon("back"));
  next.replaceChildren(icon("next"));
  previous.addEventListener("click", () => { stop(); activate(index - 1); });
  next.addEventListener("click", () => { stop(); activate(index + 1); });
  play.addEventListener("click", () => {
    if (timer) { stop(); return; }
    if (index === entry.steps.length - 1) activate(0);
    setPlayback(true);
    timer = setInterval(() => {
      activate(index + 1);
      if (index === entry.steps.length - 1) stop();
    }, 2400);
  });
  selectCase(0, false);
})();
