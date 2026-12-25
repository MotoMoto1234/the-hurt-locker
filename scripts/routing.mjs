import { isDamageCard, rechargeCardData } from "./feed.mjs";

let ID = "the-hurt-locker";
let enabled = key => game.settings.get(ID, key);

let lockerRender = Symbol("Hurt Locker card");

export function renderLockerMessage(message) {
  return foundry.applications.sidebar.tabs.ChatLog.renderMessage(message, {
    canDelete: false, canClose: false, [lockerRender]: true
  });
}

export function routed(message) {
  let gm = game.user.isGM;
  if (message?.type === "midi-qol.damage") {
    return enabled(gm ? "routeGM" : "routePlayer") && isDamageCard(message, gm);
  }
  return ["recharge", "base"].includes(message?.type) && enabled("routeRecharge") && enabled("includeRecharge")
    && Boolean(rechargeCardData(message, gm));
}

function placeholder(message) {
  let node = document.createElement("li");
  node.className = "message hl-routed";
  node.dataset.messageId = message.id;
  node.setAttribute("aria-hidden", "true");
  return node;
}

export function availableSource(message) {
  let source = message.type === "midi-qol.damage" && message.getOriginatingMessage();
  if (source !== message && source?.visible && source.isContentVisible && !routed(source)) return source;
}

async function refreshLog(chat) {
  let log = chat?.element?.querySelector(".chat-scroll > .chat-log");
  if (!log) return;
  let replacements = [];
  for (let node of Array.from(log.children)) {
    let message = game.messages.get(node.dataset.messageId);
    if (!message?.visible || node.classList.contains("deleting")) continue;
    let hide = routed(message);
    if (hide === node.classList.contains("hl-routed")) continue;
    try {
      let replacement = hide ? placeholder(message) : await chat.constructor.renderMessage(message);
      replacements.push({ node, replacement, message, hide });
    } catch (error) {
      console.error(`The Hurt Locker | Could not restore ${message.id}`, error);
    }
  }
  for (let { node, replacement, message, hide } of replacements) {
    if (node.parentElement === log && game.messages.get(message.id) === message
      && message.visible && hide === routed(message)) node.replaceWith(replacement);
  }
}

export function refreshRouting() {
  for (let chat of [ui.chat, ui.chat?.popout]) {
    if (chat?.rendered) refreshLog(chat).catch(error => console.error("The Hurt Locker | Chat refresh failed", error));
  }
}

function attachPaging(chat) {
  let scroll = chat.element.querySelector(".chat-scroll");
  if (!scroll || scroll.querySelector(".hl-history")) return;
  let log = scroll.querySelector(".chat-log");
  let button = document.createElement("button");
  button.type = "button";
  button.className = "hl-history";
  button.textContent = "Load older messages";
  if (typeof chat.renderBatchForward === "function") {
    // Let Prune's initial 100 ms top-prune finish before asking it to page backwards.
    button.disabled = true;
    setTimeout(() => { button.disabled = false; }, 150);
  }
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      let first = log.firstElementChild;
      await chat.renderBatch(CONFIG.ChatMessage.batchSize);
      if (log.firstElementChild === first) ui.notifications.info("No older messages loaded.");
    } finally {
      button.disabled = false;
    }
  });
  scroll.prepend(button);
}

export function registerRouting(onChange) {
  for (let [key, name, hint] of [
    ["routeGM", "GM damage cards only in The Hurt Locker", "Move the GM’s Midi-QOL damage results out of GM chat."],
    ["routePlayer", "Player damage cards only in The Hurt Locker", "Move each player’s Midi-QOL damage results out of their chat."],
    ["routeRecharge", "Recharge cards only in The Hurt Locker", "Only moves rolls the viewer can see in their locker. Requires Show PC and NPC recharge cards."]
  ]) {
    game.settings.register(ID, key, {
      name, hint: `${hint} Applies even with the window closed. Turn off to restore chat history.`,
      scope: "world", config: true, type: Boolean, default: false, onChange
    });
  }
  if (!game.modules.get("midi-qol")?.active) return;
  libWrapper.register(ID, "CONFIG.ui.chat.renderMessage", function(wrapped, message, ...args) {
    if (!args[0]?.[lockerRender] && routed(message)) return Promise.resolve(placeholder(message));
    return wrapped(message, ...args);
  }, "MIXED");
  libWrapper.register(ID, "CONFIG.ui.chat.prototype.notify", function(wrapped, message, ...args) {
    if (!routed(message)) return wrapped(message, ...args);
  }, "MIXED");
  Hooks.on("renderChatLog", attachPaging);
}
