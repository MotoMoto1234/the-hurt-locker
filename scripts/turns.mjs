import { renderStrip } from "./turn-strip.mjs";

let ID = "the-hurt-locker";
let channel = "module." + ID;
let lights = ["movement", "action", "bonus", "reaction"];
let encounters = new Map();
let seen = new WeakSet();
let cards = new Set();
let getStrip;
let exclusions = new Set();
let recovery;

export function blankTurn() {
  return { count: 0, distance: 0, movement: false, action: [], bonus: [], reaction: [] };
}

function allowed(combatant, user) {
  return Boolean(combatant?.actor && user && (user.isGM || combatant.actor.testUserPermission(user, "OWNER")));
}

function stamp(combat) {
  return combat.round + "/" + (combat.combatant?.id ?? "");
}

function encounter(combat) {
  if (!combat?.started || !game.combats.has(combat.id)) return;
  let record = encounters.get(combat.id);
  if (!record) {
    record = { turns: new Map() };
    encounters.set(combat.id, record);
  }
  let current = combat.combatant;
  if (record.stamp !== stamp(combat)) {
    record.stamp = stamp(combat);
    if (current) {
      record.turns.delete(current.id);
      if (allowed(current, game.user)) record.selection = current.id;
    }
  }
  return record;
}

export function activation(activity, workflow, options = {}) {
  let type = activity?.effectiveActivationType ?? activity?.activation?.type;
  let cost = Number(activity?.activation?.value ?? 1);
  if (options.castUsesReaction || workflow?.itemUsesReaction || workflow?.workflowOptions?.castUsesReaction)
    return "reaction";
  if (options.castUsesBonusAction || workflow?.itemUsesBonusAction || workflow?.workflowOptions?.castUsesBonusAction)
    return "bonus";
  if (!(cost > 0)) return;
  if (type?.startsWith("reaction") && !options.notReaction && !workflow?.workflowOptions?.notReaction) return "reaction";
  if (type === "bonus" && !options.notBonusAction && !workflow?.workflowOptions?.notBonusAction) return "bonus";
  if (type === "action" && cost === 1) return "action";
}

export function sourceCombatant(combat, actor, tokenId) {
  if (!actor || !combat?.started) return;
  let matches = combat.turns.filter(c => c.actor?.uuid === actor.uuid && (!tokenId || c.tokenId === tokenId));
  if (matches.length === 1) return matches[0];
  if (matches.includes(combat.combatant)) return combat.combatant;
}

export function applyChange(turn, change, onTurn) {
  let key = change?.key;
  switch (change?.type) {
    case "use": {
      if (!["action", "bonus", "reaction"].includes(key) || (!onTurn && key !== "reaction")) return false;
      if (typeof change.name !== "string" || !change.name || change.name.length > 160 || exclusions.has(change.name)) return false;
      if (key === "action") turn.count++;
      if (turn[key].length === 32) turn[key].shift();
      turn[key].push(change.name);
      return true;
    }
    case "adjust":
      if (change.delta !== 1 && change.delta !== -1) return false;
      turn.count = Math.max(0, turn.count + change.delta);
      return true;
    case "toggle":
      if (!lights.includes(key)) return false;
      if (key === "movement") {
        turn.movement = !turn.movement;
        if (!turn.movement) turn.distance = 0;
      } else turn[key] = turn[key].length ? [] : [null];
      return true;
    default: return false;
  }
}

function send(data, users) {
  let recipients = users.filter(user => user.active && user.id !== game.user.id).map(user => user.id);
  if (recipients.length) game.socket.emit(channel, data, { recipients });
}

function publish(c, turn) {
  send({ type: "state", combat: c.parent.id, id: c.id, stamp: stamp(c.parent), turn },
    game.users.filter(user => allowed(c, user)));
}

function processChange(c, change) {
  let record = encounter(c.parent);
  if (!record) return;
  let turn = record.turns.get(c.id) ?? blankTurn();
  if (!applyChange(turn, change, c === c.parent.combatant)) return;
  record.turns.set(c.id, turn);
  if (game.user.isActiveGM) publish(c, turn);
  refreshStrip();
}

function submit(c, change) {
  if (!enabled() || !allowed(c, game.user) || !c.parent.started) return;
  let gm = game.users.activeGM;
  if (!gm || game.user.isActiveGM) return processChange(c, change);
  send({ type: "change", combat: c.parent.id, id: c.id, stamp: stamp(c.parent), change }, [gm]);
}

function snapshot(user) {
  let rows = [];
  for (let combat of game.combats.contents) {
    let record = encounter(combat);
    if (!record) continue;
    for (let [id, turn] of record.turns) {
      let c = combat.combatants.get(id);
      if (allowed(c, user) && allowed(c, game.user)) rows.push({ combat: combat.id, stamp: record.stamp, id, turn });
    }
  }
  return rows;
}

function validTurn(turn) {
  return Number.isSafeInteger(turn?.count) && turn.count >= 0 && Number.isFinite(turn.distance) && turn.distance >= 0
    && typeof turn.movement === "boolean" && ["action", "bonus", "reaction"].every(key =>
      Array.isArray(turn[key]) && turn[key].length <= 32 && turn[key].every(name =>
        name === null || (typeof name === "string" && name.length <= 160)));
}

function receive(packet, senderId) {
  let user = game.users.get(senderId);
  if (!enabled() || !user || !packet) return;
  if (packet.type === "sync" && game.user.isActiveGM) {
    let rows = snapshot(user);
    if (rows.length) send({ type: "snapshot", rows }, [user]);
    return;
  }
  if (packet.type === "recover" && user === game.users.activeGM) {
    let rows = snapshot(user);
    if (rows.length) send({ type: "backup", request: packet.request, rows }, [user]);
    return;
  }
  if (packet.type === "change" && game.user.isActiveGM) {
    let combat = game.combats.get(packet.combat);
    let c = combat?.combatants.get(packet.id);
    if (combat?.started && packet.stamp === stamp(combat) && allowed(c, user)) processChange(c, packet.change);
    return;
  }
  let restoring = packet.type === "backup" && game.user.isActiveGM && recovery && packet.request === recovery;
  if (!restoring && user !== game.users.activeGM) return;
  let rows = packet.type === "state" ? [packet] : packet.type === "snapshot" || restoring ? packet.rows : [];
  if (!Array.isArray(rows)) return;
  for (let row of rows) {
    let combat = game.combats.get(row?.combat);
    let c = combat?.combatants.get(row.id);
    if (!combat?.started || stamp(combat) !== row.stamp || !allowed(c, game.user) || !validTurn(row.turn)) continue;
    let record = encounter(combat);
    if (restoring && (!allowed(c, user) || record.turns.has(c.id))) continue;
    let { count, distance, movement, action, bonus, reaction } = row.turn;
    let turn = { count, distance, movement, action, bonus, reaction };
    record.turns.set(c.id, turn);
    if (restoring) publish(c, turn);
  }
  refreshStrip();
}

function sync() {
  let gm = game.users.activeGM;
  if (enabled() && gm && !game.user.isActiveGM && game.combats.contents.some(c => c.started)) send({ type: "sync" }, [gm]);
}

function reconnect() {
  if (!game.user.isActiveGM) return sync();
  if (!enabled() || !game.combats.contents.some(c => c.started)) return;
  recovery = foundry.utils.randomID();
  send({ type: "recover", request: recovery }, game.users.contents);
  setTimeout(() => { recovery = undefined; }, 5000);
}

function enabled() {
  return game.settings.get(ID, "turnTracker");
}

function trackUse(activity, workflow, results, options) {
  if (!enabled() || workflow?.aborted || !activity || !encounters.size) return;
  let identity = workflow ?? results;
  if (!identity || seen.has(identity)) return;
  let key = activation(activity, workflow, options);
  if (!key) return;
  let message = results?.message?.uuid ?? workflow?.itemCardUuid;
  seen.add(identity);
  if (message) {
    if (cards.has(message)) return;
    cards.add(message);
    if (cards.size > 1000) cards.delete(cards.values().next().value);
  }
  let actor = activity.actor ?? workflow?.actor;
  let tokenId = workflow?.token?.id ?? results?.message?.speaker?.token ?? actor?.token?.id;
  let c = sourceCombatant(game.combat, actor, tokenId);
  if (!c && tokenId) {
    let matches = game.combats.contents.map(combat => sourceCombatant(combat, actor, tokenId)).filter(Boolean);
    if (matches.length === 1) c = matches[0];
  }
  if (!c || (key !== "reaction" && c !== c.parent.combatant)) return;
  let name = activity.item?.name ?? workflow?.item?.name ?? activity.name;
  if (!name || exclusions.has(name)) return;
  submit(c, { type: "use", key, name: name.slice(0, 160) });
}

function moved(token, movement, operation) {
  if (!encounters.size || !enabled() || (game.users.activeGM && !game.user.isActiveGM)) return;
  for (let combat of game.combats.contents) {
    let c = combat.combatant;
    if (!combat.started || c?.token?.uuid !== token.uuid || !allowed(c, game.user)) continue;
    let record = encounter(combat);
    let turn = record.turns.get(c.id) ?? blankTurn();
    let distance = turn.distance + movement.passed.distance;
    if (operation.isUndo || movement.method === "undo") {
      let history = token.movementHistory;
      distance = history.length > 1 ? token.measureMovementPath(history).distance : 0;
    }
    if (!Number.isFinite(distance) || distance === turn.distance) continue;
    turn.distance = Math.max(0, distance);
    turn.movement = turn.distance > 0;
    record.turns.set(c.id, turn);
    if (game.user.isActiveGM) publish(c, turn);
    refreshStrip();
  }
}

export function refreshStrip() {
  let strip = getStrip?.();
  if (!strip) return;
  let combat = game.combat;
  let record = enabled() && encounter(combat);
  let choices = record ? combat.turns.filter(c => allowed(c, game.user)) : [];
  let current = choices.find(c => c.id === record.selection) ?? choices[0];
  if (current) record.selection = current.id;
  renderStrip(strip, current, choices, c => record.turns.get(c.id) ?? blankTurn(), c => {
    record.selection = c.id;
    refreshStrip();
  }, change => submit(current, change));
}

function reset() {
  recovery = undefined;
  encounters.clear();
  cards.clear();
  seen = new WeakSet();
  if (enabled()) for (let combat of game.combats.contents) encounter(combat);
  refreshStrip();
  sync();
}

function setExclusions(value) {
  exclusions = new Set(value.split(",").map(name => name.trim()).filter(Boolean));
}

export function registerTrackerSettings() {
  game.settings.register(ID, "turnTracker", {
    name: "Track combat turns", scope: "world", config: true, type: Boolean, default: true,
    hint: "Show the turn counter and action lights for GMs and owners. Keeps combatant data in memory only.",
    onChange: reset
  });
  game.settings.register(ID, "turnExclusions", {
    name: "Items excluded from turn tracking", scope: "world", config: true, type: String, default: "DMG Cleave",
    hint: "Comma-separated exact item names. Leave blank to count all qualifying uses.", onChange: setExclusions
  });
}

export function startTracker(findStrip) {
  getStrip = findStrip;
  setExclusions(game.settings.get(ID, "turnExclusions"));
  game.socket.on(channel, receive);
  Hooks.on("dnd5e.postUseActivity", (activity, usage, results) => {
    trackUse(activity, usage?.workflow, results, usage?.midiOptions?.workflowOptions);
  });
  let onComplete = workflow => trackUse(workflow?.activity, workflow);
  if (typeof globalThis.MidiQOL?.interception?.register === "function") {
    for (let point of ["use.attackRollComplete", "use.rollComplete"]) {
      MidiQOL.interception.register(point, ID + ".turnTracker", ({ workflow }) => onComplete(workflow));
    }
  } else {
    Hooks.on("midi-qol.AttackRollComplete", onComplete);
    Hooks.on("midi-qol.RollComplete", onComplete);
  }
  Hooks.on("moveToken", moved);
  Hooks.on("controlToken", (token, controlled) => {
    let combat = game.combat;
    if (!controlled || game.user.isGM || !enabled() || !combat?.started) return;
    let c = sourceCombatant(combat, token.actor, token.id);
    if (!allowed(c, game.user)) return;
    let record = encounter(combat);
    if (!record) return;
    record.selection = c.id;
    refreshStrip();
  });
  for (let name of ["createCombat", "updateCombat", "deleteCombat"]) {
    Hooks.on(name, combat => {
      if (!enabled()) return;
      if (name === "deleteCombat" || !combat.started) encounters.delete(combat.id);
      else encounter(combat);
      refreshStrip();
    });
  }
  for (let name of ["createCombatant", "updateCombatant", "deleteCombatant"]) {
    Hooks.on(name, (c, changes) => {
      if (!enabled()) return;
      if (name === "deleteCombatant" || (name === "updateCombatant" && ("actorId" in changes || "tokenId" in changes)))
        encounters.get(c.parent.id)?.turns.delete(c.id);
      encounter(c.parent);
      refreshStrip();
    });
  }
  Hooks.on("updateActor", (actor, changes) => {
    if (!enabled()) return;
    if ("ownership" in changes) {
      for (let combat of game.combats.contents) {
        for (let c of combat.turns) {
          if (!allowed(c, game.user)) encounters.get(combat.id)?.turns.delete(c.id);
        }
      }
      sync();
    }
    if ("ownership" in changes || "name" in changes || "img" in changes) refreshStrip();
  });
  Hooks.on("updateToken", (token, changes) => {
    if (!encounters.size || !enabled()) return;
    if ("actorId" in changes || "actorLink" in changes) {
      for (let combat of game.combats.contents) {
        for (let c of combat.turns) {
          if (c.token?.uuid === token.uuid) encounters.get(combat.id)?.turns.delete(c.id);
        }
      }
      sync();
    }
    if (["name", "texture", "actorId", "actorLink"].some(k => k in changes)) refreshStrip();
  });
  Hooks.on("deleteActor", refreshStrip);
  Hooks.on("deleteToken", refreshStrip);
  Hooks.on("renderCombatTracker", refreshStrip);
  Hooks.on("canvasReady", refreshStrip);
  Hooks.on("userConnected", user => { if (user.isGM) sync(); });
  game.socket.on("connect", reconnect);
  if (enabled()) for (let combat of game.combats.contents) encounter(combat);
  reconnect();
}
