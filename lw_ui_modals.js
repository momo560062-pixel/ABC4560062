var SLOT_KEYS = ["weapon", "helm", "armor", "amulet", "ring", "boots"];
var SLOT_ICONS = { weapon: "⚔️", helm: "🪖", armor: "🛡️", amulet: "📿", ring: "💍", boots: "🥾" };
var SLOT_LABELS = { weapon: "武器", helm: "頭盔", armor: "盔甲", amulet: "項鍊", ring: "戒指", boots: "長靴" };

/* ========== v1.82c: CLASSIC LINEAGE CHARACTER CREATION (4 CLASSES + ID + 6 STATS) ========== */
var CREATE_BONUS_TOTAL = 10;
function ensureCharCreateState() {
  if (!G.charCreate) {
    G.charCreate = {
      name: "",
      alloc: { str: 0, con: 0, int: 0, dex: 0, wis: 0, cha: 0 },
      lastClass: G.selectedClass
    };
  }
  if (G.charCreate.lastClass !== G.selectedClass) {
    G.charCreate.alloc = { str: 0, con: 0, int: 0, dex: 0, wis: 0, cha: 0 };
    G.charCreate.lastClass = G.selectedClass;
  }
  return G.charCreate;
}
function getCreateSpentPts() {
  var cc = ensureCharCreateState();
  return (cc.alloc.str || 0) + (cc.alloc.con || 0) + (cc.alloc.int || 0) + (cc.alloc.dex || 0) + (cc.alloc.wis || 0) + (cc.alloc.cha || 0);
}
function rollCreateStats() {
  var cc = ensureCharCreateState();
  var keys = ["str", "con", "int", "dex", "wis", "cha"];
  cc.alloc = { str: 0, con: 0, int: 0, dex: 0, wis: 0, cha: 0 };
  for (var i = 0; i < CREATE_BONUS_TOTAL; i++) {
    var k = keys[Math.floor(Math.random() * keys.length)];
    cc.alloc[k]++;
  }
  AudioEngine.unlock(); AudioEngine.sfx("coin");
  renderCharCreatePanel();
}
function pickRandomPlayerId() {
  var cc = ensureCharCreateState();
  var pool = (typeof RANDOM_PLAYER_IDS !== "undefined" && RANDOM_PLAYER_IDS.length) ? RANDOM_PLAYER_IDS : ["亞丁霸主", "紫變戰神", "銀騎領主"];
  var next = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1 && next === cc.name) next = pool[(pool.indexOf(next) + 1) % pool.length];
  cc.name = next;
  var inp = document.getElementById("charNameInput");
  if (inp) inp.value = next;
  AudioEngine.unlock(); AudioEngine.sfx("coin");
}
function renderCharCreatePanel() {
  var panel = document.getElementById("charCreatePanel");
  if (!panel) return;
  var cc = ensureCharCreateState();
  var cls = CLASSES[G.selectedClass] || CLASSES.knight;
  var rem = CREATE_BONUS_TOTAL - getCreateSpentPts();
  var inp = document.getElementById("charNameInput");
  if (inp && inp.value !== cc.name && document.activeElement !== inp) inp.value = cc.name;
  var remEl = document.getElementById("statPtsLeft");
  if (remEl) {
    remEl.textContent = "剩餘點數：" + rem + " / " + CREATE_BONUS_TOTAL;
    remEl.className = "cc-pts-badge" + (rem > 0 ? " has-pts" : "");
  }
  var grid = document.getElementById("createStatsGrid");
  if (!grid) return;
  clearEl(grid);
  var meta = (typeof STAT_META !== "undefined") ? STAT_META : [
    { key: "str", label: "力量 STR", short: "力量", desc: "近戰物攻 / 血量" },
    { key: "con", label: "體質 CON", short: "體質", desc: "最大HP・回血・減傷" },
    { key: "dex", label: "敏捷 DEX", short: "敏捷", desc: "遠程 / AC / 暴擊" },
    { key: "int", label: "智力 INT", short: "智力", desc: "技能魔攻 / 暴擊" },
    { key: "wis", label: "精神 WIS", short: "精神", desc: "MP / 回魔 / 抗性" },
    { key: "cha", label: "魅力 CHA", short: "魅力", desc: "召喚物上限(2~5)・城主守衛上限(3~6)" }
  ];
  for (var i = 0; i < meta.length; i++) {
    (function(m) {
      var baseVal = cls.baseStats[m.key] || 10;
      var addVal = cc.alloc[m.key] || 0;
      var totalVal = baseVal + addVal;
      var row = mkEl("div", "cc-stat-row");
      var info = mkEl("div", "cc-stat-info");
      info.appendChild(mkEl("span", "cc-stat-name", m.label));
      info.appendChild(mkEl("span", "cc-stat-desc", m.desc));
      row.appendChild(info);
      var ctrl = mkEl("div", "cc-stat-ctrl");
      var btnM = mkEl("button", "cc-stat-btn", "−");
      btnM.type = "button";
      btnM.disabled = addVal <= 0;
      btnM.onclick = function() {
        if (cc.alloc[m.key] > 0) {
          cc.alloc[m.key]--; AudioEngine.unlock(); AudioEngine.sfx("coin"); renderCharCreatePanel();
        }
      };
      var valEl = mkEl("span", "cc-stat-val" + (addVal > 0 ? " boosted" : ""), String(totalVal) + (addVal > 0 ? (" (+" + addVal + ")") : ""));
      var btnP = mkEl("button", "cc-stat-btn plus", "+");
      btnP.type = "button";
      btnP.disabled = (CREATE_BONUS_TOTAL - getCreateSpentPts()) <= 0;
      btnP.onclick = function() {
        if (getCreateSpentPts() < CREATE_BONUS_TOTAL) {
          cc.alloc[m.key]++; AudioEngine.unlock(); AudioEngine.sfx("coin"); renderCharCreatePanel();
        }
      };
      ctrl.appendChild(btnM); ctrl.appendChild(valEl); ctrl.appendChild(btnP);
      row.appendChild(ctrl);
      grid.appendChild(row);
    })(meta[i]);
  }
}

function buildTitleScreen() {
  var grid = document.getElementById("classGrid");
  clearEl(grid);
  var order = ["knight", "elf", "mage", "royal"];
  var roleTags = { knight: "近戰重甲", elf: "遠程神射", mage: "暗黑法師", royal: "👑 血盟君主" };
  for (var i = 0; i < order.length; i++) {
    (function(cid) {
      var c = CLASSES[cid];
      if (!c) return;
      var card = mkEl("div", "class-card" + (cid === "royal" ? " royal-card" : "") + (G.selectedClass === cid ? " selected" : ""));
      var port = mkEl("div", "class-portrait");
      if (PORTRAITS[cid]) {
        var img = mkEl("img"); img.src = PORTRAITS[cid]; img.alt = c.name;
        port.appendChild(img);
      }
      var tag = mkEl("span", "class-role-tag", roleTags[cid] || c.title);
      port.appendChild(tag);
      card.appendChild(port);
      var meta = mkEl("div", "class-meta");
      meta.appendChild(mkEl("div", "class-name", (cid === "royal" ? "👑 " : "") + c.name));
      meta.appendChild(mkEl("div", "class-desc", c.title));
      var skillsRow = mkEl("div", "class-skills");
      for (var s = 0; s < c.skills.length; s++) {
        skillsRow.appendChild(mkEl("span", "skill-pill", c.skills[s].icon + " " + c.skills[s].name));
      }
      meta.appendChild(skillsRow);
      card.appendChild(meta);
      card.onclick = function() {
        G.selectedClass = cid; AudioEngine.unlock(); AudioEngine.sfx("coin"); buildTitleScreen();
      };
      grid.appendChild(card);
    })(order[i]);
  }
  var inp = document.getElementById("charNameInput");
  if (inp && !inp._bound175) {
    inp._bound175 = true;
    inp.addEventListener("input", function() { ensureCharCreateState().name = inp.value.slice(0, 12); });
    inp.addEventListener("keydown", function(ev) { ev.stopPropagation(); if (ev.key === "Enter") startNewGame(); });
  }
  var rndBtn = document.getElementById("btnRandomId");
  if (rndBtn && !rndBtn._bound175) { rndBtn._bound175 = true; rndBtn.onclick = pickRandomPlayerId; }
  var rollBtn = document.getElementById("btnRollStats");
  if (rollBtn && !rollBtn._bound175) { rollBtn._bound175 = true; rollBtn.onclick = rollCreateStats; }
  renderCharCreatePanel();

  var save = loadSaveMeta();
  var contBtn = document.getElementById("btnContinue");
  if (save && CLASSES[save.classId]) {
    contBtn.style.display = "inline-block";
    var sRb = save.rebirth || 0;
    var sRbInfo = typeof getRebirthInfo === "function" ? getRebirthInfo(save.classId, sRb) : null;
    var sRbPre = sRb > 0 ? (sRb + "轉 ") : "";
    var sClsLbl = (sRb > 0 && sRbInfo) ? sRbInfo.title : CLASSES[save.classId].name;
    var sName = (save.name && String(save.name).trim()) ? (String(save.name).trim() + "・") : "";
    contBtn.textContent = "繼續上次存檔（" + sName + sRbPre + "Lv." + save.level + " " + sClsLbl + " • 第 " + save.floorNum + " 層）";
  } else contBtn.style.display = "none";
}

function startNewGame() {
  AudioEngine.unlock(); AudioEngine.setMusic(true);
  var cc = ensureCharCreateState();
  var inp = document.getElementById("charNameInput");
  var rawName = (inp ? inp.value : cc.name) || "";
  rawName = String(rawName).trim().slice(0, 12);
  if (!rawName) {
    var pool = (typeof RANDOM_PLAYER_IDS !== "undefined" && RANDOM_PLAYER_IDS.length) ? RANDOM_PLAYER_IDS : ["亞丁霸主"];
    rawName = pool[Math.floor(Math.random() * pool.length)];
  }
  var cls = CLASSES[G.selectedClass] || CLASSES.knight;
  var finalAttrs = {
    str: (cls.baseStats.str || 10) + (cc.alloc.str || 0),
    con: (cls.baseStats.con || 12) + (cc.alloc.con || 0),
    int: (cls.baseStats.int || 10) + (cc.alloc.int || 0),
    dex: (cls.baseStats.dex || 10) + (cc.alloc.dex || 0),
    wis: (cls.baseStats.wis || 10) + (cc.alloc.wis || 0),
    cha: (cls.baseStats.cha || 10) + (cc.alloc.cha || 0)
  };
  G.player = createNewPlayer(G.selectedClass, rawName, finalAttrs);
  G.autoHunt = false;
  G.mode = "play";
  document.getElementById("titleScreen").style.display = "none";
  document.getElementById("hudLayer").style.display = "block";
  closeAllModals();
  enterFloor(1);
  if (G.player.classId === "royal") {
    showToast("👑 歡迎君主【" + rawName + "】踏入亞丁！已自動召集忠誠皇室親衛隨行護駕！");
    pushLwChat("system", "[系統公告] 👑 新任亞丁王族【" + rawName + "】創立角色踏入亞丁大陸！");
  } else {
    showToast("⚔️ 歡迎【" + rawName + "】（" + cls.name + "）踏入亞丁地城！");
  }
  syncQuestHud();
}

function continueSavedGame() {
  var save = loadSaveMeta();
  if (!save) return startNewGame();
  AudioEngine.unlock(); AudioEngine.setMusic(true);
  var p = createNewPlayer(save.classId, save.name || "亞丁勇士");
  p.rebirth = save.rebirth || 0;
  p.maxTempleFloor = Math.max(1, save.maxTempleFloor || 1);
  p.useRebirthAppearance = save.useRebirthAppearance !== undefined ? !!save.useRebirthAppearance : true;
  p.level = Math.min(typeof MAX_LEVEL === "number" ? MAX_LEVEL : 99, save.level || 1);
  p.xp = save.xp || 0; p.xpNext = Math.round(100 * Math.pow(1.14, p.level - 1));
  if (p.level >= (typeof MAX_LEVEL === "number" ? MAX_LEVEL : 99)) p.xp = p.xpNext;
  p.attrPts = save.attrPts || 0; p.attrs = save.attrs || p.attrs;
  if (typeof normalizePlayerAttrs === "function") normalizePlayerAttrs(p);
  p.gold = save.gold || 0; p.tickets = (save.tickets !== undefined ? save.tickets : 5);
  // v1.82c: restore EXP boost (real-time countdown continues while offline)
  p.expBoostBag = { 20: 0, 50: 0, 80: 0 };
  if (save.expBoostBag) { p.expBoostBag[20] = save.expBoostBag[20] || 0; p.expBoostBag[50] = save.expBoostBag[50] || 0; p.expBoostBag[80] = save.expBoostBag[80] || 0; }
  p.expBuffPct = 0; p.expBuffEndsAt = 0; p._expBuffWasActive = false;
  if (save.expBuffPct > 0 && save.expBuffRemainingSec > 0) {
    var _elapsed = save.expBuffSavedAt ? Math.max(0, (Date.now() - save.expBuffSavedAt) / 1000) : 0;
    var _remLeft = save.expBuffRemainingSec - _elapsed;
    if (_remLeft > 0) { p.expBuffPct = save.expBuffPct; p.expBuffEndsAt = Date.now() + _remLeft * 1000; p._expBuffWasActive = true; }
  }
  p.potions = save.potions !== undefined ? save.potions : 10;
  p.greenPots = save.greenPots !== undefined ? save.greenPots : 5;
  p.bravePots = save.bravePots !== undefined ? save.bravePots : 3;
  p.returnScrolls = save.returnScrolls !== undefined ? save.returnScrolls : 3;
  p.teleportScrolls = save.teleportScrolls !== undefined ? save.teleportScrolls : 50;
  p.wepScrolls = save.wepScrolls !== undefined ? save.wepScrolls : 3;
  p.armScrolls = save.armScrolls !== undefined ? save.armScrolls : 3;
  p.blessWepScrolls = save.blessWepScrolls !== undefined ? save.blessWepScrolls : 1;
  p.blessArmScrolls = save.blessArmScrolls !== undefined ? save.blessArmScrolls : 1;
  p.morphId = save.morphId || "m_apprentice";
  p.castleLordTitle = save.castleLordTitle || null;
  p.peerlessUnlocked = !!save.peerlessUnlocked;
  p.showPeerlessTitle = save.showPeerlessTitle !== undefined ? !!save.showPeerlessTitle : true;
  p.whaleUnlocked = !!save.whaleUnlocked;
  p.activeTitle = save.activeTitle || null;
  p.conqueredCastles = save.conqueredCastles || {};
  if (p.castleLordTitle && !p.conqueredCastles.orc_siege && !p.conqueredCastles.giran_siege && !p.conqueredCastles.heine_siege) {
    p.conqueredCastles.orc_siege = true;
  }
  p.activeGuardType = save.activeGuardType || null;
  p.castleTaxReadyAt = save.castleTaxReadyAt || 0;
  p.unlockedMorphs = save.unlockedMorphs || ["m_apprentice"];
  p.floorNum = save.floorNum || 1;
  p.equip = save.equip || p.equip;
  p.bag = save.bag || [];
  // v11 migration: tag legacy items with class restrictions; move off-class worn gear into bag
  for (var mk in p.equip) {
    var mi = p.equip[mk];
    if (!mi) continue;
    normalizeItemClass(mi);
    if (!canClassEquip(p.classId, mi)) { if (p.bag.length < MAX_BAG_SLOTS) p.bag.push(mi); p.equip[mk] = null; }
  }
  for (var mb = 0; mb < p.bag.length; mb++) normalizeItemClass(p.bag[mb]);
  if (save.autoEquip !== undefined) G.autoEquip = save.autoEquip;
  if (save.autoPot !== undefined) G.autoPot = save.autoPot;
  recalcPlayerStats(p, true);
  G.player = p; G.autoHunt = false; G.mode = "play";
  document.getElementById("titleScreen").style.display = "none";
  document.getElementById("hudLayer").style.display = "block";
  closeAllModals();
  enterFloor(p.floorNum);
}

/* ========== LINEAGE W HUD & HOTBAR SYNC ========== */
function syncHudNow() {
  var p = G.player; if (!p) return;
  var cls = CLASSES[p.classId];
  var morph = p.morphId ? getMorphById(p.morphId) : null;

  var rbLv = p.rebirth || 0;
  var rbInfo = typeof getRebirthInfo === "function" ? getRebirthInfo(p.classId, rbLv) : null;
  var pImg = document.getElementById("hudPortraitImg");
  var desiredKey = (rbLv >= 1 && rbInfo && rbInfo.sprite && SPRITES[rbInfo.sprite]) ? rbInfo.sprite : p.classId;
  if (pImg && pImg.getAttribute("data-cid") !== desiredKey) {
    pImg.src = (rbLv >= 1 && rbInfo && rbInfo.sprite && SPRITES[rbInfo.sprite]) ? SPRITES[rbInfo.sprite] : PORTRAITS[p.classId];
    pImg.setAttribute("data-cid", desiredKey);
  }
  var pWrap = pImg ? pImg.parentElement : null;
  if (pWrap) {
    pWrap.classList.toggle("rb-frame-1", rbLv === 1);
    pWrap.classList.toggle("rb-frame-2", rbLv >= 2);
  }
  var lvEl = document.getElementById("hudLvBadge");
  var maxLvNow = typeof MAX_LEVEL === "number" ? MAX_LEVEL : 99;
  var lvText = (rbLv > 0 ? (rbLv + "轉 ") : "") + "Lv." + p.level + (p.level >= maxLvNow ? " MAX" : "");
  lvEl.textContent = lvText;
  lvEl.className = rbLv >= 2 ? "rb-lv-2" : (rbLv === 1 ? "rb-lv-1" : "");
  var clsEl = document.getElementById("hudClassName");
  var clsTitleTxt = (rbLv > 0 && rbInfo) ? rbInfo.title : ((p.classId === "royal" ? "👑 " : "") + cls.name);
  var pDispName = (typeof playerDisplayName === "function") ? playerDisplayName(p) : (p.name || "");
  clsEl.textContent = pDispName ? (pDispName + " · " + clsTitleTxt) : clsTitleTxt;
  clsEl.className = rbLv >= 3 ? "rb-name-3" : (rbLv === 2 ? "rb-name-2" : (rbLv === 1 ? "rb-name-1" : ""));
  var rbBtn = document.getElementById("hudRebirthBtn");
  if (rbBtn) {
    if (typeof canPlayerRebirth === "function" && canPlayerRebirth(p)) {
      rbBtn.style.display = "inline-flex";
      rbBtn.textContent = rbLv === 0 ? "🌟 1轉覺醒" : (rbLv === 1 ? "👑 2轉神話覺醒" : "🌌 3轉神界覺醒");
      rbBtn.className = "hud-rebirth-btn " + (rbLv === 0 ? "tier-1" : (rbLv === 1 ? "tier-2" : "tier-3"));
    } else {
      rbBtn.style.display = "none";
    }
  }
  var mTag = document.getElementById("hudMorphTag");
  if (morph) {
    mTag.textContent = "【" + RARITY_NAMES[morph.grade] + "】" + morph.name;
    mTag.style.color = rarityHex(morph.grade);
  } else {
    mTag.textContent = "未變身"; mTag.style.color = "#8b8394";
  }

  document.getElementById("hudHpFill").style.width = clamp((p.hp / p.maxHp) * 100, 0, 100) + "%";
  document.getElementById("hudMpFill").style.width = clamp((p.mp / p.maxMp) * 100, 0, 100) + "%";
  document.getElementById("hudHpVal").textContent = Math.ceil(p.hp) + " / " + p.maxHp;
  document.getElementById("hudMpVal").textContent = Math.floor(p.mp) + " / " + p.maxMp;
  document.getElementById("hudAcText").textContent = "AC " + p.derived.ac;
  document.getElementById("hudGoldText").textContent = "🪙 " + p.gold;
  document.getElementById("hudTicketText").textContent = "🎫 " + p.tickets;
  var pbEl = document.getElementById("hudPeerlessBadge");
  if (pbEl) {
    var tInfo = getActiveTitleInfo(p);
    if (tInfo) {
      pbEl.style.display = "inline-block";
      pbEl.textContent = tInfo.label;
    } else {
      pbEl.style.display = "none";
    }
  }
  if (typeof renderGuardBar === "function") renderGuardBar();
  var alEl = document.getElementById("hudAlignText");
  if (alEl) {
    if (typeof p.alignment !== "number") p.alignment = 0;
    alEl.textContent = alignmentLabel(p.alignment);
    alEl.style.color = alignmentColor(p.alignment);
  }

  var maxLvX = typeof MAX_LEVEL === "number" ? MAX_LEVEL : 99;
  var pctXp = p.level >= maxLvX ? 100 : clamp((p.xp / p.xpNext) * 100, 0, 100);
  document.getElementById("expFill").style.width = pctXp + "%";
  if (p.level >= maxLvX) {
    var curRbE = p.rebirth || 0;
    document.getElementById("expLabel").textContent = curRbE < MAX_REBIRTH
      ? ("EXP MAX • Lv.99 已滿級！可進行【" + (curRbE === 0 ? "🌟 1轉覺醒" : (curRbE === 1 ? "👑 2轉神話覺醒" : "🌌 3轉神界覺醒")) + "】")
      : "EXP MAX • 🌌 已達最高 3 轉創世圓滿境界";
  } else {
    document.getElementById("expLabel").textContent = "Exp " + pctXp.toFixed(4) + "%";
  }

  if (G.inVillage) {
    var flElV = document.getElementById("floorLabel");
    if (flElV) flElV.textContent = G.inInnerHall ? "🏰 城堡內殿（城主安全區）" : "🏰 銀騎士村莊（安全區）";
  } else if (G.floor) {
    var flEl = document.getElementById("floorLabel");
  if (flEl && G.floor && G.floor.cfg) {
    if (G.siege && G.siege.mode === "defense") flEl.textContent = "🛡️ " + G.floor.cfg.name + "守城戰 • 城主防衛戰";
    else if (G.floor.cfg.biome === "orc_siege" || G.floor.cfg.biome === "giran_siege" || G.floor.cfg.biome === "heine_siege") flEl.textContent = "🏰 " + G.floor.cfg.name + "攻城戰 • " + G.floor.cfg.subtitle;
    else if (G.floor.isTemple) flEl.textContent = "🏛️ 天梯神殿 • 第 " + G.floor.templeFloor + " / 100 樓" + (G.floor.cfg.isTempleBossFloor ? " • ☠️ 每10樓史詩BOSS層" : "");
    else if (G.floor.cfg.biome) flEl.textContent = (G.floor.cfg.icon || "🗺️") + " " + G.floor.cfg.name + " • " + (G.floor.cfg.subtitle || "");
    else flEl.textContent = "第 " + G.floor.floorNum + " 層 • " + G.floor.cfg.name;
  }
  }
  var tNextBtn = document.getElementById("templeNextBtn");
  if (tNextBtn) {
    if (!G.inVillage && G.floor && G.floor.isTemple && G.floor.portal && G.floor.portal.isTempleNext) {
      var ntfHud = G.floor.portal.nextTempleFloor;
      tNextBtn.style.display = "inline-flex";
      tNextBtn.textContent = "⬆️ 通關！前往天梯神殿第 " + ntfHud + " 樓";
      tNextBtn.onclick = function() { enterTempleFloor(ntfHud); };
    } else {
      tNextBtn.style.display = "none";
    }
  }

  // Hotbar counts & buffs
  document.getElementById("hbPotCount").textContent = p.potions;
  document.getElementById("hbGreenCount").textContent = p.greenTimer > 0 ? Math.ceil(p.greenTimer) + "s" : p.greenPots;
  document.getElementById("hbBraveCount").textContent = p.braveTimer > 0 ? Math.ceil(p.braveTimer) + "s" : p.bravePots;
  document.getElementById("hbReturnCount").textContent = p.returnScrolls;
  var hbTp = document.getElementById("hbTeleportCount"); if (hbTp) hbTp.textContent = (p.teleportScrolls === undefined ? 50 : p.teleportScrolls);
  document.getElementById("hbPotBtn").className = "hb-slot" + (G.autoPot ? " buff-on" : "");
  document.getElementById("hbGreenBtn").className = "hb-slot" + (p.greenTimer > 0 ? " buff-on" : "");
  document.getElementById("hbBraveBtn").className = "hb-slot" + (p.braveTimer > 0 ? " buff-on" : "");

  var pSkills = (typeof getPlayerSkills === "function") ? getPlayerSkills(p) : cls.skills;
  var pRb = p.rebirth || 0;
  for (var i = 0; i < 3; i++) {
    var sk = pSkills[i] || cls.skills[i];
    document.getElementById("hbSkIcon" + i).textContent = sk.icon;
    document.getElementById("hbSkName" + i).textContent = sk.name.slice(0, 6);
    var cdEl = document.getElementById("hbSkCd" + i);
    if (p.skillCds[i] > 0) { cdEl.style.display = "flex"; cdEl.textContent = Math.ceil(p.skillCds[i]); }
    else cdEl.style.display = "none";
    var skBtn = document.getElementById("hbSkBtn" + i);
    if (skBtn) {
      skBtn.title = sk.name + "（MP " + sk.mp + "）：" + sk.desc;
      if (G.autoSkills[i]) skBtn.classList.add("auto-cast");
      else skBtn.classList.remove("auto-cast");
      skBtn.classList.toggle("rb-sk-1", pRb === 1);
      skBtn.classList.toggle("rb-sk-2", pRb === 2);
      skBtn.classList.toggle("rb-sk-3", pRb >= 3);
    }
  }

  var autoBtn = document.getElementById("hbAutoBtn");
  autoBtn.className = "hb-slot auto-btn" + (G.autoHunt ? " on" : "");
  document.getElementById("hbAutoLbl").textContent = G.autoHunt ? "掛機中" : "AUTO";
}

/* ========== MODALS: INVENTORY + AUTO-EQUIP TOGGLE ========== */
function closeAllModals() {
  var ids = ["invModal", "enchantModal", "morphModal", "gachaModal", "shopModal", "portalModal", "siegeSelectModal", "rebirthModal", "endModal",
    "innerHallStewardModal", "innerHallButlerModal", "innerHallModal"];
  for (var i = 0; i < ids.length; i++) {
    var el = document.getElementById(ids[i]);
    if (el) { el.classList.remove("open"); el.style.display = ""; }
  }
  // v1.82c: also close ANY other modal overlay (incl. dynamically created ones) so none can stay stuck open
  var all = document.querySelectorAll(".lw-modal.open");
  for (var j = 0; j < all.length; j++) { all[j].classList.remove("open"); all[j].style.display = ""; }
  if (G.mode === "modal") G.mode = "play";
}

/* v1.82c: called by every map transition — guarantees no modal / prompt remains open after teleporting */
function closeModalsForTransition() {
  closeAllModals();
  if (G.mode === "modal") G.mode = "play";
  var cp = document.getElementById("contextPrompt");
  if (cp) { cp.style.display = "none"; cp._innerHallNpc = null; cp._villageNpc = null; }
  if (typeof resetInputState === "function") resetInputState();
}

function resetInputState() {
  if (typeof keys === "object" && keys) {
    for (var kk in keys) keys[kk] = false;
  }
  if (typeof joy === "object" && joy) {
    joy.active = false; joy.dx = 0; joy.dy = 0; joy.id = null;
  }
  var jk = document.getElementById("joyKnob");
  if (jk) jk.style.transform = "translate(-50%,-50%)";
  if (typeof touchAtkHeld !== "undefined") touchAtkHeld = false;
  if (typeof touchAtkId !== "undefined") touchAtkId = null;
  if (typeof mouse === "object" && mouse) mouse.down = false;
  if (typeof G === "object" && G) {
    G.hitstop = 0;
    G.moveTarget = null;
  }
}

function openModal(id) {
  resetInputState();
  closeAllModals();
  G.mode = "modal";
  document.getElementById(id).classList.add("open");
}

function openInventory() {
  if (!G.player) return;
  openModal("invModal");
  renderInventoryModal();
}

function makeClassBadge(item, forceOff) {
  var k = itemClassKey(item);
  var off = forceOff !== undefined ? forceOff : (G.player && !canClassEquip(G.player.classId, item));
  return mkEl("span", "cls-badge k-" + k + (off && k !== "all" ? " off" : ""), (off && k !== "all" ? "🔒 " : "") + classTagLabel(item));
}

function sellJunkAndOffClass() {
  var p = G.player; if (!p) return;
  var keep = [], sold = 0, gold = 0, offN = 0;
  for (var i = 0; i < p.bag.length; i++) {
    var it = p.bag[i];
    normalizeItemClass(it);
    if (typeof isSummonControlRingItem === "function" && isSummonControlRingItem(it)) { keep.push(it); continue; } // v1.82c: 一鍵賣裝 永不賣出召喚控制戒指
    var off = !canClassEquip(p.classId, it);
    var low = (it.rarity === "white" || it.rarity === "green") && !(it.enhance > 0);
    if (off || low) { sold++; gold += it.value; if (off) offN++; }
    else keep.push(it);
  }
  p.bag = keep;
  p.gold += gold;
  G.selectedInvId = null;
  AudioEngine.sfx("coin");
  showToast(sold > 0 ? ("💰 已出售 " + sold + " 件低階／他職裝備（其中他職 " + offN + " 件），獲得 +" + gold + " 天幣") : "背包中沒有可出售的低階或他職裝備");
  if (document.getElementById("invModal").classList.contains("open")) renderInventoryModal();
  if (document.getElementById("shopModal").classList.contains("open")) renderShopModal();
  syncHudNow(); saveGame();
}

function sellOffClassOnly() {
  var p = G.player; if (!p) return;
  var keep = [], sold = 0, gold = 0;
  for (var i = 0; i < p.bag.length; i++) {
    var it = p.bag[i];
    normalizeItemClass(it);
    if (typeof isSummonControlRingItem === "function" && isSummonControlRingItem(it)) { keep.push(it); continue; } // v1.82c
    if (!canClassEquip(p.classId, it)) { sold++; gold += it.value; }
    else keep.push(it);
  }
  p.bag = keep; p.gold += gold;
  G.selectedInvId = null;
  AudioEngine.sfx("coin");
  showToast(sold > 0 ? ("💰 已將 " + sold + " 件他職裝備賣給商人，獲得 +" + gold + " 天幣") : "背包中沒有他職裝備");
  renderShopModal(); syncHudNow(); saveGame();
}

var BAG_FILTERS = [["all", "全部"], ["equip", "裝備"], ["consum", "消耗"], ["other", "其他"]];

function renderInventoryModal() {
  var p = G.player, d = p.derived;
  if (!G.bagFilter) G.bagFilter = "all";
  for (var nb = 0; nb < p.bag.length; nb++) normalizeItemClass(p.bag[nb]);

  var aeBtn = document.getElementById("btnAutoEquipToggle");
  aeBtn.textContent = G.autoEquip ? "✅ 撿裝自動換穿高階裝備：開啟" : "⬜ 撿裝自動換穿高階裝備：關閉";
  aeBtn.className = "btn-gold" + (G.autoEquip ? " active" : "");
  var apBtn = document.getElementById("btnAutoPotToggle");
  apBtn.textContent = G.autoPot ? "✅ 自動喝紅水(65%)：開啟" : "⬜ 自動喝紅水(65%)：關閉";
  apBtn.className = "btn-gold" + (G.autoPot ? " active" : "");

  // Equipped slots (compact) with class badges
  var eqGrid = document.getElementById("equipGrid");
  clearEl(eqGrid);
  for (var i = 0; i < SLOT_KEYS.length; i++) {
    (function(sk) {
      var it = p.equip[sk];
      if (it) normalizeItemClass(it);
      var enhCls = it && (it.enhance || 0) >= 12 ? " enh-rainbow" : (it && (it.enhance || 0) >= 7 ? (" enh-tier-" + it.enhance) : "");
      var box = mkEl("div", "slot-box" + (it ? " r-" + it.rarity : "") + enhCls + (G.selectedInvSource === "equip" && G.selectedInvId === sk ? " selected" : ""));
      box.appendChild(mkEl("div", "slot-type", SLOT_LABELS[sk]));
      if (it) {
        if (it.enhance > 0) box.appendChild(mkEl("div", "enh-tag", "+" + it.enhance));
        box.appendChild(mkEl("div", "slot-icon", itemIcon(it)));
        box.appendChild(mkEl("div", "slot-nm c-" + it.rarity, it.name));
        box.appendChild(makeClassBadge(it));
      } else {
        box.appendChild(mkEl("div", "slot-icon", "—"));
        box.appendChild(mkEl("div", "slot-nm", "空欄位"));
      }
      box.onclick = function() { G.selectedInvSource = "equip"; G.selectedInvId = sk; renderInventoryModal(); };
      eqGrid.appendChild(box);
    })(SLOT_KEYS[i]);
  }

  var statsBox = document.getElementById("statsBox");
  clearEl(statsBox);
  var invRb = p.rebirth || 0;
  var invRbInfo = typeof getRebirthInfo === "function" ? getRebirthInfo(p.classId, invRb) : null;
  var rows = [
    ["轉生 / 封號", invRb + "轉 Lv." + p.level + " • " + (invRbInfo ? invRbInfo.title : CLASSES[p.classId].name)],
    ["物理防禦 AC", "AC " + d.ac],
    ["攻擊力", d.atk],
    ["攻擊速度", Math.round(d.atkSpdMult * 100) + "%"],
    ["暴擊率 / 吸血", d.crit + "% / " + d.lifeSteal + "%"],
    ["移動速度", d.spd],
    ["天幣 / 抽獎券", "🪙 " + p.gold + " / 🎫 " + p.tickets]
  ];
  for (var r = 0; r < rows.length; r++) {
    var rr = mkEl("div", "stat-row");
    rr.appendChild(mkEl("span", "", rows[r][0]));
    rr.appendChild(mkEl("b", "", String(rows[r][1])));
    statsBox.appendChild(rr);
  }

  var unlockedTitles = getUnlockedTitles(p);
  var curT = getActiveTitleInfo(p);
  var tBtn = mkEl("button", "title-toggle-pill" + (unlockedTitles.length ? "" : " locked"),
    unlockedTitles.length
      ? ("👑 稱號切換：" + (curT ? curT.label : "已隱藏") + "（點此切換）")
      : "🔒 稱號未解鎖（模擬儲值／+12 神武／攻下城堡解鎖）");
  tBtn.id = "btnTogglePeerlessTitle";
  tBtn.type = "button";
  tBtn.disabled = unlockedTitles.length === 0;
  tBtn.onclick = function() { cyclePlayerTitle(); renderInventoryModal(); };
  statsBox.appendChild(tBtn);

  // v1.72c: Rebirth action button / max status + appearance toggle inside inventory stats
  if (typeof canPlayerRebirth === "function" && canPlayerRebirth(p)) {
    var invNextRb = invRb + 1;
    var invRbBtn = mkEl("button", "inv-rebirth-btn tier-" + invNextRb,
      invNextRb === 1 ? ("🌟 立即進行 1轉覺醒（晉升 " + getRebirthInfo(p.classId, 1).title + "）")
      : (invNextRb === 2 ? ("👑 立即進行 2轉神話覺醒（晉升 " + getRebirthInfo(p.classId, 2).title + "）")
                         : ("🌌 立即進行 3轉神界覺醒（晉升 " + getRebirthInfo(p.classId, 3).title + "）")));
    invRbBtn.id = "btnInvRebirth";
    invRbBtn.type = "button";
    invRbBtn.onclick = function() { openRebirthModal(); };
    statsBox.appendChild(invRbBtn);
  } else if (invRb >= MAX_REBIRTH) {
    var maxNote = mkEl("div", "inv-rebirth-max",
      p.level >= MAX_LEVEL ? "🌌 已達最高 3 轉創世圓滿境界（攻防血魔 +200%）" : "🌌 3轉神界圓滿（最高轉生 • 攻防血魔 +200% • 技能×1.45）");
    statsBox.appendChild(maxNote);
  } else {
    var hintNote = mkEl("div", "inv-rebirth-hint", "✨ 練至 Lv.99 可開啟【" + (invRb === 0 ? "1轉覺醒" : (invRb === 1 ? "2轉神話覺醒" : "3轉神界覺醒")) + "】");
    statsBox.appendChild(hintNote);
  }
  if (invRb >= 1) {
    var appBtn = mkEl("button", "title-toggle-pill",
      p.useRebirthAppearance !== false ? "✨ 當前外觀：轉生本尊樣貌（點此切換變身卡）" : "🎭 當前外觀：變身卡（點此切換轉生本尊樣貌）");
    appBtn.type = "button";
    appBtn.onclick = function() {
      p.useRebirthAppearance = !(p.useRebirthAppearance !== false);
      renderInventoryModal(); syncHudNow(); saveGame();
    };
    statsBox.appendChild(appBtn);
  }

  var attrBox = document.getElementById("attrBox");
  clearEl(attrBox);
  var hdr = mkEl("div", "stat-row");
  hdr.appendChild(mkEl("span", "", "可用屬性配點"));
  var ptsB = mkEl("b", "", String(p.attrPts)); ptsB.style.color = p.attrPts > 0 ? "#ffe066" : "#8b8394";
  hdr.appendChild(ptsB);
  attrBox.appendChild(hdr);
  if (typeof normalizePlayerAttrs === "function") normalizePlayerAttrs(p);
  var attrs = [["str", "力量 STR"], ["con", "體質 CON"], ["dex", "敏捷 DEX"], ["int", "智力 INT"], ["wis", "精神 WIS"], ["cha", "魅力 CHA"]];
  for (var ai = 0; ai < attrs.length; ai++) {
    (function(ak, albl) {
      var ar = mkEl("div", "stat-row");
      var aSp = mkEl("span", "", albl + "：" + p.attrs[ak]);
      if (ak === "con") aSp.title = "最大HP・回血・減傷";
      if (ak === "cha") {
        aSp.title = "召喚物上限(2~5)・城主守衛上限(3~6)";
        var chaHint = mkEl("small", "attr-cha-hint", "召喚物上限 " + (typeof getMaxSummons === "function" && G.player.classId === "mage" ? getMaxSummons(p) + "" : "2~5") + "・城主守衛上限 " + (typeof getMaxCastleGuards === "function" ? getMaxCastleGuards(p) : 3));
        chaHint.style.cssText = "display:block;font-size:10px;color:#d6c7a1;";
        aSp.appendChild(chaHint);
      }
      ar.appendChild(aSp);
      var btn = mkEl("button", "attr-btn", "+1");
      btn.disabled = p.attrPts <= 0;
      btn.onclick = function() {
        if (p.attrPts <= 0) return;
        p.attrPts--; p.attrs[ak]++; recalcPlayerStats(p, false);
        AudioEngine.sfx("coin"); renderInventoryModal(); syncHudNow(); saveGame();
      };
      ar.appendChild(btn);
      attrBox.appendChild(ar);
    })(attrs[ai][0], attrs[ai][1]);
  }

  // Toolbar: used / 60, filter tabs
  document.getElementById("bagCountTitle").textContent = "背包 " + p.bag.length + " / " + MAX_BAG_SLOTS;
  var tabs = document.getElementById("bagFilterTabs");
  clearEl(tabs);
  for (var ti = 0; ti < BAG_FILTERS.length; ti++) {
    (function(f) {
      var tb = mkEl("button", "bag-tab" + (G.bagFilter === f[0] ? " active" : ""), f[1]);
      tb.type = "button";
      tb.onclick = function() { G.bagFilter = f[0]; renderInventoryModal(); };
      tabs.appendChild(tb);
    })(BAG_FILTERS[ti]);
  }

  // Compact square grid (7 columns)
  var bagGrid = document.getElementById("bagGrid");
  clearEl(bagGrid);
  var shown = 0;
  if (G.bagFilter === "consum" || G.bagFilter === "other" || G.bagFilter === "all") shown += appendExpBoostBagTiles(bagGrid, p);
  if (G.bagFilter === "consum" || G.bagFilter === "other") {
    var cons = [
      ["🧪", "紅水", p.potions], ["💚", "綠水", p.greenPots], ["🔥", "勇水", p.bravePots],
      ["📜", "武卷", p.wepScrolls], ["📜", "防卷", p.armScrolls], ["✨", "祝武", p.blessWepScrolls],
      ["✨", "祝防", p.blessArmScrolls], ["🌀", "回城", p.returnScrolls], ["⚡", "瞬卷", (p.teleportScrolls === undefined ? 50 : p.teleportScrolls)], ["🎫", "抽獎券", p.tickets]
    ];
    for (var ci = 0; ci < cons.length; ci++) {
      (function(cn) {
      var t = mkEl("div", "bag-tile r-white" + (G.selectedInvSource === "consum" && G.selectedInvId === cn[1] ? " selected" : ""));
        t.title = cn[1] + " x" + cn[2];
        t.appendChild(mkEl("div", "bag-ico", cn[0]));
        t.appendChild(mkEl("div", "bag-cnt", "x" + cn[2]));
        t.appendChild(mkEl("div", "bag-cls k-all", cn[1]));
        t.onclick = function() { G.selectedInvSource = "consum"; G.selectedInvId = cn[1]; G.selectedConsum = cn; renderInventoryModal(); };
        bagGrid.appendChild(t);
      })(cons[ci]);
      shown++;
    }
  } else {
    for (var bi = 0; bi < p.bag.length; bi++) {
      (function(it) {
        var isArmor = it.slot !== "weapon";
        if (G.bagFilter === "weapon" && it.slot !== "weapon") return;
        if (G.bagFilter === "armor" && !isArmor) return;
        var off = !canClassEquip(p.classId, it);
        var t = mkEl("div", "bag-tile r-" + it.rarity + (off ? " offclass" : "") + (G.selectedInvSource === "bag" && G.selectedInvId === it.id ? " selected" : ""));
        t.title = (it.enhance > 0 ? "+" + it.enhance + " " : "") + it.name + "（" + classTagLabel(it) + "）";
        t.setAttribute("data-item-id", it.id);
        if (it.enhance > 0) t.appendChild(mkEl("div", "bag-enh", "+" + it.enhance));
        t.appendChild(mkEl("div", "bag-ico", itemIcon(it)));
        if (off) t.appendChild(mkEl("div", "bag-lock", "🔒"));
        t.appendChild(mkEl("div", "bag-cls k-" + itemClassKey(it), classTagShort(it)));
        t.onclick = function() {
          G.selectedInvSource = "bag"; G.selectedInvId = it.id; renderInventoryModal();
          // v1.82c: tapping 召喚控制戒指 in the bag — stays in bag, shows it is already active
          if (typeof isSummonControlRingItem === "function" && isSummonControlRingItem(it)) {
            showToast(p.classId === "mage" ? "💍 召喚控制戒指已在背包內生效（免裝備）！可直接點擊召喚列召喚獨眼巨人／幻象眼球／死亡騎士" : "💍 召喚控制戒指放在道具內即生效（免裝備）");
          }
        };
        bagGrid.appendChild(t);
        shown++;
      })(p.bag[bi]);
    }
  }
  var totalCells = G.bagFilter === "all" ? MAX_BAG_SLOTS : Math.max(shown, 28);
  for (var ei = shown; ei < totalCells; ei++) bagGrid.appendChild(mkEl("div", "bag-tile empty"));

  // Compact detail panel
  var det = document.getElementById("itemDetailBox");
  clearEl(det);
  if (G.selectedInvSource === "expboost") {
    var selPct = parseInt(String(G.selectedInvId || "").replace("expb", ""), 10);
    var selIt = expBoostItemByPct(selPct);
    if (selIt && expBoostBagCount(p, selPct) > 0) {
      det.appendChild(mkEl("div", "detail-title", selIt.name));
      det.appendChild(mkEl("div", "detail-sub", "商城寶物 • 經驗值 +" + selPct + "% • 持續 10 分鐘 • 持有 x" + expBoostBagCount(p, selPct)));
      det.appendChild(mkEl("div", "detail-sub", "點擊背包格子或下方按鈕即可使用；同類延長 +10 分鐘（上限 60 分鐘）"));
      var useRow = mkEl("div", "detail-actions");
      var useBtn = mkEl("button", "btn-primary", "⚡ 使用");
      useBtn.type = "button";
      useBtn.onclick = function() { useExpBoostFromBag(selPct); if (expBoostBagCount(p, selPct) <= 0) { G.selectedInvSource = null; } renderInventoryModal(); };
      useRow.appendChild(useBtn);
      det.appendChild(useRow);
      return;
    }
  }
  if (G.selectedInvSource === "consum") {
    var sc = G.selectedConsum;
    if (sc) {
      det.appendChild(mkEl("div", "detail-title", sc[0] + " " + sc[1]));
      det.appendChild(makeClassBadge({ classReq: "all" }, false));
      det.appendChild(mkEl("div", "detail-sub", "消耗品 • 持有 x" + sc[2]));
    }
    return;
  }
  var sel = null;
  if (G.selectedInvSource === "equip") sel = p.equip[G.selectedInvId];
  else { for (var fi = 0; fi < p.bag.length; fi++) if (p.bag[fi].id === G.selectedInvId) { sel = p.bag[fi]; break; } }

  if (!sel) {
    det.appendChild(mkEl("div", "detail-empty", "點擊背方格或裝備欄查看詳情、屬性對比、穿戴或出售。".replace("背方格", "背包格子")));
    return;
  }
  normalizeItemClass(sel);
  var selOff = !canClassEquip(p.classId, sel);
  det.appendChild(mkEl("div", "detail-title c-" + sel.rarity, (sel.enhance > 0 ? "+" + sel.enhance + " " : "") + sel.name));
  det.appendChild(makeClassBadge(sel));
  det.appendChild(mkEl("div", "detail-sub", RARITY_NAMES[sel.rarity] + " • " + SLOT_LABELS[sel.slot] + " • 戰力 " + calcItemPower(sel) + " • 售出 " + sel.value + " 天幣"));
  var st = getItemEffectiveStats(sel);
  var curEq = G.selectedInvSource === "bag" ? p.equip[sel.slot] : null;
  var cst = getItemEffectiveStats(curEq);
  var keys = [["atk", "⚔️ 攻擊力", ""], ["armor", "🛡️ 護甲", ""], ["hp", "❤️ 生命", ""], ["crit", "💥 暴擊率", "%"], ["lifeSteal", "🩸 吸血", "%"], ["spd", "⚡ 移速", ""]];
  for (var li = 0; li < keys.length; li++) {
    var kk = keys[li][0];
    if (!st[kk] && !(curEq && cst[kk] && G.selectedInvSource === "bag")) continue;
    var line = mkEl("div", "detail-line", keys[li][1] + " +" + (st[kk] || 0) + keys[li][2]);
    if (G.selectedInvSource === "bag") {
      var diff = (st[kk] || 0) - (curEq ? (cst[kk] || 0) : 0);
      var cmp = mkEl("span", diff > 0 ? "cmp-up" : (diff < 0 ? "cmp-down" : "cmp-same"), "  (" + (diff > 0 ? "▲ +" : (diff < 0 ? "▼ " : "＝ ")) + (diff === 0 ? "" : diff) + ")");
      line.appendChild(cmp);
    }
    det.appendChild(line);
  }
  if (G.selectedInvSource === "bag") {
    det.appendChild(mkEl("div", "detail-sub", curEq ? ("對比目前裝備：" + (curEq.enhance > 0 ? "+" + curEq.enhance + " " : "") + curEq.name) : "目前此部位未裝備"));
  }
  var selIsSumRing = typeof isSummonControlRingItem === "function" && isSummonControlRingItem(sel);
  if (selIsSumRing) det.appendChild(mkEl("div", "detail-leg sum-ring-desc", "💍 放在道具內即生效（免裝備），法師可直接召喚獨眼巨人／幻象眼球／死亡騎士"));
  else if (sel.specialDesc && sel.isSummonControlRing) det.appendChild(mkEl("div", "detail-leg", sel.specialDesc));
  if (sel.legEffect) det.appendChild(mkEl("div", "detail-leg", "★ 傳說特效：" + (sel.legEffect.name || "") + "：" + (sel.legEffect.desc || "")));
  if (selOff) det.appendChild(mkEl("div", "detail-leg", "🚫 職業不符：" + classTagLabel(sel) + "，" + CLASSES[p.classId].name + "無法穿戴，可出售換天幣"));

  var actRow = mkEl("div", "detail-actions");
  if (G.selectedInvSource === "bag") {
    if (selOff) {
      var lockBtn = mkEl("button", "btn-primary btn-classlock", "🔒 職業不符");
      lockBtn.setAttribute("aria-disabled", "true");
      lockBtn.onclick = function() { showToast(offClassToast(sel)); };
      actRow.appendChild(lockBtn);
    } else {
      if (selIsSumRing) {
        var useRingBtn = mkEl("button", "btn-primary sum-ring-use", "💍 使用（免裝備）");
        useRingBtn.type = "button";
        useRingBtn.onclick = function() { activateSummonRingFromBag(); };
        actRow.appendChild(useRingBtn);
      }
      var eqBtn = mkEl("button", selIsSumRing ? "btn-gold" : "btn-primary", selIsSumRing ? "裝備（可選）" : "裝備");
      eqBtn.onclick = function() {
        if (!canClassEquip(p.classId, sel)) { showToast(offClassToast(sel)); return; }
        var idx = p.bag.indexOf(sel);
        if (idx === -1) return;
        p.bag.splice(idx, 1);
        var prev = p.equip[sel.slot];
        p.equip[sel.slot] = sel;
        if (prev) p.bag.push(prev);
        recalcPlayerStats(p, false); AudioEngine.sfx("equip");
        G.selectedInvSource = "equip"; G.selectedInvId = sel.slot;
        renderInventoryModal(); syncHudNow(); saveGame();
      };
      actRow.appendChild(eqBtn);
    }
    var sellBtn = mkEl("button", "btn-danger", "出售 +" + sel.value);
    sellBtn.onclick = function() {
      var idx = p.bag.indexOf(sel);
      if (idx === -1) return;
      p.bag.splice(idx, 1); p.gold += sel.value;
      AudioEngine.sfx("coin"); G.selectedInvId = null;
      renderInventoryModal(); syncHudNow(); saveGame();
    };
    actRow.appendChild(sellBtn);
  } else {
    var unBtn = mkEl("button", "btn-danger", "卸下");
    unBtn.onclick = function() {
      if (p.bag.length >= MAX_BAG_SLOTS) { showToast("背包已滿（" + MAX_BAG_SLOTS + " 格）！"); return; }
      p.bag.push(sel); p.equip[sel.slot] = null;
      recalcPlayerStats(p, false); AudioEngine.sfx("equip");
      G.selectedInvSource = "bag"; G.selectedInvId = sel.id;
      renderInventoryModal(); syncHudNow(); saveGame();
    };
    actRow.appendChild(unBtn);
    var goEnch = mkEl("button", "btn-primary", "⚒️ 強化");
    goEnch.onclick = function() { G.selectedEnchSource = "equip"; G.selectedEnchId = sel.slot; openEnchantModal(); };
    actRow.appendChild(goEnch);
  }
  det.appendChild(actRow);
}

/* ========== MODALS: ENCHANT ANVIL (武防卷衝裝 • 安定+6) ========== */
function openEnchantModal() {
  if (!G.player) return;
  openModal("enchantModal");
  if (!G.selectedEnchId) { G.selectedEnchSource = "equip"; G.selectedEnchId = "weapon"; }
  renderEnchantModal();
}

function getEnhanceRate(curEnh, isBlessed) {
  if (curEnh < 6) return 100; // Safe zone +0 -> +6!
  var map = { 6: 52, 7: 38, 8: 26, 9: 19, 10: 14, 11: 10 };
  var base = map[curEnh] || 8;
  return Math.min(95, base + (isBlessed ? 20 : 0));
}

function renderEnchantModal(flashClass, flashText) {
  var p = G.player;
  document.getElementById("enchScrollSummary").textContent =
    "📜 武卷 x" + p.wepScrolls + "  •  📜 防卷 x" + p.armScrolls +
    "  •  ✨ 祝武 x" + p.blessWepScrolls + "  •  ✨ 祝防 x" + p.blessArmScrolls;

  var list = document.getElementById("enchItemList");
  clearEl(list);
  for (var i = 0; i < SLOT_KEYS.length; i++) {
    (function(sk) {
      var it = p.equip[sk];
      if (!it) return;
      var row = mkEl("div", "ench-item" + (G.selectedEnchId === sk ? " selected" : ""));
      normalizeItemClass(it);
      row.appendChild(mkEl("span", "c-" + it.rarity, itemIcon(it) + " " + (it.enhance > 0 ? "+" + it.enhance + " " : "") + it.name));
      row.appendChild(makeClassBadge(it));
      row.appendChild(mkEl("span", "ench-sub", sk === "weapon" ? "武器" : "防具"));
      row.onclick = function() { G.selectedEnchId = sk; renderEnchantModal(); };
      list.appendChild(row);
    })(SLOT_KEYS[i]);
  }

  var stage = document.getElementById("enchStage");
  clearEl(stage);
  var target = p.equip[G.selectedEnchId];
  if (!target) {
    stage.appendChild(mkEl("div", "detail-empty", "請先從左側選擇一件已穿戴的裝備進行強化。"));
    return;
  }
  var isWep = target.slot === "weapon";
  var curE = target.enhance || 0;
  var rateNorm = getEnhanceRate(curE, false);
  var rateBless = getEnhanceRate(curE, true);
  var isSafe = curE < 6;

  var anvil = mkEl("div", "anvil-box" + (flashClass ? " " + flashClass : ""));
  anvil.appendChild(mkEl("div", "anvil-icon", SLOT_ICONS[target.slot]));
  anvil.appendChild(mkEl("div", "anvil-name c-" + target.rarity, (curE > 0 ? "+" + curE + " " : "") + target.name));
  var aTier = getEnchantAuraTier(curE);
  anvil.appendChild(mkEl("div", "anvil-zone " + (isSafe ? "safe" : "danger"),
    curE >= 12 ? "🌈 已達神話巔峰 +12！【七彩神話光芒】與【✦ 舉世無雙 ✦】稱號啟動！" :
    (aTier ? ("✨ 當前光芒：" + aTier.name + "（上限 +12 七彩神話光芒！）") :
    (isSafe ? "🛡️ 安定強化區（+0 ~ +6 100% 成功，絕不爆裝）" : "🔥 過安定強化！（上限 +12，失敗裝備碎裂，成功全服播報！）"))));
  anvil.appendChild(mkEl("div", "anvil-rate", "普通卷軸成功率：" + rateNorm + "%   |   祝福卷軸成功率：" + rateBless + "%（可跳+1~+2）"));
  if (flashText) anvil.appendChild(mkEl("div", "anvil-msg", flashText));
  stage.appendChild(anvil);

  var acts = mkEl("div", "anvil-actions");
  var btnNorm = mkEl("button", "btn-primary", isWep ? ("📜 使用武卷強化 (剩 " + p.wepScrolls + ")") : ("📜 使用防卷強化 (剩 " + p.armScrolls + ")"));
  btnNorm.disabled = (isWep ? p.wepScrolls <= 0 : p.armScrolls <= 0) || curE >= 12;
  btnNorm.onclick = function() { executeEnchant(G.selectedEnchId, false); };
  acts.appendChild(btnNorm);

  var btnBless = mkEl("button", "btn-epic", isWep ? ("✨ 使用祝福武卷 (剩 " + p.blessWepScrolls + ")") : ("✨ 使用祝福防卷 (剩 " + p.blessArmScrolls + ")"));
  btnBless.disabled = (isWep ? p.blessWepScrolls <= 0 : p.blessArmScrolls <= 0) || curE >= 12;
  btnBless.onclick = function() { executeEnchant(G.selectedEnchId, true); };
  acts.appendChild(btnBless);
  stage.appendChild(acts);
}

function executeEnchant(slotKey, isBlessed) {
  var p = G.player, it = p.equip[slotKey];
  if (!it) return;
  var isWep = slotKey === "weapon";
  if (isBlessed) {
    if (isWep) { if (p.blessWepScrolls <= 0) return; p.blessWepScrolls--; }
    else { if (p.blessArmScrolls <= 0) return; p.blessArmScrolls--; }
  } else {
    if (isWep) { if (p.wepScrolls <= 0) return; p.wepScrolls--; }
    else { if (p.armScrolls <= 0) return; p.armScrolls--; }
  }

  var curE = it.enhance || 0;
  var rate = getEnhanceRate(curE, isBlessed);
  var ok = (Math.random() * 100) < rate;

  if (ok) {
    var jump = (isBlessed && curE <= 6 && Math.random() < 0.45) ? 2 : 1;
    it.enhance = Math.min(12, curE + jump);
    if (it.enhance >= 12) { p.peerlessUnlocked = true; if (p.showPeerlessTitle === undefined) p.showPeerlessTitle = true; }
    recalcPlayerStats(p, false);
    AudioEngine.sfx("enchant_ok");
    if (it.enhance >= 6) advanceQuest(2, 1);
    var msg = "✨ 強化成功！裝備發出耀眼光芒，升至 +" + it.enhance + "！";
    if (it.enhance >= 7) {
      var aT = getEnchantAuraTier(it.enhance);
      var pPre = peerlessPrefix();
      var eMsg = it.enhance >= 12
        ? ("★【七彩神話誕生】" + pPre + "玩家將 " + it.name + " 強化至最高 +12【七彩神話光芒】！解鎖【✦ 舉世無雙 ✦】！")
        : ("★【強化播報】" + pPre + "成功將 " + it.name + " 衝至 +" + it.enhance + (aT ? ("（" + aT.name + "）") : "") + "！");
      broadcastMarquee(eMsg, it.enhance >= 9 ? "epic" : "hero");
      pushLwChat("system", "[系統公告] " + eMsg);
    }
    renderEnchantModal("flash-ok", msg);
  } else {
    AudioEngine.sfx("enchant_fail");
    var lostName = "+" + curE + " " + it.name;
    p.equip[slotKey] = null;
    recalcPlayerStats(p, false);
    showToast("💥 強化失敗！" + lostName + " 化為碎片消散了...");
    renderEnchantModal("flash-fail", "💥 強化失敗！" + lostName + " 已蒸發碎裂！");
  }
  syncHudNow(); saveGame();
}

/* ========== MODALS: LINEAGE W MORPH SYSTEM (白/綠/藍/紅/紫變) ========== */
function openMorphModal() {
  if (!G.player) return;
  openModal("morphModal");
  renderMorphModal();
}

function renderMorphModal() {
  var p = G.player;
  var grid = document.getElementById("morphGrid");
  clearEl(grid);
  for (var i = 0; i < MORPHS.length; i++) {
    (function(m) {
      var owned = p.unlockedMorphs.indexOf(m.id) !== -1;
      var active = p.morphId === m.id;
      var card = mkEl("div", "morph-card r-" + m.grade + (owned ? "" : " locked") + (active ? " active" : ""));
      var top = mkEl("div", "morph-top");
      top.appendChild(mkEl("span", "morph-grade c-" + m.grade, "【" + RARITY_NAMES[m.grade] + "】"));
      top.appendChild(mkEl("span", "morph-role", m.role));
      card.appendChild(top);
      card.appendChild(mkEl("div", "morph-name c-" + m.grade, m.name));
      card.appendChild(mkEl("div", "morph-stats",
        "⚡ 攻速 +" + Math.round(m.atkSpd * 100) + "%  •  🏃 移速 +" + Math.round(m.moveSpd * 100) + "%\n" +
        "⚔️ 攻擊 +" + m.atkBonus + "  •  🛡️ 防禦 AC-" + m.acBonus));
      var btn = mkEl("button", active ? "btn-gold active" : (owned ? "btn-primary" : "btn-locked"),
        active ? "✦ 變身生效中" : (owned ? "切換此變身" : "🔒 商城抽卡解鎖"));
      btn.disabled = !owned;
      btn.onclick = function() {
        p.morphId = m.id; recalcPlayerStats(p, false);
        AudioEngine.sfx("legendary");
        advanceQuest(1, 1);
        showToast("⚡ 已變身為【" + RARITY_NAMES[m.grade] + "】" + m.name + "（攻速 +" + Math.round(m.atkSpd * 100) + "%）！");
        renderMorphModal(); syncHudNow(); saveGame();
      };
      card.appendChild(btn);
      grid.appendChild(card);
    })(MORPHS[i]);
  }
}

/* ========== MODALS: MALL GACHA (單抽 / 11連抽 變身卡+神裝) ========== */
function openGachaModal() {
  if (!G.player) return;
  openModal("gachaModal");
  updateGachaHeader();
}

function updateGachaHeader() {
  var p = G.player;
  if (!p) return;
  p.gachaPity = p.gachaPity || 0;
  var clsName = CLASSES[p.classId] ? CLASSES[p.classId].name : "騎士";
  document.getElementById("gachaWallet").textContent = "🎫 商城抽獎券：" + p.tickets + " 張   |   🪙 天幣：" + p.gold + "   |   目前職業：" + clsName + "（保底神裝限本職）";
  var lbl = document.getElementById("gachaPityLabel");
  var fill = document.getElementById("gachaPityFill");
  if (lbl) lbl.textContent = "🔥 100 抽【" + clsName + "專屬】神裝大保底進度：目前 " + p.gachaPity + " / 100 抽（滿 100 抽必出本職 +8～+11 神裝一件！）";
  if (fill) fill.style.width = Math.min(100, p.gachaPity) + "%";
}

function rollSingleGacha(guaranteeBlue) {
  var p = G.player;
  p.gachaPity = (p.gachaPity || 0) + 1;

  // v13: 100-Pull Hard Pity — strictly current-class exclusive God-Tier item!
  if (p.gachaPity >= 100) {
    p.gachaPity -= 100;
    var godItem = createGodTierPityItem(p.classId);
    var eqRes = receiveEquipment(godItem, true);
    var fxTag = godItem.specialFx === "inferno_flame" ? "🔥烈炎火柱特效" : (godItem.specialFx === "holy_blessed" ? "✨祝福聖光特效" : "🛡️神話頂級防具");
    broadcastMarquee("★【100抽神裝大保底】恭喜獲得本職神裝【+" + godItem.enhance + " " + godItem.baseName + "】" + fxTag + "！", "epic");
    return {
      kind: "pity_god",
      grade: "purple",
      isPityMythic: true,
      title: "+" + godItem.enhance + " " + godItem.baseName,
      sub: (eqRes === "equipped" ? "★100抽保底・已自動裝備！ " : "★100抽保底・已放入背包 ") + fxTag,
      icon: godItem.slot === "weapon" ? "⚔️" : SLOT_ICONS[godItem.slot],
      item: godItem
    };
  }

  var r = Math.random();
  var grade = "white";
  if (r < 0.04) grade = "purple";
  else if (r < 0.16) grade = "red";
  else if (r < 0.44 || guaranteeBlue) grade = "blue";
  else if (r < 0.78) grade = "green";

  // 55% Morph Card, 35% High-Tier Class Equipment, 10% Blessed Enchant Scroll
  var kindRoll = Math.random();
  if (kindRoll < 0.55) {
    var pool = [];
    for (var i = 0; i < MORPHS.length; i++) if (MORPHS[i].grade === grade) pool.push(MORPHS[i]);
    if (pool.length === 0) pool.push(MORPHS[0]);
    var m = pick(pool);
    var isNew = p.unlockedMorphs.indexOf(m.id) === -1;
    if (isNew) {
      p.unlockedMorphs.push(m.id);
      var curM = getMorphById(p.morphId);
      if (!curM || m.atkSpd > curM.atkSpd) { p.morphId = m.id; recalcPlayerStats(p, false); }
    } else {
      var refund = grade === "purple" ? 800 : (grade === "red" ? 400 : (grade === "blue" ? 180 : 60));
      p.gold += refund;
    }
    if (grade === "purple" || grade === "red") {
      broadcastMarquee("★【商城大獎】抽中傳奇變身卡【" + RARITY_NAMES[grade] + "】" + m.name + "！", grade === "purple" ? "epic" : "hero");
    }
    return { kind: "morph", grade: grade, title: m.name, sub: isNew ? "NEW 變身卡解鎖！" : "重複轉化天幣", icon: "🎭" };
  } else if (kindRoll < 0.90) {
    var it = generateItem(Math.max(p.floorNum, 2), grade, null, p.classId);
    var res = receiveEquipment(it, true);
    return { kind: "item", grade: grade, title: it.name, sub: res === "equipped" ? "▲ 已自動換穿！" : "已放入背包", icon: SLOT_ICONS[it.slot] };
  } else {
    var isW = Math.random() < 0.5;
    if (isW) p.blessWepScrolls++; else p.blessArmScrolls++;
    return { kind: "scroll", grade: "blue", title: isW ? "祝福的武卷" : "祝福的防卷", sub: "過安定衝裝神物", icon: "📜" };
  }
}

function doGacha(count, useAdena) {
  var p = G.player;
  if (!p) return [];
  var ticketCost = count === 50 ? 45 : (count === 11 ? 10 : 1);
  var goldCost = count === 50 ? 13500 : (count === 11 ? 3200 : 350);
  if (useAdena) {
    if (p.gold < goldCost) { showToast("天幣不足！（需要 " + goldCost + " 天幣）"); return []; }
    p.gold -= goldCost;
  } else {
    if (p.tickets < ticketCost) { showToast("🎫 商城抽獎券不足！打怪、PK 玩家、討伐 Boss 皆可掉落，或改用天幣抽獎！"); return []; }
    p.tickets -= ticketCost;
  }

  var results = [];
  var bestRank = 0;
  var rankMap = { white: 0, green: 1, blue: 2, red: 3, purple: 4 };
  var gotPity = false;
  for (var i = 0; i < count; i++) {
    var res = rollSingleGacha((count >= 11) && (i % 11 === 10));
    results.push(res);
    if (res.isPityMythic) gotPity = true;
    if (rankMap[res.grade] > bestRank) bestRank = rankMap[res.grade];
  }
  AudioEngine.sfx((gotPity || bestRank >= 3) ? "legendary" : "gacha_flip");

  // Sort mythic pity & high-tier results first when displaying 50-pull so player immediately sees the best pulls!
  var displayList = results.slice();
  if (displayList.length > 15) {
    displayList.sort(function(a, b) {
      if (a.isPityMythic && !b.isPityMythic) return -1;
      if (!a.isPityMythic && b.isPityMythic) return 1;
      return (rankMap[b.grade] || 0) - (rankMap[a.grade] || 0);
    });
    displayList = displayList.slice(0, 15);
  }

  var grid = document.getElementById("gachaResults");
  clearEl(grid);
  for (var ri = 0; ri < displayList.length; ri++) {
    var g = displayList[ri];
    var card = mkEl("div", "gacha-card r-" + g.grade + (g.isPityMythic ? " pity-mythic" : ""));
    card.style.animationDelay = (ri * 0.035) + "s";
    card.appendChild(mkEl("div", "gacha-grade c-" + g.grade, g.isPityMythic ? "★ 100抽神裝保底 ★" : RARITY_NAMES[g.grade]));
    card.appendChild(mkEl("div", "gacha-icon", g.icon));
    card.appendChild(mkEl("div", "gacha-title c-" + g.grade, g.title));
    card.appendChild(mkEl("div", "gacha-sub", g.sub));
    grid.appendChild(card);
  }
  if (typeof advanceQuest === "function") advanceQuest(1, 1);
  updateGachaHeader(); syncHudNow(); saveGame();
  return results;
}

/* ========== MODALS: CAMP SHOP ========== */
function openShopModal() {
  if (!G.player) return;
  openModal("shopModal");
  renderShopModal();
}

function renderShopModal() {
  var p = G.player;
  document.getElementById("shopGoldLabel").textContent = "持有天幣：🪙 " + p.gold + "   |   🎫 抽獎券：" + p.tickets;
  var list = document.getElementById("shopList");
  clearEl(list);
  // v1.82c: Mall EXP boost treasures (top block)
  if (typeof renderExpBoostShopSection === "function") renderExpBoostShopSection(list, p);
  var goods = [
    { name: "🧪 治療紅水 x5", desc: "恢復 50% 血量與 22% 魔力", price: 120, buy: function() { p.potions += 5; } },
    { name: "💚 加速綠水 x3", desc: "35 秒內攻速 +25% / 移速 +25%", price: 180, buy: function() { p.greenPots += 3; } },
    { name: "🔥 勇氣藥水 x3", desc: "35 秒內傷害 +30% / 攻速 +22%", price: 240, buy: function() { p.bravePots += 3; } },
    { name: "🌀 回城卷軸 x3", desc: "瞬間傳送回安全點並全滿血魔", price: 150, buy: function() { p.returnScrolls += 3; } },
    { name: "⚡ 瞬間移動卷軸 x10", desc: "瞬間飛到怪物群旁開打！AUTO 掛機卡牆或附近無怪時自動使用", price: 100, buy: function() { p.teleportScrolls = (p.teleportScrolls === undefined ? 50 : p.teleportScrolls) + 10; } },
    { name: "📜 對武器施法的卷軸 x1", desc: "強化武器（安定 +6）", price: 280, buy: function() { p.wepScrolls += 1; } },
    { name: "📜 對盔甲施法的卷軸 x1", desc: "強化防具（安定 +6）", price: 260, buy: function() { p.armScrolls += 1; } },
    { name: "✨ 祝福的武卷 x1", desc: "成功率 +15%，有機率一次 +2", price: 650, buy: function() { p.blessWepScrolls += 1; } },
    { name: "🎫 商城抽獎券 x1", desc: "可於💎商城抽取變身卡與傳說神裝", price: 350, buy: function() { p.tickets += 1; } },
    { name: "💍 召喚控制戒指（法師神戒）", desc: "背包持有召喚控制戒指即解鎖（免裝備）：放在道具內即生效，法師可直接召喚獨眼巨人／幻象眼球／死亡騎士；召喚獸攻血 +35%！", price: 1200, buy: function() { receiveEquipment(createSummonControlRing(), true); } }
  ];
  for (var i = 0; i < goods.length; i++) {
    (function(g) {
      var card = mkEl("div", "shop-card");
      card.appendChild(mkEl("div", "shop-name", g.name));
      card.appendChild(mkEl("div", "shop-desc", g.desc));
      var btn = mkEl("button", "btn-primary", "🪙 " + g.price + " 購買");
      btn.disabled = p.gold < g.price;
      btn.onclick = function() {
        if (p.gold < g.price) return;
        p.gold -= g.price; g.buy(); AudioEngine.sfx("coin");
        renderShopModal(); syncHudNow(); saveGame();
      };
      card.appendChild(btn);
      list.appendChild(card);
    })(goods[i]);
  }

  // v11: sell buttons for off-class / low-tier gear
  var sellRow = mkEl("div", "shop-sell-row");
  var sb1 = mkEl("button", "btn-gold", "💰 賣出他職裝備");
  sb1.onclick = sellOffClassOnly;
  sellRow.appendChild(sb1);
  var sb2 = mkEl("button", "btn-gold", "💰 一鍵出售低階／他職裝備");
  sb2.onclick = sellJunkAndOffClass;
  sellRow.appendChild(sb2);
  list.appendChild(sellRow);
  var _equipNodes = [sellRow];

  // v11: class-tagged equipment stock (current class & all-class first)
  if (!G.shopStock || G.shopStockClass !== p.classId) {
    G.shopStock = [];
    G.shopStockClass = p.classId;
    var rarSeq = ["green", "blue", "blue", "red"];
    for (var ci2 = 0; ci2 < CLASS_IDS.length; ci2++) {
      G.shopStock.push(generateItem(Math.max(2, p.floorNum + 1), rarSeq[ci2], "weapon", CLASS_IDS[ci2]));
      G.shopStock.push(generateItem(Math.max(2, p.floorNum + 1), rarSeq[ci2 + 1] || "blue", "armor", CLASS_IDS[ci2]));
    }
    G.shopStock.push(generateItem(Math.max(2, p.floorNum + 1), "blue", "ring", "all"));
    G.shopStock.push(generateItem(Math.max(2, p.floorNum + 1), "green", "amulet", "all"));
  }
  var _hdr = mkEl("div", "shop-equip-hdr", "🗡️ 裝備區（" + CLASSES[p.classId].name + "可用裝備優先排列）");
  list.appendChild(_hdr); _equipNodes.push(_hdr);
  var stock = G.shopStock.slice().sort(function(x, y) {
    var ax = canClassEquip(p.classId, x) ? 0 : 1, ay = canClassEquip(p.classId, y) ? 0 : 1;
    return ax - ay;
  });
  for (var si = 0; si < stock.length; si++) {
    (function(it) {
      var usable = canClassEquip(p.classId, it);
      var price = Math.round(it.value * 3.2);
      var card = mkEl("div", "shop-card" + (usable ? "" : " offclass"));
      card.appendChild(mkEl("div", "shop-name c-" + it.rarity, itemIcon(it) + " " + it.name));
      card.appendChild(makeClassBadge(it));
      if (!usable) card.appendChild(mkEl("span", "cls-badge off", "非本職"));
      var stt = getItemEffectiveStats(it);
      card.appendChild(mkEl("div", "shop-desc", RARITY_NAMES[it.rarity] + " • " + SLOT_LABELS[it.slot] + (stt.atk ? " • 攻擊 +" + stt.atk : "") + (stt.armor ? " • 護甲 +" + stt.armor : "")));
      var btn = mkEl("button", usable ? "btn-primary" : "btn-primary btn-classlock", usable ? ("🪙 " + price + " 購買") : ("🪙 " + price + " 購買（非本職）"));
      btn.onclick = function() {
        if (p.gold < price) { showToast("天幣不足！"); return; }
        if (p.bag.length >= MAX_BAG_SLOTS) { showToast("背包已滿（" + MAX_BAG_SLOTS + " 格）！"); return; }
        p.gold -= price; p.bag.push(it);
        G.shopStock.splice(G.shopStock.indexOf(it), 1);
        AudioEngine.sfx("coin");
        showToast("🛒 購入 " + it.name + "（" + classTagLabel(it) + "）" + (usable ? "" : "：非本職，無法穿戴"));
        renderShopModal(); syncHudNow(); saveGame();
      };
      card.appendChild(btn);
      list.appendChild(card);
      _equipNodes.push(card);
    })(stock[si]);
  }
  // Show equipment section (with class badges) at the top of the merchant list
  for (var rn = _equipNodes.length - 1; rn >= 0; rn--) list.insertBefore(_equipNodes[rn], list.firstChild);
  // v1.82c: keep 商城寶物（經驗加成） pinned at the very top of the shop
  var _expSec = document.getElementById("expBoostShopSection");
  if (_expSec) {
    var _expSep = _expSec.nextElementSibling;
    list.insertBefore(_expSec, list.firstChild);
    if (_expSep && _expSep.classList.contains("exp-shop-sep")) list.insertBefore(_expSep, _expSec.nextElementSibling);
  }
}

/* ========== END MODAL (DEATH / VICTORY) ========== */
function openEndModal(type) {
  openModal("endModal");
  var t = document.getElementById("endTitle"), m = document.getElementById("endMsg");
  var b1 = document.getElementById("btnEndPrimary");
  if (type === "victory") {
    t.textContent = "👑 亞丁暗影征服者"; t.style.color = "#ffe066";
    m.textContent = "你已討伐地獄魔王・巴風特王，稱霸亞丁地城！可繼續掛機刷紫變與 +9 神裝！";
    b1.textContent = "繼續無盡掛機（第 5 層）";
    b1.onclick = function() { closeAllModals(); G.mode = "play"; };
  } else {
    t.textContent = "💀 你已陣亡"; t.style.color = "#ff5c5c";
    m.textContent = "在血與火的戰場倒下……可在安全入口滿血復活，保留全部裝備、變身卡與抽獎券！";
    b1.textContent = "✨ 滿血原地復活";
    b1.onclick = function() {
      var p = G.player; p.hp = p.maxHp; p.mp = p.maxMp; p.invuln = 2.0;
      p.x = G.floor.spawn.x; p.y = G.floor.spawn.y;
      closeAllModals(); G.mode = "play"; syncHudNow();
    };
  }
}

/* ========== WIRE UP BUTTONS, KEYBOARD, MOUSE & TOUCH ========== */
document.getElementById("btnStartNew").onclick = startNewGame;
document.getElementById("btnContinue").onclick = continueSavedGame;
document.getElementById("btnOpenInv").onclick = openInventory;
document.getElementById("btnOpenEnchant").onclick = openEnchantModal;
document.getElementById("btnOpenMorph").onclick = openMorphModal;
document.getElementById("btnOpenGacha").onclick = openGachaModal;
document.getElementById("btnOpenShop").onclick = openShopModal;
saOn(window, "pointerdown", function() { AudioEngine.unlock(); }, { passive: true });
saOn(window, "touchstart", function() { AudioEngine.unlock(); }, { passive: true });
saOn(window, "keydown", function() { AudioEngine.unlock(); }, { passive: true });

document.getElementById("btnToggleBgm").onclick = function() {
  AudioEngine.unlock();
  var next = !AudioEngine.isMusic(); AudioEngine.setMusic(next);
  document.getElementById("btnToggleBgm").textContent = next ? "🎵" : "🎵✕";
  document.getElementById("btnToggleBgm").classList.toggle("active", next);
  showToast(next ? "🎵 天堂風格史詩配樂：開啟" : "🎵 配樂已靜音");
};
document.getElementById("btnToggleSound").onclick = function() {
  AudioEngine.unlock();
  var next = !AudioEngine.isSfx(); AudioEngine.setSfx(next);
  document.getElementById("btnToggleSound").textContent = next ? "🔊" : "🔇";
  document.getElementById("btnToggleSound").classList.toggle("active", next);
  showToast(next ? "🔊 戰鬥與系統音效：開啟" : "🔇 音效已靜音");
};
document.getElementById("btnToggleTouch").onclick = function() { setTouchMode(!G.touchMode); };
document.getElementById("btnBackTitle").onclick = function() {
  saveGame(); G.autoHunt = false; G.mode = "title";
  closeAllModals();
  document.getElementById("hudLayer").style.display = "none";
  document.getElementById("titleScreen").style.display = "flex";
  buildTitleScreen();
};

document.getElementById("btnCloseInv").onclick = closeAllModals;
document.getElementById("btnCloseEnchant").onclick = closeAllModals;
document.getElementById("btnCloseMorph").onclick = closeAllModals;
document.getElementById("btnCloseGacha").onclick = closeAllModals;
document.getElementById("btnCloseShop").onclick = closeAllModals;
document.getElementById("btnEndTitle").onclick = function() { document.getElementById("btnBackTitle").click(); };

document.getElementById("btnAutoEquipToggle").onclick = function() { G.autoEquip = !G.autoEquip; renderInventoryModal(); saveGame(); };
document.getElementById("btnAutoPotToggle").onclick = function() { G.autoPot = !G.autoPot; renderInventoryModal(); syncHudNow(); saveGame(); };

document.getElementById("btnGacha1Ticket").onclick = function() { doGacha(1, false); };
document.getElementById("btnGacha11Ticket").onclick = function() { doGacha(11, false); };
document.getElementById("btnGacha1Gold").onclick = function() { doGacha(1, true); };
document.getElementById("btnGacha50Ticket").onclick = function() { doGacha(50, false); };
document.getElementById("btnGacha11Gold").onclick = function() { doGacha(11, true); };
document.getElementById("btnGacha50Gold").onclick = function() { doGacha(50, true); };
function bindTapAction(el, fn) {
  if (!el) return;
  var lastFire = 0;
  function fire(e) {
    if (e) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); }
    var now = Date.now();
    if (now - lastFire < 280) return;
    lastFire = now;
    fn();
  }
  saOn(el, "pointerup", fire);
  saOn(el, "pointerdown", function(e) { e.stopPropagation(); });
  el.onclick = fire;
}
bindTapAction(document.getElementById("touchPkBtn"), function() { if (typeof togglePkMode === "function") togglePkMode(); });
bindTapAction(document.getElementById("topPkBtn"), function() { if (typeof togglePkMode === "function") togglePkMode(); });
bindTapAction(document.getElementById("btnCyclePkPlayer"), function() { if (typeof cyclePkPlayer === "function") cyclePkPlayer(); });
bindTapAction(document.getElementById("touchCyclePkBtn"), function() { if (typeof cyclePkPlayer === "function") cyclePkPlayer(); });
if (typeof syncPkButtons === "function") syncPkButtons();
var bSO = document.getElementById("sumPickOgre"), bSP = document.getElementById("sumPickPanther"), bSF = document.getElementById("sumPickFire"), bSC = document.getElementById("btnCastSummon");
if (bSO) bSO.onclick = function() { if (typeof selectSummonType === "function") selectSummonType("ogre"); };
if (bSP) bSP.onclick = function() { if (typeof selectSummonType === "function") selectSummonType("panther"); };
if (bSF) bSF.onclick = function() { if (typeof selectSummonType === "function") selectSummonType("firebeast"); };
if (bSC) bSC.onclick = function() { if (typeof castSummon === "function") castSummon(); };
var bSCyc = document.getElementById("sumPickCyclops"), bSGaze = document.getElementById("sumPickGazeEye"), bSDk = document.getElementById("sumPickDk");
if (bSCyc) bSCyc.onclick = function() { if (typeof selectSummonType === "function") selectSummonType("cyclops"); };
if (bSGaze) bSGaze.onclick = function() { if (typeof selectSummonType === "function") selectSummonType("gaze_eye"); };
if (bSDk) bSDk.onclick = function() { if (typeof selectSummonType === "function") selectSummonType("summon_dk"); };

// Hotbar clicks
document.getElementById("hbPotBtn").onclick = usePotion;
document.getElementById("hbGreenBtn").onclick = useGreenPot;
document.getElementById("hbBraveBtn").onclick = useBravePot;
document.getElementById("hbReturnBtn").onclick = useReturnScroll;
document.getElementById("hbTeleportBtn").onclick = function() { useTeleportScroll(false); };
[0, 1, 2].forEach(function(idx) {
  var b = document.getElementById("hbSkBtn" + idx);
  var lpTimer = null, didLong = false;
  function toggleSkAuto() {
    G.autoSkills[idx] = !G.autoSkills[idx];
    AudioEngine.sfx("coin");
    var skList = (G.player && typeof getPlayerSkills === "function") ? getPlayerSkills(G.player) : (G.player ? CLASSES[G.player.classId].skills : null);
    var skName = (skList && skList[idx]) ? skList[idx].name : ("技能" + (idx + 1));
    showToast((G.autoSkills[idx] ? "✦ 自動施放開啟：" : "⬜ 自動施放關閉：") + skName);
    syncHudNow();
  }
  saOn(b, "pointerdown", function() {
    AudioEngine.unlock(); didLong = false;
    lpTimer = setTimeout(function() { didLong = true; toggleSkAuto(); }, 460);
  });
  saOn(b, "pointerup", function() { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } });
  saOn(b, "pointerleave", function() { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } });
  b.onclick = function() { if (didLong) { didLong = false; return; } castSkill(idx); };
  saOn(b, "contextmenu", function(ev) { ev.preventDefault(); toggleSkAuto(); });
});
document.getElementById("hbAutoBtn").onclick = toggleAutoHunt;

// Keyboard
saOn(window, "keydown", function(e) {
  keys[e.code] = true;
  if (e.code === "Escape") { closeAllModals(); return; }
  if (G.mode !== "play") return;
  if (e.code === "Digit1") castSkill(0);
  else if (e.code === "Digit2") castSkill(1);
  else if (e.code === "Digit3") castSkill(2);
  else if (e.code === "KeyQ") usePotion();
  else if (e.code === "KeyR") useGreenPot();
  else if (e.code === "KeyT") useBravePot();
  else if (e.code === "Space") { e.preventDefault(); performDodge(); }
  else if (e.code === "KeyI") openInventory();
  else if (e.code === "KeyU") openEnchantModal();
  else if (e.code === "KeyM") openMorphModal();
  else if (e.code === "KeyG") openGachaModal();
  else if (e.code === "KeyZ") toggleAutoHunt();
  else if (e.code === "KeyP" && typeof togglePkMode === "function") togglePkMode();
  else if (e.code === "KeyF" && typeof castSummon === "function") castSummon();
  else if (e.code === "KeyY") useTeleportScroll(false);
  else if (e.code === "KeyE") {
    if (G.floor && G.floor.portal && dist(G.player.x, G.player.y, G.floor.portal.x, G.floor.portal.y) < 84) { if (G.floor.portal.isTempleNext) enterTempleFloor(G.floor.portal.nextTempleFloor); else enterFloor(G.player.floorNum + 1); }
    else if (!pickupNearestLoot() && !G.inVillage) useTeleportScroll(false);
  }
});
saOn(window, "keyup", function(e) { keys[e.code] = false; });

// Mouse
saOn(canvas, "mousemove", function(e) { var r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
saOn(canvas, "pointerdown", function(e) {
  AudioEngine.unlock();
  if (G.mode !== "play") return;
  var r = canvas.getBoundingClientRect();
  var sx = e.clientX - r.left, sy = e.clientY - r.top;
  if (e.button === 2) { castSkill(0); return; }
  var locked = lockTargetAtScreen(sx, sy);
  if (!locked && e.pointerType === "mouse") mouse.down = true;
});
saOn(window, "mouseup", function(e) { if (e.button === 0) mouse.down = false; });
saOn(canvas, "contextmenu", function(e) { e.preventDefault(); });

// Touch Joystick & Combat Cluster (window-bound so dragging outside never gets stuck!)
var joyZone = document.getElementById("joyZone");
var joyKnob = document.getElementById("joyKnob");
saOn(joyZone, "pointerdown", function(e) {
  AudioEngine.unlock(); e.preventDefault();
  try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
  var r = joyZone.getBoundingClientRect();
  // Always cleanly overwrite any stale pointerId
  joy.id = e.pointerId; joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2; joy.active = true;
  updateJoy(e.clientX, e.clientY);
});
function moveJoyWin(e) {
  if (joy.active && (e.pointerId === joy.id || joy.id === null)) {
    updateJoy(e.clientX, e.clientY);
  }
}
function endJoy(e) {
  if (!joy.active) return;
  if (!e || e.pointerId === joy.id || e.type === "lostpointercapture" || e.type === "blur") {
    joy.active = false; joy.dx = 0; joy.dy = 0; joy.id = null;
    if (joyKnob) joyKnob.style.transform = "translate(-50%,-50%)";
  }
}
saOn(window, "pointermove", moveJoyWin);
saOn(window, "pointerup", endJoy);
saOn(window, "pointercancel", endJoy);
saOn(joyZone, "lostpointercapture", endJoy);
saOn(window, "blur", resetInputState);
saOn(document, "visibilitychange", function() { if (document.hidden) resetInputState(); });
saOn(window, "pointercancel", function(e) { if (e.pointerId === touchAtkId) { touchAtkHeld = false; touchAtkId = null; } });
function updateJoy(cx, cy) {
  var dx = cx - joy.cx, dy = cy - joy.cy, maxR = 46;
  var d = Math.hypot(dx, dy);
  if (d > maxR) { dx = dx / d * maxR; dy = dy / d * maxR; }
  joy.dx = dx / maxR; joy.dy = dy / maxR;
  joyKnob.style.transform = "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px))";
}

var tAtk = document.getElementById("touchAtkBtn");
saOn(tAtk, "pointerdown", function(e) {
  AudioEngine.unlock(); e.preventDefault(); touchAtkHeld = true; touchAtkId = e.pointerId;
  if (!G.pkMode && typeof findProvokeCandidate === "function") {
    var pvc = findProvokeCandidate();
    if (pvc) { provokeVirtualPlayer(pvc); return; }
  }
  if (!getLockedTarget() && G.player) {
    var ne = findNearestEnemy(G.player.x, G.player.y, 520);
    if (ne) { G.targetId = ne.id; syncHudNow(); }
  }
  performBasicAttack(true);
});
saOn(window, "pointerup", function(e) { if (e.pointerId === touchAtkId) { touchAtkHeld = false; touchAtkId = null; } });
document.getElementById("touchDodgeBtn").onclick = performDodge;
document.getElementById("touchLootBtn").onclick = function() {
  if (G.floor && G.floor.portal && dist(G.player.x, G.player.y, G.floor.portal.x, G.floor.portal.y) < 94) { if (G.floor.portal.isTempleNext) enterTempleFloor(G.floor.portal.nextTempleFloor); else enterFloor(G.player.floorNum + 1); }
  else pickupNearestLoot();
};

/* ========== MAIN RAF LOOP ========== */
buildTitleScreen();
var lastTs = performance.now();
var rafId = 0;
function loop(ts) {
  if (saStopped) return;
  var dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;
  if (G.mode === "play") updateGame(dt);
  if (G.mode !== "title") renderGame();
  rafId = requestAnimationFrame(loop);
}
rafId = requestAnimationFrame(loop);

/* ========== v10: VILLAGE PORTAL MODAL, FREE TOWN RETURN & QUEST CLICK ========== */
var portalOpenedAt = 0;
function openPortalModal() {
  portalOpenedAt = Date.now();
  openModal("portalModal");
  var grid = document.getElementById("portalGrid");
  if (!grid) return;
  while (grid.firstChild) grid.removeChild(grid.firstChild);
  // v1.82c: 城堡內殿 entry (castle lords only)
  if (G.player && typeof isCastleLordPlayer === "function" && isCastleLordPlayer(G.player)) {
    var ihCard = mkEl("button", "portal-card inner-hall-card");
    ihCard.id = "btnPortalInnerHall";
    ihCard.type = "button";
    ihCard.appendChild(mkEl("div", "pf-title", "🏰 城堡內殿（城主專屬安全區）"));
    ihCard.appendChild(mkEl("div", "pf-sub", "👑 黃金王座・列隊士兵・🎩 內殿管家（休憩／稅收／補給）・⚔️ 城堡總管（領取城堡守衛出征打怪）"));
    ihCard.onclick = function() { if (Date.now() - portalOpenedAt < 450) return; closeAllModals(); G.mode = "play"; enterInnerHall(); };
    grid.appendChild(ihCard);
  }

  var siegeCard = mkEl("button", "portal-card siege-featured");
  siegeCard.type = "button";
  siegeCard.appendChild(mkEl("div", "pf-title", "🏰 妖堡攻城戰（妖魔城堡攻城戰） — 隨時開打！"));
  siegeCard.appendChild(mkEl("div", "pf-sub", "⚔️ 3階段熱血攻城：攻破妖堡大城門 → 摧毀守護塔 → 擊敗城主・巴蘭卡奪取【👑 妖堡王冠】！ 🎁 獎勵：+15,000天幣 + 10抽獎券 + 祝福武防卷×2 + 稱號【👑 妖堡城主】"));
  siegeCard.onclick = function() { if (Date.now() - portalOpenedAt < 450) return;
    closeAllModals();
    enterOrcSiege();
  };
  grid.appendChild(siegeCard);

  var pRbPortal = (G.player && G.player.rebirth) || 0;
  var pMaxTf = Math.max(1, (G.player && G.player.maxTempleFloor) || 1);

  // v1.74c: 3rd Rebirth Ultimate Tower — Heavenly Temple 1-100F
  grid.appendChild(mkEl("div", "portal-sec-title temple-sec-title", "🏛️ 3轉終極地圖：天梯神殿 1–100 樓（每 10 樓 1 隻史詩 BOSS！）"));
  var tBox = mkEl("div", "portal-temple-box" + (pRbPortal < 3 ? " locked" : ""));
  if (pRbPortal < 3) {
    var tLockCard = mkEl("button", "portal-card temple-card locked");
    tLockCard.id = "btnTempleLocked";
    tLockCard.type = "button";
    tLockCard.appendChild(mkEl("div", "pf-title", "🏛️ 天梯神殿 1–100 樓（神聖金白星穹神殿）　🔒 需達 3 轉解鎖"));
    tLockCard.appendChild(mkEl("div", "pf-sub", "☠ 每 10 樓鎮守專屬史詩 BOSS（10F 天梯守門巨神 ～ 100F 👑 創世天梯神王）• 完成【🌌 3轉神界覺醒】後解鎖！"));
    tLockCard.onclick = function() { if (Date.now() - portalOpenedAt < 450) return;
      showToast("🔒【天梯神殿 1–100 樓】需達 3 轉解鎖！請先練至 2轉 Lv.99 完成 3轉神界覺醒。");
    };
    tBox.appendChild(tLockCard);
  } else {
    var tHead = mkEl("div", "temple-box-head");
    tHead.appendChild(mkEl("div", "temple-rec", "🏆 最高到達紀錄：第 " + pMaxTf + " / 100 樓（每 10 樓為史詩 BOSS 層）"));
    var contTBtn = mkEl("button", "temple-continue-btn", "⚡ 繼續挑戰第 " + pMaxTf + " 樓");
    contTBtn.id = "btnTempleContinue";
    contTBtn.type = "button";
    contTBtn.onclick = function() { if (Date.now() - portalOpenedAt < 450) return;
      closeAllModals();
      enterTempleFloor(pMaxTf);
    };
    tHead.appendChild(contTBtn);
    tBox.appendChild(tHead);

    var jGrid = mkEl("div", "temple-jump-grid");
    var jumpFloors = [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    for (var ji = 0; ji < jumpFloors.length; ji++) {
      (function(jf) {
        var isJB = (jf % 10 === 0);
        var bMetaJ = isJB && HEAVENLY_TEMPLE_BOSSES[jf] ? HEAVENLY_TEMPLE_BOSSES[jf] : null;
        var jBtn = mkEl("button", "temple-jump-btn" + (isJB ? " boss-node" : "") + (jf === 100 ? " final-boss" : ""));
        jBtn.type = "button";
        jBtn.setAttribute("data-temple-floor", String(jf));
        jBtn.textContent = isJB ? ("☠️ " + jf + "F") : ("🏛️ " + jf + "F");
        if (bMetaJ) jBtn.title = jf + "樓 BOSS：" + bMetaJ.name;
        jBtn.onclick = function() { if (Date.now() - portalOpenedAt < 450) return;
          closeAllModals();
          enterTempleFloor(jf);
        };
        jGrid.appendChild(jBtn);
      })(jumpFloors[ji]);
    }
    tBox.appendChild(jGrid);
  }
  grid.appendChild(tBox);

  // v1.74c: 2nd Rebirth Exclusive High-Tier Maps
  grid.appendChild(mkEl("div", "portal-sec-title rb2-sec-title", "🔥 2轉專屬高階地圖（全新 2.5D 地貌與高階神裝首領）"));
  var rb2Row = mkEl("div", "portal-row");
  var rb2MapIds = ["fire_dragon_lair", "ice_crystal_cave", "magic_tower"];
  for (var r2i = 0; r2i < rb2MapIds.length; r2i++) {
    (function(mid) {
      var m = WORLD_MAPS[mid];
      var isLocked = pRbPortal < (m.reqRebirth || 2);
      var card = mkEl("button", "portal-card biome-" + mid + (isLocked ? " locked" : ""));
      card.type = "button";
      card.setAttribute("data-map-id", mid);
      card.appendChild(mkEl("div", "pf-title", m.icon + " " + m.name + "（" + m.subtitle + "）" + (isLocked ? "　🔒 需達 2 轉解鎖" : "")));
      card.appendChild(mkEl("div", "pf-sub", "☠ 首領：" + m.boss.name + "　•　2轉高階區（推薦 2轉 Lv." + m.recLv + "）"));
      card.onclick = function() { if (Date.now() - portalOpenedAt < 450) return;
        if (isLocked) {
          showToast("🔒【" + m.name + "】需達 2 轉解鎖！請先練至 Lv.99 完成 2轉神話覺醒。");
          return;
        }
        closeAllModals();
        enterMap(mid);
      };
      rb2Row.appendChild(card);
    })(rb2MapIds[r2i]);
  }
  grid.appendChild(rb2Row);

  // v1.82c: dedicated high-level leveling maps (no level lock — recommended level shown)
  grid.appendChild(mkEl("div", "portal-sec-title hl-sec-title", "🏆 高階衝等地圖（LV 50–70 ／ LV 71–99）"));
  var hlRow = mkEl("div", "portal-row");
  var hlMapIds = ["ivory_tower_8f", "toi_10f"];
  for (var hi = 0; hi < hlMapIds.length; hi++) {
    (function(mid) {
      var m = WORLD_MAPS[mid];
      var card = mkEl("button", "portal-card biome-" + mid);
      card.type = "button";
      card.id = "btnPortal_" + mid;
      card.setAttribute("data-map-id", mid);
      card.appendChild(mkEl("div", "pf-title", m.icon + " " + m.name + "（" + m.recLvLabel + "）"));
      var names = [];
      for (var ni = 0; ni < m.monsters.length; ni++) names.push(m.monsters[ni].name);
      card.appendChild(mkEl("div", "pf-sub", "☠ 首領：" + m.boss.name + "　•　建議 " + m.recLvLabel + (mid === "toi_10f" ? "（轉生前終極衝等聖地）" : "")));
      card.appendChild(mkEl("div", "pf-sub", "👾 " + names.join("、")));
      card.onclick = function() { if (Date.now() - portalOpenedAt < 450) return;
        closeAllModals();
        G.mode = "play";
        enterMap(mid);
      };
      hlRow.appendChild(card);
    })(hlMapIds[hi]);
  }
  grid.appendChild(hlRow);

  grid.appendChild(mkEl("div", "portal-sec-title", "🌍 經典特色地圖（全新地貌與專屬首領）"));
  var bioRow = mkEl("div", "portal-row");
  var biomeIds = ["gludio", "elven_forest", "dragon_valley", "dragon_valley_6", "eva_sea"];
  for (var bi = 0; bi < biomeIds.length; bi++) {
    (function(mid) {
      var m = WORLD_MAPS[mid];
      var card = mkEl("button", "portal-card biome-" + mid);
      card.type = "button";
      card.appendChild(mkEl("div", "pf-title", m.icon + " " + m.name + "（" + m.subtitle + "）"));
      card.appendChild(mkEl("div", "pf-sub", "☠ 首領：" + m.boss.name + "　•　推薦 Lv." + m.recLv));
      card.onclick = function() { if (Date.now() - portalOpenedAt < 450) return;
        closeAllModals();
        enterMap(mid);
      };
      bioRow.appendChild(card);
    })(biomeIds[bi]);
  }
  grid.appendChild(bioRow);

  grid.appendChild(mkEl("div", "portal-sec-title", "🕯️ 說話之島地監（經典第 1～5 層）"));
  var flRow = mkEl("div", "portal-row");
  for (var fi = 1; fi <= 5; fi++) {
    (function(flNum) {
      var fCfg = FLOORS[flNum - 1] || { name: "暗黑地監第 " + flNum + " 層", boss: { name: "地監首領" } };
      var card = mkEl("button", "portal-card");
      card.type = "button";
      card.appendChild(mkEl("div", "pf-title", "第 " + flNum + " 層 • " + fCfg.name));
      card.appendChild(mkEl("div", "pf-sub", "☠ 首領：" + ((fCfg.boss && fCfg.boss.name) || "深淵魔王") + "　•　推薦 Lv." + ((flNum - 1) * 3 + 1)));
      card.onclick = function() { if (Date.now() - portalOpenedAt < 450) return;
        closeAllModals();
        enterFloor(flNum);
        showToast("🌀 已傳送至第 " + flNum + " 層 • " + fCfg.name + "！");
      };
      flRow.appendChild(card);
    })(fi);
  }
  grid.appendChild(flRow);
}

(function bindV10Hooks() {
  var qt = document.getElementById("questTracker");
  if (qt) qt.onclick = claimOrActQuest;
  var retBtn = document.getElementById("hbReturnBtn");
  if (retBtn) {
    retBtn.onclick = function() {
      if (G.inVillage) openPortalModal();
      else enterVillage();
    };
  }
  var cp = document.getElementById("contextPrompt");
  if (cp) {
    var origCp = cp.onclick;
    cp.onclick = function() {
      if (G.inInnerHall && cp._innerHallNpc) { interactInnerHallNpc(cp._innerHallNpc); return; }
      if (cp._villageNpc) { interactVillageNpc(cp._villageNpc); return; }
      if (origCp) origCp();
    };
  }
})();

(function bindV11Bag() {
  var b = document.getElementById("btnSellJunk");
  if (b) b.onclick = sellJunkAndOffClass;
})();

bindTapAction(document.getElementById("lwChatTab_all"), function() { setLwChatFilter("all"); });
bindTapAction(document.getElementById("lwChatTab_world"), function() { setLwChatFilter("world"); });
bindTapAction(document.getElementById("lwChatTab_trade"), function() { setLwChatFilter("trade"); });
bindTapAction(document.getElementById("lwChatCollapse"), function() { toggleLwChatCollapse(); });

(function bindV16Portal() {
  bindTapAction(document.getElementById("btnOpenPortal"), function() { openPortalModal(); });
  bindTapAction(document.getElementById("btnEnterSiege"), function() { openSiegeSelectModal(); });
  bindTapAction(document.getElementById("btnCloseSiegeSelect"), function() { closeAllModals(); });
  bindTapAction(document.getElementById("hudPeerlessBadge"), function() { cyclePlayerTitle(); });
  bindTapAction(document.getElementById("tabMallGacha"), function() { switchMallTab("gacha"); });
  bindTapAction(document.getElementById("tabMallWhale"), function() { switchMallTab("whale"); });
  bindTapAction(document.getElementById("btnSimTopUp"), function() { doSimulatedTopUp(); });
  bindTapAction(document.getElementById("btnRoastReup"), function() {
    var rb = document.getElementById("roastBanner"); if (rb) rb.classList.remove("show");
    openGachaModal(); switchMallTab("whale");
  });
  bindTapAction(document.getElementById("btnRoastClose"), function() {
    var rb = document.getElementById("roastBanner"); if (rb) rb.classList.remove("show");
  });
  bindTapAction(document.getElementById("btnClosePortal"), function() { closeAllModals(); });
})();


/* ========== v18: THREE GREAT CASTLE SIEGE SELECTOR, GUARD BAR & FREE PARODY WHALE TOP-UP ========== */
function openSiegeSelectModal() {
  closeAllModals();
  var grid = document.getElementById("siegeSelectGrid");
  if (!grid || !G.player) return;
  clearEl(grid);
  var p = G.player;
  // v1.82c: 城堡內殿 entry in the siege/castle modal (castle lords only)
  if (typeof isCastleLordPlayer === "function" && isCastleLordPlayer(p)) {
    var ihBtn = mkEl("button", "btn-primary inner-hall-entry-btn", "🏰 進入城堡內殿（管家・列隊士兵・總管領守衛出征）");
    ihBtn.id = "btnSiegeInnerHall";
    ihBtn.type = "button";
    ihBtn.onclick = function() { closeAllModals(); G.mode = "play"; enterInnerHall(); };
    grid.appendChild(ihBtn);
  }
  var conq = p.conqueredCastles || {};
  var order = ["orc_siege", "giran_siege", "heine_siege"];
  for (var i = 0; i < order.length; i++) {
    (function(cid) {
      var sc = CASTLE_SIEGES[cid];
      var gInfo = CASTLE_GUARDS[sc.guardKey];
      var isDone = !!conq[cid];
      var card = mkEl("div", "siege-card c-" + cid);
      var hdr = mkEl("div", "siege-card-title");
      hdr.appendChild(mkEl("span", "", sc.icon + " " + sc.name));
      hdr.appendChild(mkEl("span", "siege-status " + (isDone ? "done" : "todo"), isDone ? "✅ 已佔領" : "尚未佔領"));
      card.appendChild(hdr);
      card.appendChild(mkEl("div", "siege-card-desc", sc.desc + " 推薦 Lv." + sc.recLv + "+ • 城稅 +" + sc.taxGold.toLocaleString() + " 天幣 / +" + sc.taxTickets + " 券"));
      card.appendChild(mkEl("div", "siege-guard-preview", "🛡️ 城主專屬守衛：" + gInfo.icon + " " + gInfo.name + "（" + gInfo.skillName + "）"));
      var btn = mkEl("button", "btn-primary", "⚔️ 發起攻城戰（" + sc.name + "）");
      btn.type = "button";
      btn.onclick = function() { closeAllModals(); enterCastleSiege(cid); };
      card.appendChild(btn);
      if (isDone) {
        var defBtn = mkEl("button", "btn-defense-start", "🛡️ 開啟守城戰（城主限定）");
        defBtn.type = "button";
        defBtn.onclick = function() { closeAllModals(); enterCastleDefense(cid); };
        card.appendChild(defBtn);
      } else {
        var lockBtn = mkEl("button", "btn-defense-locked", "🔒 成為城主後解鎖【🛡️ 開啟守城戰】");
        lockBtn.type = "button";
        lockBtn.disabled = true;
        card.appendChild(lockBtn);
      }
      grid.appendChild(card);
    })(order[i]);
  }
  openModal("siegeSelectModal");
}

function renderGuardBar() {
  var bar = document.getElementById("guardBar");
  if (!bar || !G.player) return;
  var conq = G.player.conqueredCastles || {};
  var unlocked = [];
  if (conq.orc_siege) unlocked.push("orc");
  if (conq.giran_siege) unlocked.push("giran");
  if (conq.heine_siege) unlocked.push("heine");
  if (unlocked.length === 0) {
    bar.classList.remove("show");
    return;
  }
  bar.classList.add("show");
  clearEl(bar);
  bar.appendChild(mkEl("span", "guard-bar-lbl", "🛡️ 城主守衛:"));
  for (var i = 0; i < unlocked.length; i++) {
    (function(gk) {
      var gd = CASTLE_GUARDS[gk];
      var isAct = G.player.activeGuardType === gk && G.guards && G.guards.length > 0;
      var chip = mkEl("button", "guard-chip " + gk + (isAct ? " active" : ""), gd.icon + " " + gd.name);
      chip.type = "button";
      chip.onclick = function() { selectCastleGuard(gk); };
      bar.appendChild(chip);
    })(unlocked[i]);
  }
}

function switchMallTab(tab) {
  var tG = document.getElementById("tabMallGacha");
  var tW = document.getElementById("tabMallWhale");
  var wP = document.getElementById("whalePanel");
  var gM = document.getElementById("gachaMainWrap");
  var isW = tab === "whale";
  if (tG) tG.classList.toggle("active", !isW);
  if (tW) tW.classList.toggle("active", isW);
  if (wP) wP.style.display = isW ? "flex" : "none";
  if (gM) gM.style.display = isW ? "none" : "block";
  if (isW) renderWhaleShop();
}

function renderWhaleShop() {
  var grid = document.getElementById("whaleGearGrid");
  if (!grid || !G.player) return;
  clearEl(grid);
  var p = G.player;
  var clsName = CLASSES[p.classId].name;
  var wepMap = {
    knight: { name: "烈炎劍（神話租賃）", sub: "+12 七彩神話光芒 • ATK +138 • 暴擊 +22%" },
    elf:    { name: "祝福・尤米弓（神話租賃）", sub: "+12 七彩神話光芒 • ATK +132 • 暴擊 +26%" },
    mage:   { name: "祝福・瑪那魔杖（神話租賃）", sub: "+12 七彩神話光芒 • ATK +142 • 暴擊 +22%" }
  };
  var wInfo = wepMap[p.classId] || wepMap.knight;

  var c1 = mkEl("div", "whale-gear-card enh-rainbow");
  c1.appendChild(mkEl("div", "siege-card-title", "🌈 [" + clsName + "專屬] +12 " + wInfo.name));
  c1.appendChild(mkEl("div", "siege-card-desc", wInfo.sub + "。裝備立即綻放 +12 七彩流光刀氣！⏱ 限時 15 分鐘。"));
  var b1 = mkEl("button", "btn-whale-go", "🪙 45,000 天幣直購並裝備（15分鐘）");
  b1.id = "btnBuyWhaleWeapon";
  b1.type = "button";
  b1.onclick = function() { buyWhaleWeapon(); };
  c1.appendChild(b1);
  grid.appendChild(c1);

  var c2 = mkEl("div", "whale-gear-card");
  c2.appendChild(mkEl("div", "siege-card-title", "🛡️ [" + clsName + "專屬] +9 全套神話防具飾品"));
  c2.appendChild(mkEl("div", "siege-card-desc", "一次直購頭盔・盔甲・長靴・戒指・項鍊全套 +9 神話裝並自動換穿！⏱ 限時 15 分鐘。"));
  var b2 = mkEl("button", "btn-whale-go", "🪙 45,000 天幣直購全套（15分鐘）");
  b2.id = "btnBuyWhaleArmor";
  b2.type = "button";
  b2.onclick = function() { buyWhaleArmorSet(); };
  c2.appendChild(b2);
  grid.appendChild(c2);
}

function doSimulatedTopUp() {
  var p = G.player;
  if (!p) return;
  p.gold += 100000;
  p.whaleUnlocked = true;
  p.activeTitle = "whale";
  AudioEngine.sfx("whale_topup");
  G.effects.push({ type: "pillar", x: p.x, y: p.y, color: "#fde047", life: 1.4, maxLife: 1.4 });
  spawnParticles(p.x, p.y - 24, "#fde047", 45, 240, 0.9);
  showToast("💰 模擬儲值 NT$100,000 成功（免花真錢）！獲得 +100,000 天幣，解鎖【💸 台幣戰士】稱號！");
  var msg = "★【神豪降臨】玩家一鍵模擬儲值 NT$100,000！成為尊榮【💸 台幣戰士】！";
  broadcastMarquee(msg, "epic");
  pushLwChat("system", "[系統公告] " + msg);
  var w = document.getElementById("gachaWallet");
  if (w) w.textContent = "🪙 天幣：" + p.gold.toLocaleString() + "   •   🎫 商城抽獎券：" + p.tickets + " 張";
  renderWhaleShop();
  syncHudNow();
  saveGame();
}

function buyWhaleWeapon() {
  var p = G.player;
  if (!p) return;
  if (p.gold < 45000) { showToast("🪙 天幣不足 45,000！請先點上方【一鍵模擬儲值 NT$100,000】免費領幣！"); return; }
  p.gold -= 45000;
  p.whaleUnlocked = true;
  p.peerlessUnlocked = true;
  if (!p.activeTitle) p.activeTitle = "whale";
  var cls = p.classId;
  var names = { knight: "【神話】烈炎劍", elf: "【神話】祝福・尤米弓", mage: "【神話】祝福・瑪那魔杖", royal: "【神話】祝福・黃金權杖劍" };
  var fxMap = { knight: "inferno_flame", elf: "holy_blessed", mage: "holy_blessed", royal: "holy_blessed" };
  var it = {
    id: uid(), name: names[cls] || names.knight, baseName: names[cls] || names.knight,
    slot: "weapon", rarity: "purple", enhance: 12,
    specialFx: fxMap[cls] || "holy_blessed",
    specialDesc: "台幣戰士 15 分鐘限時神武 • +12 七彩神話光芒",
    allowedClasses: [cls], isGodTier: true,
    isRental: true, expiresAt: Date.now() + 15 * 60 * 1000,
    stats: { atk: 138, crit: 22, str: (cls === "knight" || cls === "royal") ? 10 : 0, dex: cls === "elf" ? 10 : 0, int: cls === "mage" ? 10 : 0, cha: cls === "royal" ? 10 : 0 }
  };
  it.score = calcItemPower(it);
  if (p.equip.weapon && !p.equip.weapon.isRental && p.bag.length < 60) p.bag.push(p.equip.weapon);
  p.equip.weapon = it;
  recalcPlayerStats(p, false);
  AudioEngine.sfx("legendary");
  showToast("🌈 直購並裝備【+12 " + it.name + "】！（限時 15 分鐘租賃，到期將收回）");
  pushLwChat("system", "[系統公告] 💸 " + peerlessPrefix() + "玩家於直購區租用【+12 " + it.name + "】！全場七彩光芒震懾四方！");
  if (typeof checkRentalExpiry === "function") checkRentalExpiry();
  syncHudNow(); saveGame();
}

function buyWhaleArmorSet() {
  var p = G.player;
  if (!p) return;
  if (p.gold < 45000) { showToast("🪙 天幣不足 45,000！請先點上方【一鍵模擬儲值 NT$100,000】免費領幣！"); return; }
  p.gold -= 45000;
  p.whaleUnlocked = true;
  if (!p.activeTitle) p.activeTitle = "whale";
  var cls = p.classId;
  var exp = Date.now() + 15 * 60 * 1000;
  var defs = [
    { slot: "helm",   name: "【神話】霸王頭盔",   stats: { def: 36, hp: 160, wis: 6, cha: 6 } },
    { slot: "armor",  name: "【神話】龍鱗重甲",   stats: { def: 62, hp: 280, wis: 8, str: 6 } },
    { slot: "boots",  name: "【神話】疾風戰靴",   stats: { def: 32, hp: 120, dex: 6 } },
    { slot: "ring",   name: "【神話】滅魔指環",   stats: { atk: 24, def: 18, crit: 10 } },
    { slot: "amulet", name: "【神話】帝王護身符", stats: { atk: 22, hp: 200, crit: 8 } }
  ];
  for (var i = 0; i < defs.length; i++) {
    var d = defs[i];
    var it = {
      id: uid(), name: d.name, baseName: d.name, slot: d.slot, rarity: "purple", enhance: 9,
      allowedClasses: [cls], isGodTier: true, isRental: true, expiresAt: exp, stats: d.stats
    };
    it.score = calcItemPower(it);
    if (p.equip[d.slot] && !p.equip[d.slot].isRental && p.bag.length < 60) p.bag.push(p.equip[d.slot]);
    p.equip[d.slot] = it;
  }
  recalcPlayerStats(p, false);
  AudioEngine.sfx("whale_topup");
  showToast("🛡️ 直購並裝備【+9 全套神話防具飾品】！（限時 15 分鐘租賃，到期將收回）");
  pushLwChat("system", "[系統公告] 💸 " + peerlessPrefix() + "玩家於直購區租用【+9 全套神話防具】！防禦力暴漲！");
  if (typeof checkRentalExpiry === "function") checkRentalExpiry();
  syncHudNow(); saveGame();
}


/* ========== v1.72c: LV.99 REBIRTH RITUAL MODAL ========== */
function openRebirthModal() {
  var p = G.player;
  if (!p) return;
  if (!canPlayerRebirth(p)) {
    if ((p.rebirth || 0) >= MAX_REBIRTH) showToast("🌌 已達最高 3 轉創世圓滿境界！");
    else showToast("⚠️ 需練至 Lv.99 才能開啟轉生儀式！");
    return;
  }
  openModal("rebirthModal");
  var curRb = p.rebirth || 0;
  var nextRb = curRb + 1;
  var curInfo = getRebirthInfo(p.classId, curRb);
  var nextInfo = getRebirthInfo(p.classId, nextRb);
  var nextB = getRebirthBonus(nextRb);

  var titleEl = document.getElementById("rbModalTitle");
  if (titleEl) titleEl.textContent = nextRb === 3 ? "🌌 3轉神界覺醒儀式（終極創世）" : (nextRb === 2 ? "👑 2轉神話覺醒儀式（解鎖 2 轉高階地圖）" : "🌟 1轉覺醒儀式（突破凡俗）");
  var curTag = document.getElementById("rbCurStage");
  if (curTag) curTag.textContent = curRb + "轉 Lv." + p.level + " • " + curInfo.title;
  var nextTag = document.getElementById("rbNextStage");
  if (nextTag) {
    nextTag.textContent = nextRb + "轉 Lv.1 • " + nextInfo.title;
    nextTag.className = "rb-next-badge tier-" + nextRb;
  }
  var descEl = document.getElementById("rbLookDesc");
  if (descEl) descEl.textContent = "神話外觀與光環：" + (nextInfo.desc || nextInfo.title);

  var prevImg = document.getElementById("rbPreviewImg");
  if (prevImg && nextInfo.sprite && SPRITES[nextInfo.sprite]) {
    prevImg.src = SPRITES[nextInfo.sprite];
    prevImg.style.display = "block";
  }
  var prevWrap = document.getElementById("rbPreviewWrap");
  if (prevWrap) {
    prevWrap.className = "rb-preview-wrap tier-" + nextRb;
  }

  var perkList = document.getElementById("rbPerkList");
  if (perkList) {
    clearEl(perkList);
    var nextSkills = (typeof getClassSkills === "function") ? getClassSkills(p.classId, nextRb) : [];
    var skSummary = nextSkills.map(function(s) { return s.icon + s.name; }).join(" / ");
    var perks = nextRb === 3
      ? [
          "🏛️ 正式解鎖 3 轉終極爬塔【天梯神殿 1–100 樓】（每 10 樓鎮守 1 隻專屬史詩 BOSS！）",
          "⚡ 基礎攻擊 / 防禦 / 生命 / 魔力 永久累計 +200%",
          "✨ 立即額外贈送 +100 點自由屬性配點",
          "💥 暴擊率累計 +22% • 攻擊速度累計 +35% • 吸血 +8% • 技能傷害額外 ×1.45",
          "🌈 周身綻放【終極三層七彩星穹神光法陣＋金色神環】與神話封號【" + nextInfo.title + "】",
          "🛡️ 100% 保留全部裝備、背包、天幣、抽獎券、守衛與稱號（僅等級重置為 Lv.1）"
        ]
      : (nextRb === 2
        ? [
            "🔥 全面進化【2轉終極神技】：" + skSummary,
            "🗺️ 解鎖 2 轉專屬高階地圖【🌋 火龍窟 / ❄️ 冰晶洞穴 / 🔮 魔幻塔】",
            "⚡ 基礎攻擊 / 防禦 / 生命 / 魔力 永久累計 +110%",
            "✨ 立即額外贈送 +60 點自由屬性配點",
            "💥 暴擊率累計 +14% • 攻擊速度累計 +25% • 吸血 +4%",
            "🌌 解鎖【2轉雙層紫金神話星陣】與全新【" + nextInfo.title + "】精繪外觀",
            "🛡️ 100% 保留全部裝備、背包、天幣、抽獎券、守衛與稱號（僅等級重置為 Lv.1）"
          ]
        : [
            "🔥 全面進化【1轉專屬技能】：" + skSummary,
            "⚡ 基礎攻擊 / 防禦 / 生命 / 魔力 永久 +45%",
            "✨ 立即額外贈送 +30 點自由屬性配點",
            "💥 暴擊率 +6% • 攻擊速度 +12%",
            "🌟 解鎖【1轉藍金符文光環】與全新【" + nextInfo.title + "】精繪外觀",
            "🛡️ 100% 保留全部裝備、背包、天幣、抽獎券、守衛與稱號（僅等級重置為 Lv.1）"
          ]);
    for (var i = 0; i < perks.length; i++) {
      perkList.appendChild(mkEl("div", "rb-perk-item", perks[i]));
    }
  }
  var confirmBtn = document.getElementById("btnConfirmRebirth");
  if (confirmBtn) {
    confirmBtn.textContent = nextRb === 3 ? "🌌 確認 3轉神界覺醒！" : (nextRb === 2 ? "👑 確認 2轉神話覺醒！" : "🌟 確認 1轉覺醒！");
    confirmBtn.className = "rb-confirm-btn tier-" + nextRb;
  }
}
window.openRebirthModal = openRebirthModal;

(function wireRebirthModal() {
  var hudBtn = document.getElementById("hudRebirthBtn");
  if (hudBtn) hudBtn.onclick = function() { openRebirthModal(); };
  var closeBtn = document.getElementById("btnCloseRebirth");
  if (closeBtn) closeBtn.onclick = closeAllModals;
  var cancelBtn = document.getElementById("btnCancelRebirth");
  if (cancelBtn) cancelBtn.onclick = closeAllModals;
  var confirmBtn = document.getElementById("btnConfirmRebirth");
  if (confirmBtn) confirmBtn.onclick = function() {
    if (executeRebirth()) {
      closeAllModals();
    }
  };
})();


/* ========== v1.82c: MALL EXP BOOST SHOP SECTION & BAG CONSUMABLES ========== */
function renderExpBoostShopSection(list, p) {
  var sec = mkEl("div", "exp-shop-section");
  sec.id = "expBoostShopSection";
  var hdr = mkEl("div", "exp-shop-hdr", "✨ 商城寶物（經驗加成）");
  sec.appendChild(hdr);
  var curPct = expBoostActivePct(p);
  var status = mkEl("div", "exp-shop-status", curPct > 0
    ? ("目前生效：⚡ EXP +" + curPct + "%　剩餘 " + expBoostFmt(expBoostRemaining(p)) + "（同類延長 +10 分鐘，上限 60 分鐘）")
    : "目前未啟用經驗加成　•　使用遊戲內天幣購買，同類可疊加延長至 60 分鐘");
  sec.appendChild(status);
  var grid = mkEl("div", "exp-shop-grid");
  for (var i = 0; i < EXP_BOOST_ITEMS.length; i++) {
    (function(it) {
      var card = mkEl("div", "exp-shop-card tier-" + it.pct);
      card.setAttribute("data-exp-pct", String(it.pct));
      card.appendChild(mkEl("div", "exp-shop-name", it.name));
      card.appendChild(mkEl("div", "exp-shop-desc", "經驗值 +" + it.pct + "%　•　持續 10 分鐘"));
      card.appendChild(mkEl("div", "exp-shop-price", "🪙 " + it.price.toLocaleString() + " 天幣"));
      var owned = expBoostBagCount(p, it.pct);
      card.appendChild(mkEl("div", "exp-shop-owned", "🎒 背包持有 x" + owned));
      var row = mkEl("div", "exp-shop-btns");
      var b1 = mkEl("button", "btn-primary exp-buy-use", "⚡ 購買並啟用");
      b1.type = "button";
      b1.disabled = p.gold < it.price;
      b1.onclick = function() { buyExpBoost(it.pct, true); };
      var b2 = mkEl("button", "btn-gold exp-buy-bag", "🎒 買入背包");
      b2.type = "button";
      b2.disabled = p.gold < it.price;
      b2.onclick = function() { buyExpBoost(it.pct, false); };
      row.appendChild(b1); row.appendChild(b2);
      card.appendChild(row);
      grid.appendChild(card);
    })(EXP_BOOST_ITEMS[i]);
  }
  sec.appendChild(grid);
  var sep = mkEl("div", "exp-shop-sep", "🏪 補給商品");
  list.appendChild(sec);
  list.appendChild(sep);
}

function appendExpBoostBagTiles(bagGrid, p) {
  var n = 0;
  for (var i = 0; i < EXP_BOOST_ITEMS.length; i++) {
    (function(it) {
      var cnt = expBoostBagCount(p, it.pct);
      if (cnt <= 0) return;
      var selId = "expb" + it.pct;
      var t = mkEl("div", "bag-tile exp-bag-tile tier-" + it.pct + (G.selectedInvSource === "expboost" && G.selectedInvId === selId ? " selected" : ""));
      t.setAttribute("data-exp-pct", String(it.pct));
      t.title = it.name + " x" + cnt + "（點擊使用）";
      t.appendChild(mkEl("div", "bag-ico", it.icon));
      t.appendChild(mkEl("div", "bag-cnt", "x" + cnt));
      t.appendChild(mkEl("div", "bag-cls k-all", "EXP+" + it.pct + "%"));
      t.onclick = function() {
        G.selectedInvSource = "expboost"; G.selectedInvId = selId;
        useExpBoostFromBag(it.pct);
        if (expBoostBagCount(p, it.pct) <= 0) { G.selectedInvSource = null; G.selectedInvId = null; }
        renderInventoryModal();
      };
      bagGrid.appendChild(t);
      n++;
    })(EXP_BOOST_ITEMS[i]);
  }
  return n;
}

/* ========== v1.82c: LINEAGE M DARK-GOLD HUD BUFF ROW & BAG FOOTER ========== */
function lm179FmtShort(sec) {
  sec = Math.max(0, Math.ceil(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return m > 0 ? (m + ":" + (s < 10 ? "0" : "") + s) : (s + "s");
}
function lm179SyncBuffRow() {
  var layer = document.getElementById("hudLayer");
  var p = G.player;
  if (!layer || !p) return;
  var row = document.getElementById("lmBuffRow");
  if (!row) {
    row = document.createElement("div");
    row.id = "lmBuffRow";
    layer.appendChild(row);
  }
  var items = [];
  var expRem = (typeof expBoostRemaining === "function") ? expBoostRemaining(p) : 0;
  if (expRem > 0) items.push(["⚡", "EXP+" + p.expBuffPct + "%", lm179FmtShort(expRem), "exp"]);
  if (p.greenTimer > 0) items.push(["💚", "綠水", lm179FmtShort(p.greenTimer), "green"]);
  if (p.braveTimer > 0) items.push(["🔥", "勇水", lm179FmtShort(p.braveTimer), "brave"]);
  if (p.hasteTimer > 0) items.push(["💨", "加速", lm179FmtShort(p.hasteTimer), "haste"]);
  if (p.warcryTimer > 0) items.push(["📣", "戰吼", lm179FmtShort(p.warcryTimer), "warcry"]);
  if (p.royalAuraTimer > 0) items.push(["👑", "王者", lm179FmtShort(p.royalAuraTimer), "royal"]);
  if (p.morphId && typeof getMorphById === "function") {
    var mo = getMorphById(p.morphId);
    if (mo) items.push(["🎭", mo.name.length > 4 ? mo.name.slice(0, 4) : mo.name, "", "morph"]);
  }
  if (typeof isCastleLordPlayer === "function" && isCastleLordPlayer(p)) items.push(["🏰", "城主", "", "lord"]);
  if (G.autoHunt) items.push(["⚔️", "AUTO", "", "auto"]);
  var sig = items.map(function(it) { return it.join("|"); }).join(";");
  if (row.getAttribute("data-sig") !== sig) {
    row.setAttribute("data-sig", sig);
    while (row.firstChild) row.removeChild(row.firstChild);
    for (var i = 0; i < items.length; i++) {
      var d = document.createElement("div");
      d.className = "lm-buff lm-buff-" + items[i][3];
      d.title = items[i][1];
      var ic = document.createElement("span"); ic.className = "lm-buff-ico"; ic.textContent = items[i][0];
      var nm = document.createElement("span"); nm.className = "lm-buff-nm"; nm.textContent = items[i][1];
      d.appendChild(ic); d.appendChild(nm);
      if (items[i][2]) { var cd = document.createElement("span"); cd.className = "lm-buff-cd"; cd.textContent = items[i][2]; d.appendChild(cd); }
      row.appendChild(d);
    }
    row.style.display = items.length ? "flex" : "none";
  }
  // anchor under the top-left hero frame
  var tl = document.getElementById("hudTopLeft");
  if (tl) {
    var lr = layer.getBoundingClientRect(), tr = tl.getBoundingClientRect();
    row.style.left = Math.round(tr.left - lr.left) + "px";
    row.style.top = Math.round(tr.bottom - lr.top + 5) + "px";
    row.style.maxWidth = Math.max(220, Math.round(tr.width + 40)) + "px";
  }
}
function lm179SyncBagFooter() {
  var modal = document.getElementById("invModal");
  var p = G.player;
  if (!modal || !p) return;
  var card = modal.querySelector(".lw-modal-card");
  if (!card) return;
  var ft = document.getElementById("lmBagFooter");
  if (!ft) {
    ft = document.createElement("div");
    ft.id = "lmBagFooter";
    var gEl = mkEl("span", "lm-bag-gold", ""); gEl.id = "lmBagGold";
    var sEl = mkEl("span", "lm-bag-slots", ""); sEl.id = "lmBagSlots";
    var sortB = mkEl("button", "lm-bag-btn", "⇅ 整理"); sortB.id = "lmBagSort"; sortB.type = "button"; sortB.title = "整理背包（依品質排序）";
    var autoB = mkEl("button", "lm-bag-btn", "自動"); autoB.id = "lmBagAuto"; autoB.type = "button"; autoB.title = "撿裝自動換穿";
    ft.appendChild(gEl); ft.appendChild(sEl); ft.appendChild(sortB); ft.appendChild(autoB);
    card.appendChild(ft);
    document.getElementById("lmBagSort").onclick = function() {
      var order = { purple: 0, red: 1, blue: 2, green: 3, white: 4 };
      p.bag.sort(function(a, b) {
        var ra = order[a.rarity] === undefined ? 9 : order[a.rarity], rb = order[b.rarity] === undefined ? 9 : order[b.rarity];
        if (ra !== rb) return ra - rb;
        return (b.enhance || 0) - (a.enhance || 0);
      });
      if (typeof AudioEngine !== "undefined") AudioEngine.sfx("coin");
      renderInventoryModal(); saveGame();
    };
    document.getElementById("lmBagAuto").onclick = function() { G.autoEquip = !G.autoEquip; renderInventoryModal(); saveGame(); };
  }
  document.getElementById("lmBagGold").textContent = "🪙 " + Number(p.gold || 0).toLocaleString("en-US");
  document.getElementById("lmBagSlots").textContent = "🎒 " + p.bag.length + "/" + MAX_BAG_SLOTS;
  var ab = document.getElementById("lmBagAuto");
  ab.textContent = G.autoEquip ? "✅ 自動換裝" : "⬜ 自動換裝";
  ab.classList.toggle("on", !!G.autoEquip);
  var hdr = modal.querySelector(".modal-hdr h2");
  if (hdr && hdr.textContent !== "🎒 背包") hdr.textContent = "🎒 背包";
}
if (!window.__lm179Ticker) {
  window.__lm179Ticker = setInterval(function() {
    try {
      var ts = document.getElementById("titleScreen");
      if (G.mode === "title" || (ts && ts.style.display !== "none")) { var r0 = document.getElementById("lmBuffRow"); if (r0) r0.style.display = "none"; return; }
      lm179SyncBuffRow();
      var im = document.getElementById("invModal");
      if (im && im.classList.contains("open")) lm179SyncBagFooter();
    } catch (e) {}
  }, 250);
}
