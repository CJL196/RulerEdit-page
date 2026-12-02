"use strict";

(() => {
  const data = window.rulerEditQualitative;
  if (!data) return;

  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const add = (parent, ...children) => { parent.append(...children); return parent; };
  const base = "static/qualitative/";
  const gallery = document.getElementById("qualitative-comparison");
  gallery.className = "qual-gallery";
  const hide = make("input");
  hide.type = "checkbox";
  hide.id = "qual-hide-ruler";
  const toggle = add(make("label", "qual-toggle"), hide, document.createTextNode(" Hide target ruler"));
  gallery.append(add(make("div", "qual-toolbar"), toggle));
  gallery.append(make("p", "qual-note", "GPT-Image-2 receives the ruler as endpoint text. N/A: the method does not support this edit."));
  const links = [];
  const update = () => {
    const variant = hide.checked ? "clean" : "ruler";
    for (const { a, img, asset } of links) {
      a.href = `${base}${asset}-${variant}.webp`;
      img.src = `${base}${asset}-${variant}-sm.webp`;
    }
  };
  hide.addEventListener("change", update);

  for (const [group, title] of [["synthetic", "Synthetic split"], ["captured", "Capture split"]]) {
    const section = make("section", "qual-group");
    section.id = `qual-${group}`;
    section.append(make("h3", "", title));
    if (group === "captured") section.append(make("p", "qual-note", "Thinking in Boxes is shown for visual comparison only and is not part of the capture-split numbers below."));
    const cases = data.cases.filter((item) => item.group === group);
    const strip = make("div", "qual-strip");
    strip.tabIndex = 0;
    strip.setAttribute("role", "region");
    strip.setAttribute("aria-label", `${title} comparison`);
    const table = make("table", "qual-table");
    const header = make("tr");
    const columnClass = (method) => method === "Source" ? " qual-source" : method === "RulerEdit" ? " qual-ours" : "";
    for (const method of cases[0].columns) {
      const label = make("th", `qual-col${columnClass(method)}`, method);
      label.scope = "col";
      header.append(label);
    }
    const body = make("tbody");
    for (const [rowIndex, item] of cases.entries()) {
      const row = make("tr", "qual-row");
      row.dataset.id = item.id;
      for (const [i, cell] of item.cells.entries()) {
        const method = item.columns[i];
        const tile = make("td", `qual-tile${columnClass(method)}`);
        tile.dataset.method = method;
        if (cell.state === "image") {
          const a = make("a", "qual-photo");
          a.dataset.zoom = "";
          a.dataset.zoomCaption = `${title} ${rowIndex + 1} \u00b7 ${method}`;
          const img = make("img");
          img.alt = method;
          [img.width, img.height] = data.thumb_px;
          img.loading = "lazy";
          img.decoding = "async";
          tile.append(add(a, img));
          links.push({ a, img, asset: cell.asset });
        } else {
          const status = make("div", "qual-photo qual-status", cell.state === "na" ? "N/A" : "Unavailable");
          status.setAttribute("aria-label", `${method}: ${status.textContent}`);
          tile.append(status);
        }
        row.append(tile);
      }
      body.append(row);
    }
    section.append(add(strip, add(table, add(make("thead"), header), body)));
    gallery.append(section);
  }
  update();
})();
