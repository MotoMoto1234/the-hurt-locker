let lamps = [
  ["movement", "Movement", "shoe-prints"],
  ["action", "Action", "swords"],
  ["bonus", "Bonus Action", "bolt"],
  ["reaction", "Reaction", "shield"]
];

function formatDistance(c, turn) {
  let units = c.token?.parent?.grid?.units || c.parent.scene?.grid?.units || "";
  return [Number(turn.distance.toFixed(1)), units].filter(Boolean).join(" ");
}

export function hint(c, turn, key, label) {
  if (key === "movement") {
    if (turn.distance) return "You moved " + formatDistance(c, turn) + " this turn.";
    return turn.movement ? "Movement marked manually." : "No movement recorded.";
  }
  if (!turn[key].length) return label + " available.";
  let counts = new Map();
  for (let name of turn[key]) if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  if (!counts.size) return label + " marked manually.";
  let items = Array.from(counts, ([name, n]) => n === 1 ? name : name + " ×" + n);
  return items.join(", ") + " used your " + label + ".";
}

function nameOf(c) {
  return c.name || c.token?.name || c.actor.name;
}

function identity(button, c) {
  if (!button.firstElementChild) {
    let img = document.createElement("img");
    img.alt = "";
    img.className = "hl-portrait";
    button.append(img, document.createElement("span"));
  }
  let [img, label] = button.children;
  let src = c.img || c.token?.texture.src;
  if (!src || /\.(webm|mp4|m4v)(\?|$)/i.test(src)) src = c.actor.img;
  if (img.getAttribute("src") !== src) img.src = src;
  let name = nameOf(c);
  if (label.textContent !== name) label.textContent = name;
  return name;
}

function closePicker(strip) {
  strip.querySelector(".hl-options").hidden = true;
  strip.querySelector(".hl-picker").setAttribute("aria-expanded", "false");
}

function initialize(strip) {
  strip.innerHTML = `
    <div class="hl-turn-top">
      <div class="hl-identity">
        <button type="button" class="hl-picker" aria-expanded="false"></button>
        <div class="hl-options" hidden></div>
        <div class="hl-caption">Attacks or Actions this turn</div>
      </div>
      <div class="hl-tally">
        <button type="button" aria-label="Subtract one" class="hl-minus">−</button>
        <output aria-label="Attacks or Actions this turn" aria-live="polite"></output>
        <button type="button" aria-label="Add one" class="hl-plus">+</button>
      </div>
    </div>
    <div class="hl-lights"></div>`;
  let picker = strip.querySelector(".hl-picker");
  let list = strip.querySelector(".hl-options");
  picker.onclick = () => {
    list.hidden = !list.hidden;
    picker.setAttribute("aria-expanded", String(!list.hidden));
    if (!list.hidden) list.querySelector("[aria-current=true]")?.focus();
  };
  strip.querySelector(".hl-identity").addEventListener("focusout", event => {
    if (!event.currentTarget.contains(event.relatedTarget)) closePicker(strip);
  });
  strip.querySelector(".hl-identity").addEventListener("keydown", event => {
    if (event.key !== "Escape" || list.hidden) return;
    event.preventDefault();
    event.stopPropagation();
    closePicker(strip);
    picker.focus();
  });
  for (let [key, , icon] of lamps) {
    let button = document.createElement("button");
    button.type = "button";
    button.className = "hl-lamp hl-" + key;
    button.innerHTML = `<i aria-hidden="true" class="fa-solid fa-${icon}"></i><span></span>`;
    strip.querySelector(".hl-lights").append(button);
  }
}

function updatePicker(strip, current, choices, state, select) {
  let picker = strip.querySelector(".hl-picker");
  let list = strip.querySelector(".hl-options");
  picker.title = identity(picker, current);
  picker.disabled = choices.length < 2;
  if (picker.disabled) {
    closePicker(strip);
    picker.querySelector("i")?.remove();
    list.replaceChildren();
    return;
  }
  if (!picker.querySelector("i")) {
    let caret = document.createElement("i");
    caret.className = "fa-solid fa-chevron-down";
    picker.append(caret);
  }
  let rows = new Map(Array.from(list.children, row => [row.dataset.id, row]));
  for (let [index, c] of choices.entries()) {
    let row = rows.get(c.id) ?? document.createElement("button");
    row.type = "button";
    row.dataset.id = c.id;
    row.setAttribute("aria-current", String(c === current));
    let name = identity(row, c);
    let turn = state(c);
    let used = [];
    for (let [i, [key, text]] of lamps.entries()) {
      let dot = row.children[i + 2];
      if (!dot) {
        dot = document.createElement("span");
        dot.className = "hl-dot hl-" + key;
        row.append(dot);
      }
      let lit = key === "movement" ? turn.movement : turn[key].length > 0;
      dot.dataset.lit = String(lit);
      if (lit) used.push(text);
    }
    row.title = name + (used.length ? " · Used " + used.join(", ") : " · No uses recorded");
    row.setAttribute("aria-label", row.title);
    row.onclick = () => {
      closePicker(strip);
      picker.focus();
      select(c);
    };
    if (list.children[index] !== row) list.insertBefore(row, list.children[index] ?? null);
    rows.delete(c.id);
  }
  for (let row of rows.values()) row.remove();
}

export function renderStrip(strip, current, choices, state, select, change) {
  strip.hidden = !current;
  if (!current) {
    if (strip.childElementCount) strip.replaceChildren();
    return;
  }
  if (!strip.childElementCount) initialize(strip);
  updatePicker(strip, current, choices, state, select);
  let turn = state(current);
  let output = strip.querySelector("output");
  if (output.textContent !== String(turn.count)) output.textContent = String(turn.count);
  let minus = strip.querySelector(".hl-minus");
  minus.disabled = turn.count === 0;
  minus.onclick = () => change({ type: "adjust", delta: -1 });
  strip.querySelector(".hl-plus").onclick = () => change({ type: "adjust", delta: 1 });
  for (let [key, label] of lamps) {
    let button = strip.querySelector(".hl-lamp.hl-" + key);
    let lit = key === "movement" ? turn.movement : turn[key].length > 0;
    button.setAttribute("aria-pressed", String(lit));
    button.title = hint(current, turn, key, label);
    button.setAttribute("aria-label", button.title + " Click to toggle.");
    let text = key === "bonus" ? "Bonus" : label;
    button.querySelector("span").textContent = key === "movement" && turn.distance ? formatDistance(current, turn) : text;
    button.onclick = () => {
      closePicker(strip);
      change({ type: "toggle", key });
    };
  }
}
