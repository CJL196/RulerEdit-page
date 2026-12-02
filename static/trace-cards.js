"use strict";

const traceCards = (() => {
  const missing = "not logged";
  const icons = {
    python: `<path fill="#3374a4" d="M12 2c-5 0-6 1.5-6 4v2h6v1H5c-3 0-4 2-4 5s1 5 4 5h2v-3c0-2 1.6-4 4-4h5c2 0 3-1 3-3V6c0-3-2-4-7-4z"/><path fill="#eab83d" d="M20 7h-1v3c0 2-2 3-4 3h-4c-2 0-4 1-4 4v2c0 2 2 3 6 3 4 0 6-1 6-4v-2h-6v-1h7c2 0 3-2 3-4s-1-4-3-4z"/><circle cx="9" cy="5" r="1" fill="white"/><circle cx="16" cy="19" r="1" fill="white"/>`,
    terminal: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3m6 0h5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6M8 13h8m-8 4h8"/>',
    folder: '<path d="M3 7V5h6l3 3h9v11H3V7Z"/>',
    points: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
    relation: '<circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M7 17 17 7"/>',
    calculate: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8m-8 5h1m6 0h1m-8 4h1m6 0h1m-8 4h1m6 0h1"/>',
    crop: '<path d="M6 3v13a2 2 0 0 0 2 2h13M3 6h13a2 2 0 0 1 2 2v13"/>',
    ruler: '<path d="m3 16 13-13 5 5L8 21Zm5-5 2 2m3-7 2 2"/>',
    preview: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    submit: '<path d="M12 22a10 10 0 1 0-10-10 10 10 0 0 0 10 10Zm-4-10 3 3 5-6"/>',
    back: '<path d="m12 19-7-7 7-7m-7 7h14"/>',
    next: '<path d="m12 5 7 7-7 7m-7-7h14"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4m-9.5-12v5m-2.5-2.5h5"/>',
    play: '<path d="m8 5 12 7-12 7Z"/>',
    pause: '<path d="M9 5v14m6-14v14"/>',
  };
  const toolIcons = {
    write_file: "python", run_python: "python", run_bash: "terminal", read_file: "file",
    list_files: "folder", measure_points: "points", measure_relation: "relation", calculate: "calculate",
    inspect_region: "crop", set_reference: "ruler", preview_edit: "preview", submit_plan: "submit",
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "trace-icon");
    svg.setAttribute("fill", "none");
    if (name !== "python") {
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.7");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
    }
    svg.innerHTML = icons[name] || icons.file;
    return svg;
  }

  function format(value) {
    if (value == null) return missing;
    if (typeof value === "number") return String(Number(value.toPrecision(8)));
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (Array.isArray(value)) return value.length ? `(${value.map(format).join(", ")})` : "(none)";
    return String(value);
  }

  function fields(target, rows, className = "trace-fields") {
    const visible = rows.filter(([, value, optional]) => !optional || (value != null && value !== missing));
    if (!visible.length) return;
    const dl = element("dl", className);
    for (const [label, value] of visible) dl.append(element("dt", "", label), element("dd", "", format(value)));
    target.append(dl);
  }

  function textBlock(target, title, value) {
    const block = element("div", "trace-text-block");
    block.append(element("strong", "", title), element("p", "", format(value)));
    target.append(block);
  }

  function pre(value, className = "") {
    return element("pre", className, format(value));
  }

  function badge(id, colorFor) {
    const label = element("span", "trace-point", format(id));
    label.style.setProperty("--point-color", colorFor(id));
    return label;
  }

  function table(root, labels, rows, className = "") {
    const grid = element("table", `trace-table ${className}`);
    const head = grid.createTHead().insertRow();
    for (const label of labels) {
      const cell = element("th", "", label);
      cell.scope = "col";
      head.append(cell);
    }
    const body = grid.createTBody();
    for (const row of rows) {
      const tr = body.insertRow();
      for (const value of row) tr.insertCell().append(value instanceof Node ? value : format(value));
    }
    root.append(grid);
  }

  const decimal = (value, unit = "") => Number.isFinite(value) ? `${value.toFixed(3)}${unit}` : missing;
  const pixelCoords = (pixel) => pixel ? `(${pixel.map((v) => Number.isInteger(v) ? v : decimal(v)).join(", ")})` : missing;

  const pythonSyntax = {
    keywords: new Set("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield".split(" ")),
    builtins: new Set("abs bool dict enumerate float int len list max min open print range round set sorted str sum tuple zip".split(" ")),
    tokens: /#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:\d[\d_]*(?:\.[\d_]*)?|\.\d+)(?:[eE][+-]?\d+)?|[A-Za-z_]\w*|./gu,
  };
  const shellSyntax = {
    keywords: new Set("case do done elif else esac fi for function if in select then until while".split(" ")),
    builtins: new Set("awk bash cat cd echo exit export grep head ls printf python python3 read sed set sh sort tail test wc".split(" ")),
    tokens: /(?<!\S)#[^\n]*|"(?:\\.|[^"\\])*"|'[^']*'|\\.|<<-?|>>|&&|\|\||[;|&<>]|\$\{[^}]*\}|\$[\w#?@*!-]+|--?[\w-]+|[A-Za-z_]\w*|\d+|./gu,
  };

  function highlightedCode(content, shell = false) {
    const pane = element("pre", shell ? "trace-code trace-shell" : "trace-code");
    const lines = String(content ?? missing).split("\n");
    if (lines.length > 1 && lines.at(-1) === "") lines.pop();
    let pythonEnd;
    for (const [index, line] of lines.entries()) {
      const row = element("code", "trace-code-line");
      const number = element("span", "trace-line-number", index + 1);
      number.setAttribute("aria-hidden", "true");
      const code = element("span");
      const { keywords, builtins, tokens } = shell && !pythonEnd ? shellSyntax : pythonSyntax;
      for (const token of line.match(tokens) || []) {
        let syntax;
        if (pythonEnd && token === pythonEnd && line === pythonEnd) syntax = "keyword";
        else if (token.startsWith("#") && (token.length > 1 || !shell || pythonEnd)) syntax = "comment";
        else if (/^['"]/.test(token)) syntax = "string";
        else if (keywords.has(token)) syntax = "keyword";
        else if (tokens === shellSyntax.tokens && /^(?:[-$][\w{?-]|[|&;<>])/.test(token)) syntax = "keyword";
        else if (builtins.has(token)) syntax = "builtin";
        else if (/^\d/.test(token)) syntax = "number";
        code.append(syntax ? element("span", `syntax-${syntax}`, token) : token);
      }
      row.append(number, code);
      pane.append(row);
      if (pythonEnd) {
        if (line === pythonEnd) pythonEnd = undefined;
      } else if (shell) {
        // Recorded shell calls include Python passed on stdin via a here-document.
        pythonEnd = line.match(/\bpython3?\s+-\s+<<\s*(['"]?)([A-Za-z_]\w*)\1\s*$/)?.[2];
      }
    }
    return pane;
  }

  function filename(root, name, label, type = "python") {
    const line = element("div", "trace-filename");
    line.append(icon(type), element("code", "", format(name)));
    if (label) line.append(element("span", "", label));
    root.append(line);
  }

  function terminal(root, result) {
    const box = element("div", "trace-terminal");
    fields(box, [["Exit code", result.exit_code], ["Elapsed", result.elapsed_sec == null ? missing : `${format(result.elapsed_sec)} s`]]);
    for (const channel of ["stdout", "stderr"]) {
      const label = element("strong", "", channel);
      if (result.truncated?.[channel]) label.append(" (truncated)");
      if (result[channel] === "") {
        const empty = element("p", "trace-terminal-empty");
        empty.append(label, " (empty)");
        box.append(empty);
      } else {
        box.append(label, pre(result[channel]));
      }
    }
    root.append(box);
  }

  function diagram(projection) {
    const sketch = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    sketch.setAttribute("viewBox", "0 0 148 42");
    sketch.setAttribute("class", "trace-diagram");
    sketch.setAttribute("role", "img");
    sketch.setAttribute("aria-label", projection ? "Schematic of a segment projected onto an axis" : "Schematic of a measured segment");
    sketch.innerHTML = projection
      ? '<path d="M12 34h122" stroke="#7860a6"/><path d="M24 33 107 7m0 0-8 0m8 0-6 6" stroke="#396c28"/><path d="M107 8v26" stroke="#7860a6" stroke-dasharray="3 3"/><path d="M24 34h82l-5-4m5 4-5 4" stroke="#7860a6"/>'
      : '<path d="M24 29 122 12" stroke="#396c28"/><circle cx="24" cy="29" r="3" fill="#396c28"/><circle cx="122" cy="12" r="3" fill="#396c28"/>';
    return sketch;
  }

  function warnings(root, values) {
    for (const value of values || []) {
      const text = typeof value === "string" ? value : value.message || value.code || missing;
      root.append(element("span", "trace-warning", text));
    }
  }

  function controls(root, label, data, colorFor) {
    const { points = {}, kind, ratio, alpha, locator, length } = data;
    root.append(element("h5", "trace-subhead", label));
    const metrics = element("div", "trace-control-metrics");
    for (const [label, value] of [["Type", kind], ["r", ratio], ["\u03b1", alpha]]) {
      const item = element("span");
      item.append(element("small", "", label), element("code", "", format(value)));
      metrics.append(item);
    }
    root.append(metrics);
    const grid = element("div", "trace-controls-grid");
    for (const id of ["R0", "R1", "P", "A", "B"]) {
      const item = element("div");
      item.append(badge(id, colorFor), element("code", "", format(points[id])));
      grid.append(item);
    }
    root.append(grid);
    fields(root, [["Locator M (px)", locator, true], ["Target length", length, true]]);
  }

  const argControls = (a) => ({ points: a, kind: a.kind, ratio: a.length_ratio, alpha: a.anchor_fraction, locator: a.M });
  const resultControls = (r) => ({ points: r.ruler.controls, kind: r.kind, ratio: r.ruler.target_length_ratio_d,
    alpha: r.ruler.anchor_fraction, locator: r.ruler.M, length: r.ruler.length });
  const submittedControls = (r) => ({ points: r["points (x, y)"], kind: r.kind, ratio: r.r, alpha: r.alpha,
    locator: r["locator (x, y)"] });
  const normalized = (text) => typeof text === "string" ? text.trim().replace(/\s+/g, " ") : "";

  function render(step, input, output, { colorFor, submission, reference, pointName, script }) {
    const a = step.args;
    const r = step.result;
    switch (step.tool) {
      case "write_file": {
        filename(input, step.filename);
        input.append(highlightedCode(a.content));
        if (step.fileAction) {
          const lines = a.content == null ? missing : a.content.replace(/\r?\n$/, "").split("\n").length;
          const receipt = element("p", "trace-receipt");
          receipt.append(icon("python"), element("span", "",
            `${step.fileAction} ${step.filename} \u00b7 ${format(step.fileBytes)} bytes \u00b7 ${lines} lines`));
          output.append(receipt);
        }
        if (!step.fileAction || r.exit_code || r.stderr ||
            (r.stdout?.trim() && r.stdout.trim() !== `wrote ${a.path}`)) terminal(output, r);
        break;
      }
      case "run_python":
        filename(input, step.filename);
        fields(input, [["Args", a.args, true], ["Timeout (s)", a.timeout_seconds, true]]);
        if (script != null) input.append(highlightedCode(script));
        terminal(output, r);
        break;
      case "run_bash":
        input.append(highlightedCode(a.command, true));
        fields(input, [["Timeout (s)", a.timeout_seconds, true]]);
        terminal(output, r);
        break;
      case "read_file":
        filename(input, a.path ?? a.file_path, "", "file");
        fields(input, [["Offset", a.offset, true], ["Limit", a.limit, true]]);
        output.append(pre(r.content ?? r.stdout ?? (typeof r === "string" ? r : missing)));
        break;
      case "list_files": {
        filename(input, a.path ?? a.directory, "", "folder");
        const tree = r.files ?? r.entries;
        if (Array.isArray(tree)) {
          const list = element("ul", "trace-file-list");
          for (const item of tree) {
            const row = element("li");
            filename(row, item.path ?? item.name ?? item, "", item.type === "directory" ? "folder" : "file");
            list.append(row);
          }
          output.append(list);
        } else output.append(pre(r.stdout ?? (typeof r === "string" ? r : missing)));
        break;
      }
      case "measure_points":
        table(input, ["Point", "Name", "Pixel (x, y)"], a.points.map(({ id, pixel }) =>
          [badge(id, colorFor), pointName(id), pixelCoords(pixel)]));
        table(output, ["Point / Pixel", "X", "Y", "Z", "Depth / Validity"], a.points.map(({ id, pixel }) => {
          const point = r[id];
          const q = point?.quality;
          const name = element("div", "trace-point-name");
          name.append(badge(id, colorFor), element("small", "", pointName(id)),
            element("small", "trace-pixel", pixelCoords(point?.pixel ?? pixel)));
          const quality = element("div", "trace-quality");
          const fraction = q?.valid_fraction;
          const validity = fraction == null ? missing : fraction === 1 ? "valid" : `${decimal(fraction * 100)}% valid`;
          quality.append(element("code", "", decimal(q?.depth)),
            element("small", "trace-validity", validity));
          warnings(quality, q?.warnings);
          return [name, ...[0, 1, 2].map((i) => element("code", "", decimal(point?.xyz?.[i]))), quality];
        }), "trace-point-results");
        break;
      case "measure_relation":
        fields(input, [["ID", a.id, true], ["Start", a.start], ["End", a.end], ["Axis start", a.axis_start, true], ["Axis end", a.axis_end, true]]);
        output.append(diagram(r.signed_projection != null));
        fields(output, [["3D distance", r.distance], ...(a.axis_start != null || a.axis_end != null ?
          [["Signed projection", r.signed_projection]] : []), ["Vector XYZ", r.vector], ["Stored scalar", r.stored_scalar]]);
        break;
      case "calculate":
        input.append(pre(a.expression, "trace-formula"));
        fields(input, [["Save as", a.id, true], ...Object.entries(step.variables || {})]);
        output.append(element("p", "trace-equation", `${format(r.id)} = ${format(r.value)}`));
        break;
      case "inspect_region":
        fields(input, [["Bounds (x0, y0, x1, y1)", a.bounds], ["Annotated", a.annotated, true]]);
        fields(output, [["Bounds (x0, y0, x1, y1)", r.bounds], ["Coordinate frame", r.coordinate_frame], ["Annotated", r.annotated],
          ["State unchanged", r.state_unchanged]]);
        break;
      case "set_reference":
        fields(input, [["ID", a.id], ["R0 (px)", a.R0], ["R1 (px)", a.R1]]);
        output.append(diagram(false));
        fields(output, [["R0 \u2192 R1 (px)", r.R0 && r.R1 ? `${format(r.R0)} \u2192 ${format(r.R1)}` : undefined],
          ["Reference length d", r.length], ["Locked", r.locked], ["Constructible", r.constructible]]);
        warnings(output, r.warnings);
        break;
      case "preview_edit":
        controls(input, "Five-point control", argControls({
          ...(reference && { R0: reference.R0, R1: reference.R1 }), ...a,
        }), colorFor);
        fields(input, [["Edit ID", a.id, true], ["Object", a.object_id, true], ["Reference ID", a.reference_id, true], ["Mode", a.mode, true]]);
        if (a.description != null) textBlock(input, "Description", a.description);
        textBlock(input, "Edit instruction", a.edit_prompt);
        if (a.edit_prompt_en != null) textBlock(input, "English instruction in log", a.edit_prompt_en);
        if (a.companion) controls(input, "Companion control", argControls({
          ...(reference && { R0: reference.R0, R1: reference.R1 }), ...a.companion,
        }), colorFor);
        if (a.coupling) textBlock(input, "Coupling", a.coupling.description);
        if (r.ruler) {
          controls(output, "Target ruler", resultControls(r), colorFor);
          fields(output, [["Target endpoints (px)", r.ruler.target_pixels], ["Reference length d", r.ruler.reference_length]]);
          warnings(output, r.ruler.warnings);
        }
        if (r.companion?.ruler) {
          controls(output, "Companion ruler", resultControls(r.companion), colorFor);
          fields(output, [["Target endpoints (px)", r.companion.ruler.target_pixels]]);
          warnings(output, r.companion.ruler.warnings);
        }
        if (r.coupling) textBlock(output, "Coupling", r.coupling.description);
        break;
      case "submit_plan":
        textBlock(input, "Summary", a.summary);
        fields(output, [["Status", r.status], ["Control", r.control_contract],
          ["Warnings do not block submission", r.quality_warnings_do_not_block_submission]]);
        const summary = normalized(r.summary);
        const visibleNote = normalized(step.commentary) && normalized(step.commentary) !== missing ? step.commentary : step.note;
        if (summary && ![a.summary, visibleNote].some((text) => normalized(text) === summary)) textBlock(output, "Summary", r.summary);
        controls(output, "Submitted controls", submittedControls(submission), colorFor);
        if (submission["companion ruler"]) controls(output, "Companion ruler", submittedControls(submission["companion ruler"]), colorFor);
        textBlock(output, "Edit instruction", submission["edit instruction"]);
        if (submission["English edit instruction"] != null) textBlock(output, "English instruction in log", submission["English edit instruction"]);
        break;
      default:
        input.append(pre(missing));
        output.append(pre(missing));
    }
  }

  return { element, icon, toolIcon: (tool) => icon(toolIcons[tool]), format, badge, pre, render };
})();
