"use strict";

const { training, figures } = window.rulerEditData;
const $ = (id) => document.getElementById(id);

for (const button of document.querySelectorAll("[data-scroll]")) {
  button.addEventListener("click", () => {
    const target = $(button.dataset.scroll);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: "instant", block: "start" });
  });
}

function responsive(img, asset, sizes) {
  img.src = asset.thumb || asset.src;
  if (asset.thumb) {
    img.srcset = `${asset.thumb} ${asset.thumbWidth}w, ${asset.src} ${asset.width}w`;
    img.sizes = sizes;
  }
  if (asset.width) {
    img.width = asset.width;
    img.height = asset.height;
  }
}

function media(asset, alt, lazy = false, sizes = "(max-width: 760px) 45vw, 275px") {
  const link = document.createElement("a");
  link.className = "scene";
  link.href = asset.src;
  link.dataset.zoom = "";
  if (asset.full && asset.full !== asset.src) link.dataset.original = asset.full;
  const img = document.createElement("img");
  responsive(img, asset, sizes);
  img.alt = alt;
  img.decoding = "async";
  if (lazy) img.loading = "lazy";
  link.append(img);
  return link;
}

for (const link of document.querySelectorAll("[data-figure]")) {
  const asset = figures[link.dataset.figure];
  const img = link.querySelector("img");
  responsive(img, asset, "96vw");
  const picture = document.createElement("picture");
  const large = document.createElement("source");
  large.media = "(min-width: 900px)";
  large.srcset = asset.src;
  link.replaceChildren(picture);
  picture.append(large, img);
}

$("training-grid").replaceChildren(...training.map((item) => {
  const figure = document.createElement("figure");
  const caption = document.createElement("figcaption");
  caption.textContent = item.title;
  const pair = document.createElement("div");
  pair.className = "training-pair";
  pair.append(media(item.source, `${item.title}: source`, true),
    media(item.target, `${item.title}: target`, true));
  figure.append(pair, caption);
  return figure;
}));

const lightbox = $("lightbox");
const zoom = $("zoom-image");
const scale = $("zoom-scale");
const scroll = lightbox.querySelector(".zoom-scroll");
let zoomTrigger;

function openImage(src, label) {
  zoom.src = src;
  zoom.alt = label;
  $("zoom-caption").textContent = label;
  scale.setAttribute("aria-pressed", "false");
  lightbox.classList.remove("actual-size");
  lightbox.showModal();
  scroll.scrollTo(0, 0);
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-zoom]");
  if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  zoomTrigger = link;
  const label = link.dataset.zoomCaption || link.querySelector("img")?.alt || link.textContent.trim();
  openImage(link.dataset.original || link.href, label);
});
scale.addEventListener("click", () => {
  const actual = lightbox.classList.toggle("actual-size");
  scale.setAttribute("aria-pressed", String(actual));
  scroll.scrollTo(0, 0);
});
$("zoom-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => { if (event.target === lightbox) lightbox.close(); });
lightbox.addEventListener("close", () => {
  zoom.removeAttribute("src");
  zoomTrigger?.focus({ preventScroll: true });
});

const copy = $("copy");
if (navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("bib").textContent);
      $("copy-status").textContent = "BibTeX copied.";
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren($("bib"));
      $("copy-status").textContent = "BibTeX selected.";
    }
  });
}
