import { cardLimit, DamageFeed, rechargeCardData, isLockerCard } from "./feed.mjs";
import { refillCombatants, registerTurnRecharge } from "./recharge.mjs";
import { registerRouting, refreshRouting, routed, availableSource } from "./routing.mjs";
import { registerTrackerSettings, startTracker, refreshStrip } from "./turns.mjs";

let ID = "the-hurt-locker";
let locker;
let windowChanges = Promise.resolve();
let startedCombats = new Set();
let buttons = new Set();
let preferenceWrites = Promise.resolve();

let jumpRequest = 0;
let pendingJump = Promise.resolve();
let cardPing;

function save(key, value) {
  preferenceWrites = preferenceWrites.then(() => game.settings.set(ID, key, value)).catch(error => {
    console.error("The Hurt Locker | Could not save preference", error);
  });
  return preferenceWrites;
}

function updateButtons() {
  for (let button of buttons) {
    if (!button.isConnected) { buttons.delete(button); continue; }
    button.setAttribute("aria-pressed", String(Boolean(locker?.rendered)));
  }
}

function addButton(chatControls) {
  let controls = chatControls?.querySelector(".control-buttons") ?? chatControls;
  if (!controls || controls.querySelector(".hurt-locker-toggle")) return;
  let button = document.createElement("button");
  button.type = "button";
  button.className = "ui-control icon fa-solid fa-vault hurt-locker-toggle";
  button.setAttribute("aria-label", "Toggle The Hurt Locker");
  button.setAttribute("title", "The Hurt Locker");
  button.addEventListener("click", () => void toggle());
  controls.append(button);
  buttons.add(button);
  updateButtons();
}

function markRechargeCard({ subject }, dialog, message) {
  if (!subject?.actor || message.create === false) return;
  let item = subject.item ?? subject;
  foundry.utils.setProperty(message, `data.flags.${ID}.rechargeItem`, item.name);
}

async function findChatCard(log, chat, message, request) {
  let selector = `:scope > .message[data-message-id="${CSS.escape(message.id)}"]`;
  let card = log.querySelector(selector);
  if (card) return card;

  let positions = new Map(game.messages.contents.map((entry, index) => [entry.id, index]));
  let target = positions.get(message.id);
  if (target === undefined) return;
  let oldest = positions.get(log.firstElementChild?.dataset.messageId) ?? positions.size;
  let newest = positions.get(log.lastElementChild?.dataset.messageId);
  let forward = newest !== undefined && target > newest;
  if (!forward && target >= oldest) return;
  if (forward && typeof chat.renderBatchForward !== "function") return;

  let distance = forward ? target - newest : oldest - target;
  while (distance > 0 && request === jumpRequest && log.isConnected) {
    let size = Math.min(distance, CONFIG.ChatMessage.batchSize);
    if (forward) await chat.renderBatchForward(size);
    else await chat.renderBatch(size);
    card = log.querySelector(selector);
    if (card) return card;
    let edge = forward ? log.lastElementChild : log.firstElementChild;
    let index = positions.get(edge?.dataset.messageId);
    let nextDistance = forward ? target - index : index - target;
    if (nextDistance < distance) distance = nextDistance;
    // Native backward batches can advance past a full page of private messages without adding a node.
    else if (!forward && typeof chat.renderBatchForward !== "function") distance -= size;
    else break;
  }
}

async function jumpToChat(id, request) {
  if (request !== jumpRequest) return;
  let message = game.messages.get(id);
  if (!eligible(message)) return ui.notifications.info("This chat card is no longer available.");
  let origin = availableSource(message);
  let chat = ui.chat.popout?.rendered ? ui.chat.popout : ui.chat;
  if (chat.isPopout && chat.minimized) await chat.maximize();
  chat.activate();
  let log = chat.element.querySelector(".chat-scroll > .chat-log");
  let targets = origin && origin !== message ? [origin] : [];
  if (!routed(message)) targets.push(message);
  for (let target of targets) {
    if (!target.visible || !target.isContentVisible) continue;
    let card = await findChatCard(log, chat, target, request);
    if (request !== jumpRequest) return;
    if (!eligible(game.messages.get(id))) return;
    if (!game.messages.has(target.id) || !target.visible || !target.isContentVisible
      || !card?.isConnected || !card.getClientRects().length) continue;
    card.scrollIntoView({ block: "center", behavior: "instant" });
    cardPing?.cancel();
    let glow = { outline: "2px solid #ffbd69", outlineOffset: "-2px", boxShadow: "inset 0 0 12px #e9964275, 0 0 8px #ffc677" };
    let reducedMotion = card.ownerDocument.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cardPing = card.animate(reducedMotion ? [glow, glow] : [
      glow, { ...glow, offset: 0.55 }, { outline: "2px solid transparent", outlineOffset: "-2px", boxShadow: "inset 0 0 0 transparent" }
    ], { id: "hurt-locker-chat-ping", duration: 2000, easing: "ease-out" });
    cardPing.onfinish = event => { if (cardPing === event.target) cardPing = undefined; };
    return;
  }
  ui.notifications.info("This card is unavailable in the chat log.");
}

function chatButton(message) {
  let button = document.createElement("button");
  button.type = "button";
  button.className = "hl-chat-jump";
  let icon = document.createElement("span");
  icon.className = "hl-crosshairs";
  icon.setAttribute("aria-hidden", "true");
  button.append(icon);
  button.title = message.type === "midi-qol.damage" ? "Show source card in chat" : "Show recharge roll in chat";
  button.setAttribute("aria-label", button.title);
  button.addEventListener("click", event => {
    event.stopPropagation();
    let request = ++jumpRequest;
    pendingJump = pendingJump.then(() => jumpToChat(message.id, request)).catch(error => {
      console.error("The Hurt Locker | Could not locate chat card", error);
      ui.notifications.warn("The Hurt Locker could not locate this chat card.");
    });
  });
  return button;
}

function renderRechargeCard(message, { itemName, success, total }) {
  let node = document.createElement("li");
  node.className = "hl-recharge";
  node.dataset.messageId = message.id;
  node.dataset.success = String(success);

  let name = document.createElement("strong");
  name.className = "hl-recharge-name";
  name.textContent = itemName;
  let outcome = document.createElement("span");
  outcome.className = "hl-recharge-outcome";
  outcome.textContent = success ? "Recharged" : "Did not recharge";
  let result = document.createElement("span");
  result.className = "hl-recharge-roll";
  result.textContent = `Roll ${total}`;
  node.append(name, outcome, result);
  if (!routed(message)) node.append(chatButton(message));
  return node;
}

function eligible(message) {
  return isLockerCard(message, game.user.isGM, game.settings.get(ID, "includeRecharge"));
}

class HurtLocker extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS = {
    id: ID,
    classes: ["hurt-locker"],
    window: { title: "The Hurt Locker", icon: "fa-solid fa-vault", resizable: true, minimizable: true },
    position: { width: 440, height: 620 }
  };

  constructor(options = {}) {
    super(options);
    this.feed = new DamageFeed({
      source: () => game.messages.contents,
      isGM: () => game.user.isGM,
      limit: () => game.settings.get(ID, "cardLimit"),
      includeRecharge: () => game.settings.get(ID, "includeRecharge"),
      render: message => this.renderCard(message),
      commit: nodes => this.commitCards(nodes),
      error: (error, message) => {
        console.error(`The Hurt Locker | Could not render card ${message.id}`, error);
        let node = document.createElement("li");
        node.className = "hl-card-error";
        node.dataset.messageId = message.id;
        node.textContent = "This card could not be rendered. Check chat or disable exclusive routing.";
        return node;
      }
    });
    this.savePosition = foundry.utils.debounce(position => void save("position", position), 300);
  }

  async _renderHTML() {
    let shell = document.createElement("div");
    shell.className = "hl-shell";
    shell.innerHTML = `
      <header class="hl-banner">
        <div class="hl-insignia" aria-hidden="true"><i class="fa-solid fa-vault"></i></div>
        <div><div class="hl-eyebrow">${game.user.isGM ? "GAME MASTER" : "PLAYER"} / DAMAGE CONTROL</div><h2>The Hurt Locker</h2></div>
      </header>
      <section class="hl-turn" aria-label="Combat turn tracker" hidden></section>
      <div class="hl-toolbar">
        <span><span class="hl-status-dot" aria-hidden="true"></span> Latest cards</span>
        <label>Keep <select class="hl-limit" aria-label="Number of cards to keep">
          ${Array.from({ length: 8 }, (_, index) => `<option value="${index + 3}">${index + 3}</option>`).join("")}
        </select></label>
      </div>
      <div class="hl-scroll hl-at-top">
        <div class="hl-empty"><i class="fa-solid fa-shield-heart" aria-hidden="true"></i>
          <h3>All quiet. For now.</h3><p>${game.user.isGM ? "Midi-QOL damage cards will appear here." : "Damage cards shared with players will appear here."}</p>
          <p>${game.user.isGM ? "Enable recharge cards in module settings to see rolls posted to chat." : "Recharge rolls for actors you own appear here when enabled."}</p>
        </div>
        <ol class="hl-cards themed theme-light" aria-label="Recent cards, newest first"></ol>
      </div>
      <footer class="hl-footer"><span class="hl-count">0 cards</span><span>NEWEST FIRST <span aria-hidden="true">↑</span></span></footer>`;
    let select = shell.querySelector(".hl-limit");
    select.value = String(cardLimit(game.settings.get(ID, "cardLimit")));
    select.addEventListener("change", () => void save("cardLimit", cardLimit(select.value)));
    let scroll = shell.querySelector(".hl-scroll");
    scroll.addEventListener("scroll", () => {
      scroll.classList.toggle("hl-at-top", scroll.scrollTop <= 2);
    }, { passive: true });
    return shell;
  }

  _replaceHTML(result, content) { content.replaceChildren(result); }

  _onRender() {
    refreshStrip();
    this.feed.open();
    void save("open", true);
    updateButtons();
  }

  _onPosition(position) {
    if (!this.rendered || this.minimized) return;
    let { top, left, width, height } = position;
    if ([top, left, width, height].every(Number.isFinite)) this.savePosition({ top, left, width, height });
  }

  async close(options = {}) {
    this.feed.stop();
    await super.close(options);
    void save("open", false);
    updateButtons();
    return this;
  }

  async renderCard(message) {
    if (!eligible(message)) return null;
    let recharge = rechargeCardData(message, game.user.isGM);
    if (recharge) return renderRechargeCard(message, recharge);
    let node = await foundry.applications.sidebar.tabs.ChatLog.renderMessage(message);
    if (!eligible(message)) return null;
    node.classList.add("hl-card");
    let header = node.querySelector(":scope > .message-header");
    let timestamp = header?.querySelector(".message-timestamp");
    let tools = document.createElement("div");
    tools.className = "hl-card-tools";
    if (timestamp) tools.append(timestamp);
    if (!routed(message) || availableSource(message)) tools.append(chatButton(message));
    node.prepend(tools);
    header?.remove();
    node.querySelector(".midi-qol-damage-card")?.classList.remove("collapsed");
    node.querySelectorAll(".message-delete, .message-dismiss").forEach(control => control.remove());
    return node;
  }

  commitCards(nodes) {
    let list = this.element?.querySelector(".hl-cards");
    if (!list) return;
    let scroll = this.element.querySelector(".hl-scroll");
    let atTop = scroll.scrollTop <= 2;
    scroll.classList.toggle("hl-at-top", atTop);
    let keep = new Set(nodes);
    for (let child of [...list.children]) if (!keep.has(child)) child.remove();
    for (let index = 0; index < nodes.length; index++) {
      if (list.children[index] !== nodes[index]) list.insertBefore(nodes[index], list.children[index] ?? null);
    }
    this.element.querySelector(".hl-empty").hidden = nodes.length > 0;
    this.element.querySelector(".hl-count").textContent = `${nodes.length} / ${cardLimit(game.settings.get(ID, "cardLimit"))} cards`;
    if (atTop) scroll.scrollTop = 0;
  }
}

function restoredPosition() {
  let saved = game.settings.get(ID, "position");
  let width = Math.min(Math.max(Number(saved.width) || 440, 340), window.innerWidth);
  let height = Math.min(Math.max(Number(saved.height) || 620, 300), window.innerHeight);
  let position = { width, height };
  if (Number.isFinite(saved.left)) position.left = Math.max(0, Math.min(saved.left, window.innerWidth - width));
  if (Number.isFinite(saved.top)) position.top = Math.max(0, Math.min(saved.top, window.innerHeight - height));
  return position;
}

function changeWindow(open) {
  windowChanges = windowChanges.then(async () => {
    let show = open ?? !locker?.rendered;
    if (!show) {
      if (locker?.rendered) await locker.close();
      return;
    }
    locker ??= new HurtLocker({ position: restoredPosition() });
    if (!locker.rendered) await locker.render({ force: true, position: restoredPosition() });
    else if (locker.minimized) await locker.maximize();
  }).catch(error => {
    console.error("The Hurt Locker | Could not change window visibility", error);
    ui.notifications.error("The Hurt Locker could not update its window. See the console for details.");
  });
  return windowChanges;
}

function toggle() { return changeWindow(); }

function combatChanged(combat, deleted = false) {
  let wasStarted = startedCombats.has(combat.id);
  let isStarted = !deleted && combat.started;
  if (isStarted) startedCombats.add(combat.id);
  else startedCombats.delete(combat.id);
  if (isStarted && !wasStarted) refillCombatants(combat.combatants);
  if (!game.settings.get(ID, "autoCombat") || wasStarted === isStarted) return;
  if (isStarted) return changeWindow(true);
  if (!startedCombats.size) return changeWindow(false);
}

Hooks.once("init", () => {
  registerTrackerSettings();
  game.settings.register(ID, "autoCombat", {
    name: "Automatically open and close with combat",
    hint: "Open The Hurt Locker when combat starts and close it when the last running encounter ends or resets. Applies to this client only.",
    scope: "client", config: true, type: Boolean, default: true
  });
  game.settings.register(ID, "cardLimit", {
    name: "Cards to keep", hint: "Maximum damage and recharge cards in The Hurt Locker combined (3–10). Newest cards appear first.",
    scope: "client", config: true, type: Number, default: 5, range: { min: 3, max: 10, step: 1 },
    onChange: value => {
      let select = locker?.element?.querySelector(".hl-limit");
      if (select) select.value = String(cardLimit(value));
      locker?.feed.reload();
    }
  });
  game.settings.register(ID, "position", { scope: "client", config: false, type: Object, default: {} });
  game.settings.register(ID, "open", { scope: "client", config: false, type: Boolean, default: false });
  game.keybindings.register(ID, "toggle", {
    name: "Toggle The Hurt Locker", hint: "Show or close your card window.",
    editable: [{ key: "KeyH", modifiers: ["Alt"] }],
    onDown: () => { void toggle(); return true; }
  });
  Hooks.on("midi-qol.preTargetDamageApplication", (_token, { workflow }) => {
    let id = workflow.itemCardId;
    if (id) foundry.utils.setProperty(workflow.flagTags ??= {}, `${ID}.sourceMessage`, id);
  });
  Hooks.on("dnd5e.preRollRecharge", markRechargeCard);
});

Hooks.once("setup", () => {
  registerTurnRecharge();
  game.settings.register(ID, "includeRecharge", {
    name: "Show PC and NPC recharge cards",
    hint: game.user.isGM
      ? "Display recharge rolls from chat in your locker. Set automatic rolls for both under Configure Combat → NPCs → Recharge Abilities."
      : "Show recharge rolls you can see in chat for PCs and NPCs you own. Your GM controls automatic rolls.",
    scope: "client", config: true, type: Boolean, default: !game.user.isGM,
    onChange: () => {
      if (game.settings.get(ID, "routeRecharge")) refreshRouting();
      locker?.feed.reload();
    }
  });
  registerRouting(foundry.utils.debounce(() => {
    refreshRouting();
    if (locker?.feed.active) locker.feed.open();
  }, 50));
});

Hooks.once("ready", () => {
  if (!game.modules.get("midi-qol")?.active) {
    ui.notifications.warn("The Hurt Locker requires Midi-QOL to be enabled.");
    return;
  }
  game.modules.get(ID).api = Object.freeze({ toggle });
  startTracker(() => locker?.rendered ? locker.element?.querySelector(".hl-turn") : null);
  Hooks.on("renderCombatSettingsConfig", (_app, element) => {
    let group = element.querySelector("[name=autoRecharge]")?.closest(".form-group");
    let hint = group?.querySelector(".hint");
    if (hint && !hint.querySelector(".hl-pc-recharge")) {
      let note = document.createElement("span");
      note.className = "hl-pc-recharge";
      note.textContent = " The Hurt Locker also applies this setting to PC items and activities at the start of each PC’s turn.";
      hint.append(note);
    }
  });
  startedCombats = new Set(game.combats.contents.filter(combat => combat.started).map(combat => combat.id));
  Hooks.on("createCombat", combat => {
    if (!combat.started) refillCombatants(combat.combatants);
    combatChanged(combat);
  });
  Hooks.on("createCombatant", combatant => {
    if (!combatant.parent.started) refillCombatants([combatant]);
  });
  Hooks.on("updateCombat", combat => combatChanged(combat));
  Hooks.on("deleteCombat", combat => combatChanged(combat, true));
  Hooks.on("renderChatInput", (_app, elements) => addButton(elements["#chat-controls"]));
  Hooks.on("createChatMessage", message => locker?.feed.changed(message));
  Hooks.on("updateChatMessage", message => locker?.feed.changed(message));
  Hooks.on("deleteChatMessage", message => locker?.feed.changed(message, true));
  if (!game.user.isGM) {
    let ownershipChanged = () => {
      locker?.feed.reload();
      if (game.settings.get(ID, "routeRecharge") && game.settings.get(ID, "includeRecharge")) refreshRouting();
    };
    Hooks.on("updateActor", (_actor, changes) => {
      if ("ownership" in changes) ownershipChanged();
    });
    Hooks.on("deleteActor", ownershipChanged);
    Hooks.on("deleteToken", ownershipChanged);
    Hooks.on("updateToken", (_token, changes) => {
      if (["actorId", "actorLink", "delta"].some(key => key in changes)) ownershipChanged();
    });
  }
  addButton(document.getElementById("chat-controls"));
  if (game.settings.get(ID, "open")) void changeWindow(true);
});
