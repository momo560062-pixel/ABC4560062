
/* ========== SPRITE PRELOADER (15 COMMERCIAL CUTOUT WEBP SPRITES) ========== */
var PortraitImgs = {};
var SpriteImgs = {};
var SPRITE_NATIVE_LEFT = { butcher: true, king: true, lava: true, bishop: true, diablo: true };

(function() {
  var bank = window.document.createElement("div");
  bank.setAttribute("aria-hidden", "true");
  bank.style.cssText = "position:fixed;left:-2px;top:-2px;width:2px;height:2px;opacity:0.001;pointer-events:none;overflow:hidden;";
  saRoot.appendChild(bank);

  function dataUrlToBlobUrl(u) {
    try {
      if (typeof atob !== "function" || typeof Blob === "undefined" || !window.URL || !URL.createObjectURL) return null;
      var comma = u.indexOf(",");
      var mime = u.slice(5, u.indexOf(";"));
      var bin = atob(u.slice(comma + 1));
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([arr], { type: mime }));
    } catch (err) { return null; }
  }
  function mountImg(url) {
    var im = window.document.createElement("img");
    im.decoding = "async";
    im.onerror = function() {
      if (!im._blobTried) {
        im._blobTried = true;
        var b = dataUrlToBlobUrl(url);
        if (b) { im.src = b; return; }
      }
      im._failed = true;
    };
    im.src = url;
    bank.appendChild(im);
    return im;
  }
  for (var pk in PORTRAITS) { if (PORTRAITS[pk]) PortraitImgs[pk] = mountImg(PORTRAITS[pk]); }
  for (var sk in SPRITES) { if (SPRITES[sk]) SpriteImgs[sk] = mountImg(SPRITES[sk]); }
})();

function spriteReady(img) { return !!img && img.complete && img.naturalWidth > 0; }

/* High-contrast fallback figure: guarantees the hero / monster is NEVER invisible
   while a sprite is still decoding or if decoding ever fails. */
function drawFallbackFigure(c, key, x, footY, h, friendly) {
  var col = friendly ? "#ffe08a" : "#ff6a5a";
  var body = friendly ? "#f2d38a" : "#e9dcc4";
  if (key === "elf") body = "#9dffc0";
  if (key === "mage") body = "#9fd8ff";
  c.save();
  c.lineWidth = 2.2; c.strokeStyle = "#120c08";
  c.fillStyle = body;
  c.beginPath(); c.moveTo(x - h * 0.20, footY); c.lineTo(x - h * 0.14, footY - h * 0.62); c.lineTo(x + h * 0.14, footY - h * 0.62); c.lineTo(x + h * 0.20, footY); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(x, footY - h * 0.76, h * 0.13, 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = col; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x + h * 0.2, footY - h * 0.15); c.lineTo(x + h * 0.26, footY - h * 0.7); c.stroke();
  c.restore();
}

function artHash(s) {
  s = String(s || "x"); var h = 0;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
  return h;
}
function hexRgb(hex) {
  if (hex.indexOf("rgba(") === 0 || hex.indexOf("rgb(") === 0) {
    var nums = hex.slice(hex.indexOf("(") + 1, hex.indexOf(")")).split(",");
    return [parseFloat(nums[0]), parseFloat(nums[1]), parseFloat(nums[2])];
  }
  var h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function rgbShift(hex, amt, alpha) {
  var c = hexRgb(hex);
  var f = function(v) { return Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt)))); };
  return "rgba(" + f(c[0]) + "," + f(c[1]) + "," + f(c[2]) + "," + (alpha === undefined ? 1 : alpha) + ")";
}
function artRand(seed) {
  var s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return function() { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
}

/* ========== LINEAGE W GOTHIC DUNGEON TEXTURES ========== */
var TexGen = (function() {
  var cache = {};
  function stone(g, x, y, w, h, base, rnd, lift) {
    var lg = g.createLinearGradient(x, y, x + w * 0.35, y + h);
    lg.addColorStop(0, rgbShift(base, 0.11 + lift));
    lg.addColorStop(0.55, rgbShift(base, lift * 0.45));
    lg.addColorStop(1, rgbShift(base, -0.32 + lift * 0.2));
    g.fillStyle = lg; g.fillRect(x, y, w, h);
    for (var k = 0; k < Math.floor(w * h / 22); k++) {
      var a = rnd();
      g.fillStyle = a < 0.55 ? "rgba(0,0,0,0.22)" : "rgba(215,220,240,0.045)";
      g.fillRect(x + rnd() * w, y + rnd() * h, 1 + rnd() * 2, 1 + rnd());
    }
    g.fillStyle = "rgba(215,210,230,0.09)"; g.fillRect(x, y, w, 1.1); g.fillRect(x, y, 1.1, h);
    g.fillStyle = "rgba(0,0,0,0.26)"; g.fillRect(x, y + h - 1.2, w, 1.2); g.fillRect(x + w - 1.2, y, 1.2, h);
  }
  function getFloorTiles(cfg) {
    var cKey = cfg.cacheKey || cfg.num;
    if (cache[cKey]) return cache[cKey];
    var size = 48, tiles = [];
    for (var v = 0; v < 4; v++) {
      var c = document.createElement("canvas"); c.width = size; c.height = size;
      var g = c.getContext("2d");
      var rnd = artRand(1000 + cfg.num * 97 + v * 31);
      g.fillStyle = "#060508"; g.fillRect(0, 0, size, size);
      var base = (v % 2 === 0) ? cfg.floorA : cfg.floorB;
      if (v === 1) {
        stone(g, 1.5, 1.5, 45, 21.5, base, rnd, 0.01);
        stone(g, 1.5, 25, 21.5, 21.5, rgbShift(base, -0.07), rnd, 0);
        stone(g, 25, 25, 21.5, 21.5, rgbShift(base, 0.04), rnd, 0);
      } else if (v === 3) {
        stone(g, 1.5, 1.5, 21.5, 45, base, rnd, 0);
        stone(g, 25, 1.5, 21.5, 21.5, rgbShift(base, 0.04), rnd, 0.01);
        stone(g, 25, 25, 21.5, 21.5, rgbShift(base, -0.06), rnd, 0);
      } else {
        stone(g, 1.5, 1.5, 45, 45, base, rnd, v === 2 ? -0.04 : 0);
      }
      if (v === 0) {
        // subtle carved Aden gothic medallion
        g.save(); g.translate(24, 24);
        g.strokeStyle = "rgba(0,0,0,0.38)"; g.lineWidth = 1.2;
        g.beginPath(); g.arc(0.5, 0.5, 12, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.moveTo(0, -8); g.lineTo(0, 8); g.stroke();
        g.strokeStyle = "rgba(210,190,150,0.06)"; g.lineWidth = 0.9;
        g.beginPath(); g.arc(0, 0, 12, Math.PI * 0.95, Math.PI * 1.85); g.stroke();
        g.restore();
      }
      if (v === 2) {
        // weathered crack + faint old bloodstain
        g.strokeStyle = "rgba(0,0,0,0.62)"; g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(8, 6); g.lineTo(20, 19); g.lineTo(17, 32); g.lineTo(31, 43); g.stroke();
        g.fillStyle = "rgba(95, 16, 18, 0.18)";
        g.beginPath(); g.ellipse(30, 32, 7, 4, 0.5, 0, Math.PI * 2); g.fill();
      }
      if (v === 3) {
        g.save(); g.globalAlpha = 0.25; g.fillStyle = cfg.accent;
        for (var m = 0; m < 6; m++) {
          g.beginPath(); g.ellipse(6 + rnd() * 36, 6 + rnd() * 36, 2 + rnd() * 4, 1.5 + rnd() * 3, rnd() * 3, 0, Math.PI * 2); g.fill();
        }
        g.restore();
      }
      if (cfg.biome === "gludio") {
        g.strokeStyle = "rgba(56, 189, 248, 0.24)"; g.lineWidth = 1.2;
        if (v === 0 || v === 2) { g.beginPath(); g.moveTo(4, 24); g.lineTo(44, 24); g.stroke(); }
        g.fillStyle = "rgba(18, 48, 92, 0.16)"; g.fillRect(0, 0, size, size);
      } else if (cfg.biome === "elven_forest") {
        g.fillStyle = "rgba(52, 211, 153, 0.22)";
        for (var em = 0; em < 7; em++) {
          g.beginPath(); g.ellipse(6 + rnd() * 36, 6 + rnd() * 36, 3 + rnd() * 6, 2 + rnd() * 4, rnd() * 3, 0, Math.PI * 2); g.fill();
        }
        if (v === 1 || v === 3) {
          g.fillStyle = "rgba(190, 215, 175, 0.16)";
          g.fillRect(10, 14, 14, 10); g.fillRect(26, 28, 13, 9);
        }
      } else if (cfg.biome === "dragon_valley") {
        // Charred obsidian + glowing crimson-orange lava cracks
        g.strokeStyle = "rgba(255, 72, 18, 0.85)"; g.lineWidth = 2.2;
        if (v === 0 || v === 2) {
          g.beginPath(); g.moveTo(3, 12); g.lineTo(18, 22); g.lineTo(29, 17); g.lineTo(45, 34); g.stroke();
          g.strokeStyle = "rgba(255, 200, 72, 0.75)"; g.lineWidth = 0.9;
          g.beginPath(); g.moveTo(3, 12); g.lineTo(18, 22); g.lineTo(29, 17); g.lineTo(45, 34); g.stroke();
        } else if (v === 3) {
          g.beginPath(); g.moveTo(14, 4); g.lineTo(22, 26); g.lineTo(15, 44); g.stroke();
          g.strokeStyle = "rgba(255, 210, 88, 0.7)"; g.lineWidth = 0.85;
          g.beginPath(); g.moveTo(14, 4); g.lineTo(22, 26); g.lineTo(15, 44); g.stroke();
        }
        g.fillStyle = "rgba(255, 62, 14, 0.08)"; g.fillRect(0, 0, size, size);
      } else if (cfg.biome === "giran_siege") {
        // Gold & Royal-Blue Capital marble stone + subtle blue-gold heraldic trim
        g.strokeStyle = "rgba(56, 189, 248, 0.22)"; g.lineWidth = 1.2;
        g.strokeRect(3, 3, size - 6, size - 6);
        if (v === 1 || v === 3) {
          g.fillStyle = "rgba(250, 204, 21, 0.10)";
          g.fillRect(10, 10, size - 20, size - 20);
        }
      } else if (cfg.biome === "heine_siege") {
        // Gleaming white marble plaza + shimmering azure water canal reflection
        g.fillStyle = "rgba(240, 249, 255, 0.16)"; g.fillRect(2, 2, size - 4, size - 4);
        g.strokeStyle = "rgba(56, 189, 248, 0.28)"; g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(0, size * 0.5); g.lineTo(size, size * 0.5); g.stroke();
      } else if (cfg.biome === "fire_dragon_lair") {
        // Scorched volcanic basalt + wide glowing molten lava rivers & bright magma core
        g.fillStyle = "rgba(255, 42, 12, 0.14)"; g.fillRect(0, 0, size, size);
        g.strokeStyle = "rgba(255, 52, 14, 0.92)"; g.lineWidth = 3.2;
        if (v === 0 || v === 2) {
          g.beginPath(); g.moveTo(0, 14); g.lineTo(16, 24); g.lineTo(32, 18); g.lineTo(48, 34); g.stroke();
          g.strokeStyle = "rgba(255, 224, 96, 0.88)"; g.lineWidth = 1.3;
          g.beginPath(); g.moveTo(0, 14); g.lineTo(16, 24); g.lineTo(32, 18); g.lineTo(48, 34); g.stroke();
        } else {
          g.beginPath(); g.moveTo(18, 0); g.lineTo(26, 22); g.lineTo(14, 48); g.stroke();
          g.strokeStyle = "rgba(255, 232, 120, 0.82)"; g.lineWidth = 1.1;
          g.beginPath(); g.moveTo(18, 0); g.lineTo(26, 22); g.lineTo(14, 48); g.stroke();
        }
      } else if (cfg.biome === "ice_crystal_cave") {
        // Translucent deep-blue ice bricks + crystalline frost facets & specular glint
        g.fillStyle = "rgba(125, 211, 252, 0.16)"; g.fillRect(2, 2, size - 4, size - 4);
        g.strokeStyle = "rgba(186, 230, 253, 0.55)"; g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(4, 10); g.lineTo(20, 24); g.lineTo(12, 42); g.stroke();
        g.beginPath(); g.moveTo(28, 6); g.lineTo(42, 22); g.lineTo(30, 38); g.stroke();
        g.fillStyle = "rgba(224, 242, 254, 0.25)";
        g.beginPath(); g.moveTo(24, 8); g.lineTo(32, 20); g.lineTo(24, 32); g.lineTo(16, 20); g.closePath(); g.fill();
      } else if (cfg.biome === "magic_tower") {
        // Luxurious purple-gold marble + glowing arcane rune circles
        g.strokeStyle = "rgba(250, 204, 21, 0.34)"; g.lineWidth = 1.2;
        g.strokeRect(3, 3, size - 6, size - 6);
        if (v === 0 || v === 3) {
          g.strokeStyle = "rgba(232, 121, 249, 0.55)"; g.lineWidth = 1.3;
          g.beginPath(); g.arc(24, 24, 13, 0, Math.PI * 2); g.stroke();
          g.strokeStyle = "rgba(253, 224, 71, 0.48)"; g.lineWidth = 1.0;
          g.beginPath(); g.moveTo(24, 11); g.lineTo(35, 31); g.lineTo(13, 31); g.closePath(); g.stroke();
        }
        g.fillStyle = "rgba(168, 85, 247, 0.10)"; g.fillRect(0, 0, size, size);
      } else if (cfg.biome === "eva_sea") {
        // v1.82c: deep blue-green seabed + sand ripples, coral specks & bubbles
        g.fillStyle = "rgba(13, 148, 136, 0.20)"; g.fillRect(0, 0, size, size);
        g.strokeStyle = "rgba(94, 234, 212, 0.30)"; g.lineWidth = 1.3;
        for (var sw = 0; sw < 3; sw++) {
          var swy = 8 + sw * 15;
          g.beginPath(); g.moveTo(0, swy); g.quadraticCurveTo(12, swy - 4, 24, swy); g.quadraticCurveTo(36, swy + 4, 48, swy); g.stroke();
        }
        if (v === 1 || v === 3) {
          g.fillStyle = "rgba(251, 113, 133, 0.45)";
          g.beginPath(); g.arc(12, 34, 3.2, 0, Math.PI * 2); g.fill();
          g.strokeStyle = "rgba(251, 113, 133, 0.55)"; g.lineWidth = 1.6;
          g.beginPath(); g.moveTo(36, 40); g.lineTo(34, 30); g.lineTo(30, 26); g.moveTo(34, 30); g.lineTo(39, 25); g.stroke();
        }
        g.strokeStyle = "rgba(224, 242, 254, 0.55)"; g.lineWidth = 1;
        g.beginPath(); g.arc(20 + v * 5, 14, 2.4, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(30 + v * 3, 8, 1.6, 0, Math.PI * 2); g.stroke();
      } else if (cfg.biome === "dragon_valley_6") {
        // v1.82c: dark violet dragon-lair stone with bone fragments
        g.fillStyle = "rgba(88, 28, 135, 0.16)"; g.fillRect(0, 0, size, size);
        g.strokeStyle = "rgba(244, 114, 182, 0.28)"; g.lineWidth = 1.2;
        if (v === 0 || v === 2) { g.beginPath(); g.moveTo(4, 8); g.lineTo(20, 26); g.lineTo(14, 44); g.stroke(); }
        g.fillStyle = "rgba(231, 229, 228, 0.28)";
        if (v === 3) { g.fillRect(10, 30, 12, 2.4); g.fillRect(30, 12, 2.4, 11); }
      } else if (cfg.biome === "ivory_tower_8f") {
        // v1.82c: arcane purple-gold stone tiles with glowing magic rune inlays
        g.fillStyle = "rgba(124, 58, 237, 0.16)"; g.fillRect(0, 0, size, size);
        g.strokeStyle = "rgba(233, 196, 106, 0.34)"; g.lineWidth = 1.2;
        g.strokeRect(3, 3, size - 6, size - 6);
        g.strokeStyle = "rgba(216, 180, 254, 0.22)"; g.lineWidth = 1;
        g.beginPath(); g.moveTo(0, size * 0.5); g.lineTo(size, size * 0.5); g.moveTo(size * 0.5, 0); g.lineTo(size * 0.5, size); g.stroke();
        if (v === 0 || v === 2) {
          g.save(); g.shadowColor = "#c084fc"; g.shadowBlur = 6;
          g.strokeStyle = "rgba(192, 132, 252, 0.75)"; g.lineWidth = 1.4;
          g.beginPath(); g.arc(24, 24, 12, 0, Math.PI * 2); g.stroke();
          g.strokeStyle = "rgba(253, 224, 71, 0.7)"; g.lineWidth = 1.1;
          g.beginPath();
          for (var rn = 0; rn < 6; rn++) { var ra = rn * Math.PI / 3 + v; var rxp = 24 + Math.cos(ra) * 8, ryp = 24 + Math.sin(ra) * 8; if (rn === 0) g.moveTo(rxp, ryp); else g.lineTo(rxp, ryp); }
          g.closePath(); g.stroke();
          g.restore();
        } else if (v === 1) {
          g.strokeStyle = "rgba(253, 224, 71, 0.55)"; g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(14, 30); g.lineTo(20, 16); g.lineTo(26, 30); g.moveTo(17, 25); g.lineTo(23, 25); g.stroke();
          g.beginPath(); g.arc(36, 18, 3, 0, Math.PI * 2); g.stroke();
        }
      } else if (cfg.biome === "toi_10f") {
        // v1.82c: dark obsidian-gold royal tower floor with crimson-gold magic circles
        g.fillStyle = "rgba(0, 0, 0, 0.22)"; g.fillRect(0, 0, size, size);
        g.strokeStyle = "rgba(245, 197, 66, 0.30)"; g.lineWidth = 1.3;
        g.strokeRect(2.5, 2.5, size - 5, size - 5);
        g.fillStyle = "rgba(245, 197, 66, 0.10)";
        g.beginPath(); g.moveTo(0, 0); g.lineTo(10, 0); g.lineTo(0, 10); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(size, size); g.lineTo(size - 10, size); g.lineTo(size, size - 10); g.closePath(); g.fill();
        if (v === 1 || v === 3) {
          g.save(); g.shadowColor = "#f43f5e"; g.shadowBlur = 7;
          g.strokeStyle = "rgba(225, 29, 72, 0.62)"; g.lineWidth = 1.6;
          g.beginPath(); g.arc(24, 24, 15, 0, Math.PI * 2); g.stroke();
          g.strokeStyle = "rgba(253, 224, 71, 0.7)"; g.lineWidth = 1.1;
          g.beginPath(); g.arc(24, 24, 10, 0, Math.PI * 2); g.stroke();
          g.beginPath();
          for (var tc = 0; tc < 3; tc++) { var ta = -Math.PI / 2 + tc * Math.PI * 2 / 3; var txp = 24 + Math.cos(ta) * 10, typ = 24 + Math.sin(ta) * 10; if (tc === 0) g.moveTo(txp, typ); else g.lineTo(txp, typ); }
          g.closePath(); g.stroke();
          g.restore();
        } else if (v === 2) {
          g.strokeStyle = "rgba(120, 113, 108, 0.35)"; g.lineWidth = 1;
          g.beginPath(); g.moveTo(6, 40); g.lineTo(18, 28); g.lineTo(16, 14); g.stroke();
        }
      } else if (cfg.biome === "heavenly_temple") {
        // Sacred Gold-White Starry Temple Marble (with Purple-Gold Mythic Aura on every 10F BOSS floor!)
        g.fillStyle = cfg.isTempleBossFloor ? "rgba(232, 121, 249, 0.14)" : "rgba(255, 250, 232, 0.18)";
        g.fillRect(2, 2, size - 4, size - 4);
        g.strokeStyle = cfg.isTempleBossFloor ? "rgba(253, 224, 71, 0.52)" : "rgba(250, 204, 21, 0.42)";
        g.lineWidth = 1.4;
        g.strokeRect(2.5, 2.5, size - 5, size - 5);
        if (v === 0 || v === 2) {
          g.strokeStyle = cfg.isTempleBossFloor ? "rgba(232, 121, 249, 0.62)" : "rgba(253, 224, 71, 0.36)";
          g.lineWidth = 1.2;
          g.beginPath(); g.arc(24, 24, 14, 0, Math.PI * 2); g.stroke();
          g.beginPath(); g.moveTo(24, 10); g.lineTo(24, 38); g.moveTo(10, 24); g.lineTo(38, 24); g.stroke();
        }
      } else {
        g.fillStyle = "rgba(28,36,64,0.07)"; g.fillRect(0, 0, size, size);
      }
      // v1.82c: richer surface grain + subtle directional light so floors read as crafted stone/earth/seabed
      (function() {
        var gr = artRand(5000 + cfg.num * 41 + v * 17);
        for (var gk = 0; gk < 46; gk++) {
          var gx = gr() * size, gy = gr() * size, t3 = gr();
          g.fillStyle = t3 < 0.5 ? "rgba(0,0,0,0.13)" : (t3 < 0.85 ? "rgba(255,240,215,0.07)" : "rgba(120,100,80,0.12)");
          g.beginPath(); g.ellipse(gx, gy, 0.8 + gr() * 1.8, 0.6 + gr() * 1.2, gr() * 3, 0, Math.PI * 2); g.fill();
        }
        var dl = g.createLinearGradient(0, 0, size, size);
        dl.addColorStop(0, "rgba(255,232,190,0.07)"); dl.addColorStop(0.55, "rgba(0,0,0,0)"); dl.addColorStop(1, "rgba(0,0,0,0.14)");
        g.fillStyle = dl; g.fillRect(0, 0, size, size);
      })();
      tiles.push(c);
    }
    var wc = document.createElement("canvas"); wc.width = size; wc.height = size;
    var wg = wc.getContext("2d"); var wr = artRand(77 + cfg.num * 13);
    var topG = wg.createLinearGradient(0, 0, size, size - 18);
    topG.addColorStop(0, rgbShift(cfg.wallTop, 0.14)); topG.addColorStop(1, rgbShift(cfg.wallTop, -0.2));
    wg.fillStyle = topG; wg.fillRect(0, 0, size, size - 18);
    wg.strokeStyle = "rgba(0,0,0,0.55)"; wg.lineWidth = 1.2;
    wg.strokeRect(0.5, 0.5, size - 1, size - 19);
    wg.beginPath(); wg.moveTo(size * 0.5, 0); wg.lineTo(size * 0.5, size - 18); wg.stroke();
    for (var wk = 0; wk < 16; wk++) {
      wg.fillStyle = wr() < 0.5 ? "rgba(0,0,0,0.22)" : "rgba(200,210,240,0.05)";
      wg.fillRect(wr() * size, wr() * (size - 18), 2, 1.4);
    }
    // v17: Rich 2.5D stone top bevel + deeper shaded south brick facade
    wg.fillStyle = "rgba(255,240,210,0.22)"; wg.fillRect(1, 1, size - 2, 2.2);
    wg.fillStyle = "rgba(255,235,195,0.14)"; wg.fillRect(1, 1, 2, size - 21);
    var faceTop = size - 20;
    wg.fillStyle = "rgba(255,230,185,0.24)"; wg.fillRect(0, faceTop - 2, size, 2);
    wg.fillStyle = rgbShift(cfg.wallFace, -0.28); wg.fillRect(0, faceTop, size, 20);
    var rows = [[faceTop + 1, 8, 0], [faceTop + 10, 8, 12]];
    for (var ri = 0; ri < rows.length; ri++) {
      var ry = rows[ri][0], rh = rows[ri][1], off = rows[ri][2];
      for (var bx = -24 + off; bx < size; bx += 24) {
        var bg2 = wg.createLinearGradient(0, ry, 0, ry + rh);
        bg2.addColorStop(0, rgbShift(cfg.wallFace, 0.22)); bg2.addColorStop(1, rgbShift(cfg.wallFace, -0.1));
        wg.fillStyle = bg2; wg.fillRect(bx + 1, ry, 22, rh - 1.2);
        wg.fillStyle = "rgba(210,200,185,0.08)"; wg.fillRect(bx + 1, ry, 22, 1);
      }
    }
    if (cfg.biome === "elven_forest") {
      // Dark ancient tree canopy border silhouette
      wg.fillStyle = "#0e2918"; wg.fillRect(0, 0, size, size);
      wg.fillStyle = "#174226";
      wg.beginPath(); wg.arc(14, 16, 15, 0, Math.PI * 2); wg.arc(34, 18, 16, 0, Math.PI * 2); wg.arc(24, 30, 15, 0, Math.PI * 2); wg.fill();
      wg.strokeStyle = "rgba(74, 222, 128, 0.35)"; wg.lineWidth = 1.4;
      wg.beginPath(); wg.arc(24, 18, 14, Math.PI * 1.1, Math.PI * 1.9); wg.stroke();
    } else if (cfg.biome === "dragon_valley") {
      wg.strokeStyle = "rgba(255, 84, 24, 0.65)"; wg.lineWidth = 1.6;
      wg.beginPath(); wg.moveTo(6, 4); wg.lineTo(19, 20); wg.lineTo(14, 36); wg.stroke();
    } else if (cfg.biome === "giran_siege") {
      wg.fillStyle = "rgba(250, 204, 21, 0.35)"; wg.fillRect(0, 0, size, 3);
      wg.fillStyle = "rgba(56, 189, 248, 0.22)"; wg.fillRect(4, 6, size - 8, 6);
    } else if (cfg.biome === "heine_siege") {
      // Azure canal water shimmer along lower wall border
      wg.fillStyle = "rgba(14, 165, 233, 0.42)"; wg.fillRect(0, size - 7, size, 7);
      wg.fillStyle = "rgba(224, 242, 254, 0.55)"; wg.fillRect(4, size - 6, size - 12, 1.5);
    }
    wg.fillStyle = "rgba(0,0,0,0.75)"; wg.fillRect(0, size - 1, size, 1.2);
    var res = { floors: tiles, wall: wc };
    cache[cKey] = res;
    return res;
  }
  return { getFloorTiles: getFloorTiles };
})();

function drawBrazier(c, tc) {
  var t = G.time;
  var flick = 1 + Math.sin(t * 11 + tc.phase) * 0.08 + Math.sin(t * 23 + tc.phase * 2) * 0.04;
  var tMode = (G.floor && G.floor.cfg && G.floor.cfg.torchColor) || "fire";
  var gr = c.createRadialGradient(tc.x, tc.y - 6, 4, tc.x, tc.y - 6, 215 * flick);
  if (tMode === "cyan") {
    gr.addColorStop(0, "rgba(102, 226, 255, 0.52)"); gr.addColorStop(0.42, "rgba(36, 145, 240, 0.22)"); gr.addColorStop(1, "rgba(18, 60, 140, 0)");
  } else if (tMode === "emerald") {
    gr.addColorStop(0, "rgba(120, 255, 185, 0.50)"); gr.addColorStop(0.42, "rgba(42, 205, 120, 0.20)"); gr.addColorStop(1, "rgba(15, 95, 50, 0)");
  } else if (tMode === "lava") {
    gr.addColorStop(0, "rgba(255, 112, 48, 0.56)"); gr.addColorStop(0.42, "rgba(235, 48, 18, 0.24)"); gr.addColorStop(1, "rgba(140, 16, 8, 0)");
  } else if (tMode === "arcane") {
    gr.addColorStop(0, "rgba(232, 121, 249, 0.58)"); gr.addColorStop(0.42, "rgba(168, 85, 247, 0.25)"); gr.addColorStop(1, "rgba(88, 28, 135, 0)");
  } else if (tMode === "holy") {
    gr.addColorStop(0, "rgba(254, 240, 138, 0.58)"); gr.addColorStop(0.42, "rgba(250, 204, 21, 0.24)"); gr.addColorStop(1, "rgba(180, 130, 20, 0)");
  } else {
    gr.addColorStop(0, "rgba(255, 192, 96, 0.46)"); gr.addColorStop(0.40, "rgba(245, 118, 34, 0.20)"); gr.addColorStop(1, "rgba(200, 68, 15, 0)");
  }
  c.fillStyle = gr; c.beginPath(); c.arc(tc.x, tc.y - 6, 215 * flick, 0, Math.PI * 2); c.fill();
  c.save(); c.translate(tc.x, tc.y);
  c.fillStyle = "rgba(0,0,0,0.52)"; c.beginPath(); c.ellipse(0, 12, 12, 4.5, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#181312"; c.lineWidth = 3.2; c.lineCap = "round";
  c.beginPath(); c.moveTo(-2, 0); c.lineTo(-8, 12); c.moveTo(2, 0); c.lineTo(8, 12); c.moveTo(0, 0); c.lineTo(0, 13); c.stroke();
  var bw = c.createLinearGradient(-11, 0, 11, 0);
  bw.addColorStop(0, "#241d1c"); bw.addColorStop(0.42, "#6c5a4d"); bw.addColorStop(1, "#181312");
  c.beginPath(); c.moveTo(-11, -6); c.quadraticCurveTo(-9, 4, 0, 4); c.quadraticCurveTo(9, 4, 11, -6); c.closePath();
  c.fillStyle = bw; c.fill(); c.strokeStyle = "#0a0808"; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = "#ff7c22"; c.beginPath(); c.ellipse(0, -6, 8, 2.3, 0, 0, Math.PI * 2); c.fill();
  var fh = 22 * flick, wob = Math.sin(t * 13 + tc.phase) * 2.5;
  var fg = c.createLinearGradient(0, -6, 0, -6 - fh);
  fg.addColorStop(0, "rgba(255,88,20,0.95)"); fg.addColorStop(0.6, "rgba(255,175,52,0.9)"); fg.addColorStop(1, "rgba(255,235,145,0)");
  c.fillStyle = fg;
  c.beginPath(); c.moveTo(-7, -6); c.quadraticCurveTo(-6, -6 - fh * 0.5, wob, -6 - fh); c.quadraticCurveTo(6, -6 - fh * 0.5, 7, -6); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,244,195,0.92)";
  c.beginPath(); c.moveTo(-3.2, -6); c.quadraticCurveTo(-2.5, -6 - fh * 0.35, wob * 0.5, -6 - fh * 0.6); c.quadraticCurveTo(2.5, -6 - fh * 0.35, 3.2, -6); c.closePath(); c.fill();
  for (var i = 0; i < 6; i++) {
    var ph = (t * 0.55 + i * 0.17 + tc.phase * 0.1) % 1;
    var ex = Math.sin(t * 2.4 + i * 1.9 + tc.phase) * 9 + i * 0.5 - 1.5;
    var ey = -12 - ph * 38;
    c.globalAlpha = (1 - ph) * 0.92;
    c.fillStyle = i % 2 ? "#ffbe55" : "#ff7a2a";
    c.beginPath(); c.arc(ex, ey, 1.4 * (1 - ph * 0.5), 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1; c.restore();
}

function drawBarrel(c, pr) {
  c.save(); c.translate(pr.x, pr.y);
  c.fillStyle = "rgba(0,0,0,0.5)"; c.beginPath(); c.ellipse(0, 11, 15, 5.5, 0, 0, Math.PI * 2); c.fill();
  var bg = c.createLinearGradient(-13, 0, 13, 0);
  bg.addColorStop(0, "#2c1a0e"); bg.addColorStop(0.35, "#87572e"); bg.addColorStop(0.7, "#5a381b"); bg.addColorStop(1, "#201208");
  c.beginPath(); c.moveTo(-11, -13); c.quadraticCurveTo(-15, 0, -11, 12); c.lineTo(11, 12); c.quadraticCurveTo(15, 0, 11, -13); c.closePath();
  c.fillStyle = bg; c.fill(); c.strokeStyle = "#0e0806"; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = "#966638"; c.beginPath(); c.ellipse(0, -13, 11, 4, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = "#2d2d34"; c.fillRect(-13.5, -8, 27, 3); c.fillRect(-13.5, 5, 27, 3);
  c.restore();
}

function drawChest(c, pr) {
  c.save(); c.translate(pr.x, pr.y);
  c.fillStyle = "rgba(0,0,0,0.52)"; c.beginPath(); c.ellipse(0, 11, 19, 6, 0, 0, Math.PI * 2); c.fill();
  if (!pr.opened) {
    var gl = c.createRadialGradient(0, 0, 2, 0, 0, 32);
    gl.addColorStop(0, "rgba(255,205,95,0.32)"); gl.addColorStop(1, "rgba(255,205,95,0)");
    c.fillStyle = gl; c.beginPath(); c.arc(0, 0, 32, 0, Math.PI * 2); c.fill();
  }
  var wg = c.createLinearGradient(-16, 0, 16, 0);
  wg.addColorStop(0, "#38200f"); wg.addColorStop(0.4, pr.opened ? "#48321e" : "#8e5c24"); wg.addColorStop(1, "#26160a");
  c.fillStyle = wg; c.fillRect(-16, -2, 32, 14); c.strokeStyle = "#0e0806"; c.lineWidth = 1.4; c.strokeRect(-16, -2, 32, 14);
  if (!pr.opened) {
    c.beginPath(); c.moveTo(-16, -2); c.quadraticCurveTo(0, -18, 16, -2); c.closePath(); c.fillStyle = wg; c.fill(); c.stroke();
    c.strokeStyle = "#e0b452"; c.lineWidth = 1.2; c.strokeRect(-16, -2, 32, 14);
    c.fillStyle = "#f0c85c"; c.fillRect(-3.5, -4, 7, 8);
  }
  c.restore();
}

function drawCorpse(c, cp) {
  c.save(); c.translate(cp.x, cp.y);
  c.fillStyle = "rgba(95, 12, 16, 0.50)";
  c.beginPath(); c.ellipse(0, 2, 18, 9, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "rgba(195,185,165,0.55)"; c.lineWidth = 2; c.lineCap = "round";
  c.beginPath(); c.moveTo(-8, -2); c.lineTo(7, 3); c.moveTo(6, -3); c.lineTo(-6, 3); c.stroke();
  c.restore();
}

/* ========== COMMERCIAL SPRITE ENTITY RENDERER ========== */
function drawAuraRing(c, x, y, rx, col, doubleRing, t) {
  c.save();
  c.translate(x, y);
  var rg = c.createRadialGradient(0, 0, 2, 0, 0, rx * 1.45);
  rg.addColorStop(0, col); rg.addColorStop(1, "rgba(0,0,0,0)");
  c.globalAlpha = 0.28; c.fillStyle = rg;
  c.beginPath(); c.ellipse(0, 0, rx * 1.45, rx * 0.56, 0, 0, Math.PI * 2); c.fill();

  c.globalAlpha = 0.85; c.strokeStyle = col; c.lineWidth = 1.8;
  c.beginPath(); c.ellipse(0, 0, rx, rx * 0.38, 0, 0, Math.PI * 2); c.stroke();
  if (doubleRing) {
    c.globalAlpha = 0.55; c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(0, 0, rx * 0.72, rx * 0.27, 0, 0, Math.PI * 2); c.stroke();
    for (var i = 0; i < 6; i++) {
      var a = t * 1.4 + i * Math.PI / 3;
      c.globalAlpha = 0.9; c.fillStyle = col;
      c.beginPath(); c.arc(Math.cos(a) * rx, Math.sin(a) * rx * 0.38, 2.0, 0, Math.PI * 2); c.fill();
    }
  }
  c.restore();
}

var OutlineCache = {};
function getOutlineCanvas(key, img, color) {
  var ck = key + "|" + color;
  if (OutlineCache[ck]) return OutlineCache[ck];
  try {
    var pad = 4;
    var oc = window.document.createElement("canvas");
    oc.width = img.naturalWidth + pad * 2; oc.height = img.naturalHeight + pad * 2;
    var og = oc.getContext("2d");
    var offs = [[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,-2],[-2,2],[2,2]];
    for (var i = 0; i < offs.length; i++) og.drawImage(img, pad + offs[i][0], pad + offs[i][1]);
    og.globalCompositeOperation = "source-in";
    og.fillStyle = color; og.fillRect(0, 0, oc.width, oc.height);
    OutlineCache[ck] = oc;
    return oc;
  } catch (err) { OutlineCache[ck] = null; return null; }
}

/* ========== v17: 2.5D DIRECTIONAL DYNAMIC CAST SHADOW & PEERLESS TITLE HELPERS ========== */
function getUnlockedTitles(p) {
  if (!p) return [];
  var wepEnh = (p.equip && p.equip.weapon && p.equip.weapon.enhance) ? p.equip.weapon.enhance : 0;
  if (wepEnh >= 12 || p.castleLordTitle) p.peerlessUnlocked = true;
  var list = [];
  if (p.peerlessUnlocked) list.push({ id: "peerless", label: "✦ 舉世無雙 ✦", prefix: "【舉世無雙】" });
  if (p.whaleUnlocked)    list.push({ id: "whale",    label: "💸 台幣戰士 💸", prefix: "【台幣戰士】" });
  if (p.castleLordTitle)  list.push({ id: "castle",   label: p.castleLordTitle, prefix: "【城主】" });
  return list;
}

function getActiveTitleInfo(p) {
  if (!p) return null;
  var list = getUnlockedTitles(p);
  if (list.length === 0) return null;
  if (p.activeTitle === "none" || p.showPeerlessTitle === false && !p.activeTitle) return null;
  if (p.activeTitle) {
    for (var i = 0; i < list.length; i++) if (list[i].id === p.activeTitle) return list[i];
  }
  return list[0];
}

function setActiveTitle(id) {
  var p = G.player;
  if (!p) return null;
  p.activeTitle = id || "none";
  p.showPeerlessTitle = (id !== "none");
  syncHudNow(); saveGame();
  return getActiveTitleInfo(p);
}

function cyclePlayerTitle() {
  var p = G.player;
  if (!p) return null;
  var list = getUnlockedTitles(p);
  if (list.length === 0) return null;
  var cur = getActiveTitleInfo(p);
  if (!cur) { p.activeTitle = list[0].id; p.showPeerlessTitle = true; }
  else {
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].id === cur.id) { idx = i; break; }
    if (idx >= 0 && idx + 1 < list.length) { p.activeTitle = list[idx + 1].id; p.showPeerlessTitle = true; }
    else { p.activeTitle = "none"; p.showPeerlessTitle = false; }
  }
  syncHudNow(); saveGame();
  return getActiveTitleInfo(p);
}

function hasPeerlessTitle(p) {
  var t = getActiveTitleInfo(p);
  return !!(t && t.id === "peerless");
}

function togglePeerlessTitle() {
  var res = cyclePlayerTitle();
  return !!res;
}

function playerDisplayName(p) {
  var pl = p || G.player;
  if (pl && pl.name && String(pl.name).trim()) return String(pl.name).trim();
  return "亞丁勇士";
}

function normalizePlayerAttrs(p) {
  if (!p) return;
  var cls = CLASSES[p.classId] || CLASSES.knight;
  var bs = cls.baseStats || { str: 12, con: 12, int: 10, dex: 12, wis: 10, cha: 10 };
  if (!p.attrs) p.attrs = { str: bs.str, con: bs.con, int: bs.int, dex: bs.dex, wis: bs.wis, cha: bs.cha };
  if (typeof p.attrs.str !== "number") p.attrs.str = bs.str;
  // v1.82c: 體質 CON — older saves have no attrs.con; fill with the class base CON
  if (typeof p.attrs.con !== "number" || !isFinite(p.attrs.con) || p.attrs.con <= 0) p.attrs.con = (typeof bs.con === "number" ? bs.con : 12);
  if (typeof p.attrs.int !== "number") p.attrs.int = bs.int;
  if (typeof p.attrs.dex !== "number") p.attrs.dex = bs.dex;
  if (typeof p.attrs.wis !== "number") {
    p.attrs.wis = (typeof p.attrs.vit === "number") ? Math.max(bs.wis, Math.round(p.attrs.vit * 0.85)) : bs.wis;
  }
  if (typeof p.attrs.cha !== "number") p.attrs.cha = bs.cha;
}

function peerlessPrefix() {
  var t = getActiveTitleInfo(G.player);
  return t ? t.prefix : "";
}

function drawDynamicCastShadow(c, x, footY, targetH, opts) {
  opts = opts || {};
  // Compute light direction from nearest visible torch (or upper-left key light)
  var lx = -0.68, ly = -0.73;
  if (G.floor && G.floor.torches && G.floor.torches.length) {
    var bestD = 320 * 320, bestT = null;
    for (var ti = 0; ti < G.floor.torches.length; ti++) {
      var tc = G.floor.torches[ti];
      var dx = tc.x - x, dy = tc.y - footY;
      var d2 = dx * dx + dy * dy;
      if (d2 < bestD && d2 > 64) { bestD = d2; bestT = tc; }
    }
    if (bestT) {
      var distL = Math.sqrt(bestD);
      lx = (bestT.x - x) / distL;
      ly = (bestT.y - footY) / distL;
    }
  }
  // Shadow projects AWAY from the light source
  var strideStretch = 1 + (opts.moving ? Math.abs(Math.sin(opts.walkAnim || 0)) * 0.16 : 0) + (opts.lungeAmt ? Math.min(0.28, opts.lungeAmt * 0.015) : 0);
  var shLen = Math.max(24, targetH * 0.44) * strideStretch;
  var shRadX = Math.max(14, targetH * 0.23);
  var shOffX = -lx * shLen * 0.58 + (opts.lungeX || 0) * 0.35;
  var shOffY = -ly * shLen * 0.28 + 4 + (opts.lungeY || 0) * 0.25;
  var shAng = Math.atan2(-ly * 0.45, -lx);

  // 1) Directional slanted cast shadow
  c.save();
  c.translate(x + shOffX, footY + shOffY);
  c.rotate(shAng);
  var cg = c.createRadialGradient(0, 0, 2, 0, 0, shLen * 0.65);
  cg.addColorStop(0, "rgba(0, 0, 0, 0.52)");
  cg.addColorStop(0.65, "rgba(0, 0, 0, 0.24)");
  cg.addColorStop(1, "rgba(0, 0, 0, 0)");
  c.fillStyle = cg;
  c.beginPath();
  c.ellipse(0, 0, shLen * 0.62, shRadX * 0.52, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // 2) Crisp dark contact shadow directly under feet
  var rx = opts.shadowRx || Math.max(16, targetH * 0.26);
  c.save();
  var sg = c.createRadialGradient(x + (opts.lungeX || 0) * 0.35, footY, 2, x + (opts.lungeX || 0) * 0.35, footY, rx);
  sg.addColorStop(0, "rgba(0, 0, 0, 0.78)");
  sg.addColorStop(0.60, "rgba(0, 0, 0, 0.38)");
  sg.addColorStop(1, "rgba(0, 0, 0, 0)");
  c.fillStyle = sg;
  c.beginPath();
  c.ellipse(x + (opts.lungeX || 0) * 0.35, footY, rx, rx * 0.36, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function drawSpriteEntity(c, spriteKey, x, y, targetH, faceLeft, opts) {
  opts = opts || {};
  var img = SpriteImgs[spriteKey];
  var t = G.time;
  var moving = !!opts.moving;
  var wa = opts.walkAnim || 0;
  var swing = opts.swing || 0; // 0..1
  var bob = moving ? Math.abs(Math.sin(wa)) * 3.8 : Math.sin(t * 2.6 + (opts.phase || 0)) * 1.0;
  var breathe = 1 + Math.sin(t * 2.6 + (opts.phase || 0)) * 0.015;
  var lean = moving ? (Math.sin(wa) * 0.055) : 0;
  var lungeX = 0, lungeY = 0, sxScale = 1, syScale = 1;
  var atkP = opts.atkProg || 0; // 0..1 across attack
  var aKind = opts.atkKind || "";
  if (atkP > 0 && atkP < 1) {
    var fx = Math.cos(opts.facing || 0), fy = Math.sin(opts.facing || 0);
    if (aKind === "melee") {
      // Wind-up (-7px) -> Strike lunge (+20px) -> Follow-through ease-out
      var lp = atkP < 0.22 ? (-7 * (atkP / 0.22)) : (atkP < 0.58 ? (20 * Math.sin(((atkP - 0.22) / 0.36) * Math.PI * 0.85)) : (9 * (1 - (atkP - 0.58) / 0.42)));
      lungeX = fx * lp; lungeY = fy * lp * 0.55;
      lean += atkP < 0.22 ? -0.10 : (atkP < 0.62 ? 0.14 : 0.04 * (1 - (atkP - 0.62) / 0.38));
      if (atkP >= 0.22 && atkP <= 0.52) { sxScale = 1.07; syScale = 0.96; }
    } else if (aKind === "bow") {
      // Full draw lean back -> Crisp release recoil kickback!
      var rp = atkP < 0.38 ? (-3 * (atkP / 0.38)) : (atkP < 0.60 ? (-10 * Math.sin(((atkP - 0.38) / 0.22) * Math.PI)) : 0);
      lungeX = fx * rp; lungeY = fy * rp * 0.45;
      lean += atkP < 0.38 ? -0.07 : (atkP < 0.60 ? -0.11 : 0);
      if (atkP >= 0.38 && atkP <= 0.56) { sxScale = 0.95; syScale = 1.04; }
    } else if (aKind === "cast") {
      var cp = atkP < 0.30 ? -4 : (10 * Math.sin(((atkP - 0.30) / 0.70) * Math.PI));
      lungeX = fx * cp; lungeY = fy * cp * 0.5;
      lean += atkP < 0.30 ? -0.06 : 0.09;
    }
  } else if (opts.recoil > 0) {
    // Monster hit squash & knockback tilt
    var rc = opts.recoil;
    sxScale = 1 + rc * 0.14; syScale = 1 - rc * 0.12;
    lean += -rc * 0.18;
  } else if (opts.lunge > 0) {
    lungeX = Math.cos(opts.facing || 0) * opts.lunge * 14;
    lungeY = Math.sin(opts.facing || 0) * opts.lunge * 8;
  }

  var footY = y + (opts.footOffset || 18);
  var shadowRx = opts.shadowRx || Math.max(16, targetH * 0.27);

  // v17: Directional slanted dynamic cast shadow + crisp contact shadow
  drawDynamicCastShadow(c, x, footY, targetH, {
    moving: moving, walkAnim: wa, shadowRx: shadowRx,
    lungeX: lungeX, lungeY: lungeY, lungeAmt: Math.hypot(lungeX, lungeY)
  });

  // Optional ground aura ring
  if (opts.auraColor) {
    drawAuraRing(c, x, footY, shadowRx * 1.15, opts.auraColor, !!opts.doubleAura, t);
  }

  if (!spriteReady(img)) { drawFallbackFigure(c, spriteKey, x, footY - bob, targetH, !!opts.friendly); return; }

  var aspect = img.naturalWidth / img.naturalHeight;
  var drawH = targetH * breathe;
  var drawW = drawH * aspect;
  var nativeLeft = !!SPRITE_NATIVE_LEFT[spriteKey];
  var flipX = (faceLeft !== nativeLeft) ? -1 : 1;

  c.save();
  c.translate(x + lungeX, footY + lungeY - bob);
  if (lean) c.rotate(flipX * lean);
  c.scale(flipX * sxScale, syScale);

  if (opts.glowColor) {
    c.shadowColor = opts.glowColor;
    c.shadowBlur = opts.glowBlur || 14;
  } else {
    // v17: Subtle warm 2.5D rim highlight so monsters/summons pop off dark stone
    c.shadowColor = "rgba(255, 214, 150, 0.42)";
    c.shadowBlur = 6;
  }
  c.imageSmoothingEnabled = true;
  if ("imageSmoothingQuality" in c) c.imageSmoothingQuality = "high";
  c.drawImage(img, -drawW / 2, -drawH, drawW, drawH);

  // Crisp hit flash
  if (opts.flash) {
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = 0.52;
    c.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
  }
  c.restore();
}


/* ========== v10: INDEPENDENT 60FPS DYNAMIC ARTICULATED WEAPON LAYER ========== */

/* v11: dynamic weapon visuals follow equipped weapon rarity + enchant level */
var WEAPON_RARITY_VIS = {
  white:  { edge: "#e8e2d6", core: "#ffffff", glow: "#cfd6e3" },
  green:  { edge: "#3fe07a", core: "#d8ffe6", glow: "#54e880" },
  blue:   { edge: "#3f9cff", core: "#d6ecff", glow: "#5bb4ff" },
  red:    { edge: "#ff3b2e", core: "#ffd2b0", glow: "#ff4c3a" },
  purple: { edge: "#c45cff", core: "#f4dcff", glow: "#d575ff" }
};
function getWeaponVisual(p, morph) {
  var w = p.equip && p.equip.weapon;
  var rar = w ? w.rarity : "white";
  var enh = w ? (w.enhance || 0) : 0;
  var mg = morph ? morph.grade : "white";
  // Red / Purple morphs keep their signature blood-flame / void-lightning weapon look.
  if (mg === "purple") rar = "purple";
  else if (mg === "red") rar = "red";
  var v = WEAPON_RARITY_VIS[rar] || WEAPON_RARITY_VIS.white;
  return { rar: rar, enh: enh, edge: v.edge, core: v.core, glow: v.glow, enchGlow: enh >= 6 };
}

/* ========== v12: MULTI-FRAME SPRITE SHEET RENDERER & PURE-WHITE HIT FLASH ========== */
var _flashCanv = null, _flashCtx = null;
function drawWhiteFlashSprite(c, img, sx, sy, sw, sh, dx, dy, dw, dh, alpha) {
  if (!_flashCanv) {
    _flashCanv = window.document.createElement("canvas");
    _flashCanv.width = 256; _flashCanv.height = 256;
    _flashCtx = _flashCanv.getContext("2d");
  }
  var fc = _flashCtx;
  fc.clearRect(0, 0, 256, 256);
  fc.globalCompositeOperation = "source-over";
  fc.drawImage(img, sx, sy, sw, sh, 0, 0, 256, 256);
  fc.globalCompositeOperation = "source-atop";
  fc.fillStyle = "#ffffff";
  fc.fillRect(0, 0, 256, 256);
  fc.globalCompositeOperation = "source-over";
  c.save();
  c.globalAlpha = clamp(alpha, 0, 1);
  c.drawImage(_flashCanv, 0, 0, 256, 256, dx, dy, dw, dh);
  c.restore();
}

function drawHeroSheetFrame(c, sheetImg, row, col, x, footY, drawH, faceLeft, opts) {
  opts = opts || {};
  var cellW = sheetImg.naturalWidth / 4;
  var cellH = sheetImg.naturalHeight / 2;
  var sx = Math.floor(col * cellW), sy = Math.floor(row * cellH);
  var scale = drawH / 152; // normalized to TARGET_H=152 inside 192x192 cell (FOOT_Y=184)
  var dw = cellW * scale, dh = cellH * scale;
  var footOff = (184 / 192) * dh;
  var flipX = faceLeft ? -1 : 1;
  var sxS = opts.sx || 1, syS = opts.sy || 1;
  var lx = opts.lungeX || 0, ly = opts.lungeY || 0;

  // v17: Directional slanted dynamic cast shadow + crisp contact shadow
  drawDynamicCastShadow(c, x, footY - 2, drawH, {
    moving: !!opts.moving, walkAnim: opts.walkAnim || 0,
    lungeX: lx, lungeY: ly, lungeAmt: Math.hypot(lx, ly), shadowRx: drawH * 0.26
  });

  c.save();
  c.translate(x + lx, footY + ly);
  c.scale(flipX * sxS, syS);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  if (opts.glowColor) { c.shadowColor = opts.glowColor; c.shadowBlur = opts.glowBlur || 14; }
  else { c.shadowColor = "rgba(255, 212, 150, 0.38)"; c.shadowBlur = 8; }
  c.drawImage(sheetImg, sx, sy, cellW, cellH, -dw * 0.5, -footOff, dw, dh);
  if (opts.whiteSilhouette > 0 && spriteReady(img)) {
    drawWhiteFlashSprite(c, img, 0, 0, img.naturalWidth, img.naturalHeight, -w / 2, -h, w, h, opts.whiteSilhouette);
  } else if (opts.flash > 0) {
    drawWhiteFlashSprite(c, sheetImg, sx, sy, cellW, cellH, -dw * 0.5, -footOff, dw, dh, Math.min(0.85, opts.flash * 4));
  }
  c.restore();
}

function drawHeroSprite(c, p, x, y) {
  var morph = p.morphId ? getMorphById(p.morphId) : null;
  var cx = Math.cos(p.facing || 0);
  if (Math.abs(cx) > 0.15) p._faceLeft = cx < 0;
  var fl = !!p._faceLeft;

  var wvis = getWeaponVisual(p, morph);
  var auraCol = CLASSES[p.classId].accent;
  var doubleAura = false, glowCol = null, glowBlur = 0;
  if (morph) {
    if (morph.grade === "purple") { auraCol = "#d575ff"; doubleAura = true; glowCol = "#c85cff"; glowBlur = 16; }
    else if (morph.grade === "red") { auraCol = "#ff4d4d"; doubleAura = true; glowCol = "#ff3b3b"; glowBlur = 14; }
    else if (morph.grade === "blue") { auraCol = "#5bb4ff"; doubleAura = true; glowCol = "#4ca8ff"; glowBlur = 10; }
    else if (morph.grade === "green") { auraCol = "#54e880"; glowCol = "#42d870"; glowBlur = 7; }
  }
  var auraTier = getEnchantAuraTier(wvis.enh);
  if (auraTier) {
    glowCol = auraTier.rainbow ? ("hsl(" + Math.floor((G.time * 140) % 360) + ", 100%, 64%)") : auraTier.glow;
    glowBlur = auraTier.rainbow ? 22 : (13 + (auraTier.tier - 7) * 2);
  } else if (wvis.enchGlow && !glowCol) { glowCol = "#ffbe44"; glowBlur = 12; }

  // Select multi-frame 4x2 sprite sheet!
  var sheetKey = p.classId + "_sheet";
  if (morph && morph.sprite === "morph_purple") sheetKey = "morph_purple_sheet";
  else if (morph && morph.sprite === "morph_red") sheetKey = "morph_red_sheet";
  var sheetImg = SpriteImgs[sheetKey];

  var atkDur = p.atkDur || 0.34;
  var atkProg = p.swingAnim > 0 ? clamp(1 - p.swingAnim / atkDur, 0, 1) : 0;
  var row = 0, col = 0, lungeX = 0, lungeY = 0, syBreath = 1.0;

  if (atkProg > 0.005) {
    // True 4-frame full-body attack sequence!
    row = 1;
    col = Math.min(3, Math.floor(atkProg * 4));
    p._animState = "attack";
    p._animFrame = col;
    // Forward lunge during acceleration & impact keyframes (frames 1 & 2)
    if (CLASSES[p.classId].melee || (morph && (morph.grade === "red" || morph.grade === "purple"))) {
      var lAmp = col === 1 ? 7 : (col === 2 ? 15 : (col === 3 ? 6 : -4));
      lungeX = Math.cos(p.facing || 0) * lAmp;
      lungeY = Math.sin(p.facing || 0) * lAmp * 0.55;
    } else if (col === 2) {
      // Subtle bow / staff release recoil
      lungeX = -Math.cos(p.facing || 0) * 5;
      lungeY = -Math.sin(p.facing || 0) * 2.5;
    }
  } else if (p._moving) {
    // True 4-frame alternating-leg stride cycle (NO vertical bobbing!)
    row = 0;
    col = Math.floor(p.walkAnim * 0.95) % 4;
    if (col !== p._lastWalkCol && (col === 1 || col === 3)) {
      // Subtle footstep dust puff on foot-plant frames
      G.particles.push({
        x: p.x + (Math.random() - 0.5) * 12, y: p.y + 16,
        vx: -Math.cos(p.facing || 0) * 18 + (Math.random() - 0.5) * 16,
        vy: -8 - Math.random() * 10,
        r: 2.2 + Math.random() * 1.4, color: "rgba(180,165,140,0.45)",
        life: 0.24, maxLife: 0.24
      });
    }
    p._lastWalkCol = col;
    p._animState = "walk";
    p._animFrame = col;
  } else {
    row = 0; col = 0;
    p._animState = "idle";
    p._animFrame = 0;
    syBreath = 1 + Math.sin(G.time * 2.8) * 0.015;
  }

  var targetH = morph && (morph.grade === "purple" || morph.grade === "red") ? 98 : 90;

  // Ground hero spotlight + class/morph aura ring
  var fy = y + 18, pulse = 1 + Math.sin(G.time * 2.4) * 0.05;
  c.save();
  var sp = c.createRadialGradient(x, fy - 30, 6, x, fy - 30, 115 * pulse);
  sp.addColorStop(0, "rgba(255, 226, 160, 0.26)");
  sp.addColorStop(0.55, "rgba(255, 196, 110, 0.10)");
  sp.addColorStop(1, "rgba(255, 180, 90, 0)");
  c.fillStyle = sp; c.beginPath(); c.arc(x, fy - 30, 115 * pulse, 0, Math.PI * 2); c.fill();
  c.restore();
  drawAuraRing(c, x, fy, 30, auraCol, doubleAura, G.time);

  // v17: Tiered +7 -> +12 Weapon Enchant Ground Aura & Orbiting Particles (+12 Rainbow Prismatic!)
  if (auraTier) {
    c.save();
    var ep = 0.65 + Math.sin(G.time * 6.5) * 0.25;
    if (auraTier.rainbow) {
      // +12 MAX TIER: Animated continuously cycling 7-color Rainbow Prismatic aura!
      var rHue = (G.time * 130) % 360;
      var rGrad = c.createLinearGradient(x - 46, fy - 18, x + 46, fy + 18);
      for (var ri2 = 0; ri2 <= 6; ri2++) {
        rGrad.addColorStop(ri2 / 6, "hsl(" + ((rHue + ri2 * 52) % 360) + ", 100%, 62%)");
      }
      c.strokeStyle = rGrad; c.lineWidth = 3.8; c.globalAlpha = 0.92;
      c.shadowColor = "hsl(" + rHue + ", 100%, 65%)"; c.shadowBlur = 22;
      c.beginPath(); c.ellipse(x, fy, 44 + ep * 4, 17 + ep * 2, 0, 0, Math.PI * 2); c.stroke();
      // Inner counter-rotating prismatic halo
      c.lineWidth = 2.2; c.globalAlpha = 0.78;
      c.beginPath(); c.ellipse(x, fy, 33, 12.5, 0, 0, Math.PI * 2); c.stroke();
      // 10 orbiting prismatic light particles rising around the hero
      for (var si = 0; si < 10; si++) {
        var st = (G.time * 0.85 + si / 10) % 1;
        var sAng = G.time * 3.0 + si * (Math.PI * 2 / 10);
        var pCol = "hsl(" + ((rHue + si * 36) % 360) + ", 100%, 66%)";
        var rx = x + Math.cos(sAng) * (32 + Math.sin(st * Math.PI) * 8);
        var ry = fy - st * 94 + Math.sin(sAng) * 6;
        c.globalAlpha = Math.sin(st * Math.PI) * 0.95;
        c.fillStyle = pCol; c.shadowColor = pCol; c.shadowBlur = 10;
        c.beginPath(); c.arc(rx, ry, 2.8 + (si % 2) * 1.1, 0, Math.PI * 2); c.fill();
      }
    } else {
      c.strokeStyle = auraTier.primary; c.lineWidth = auraTier.tier >= 10 ? 3.2 : 2.6;
      c.globalAlpha = 0.82 * ep; c.shadowColor = auraTier.glow; c.shadowBlur = 18;
      c.beginPath(); c.ellipse(x, fy, 38 + ep * 4, 15 + ep * 2, 0, 0, Math.PI * 2); c.stroke();
      if (auraTier.tier === 11) {
        // +11 Platinum-Gold Imperial twin starburst rings
        c.strokeStyle = "#fde047"; c.lineWidth = 1.8;
        c.beginPath(); c.ellipse(x, fy, 46, 18, 0, 0, Math.PI * 2); c.stroke();
      }
      if (auraTier.tier === 9 || auraTier.tier === 10) {
        // +9 Sapphire / +10 Deep-Purple crackling lightning arcs!
        c.strokeStyle = auraTier.secondary; c.lineWidth = 1.7; c.globalAlpha = 0.85;
        for (var li = 0; li < 3; li++) {
          var la = G.time * 5.2 + li * 2.1;
          var lx1 = x + Math.cos(la) * 32, ly1 = fy - 10 - (li * 22);
          var lx2 = x + Math.cos(la + 0.65) * 26, ly2 = ly1 - 18;
          c.beginPath(); c.moveTo(lx1, ly1); c.lineTo((lx1 + lx2) * 0.5 + (Math.sin(G.time * 30 + li) * 6), (ly1 + ly2) * 0.5); c.lineTo(lx2, ly2); c.stroke();
        }
      }
      var sn = auraTier.particles;
      for (var si2 = 0; si2 < sn; si2++) {
        var st2 = (G.time * 0.8 + si2 / sn) % 1;
        var sAng2 = G.time * 2.5 + si2 * (Math.PI * 2 / sn);
        var rx2 = x + Math.cos(sAng2) * 30, ry2 = fy - st2 * 88;
        c.globalAlpha = Math.sin(st2 * Math.PI) * 0.9;
        c.fillStyle = si2 % 2 ? auraTier.secondary : auraTier.primary;
        c.beginPath(); c.arc(rx2, ry2, 2.5, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  } else if (wvis.enchGlow) {
    c.save();
    var ep0 = 0.55 + Math.sin(G.time * 6) * 0.25;
    c.strokeStyle = wvis.glow; c.lineWidth = 2.0; c.globalAlpha = 0.6 * ep0;
    c.beginPath(); c.ellipse(x, fy, 35, 13, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  // v1.72c: Rebirth Exclusive Ground Aura (1st: Blue-Gold Rune Circle + Feathers; 2nd: Double Purple-Gold Mythic Star Array)
  var rbLv = p.rebirth || 0;
  var rbInfo = typeof getRebirthInfo === "function" ? getRebirthInfo(p.classId, rbLv) : null;
  if (rbLv === 1) {
    c.save();
    var r1Rot = G.time * 1.4;
    c.strokeStyle = "#38bdf8"; c.lineWidth = 2.4; c.globalAlpha = 0.85;
    c.shadowColor = "#38bdf8"; c.shadowBlur = 16;
    c.setLineDash([12, 6]);
    c.beginPath(); c.ellipse(x, fy, 46, 18, 0, r1Rot, r1Rot + Math.PI * 2); c.stroke();
    c.setLineDash([]);
    c.strokeStyle = "#fde047"; c.lineWidth = 1.8; c.globalAlpha = 0.78;
    c.beginPath(); c.ellipse(x, fy, 36, 14, 0, 0, Math.PI * 2); c.stroke();
    for (var f1 = 0; f1 < 6; f1++) {
      var ft = (G.time * 0.55 + f1 / 6) % 1;
      var fa = G.time * 1.8 + f1 * (Math.PI * 2 / 6);
      var fx1 = x + Math.cos(fa) * 34;
      var fy1 = fy - ft * 92;
      c.globalAlpha = Math.sin(ft * Math.PI) * 0.9;
      c.fillStyle = f1 % 2 ? "#fde047" : "#7dd3fc";
      c.beginPath(); c.ellipse(fx1, fy1, 3.8, 1.8, -0.5, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  } else if (rbLv === 2) {
    c.save();
    var r2Rot = G.time * 1.8;
    c.strokeStyle = "#e879f9"; c.lineWidth = 3.2; c.globalAlpha = 0.92;
    c.shadowColor = "#c026d3"; c.shadowBlur = 22;
    c.beginPath(); c.ellipse(x, fy, 52, 20.5, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "#fde047"; c.lineWidth = 1.8; c.globalAlpha = 0.88;
    c.shadowColor = "#fde047"; c.shadowBlur = 14;
    for (var stTri = 0; stTri < 2; stTri++) {
      c.beginPath();
      for (var sv = 0; sv <= 3; sv++) {
        var sa = (stTri === 0 ? r2Rot : -r2Rot + Math.PI / 3) + sv * (Math.PI * 2 / 3);
        var sxp = x + Math.cos(sa) * 46, syp = fy + Math.sin(sa) * 18;
        if (sv === 0) c.moveTo(sxp, syp); else c.lineTo(sxp, syp);
      }
      c.stroke();
    }
    c.strokeStyle = "#38bdf8"; c.lineWidth = 2.0; c.globalAlpha = 0.8;
    c.beginPath(); c.ellipse(x, fy, 30, 11.5, 0, 0, Math.PI * 2); c.stroke();
    for (var f2 = 0; f2 < 10; f2++) {
      var ft2 = (G.time * 0.72 + f2 / 10) % 1;
      var fa2 = G.time * 2.6 + f2 * (Math.PI * 2 / 10);
      var fx2 = x + Math.cos(fa2) * (38 + Math.sin(ft2 * Math.PI) * 10);
      var fy2 = fy - ft2 * 108 + Math.sin(fa2) * 5;
      c.globalAlpha = Math.sin(ft2 * Math.PI) * 0.95;
      c.fillStyle = f2 % 3 === 0 ? "#fde047" : (f2 % 3 === 1 ? "#e879f9" : "#e0f2fe");
      c.shadowColor = c.fillStyle; c.shadowBlur = 10;
      c.beginPath(); c.arc(fx2, fy2, 2.8 + (f2 % 2), 0, Math.PI * 2); c.fill();
    }
    c.restore();
  } else if (rbLv >= 3) {
    // v1.74c: 3rd Rebirth Ultimate Three-Layer Rainbow Starry Divine Array + Golden Halo
    c.save();
    var r3Rot = G.time * 2.1;
    var hue3 = Math.floor((G.time * 140) % 360);
    // Layer 1 (Outer): Dynamic Rainbow Spectrum Divine Ring
    c.strokeStyle = "hsl(" + hue3 + ", 100%, 66%)"; c.lineWidth = 3.6; c.globalAlpha = 0.94;
    c.shadowColor = c.strokeStyle; c.shadowBlur = 26;
    c.beginPath(); c.ellipse(x, fy, 60, 24, 0, 0, Math.PI * 2); c.stroke();
    // Layer 2 (Middle): Counter-rotating Double Golden-Cyan Starry Hexagram
    c.strokeStyle = "#fde047"; c.lineWidth = 2.1; c.globalAlpha = 0.92;
    c.shadowColor = "#fde047"; c.shadowBlur = 18;
    for (var st3 = 0; st3 < 2; st3++) {
      c.beginPath();
      for (var sv3 = 0; sv3 <= 3; sv3++) {
        var sa3 = (st3 === 0 ? r3Rot : -r3Rot + Math.PI / 3) + sv3 * (Math.PI * 2 / 3);
        var sx3 = x + Math.cos(sa3) * 52, sy3 = fy + Math.sin(sa3) * 20.5;
        if (sv3 === 0) c.moveTo(sx3, sy3); else c.lineTo(sx3, sy3);
      }
      c.stroke();
    }
    // Layer 3 (Inner): Pulsing Rainbow-Cyan Core Circle
    c.strokeStyle = "hsl(" + ((hue3 + 160) % 360) + ", 100%, 72%)"; c.lineWidth = 2.4; c.globalAlpha = 0.88;
    c.beginPath(); c.ellipse(x, fy, 35, 14, 0, 0, Math.PI * 2); c.stroke();
    // Floating Golden Divine Halo behind/above head
    var haloY = y - targetH * 0.62 + Math.sin(G.time * 4) * 3;
    c.strokeStyle = "#fde047"; c.lineWidth = 2.6; c.globalAlpha = 0.92;
    c.shadowColor = "#fde047"; c.shadowBlur = 16;
    c.beginPath(); c.ellipse(x, haloY, 22, 6.5, 0, 0, Math.PI * 2); c.stroke();
    // 14 Orbiting Rainbow-Gold Starlight Motes
    for (var f3 = 0; f3 < 14; f3++) {
      var ft3 = (G.time * 0.82 + f3 / 14) % 1;
      var fa3 = G.time * 3.0 + f3 * (Math.PI * 2 / 14);
      var fx3 = x + Math.cos(fa3) * (44 + Math.sin(ft3 * Math.PI) * 12);
      var fy3 = fy - ft3 * 120 + Math.sin(fa3) * 6;
      c.globalAlpha = Math.sin(ft3 * Math.PI) * 0.96;
      c.fillStyle = "hsl(" + ((hue3 + f3 * 28) % 360) + ", 100%, 74%)";
      c.shadowColor = c.fillStyle; c.shadowBlur = 12;
      c.beginPath(); c.arc(fx3, fy3, 3.0 + (f3 % 2), 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  // Draw Rebirth Custom Sprite (r1 / r2) when reborn & enabled, else True Multi-Frame Hero Sprite
  var useRbSprite = !!(rbLv >= 1 && p.useRebirthAppearance !== false && rbInfo && rbInfo.sprite && spriteReady(SpriteImgs[rbInfo.sprite]));
  if (useRbSprite) {
    var rbH = targetH + (rbLv >= 2 ? 14 : 7);
    var rbGlow = glowCol || (rbLv >= 2 ? "#d946ef" : "#38bdf8");
    var rbBlur = Math.max(glowBlur || 0, rbLv >= 2 ? 22 : 15);
    var rbLean = atkProg > 0.05 ? Math.sin(atkProg * Math.PI) * 0.16 : (p._moving ? Math.sin(p.walkAnim * 0.95) * 0.07 : 0);
    var rbSx = atkProg > 0.05 ? (1 + Math.sin(atkProg * Math.PI) * 0.12) : 1;
    var rbSy = atkProg > 0.05 ? (1 - Math.sin(atkProg * Math.PI) * 0.05) : syBreath;
    drawSpriteEntity(c, rbInfo.sprite, x, y + 18, rbH, fl, {
      moving: !!p._moving, walkAnim: p.walkAnim || 0,
      lungeX: lungeX, lungeY: lungeY, lean: rbLean,
      sxScale: rbSx, syScale: rbSy,
      flash: p.flash, glowColor: rbGlow, glowBlur: rbBlur
    });
  } else if (spriteReady(sheetImg)) {
    drawHeroSheetFrame(c, sheetImg, row, col, x, y + 18, targetH, fl, {
      sx: 1, sy: syBreath, lungeX: lungeX, lungeY: lungeY,
      moving: !!p._moving, walkAnim: p.walkAnim || 0,
      flash: p.flash, glowColor: glowCol, glowBlur: glowBlur
    });
  } else {
    var fallbackKey = (morph && morph.sprite && SpriteImgs[morph.sprite]) ? morph.sprite : p.classId;
    var fbLean = atkProg > 0.05 ? Math.sin(atkProg * Math.PI) * 0.15 : (p._moving ? Math.sin(p.walkAnim * 0.95) * 0.06 : 0);
    var fbSx = atkProg > 0.05 ? (1 + Math.sin(atkProg * Math.PI) * 0.10) : 1;
    var fbSy = atkProg > 0.05 ? (1 - Math.sin(atkProg * Math.PI) * 0.05) : syBreath;
    drawSpriteEntity(c, fallbackKey, x, y + 18, targetH + (p.classId === "royal" ? 8 : 0), fl, {
      moving: !!p._moving, walkAnim: p.walkAnim || 0,
      lungeX: lungeX, lungeY: lungeY, lean: fbLean,
      sxScale: fbSx, syScale: fbSy,
      flash: p.flash, glowColor: glowCol || (p.classId === "royal" ? "#fbbf24" : null), glowBlur: glowBlur || (p.classId === "royal" ? 10 : 0)
    });
  }

  // Subtle Counter-Barrier / Solid Carriage / Royal Glowing Aura buffs
  if (p.whirlTimer > 0) {
    c.save(); c.strokeStyle = "#ff8533"; c.lineWidth = 2.8; c.globalAlpha = 0.75;
    c.beginPath(); c.ellipse(x, fy - 18, 44, 22, G.time * 7, 0, Math.PI * 1.4); c.stroke(); c.restore();
  }
  if (p.warcryTimer > 0) {
    c.save(); c.strokeStyle = "#78c8ff"; c.lineWidth = 2.4; c.globalAlpha = 0.65;
    c.beginPath(); c.arc(x, fy - 36, 38, 0, Math.PI * 2); c.stroke(); c.restore();
  }
  if (p.royalAuraTimer > 0) {
    c.save();
    var rPulse = 1 + Math.sin(G.time * 6) * 0.08;
    c.strokeStyle = "#fde047"; c.lineWidth = 2.8; c.globalAlpha = 0.85;
    c.shadowColor = "#f59e0b"; c.shadowBlur = 14;
    c.beginPath(); c.ellipse(x, fy - 6, 48 * rPulse, 20 * rPulse, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  // Custom Player ID Nameplate (v1.82c)
  {
    c.save();
    var pNameTxt = (p.classId === "royal" ? "👑 " : "") + playerDisplayName(p);
    c.font = "900 13px sans-serif"; c.textAlign = "center";
    c.strokeStyle = "#000000"; c.lineWidth = 3.6;
    c.shadowColor = p.classId === "royal" ? "#fbbf24" : "#38bdf8"; c.shadowBlur = 7;
    c.strokeText(pNameTxt, x, y - targetH + 22);
    c.fillStyle = p.classId === "royal" ? "#fef08a" : "#ffffff";
    c.fillText(pNameTxt, x, y - targetH + 22);
    c.restore();
  }

  // Morph & Enchant Title Badge
  if (morph) {
    c.save();
    c.font = "bold 11.5px sans-serif"; c.textAlign = "center";
    c.fillStyle = rarityHex(morph.grade);
    c.strokeStyle = "#000"; c.lineWidth = 2.8;
    var enhPre = wvis.enh >= 6 ? ("+" + wvis.enh + " ") : "";
    var mtag = enhPre + "【" + RARITY_NAMES[morph.grade] + "】" + morph.name;
    c.strokeText(mtag, x, y - targetH + 8);
    c.fillText(mtag, x, y - targetH + 8);
    c.restore();
  }
  {
    c.save();
    var al = p.alignment || 0;
    c.font = "900 11.5px sans-serif"; c.textAlign = "center";
    var aTag = al < 0 ? ("☠ 紅名 (" + al + ")") : alignmentLabel(al);
    c.strokeStyle = "#000"; c.lineWidth = 3.2;
    if (al !== 0) { c.shadowColor = alignmentColor(al); c.shadowBlur = 8; }
    c.strokeText(aTag, x, y - targetH - 6);
    c.fillStyle = alignmentColor(al);
    c.fillText(aTag, x, y - targetH - 6);
    c.restore();
  }
  var rbTitleOff = 0;
  if (rbLv >= 1 && rbInfo) {
    rbTitleOff = 19;
    c.save();
    var rbY = y - targetH - 22;
    var rbSh = Math.sin(G.time * 4.0) * 26;
    var gRb = c.createLinearGradient(x - 52 + rbSh, rbY - 10, x + 52 + rbSh, rbY + 4);
    gRb.addColorStop(0, rbInfo.color);
    gRb.addColorStop(0.5, rbInfo.color2 || "#ffffff");
    gRb.addColorStop(1, rbInfo.color);
    c.font = rbLv >= 2 ? "900 14px sans-serif" : "900 13px sans-serif";
    c.textAlign = "center";
    c.strokeStyle = "#0a0414"; c.lineWidth = 4.0;
    c.shadowColor = rbInfo.glow; c.shadowBlur = rbLv >= 2 ? 16 : 11;
    var rbLabel = "[" + rbLv + "轉] " + rbInfo.title;
    c.strokeText(rbLabel, x, rbY);
    c.fillStyle = gRb;
    c.fillText(rbLabel, x, rbY);
    c.restore();
  }
  if (p.castleLordTitle) {
    c.save();
    c.font = "900 12.5px sans-serif"; c.textAlign = "center";
    c.strokeStyle = "#000"; c.lineWidth = 3.5;
    c.shadowColor = "#fbbf24"; c.shadowBlur = 12;
    c.strokeText(p.castleLordTitle, x, y - targetH - 22 - rbTitleOff);
    c.fillStyle = "#fde047";
    c.fillText(p.castleLordTitle, x, y - targetH - 22 - rbTitleOff);
    c.restore();
  }
  var actTitle = getActiveTitleInfo(p);
  if (actTitle) {
    c.save();
    var pTitleY = y - targetH - rbTitleOff - (p.castleLordTitle && actTitle.id !== "castle" ? 39 : 24);
    var shShift = Math.sin(G.time * 3.5) * 28;
    var gTitle = c.createLinearGradient(x - 56 + shShift, pTitleY - 12, x + 56 + shShift, pTitleY + 4);
    gTitle.addColorStop(0, "#b87a0c");
    gTitle.addColorStop(0.28, "#ffe46b");
    gTitle.addColorStop(0.50, "#fffbe6");
    gTitle.addColorStop(0.72, "#f5b81d");
    gTitle.addColorStop(1, "#a86b08");
    c.font = "900 14.5px sans-serif"; c.textAlign = "center";
    c.strokeStyle = "#1a0e00"; c.lineWidth = 4.2;
    c.shadowColor = "#fde047"; c.shadowBlur = 14;
    c.strokeText(actTitle.label, x, pTitleY);
    c.fillStyle = gTitle;
    c.fillText(actTitle.label, x, pTitleY);
    for (var gi = 0; gi < 4; gi++) {
      var gt = (G.time * 0.9 + gi * 0.25) % 1;
      var gx = x + Math.sin(G.time * 2.4 + gi * 1.7) * 44;
      var gy = pTitleY + 4 - gt * 22;
      c.globalAlpha = Math.sin(gt * Math.PI) * 0.9;
      c.fillStyle = gi % 2 ? "#fffbe6" : "#fde047";
      c.beginPath(); c.arc(gx, gy, 1.8, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
  if (p.pkCount > 0 && (p.alignment || 0) >= 0) {
    c.save();
    c.font = "900 11.5px sans-serif"; c.textAlign = "center";
    var pkTag = "☠ 紅人 PK:" + p.pkCount;
    c.strokeStyle = "#000"; c.lineWidth = 3.2;
    c.strokeText(pkTag, x, y - targetH - 6);
    c.fillStyle = "#ff384c";
    c.fillText(pkTag, x, y - targetH - 6);
    c.restore();
  }
}

function drawMonsterSprite(c, e) {
  if (e.look && drawClassicLook(c, e, false)) return;
  var cx = Math.cos(e.facing || 0);
  if (Math.abs(cx) > 0.15) e._faceLeft = cx < 0;
  var baseH = e.typeId === "zombie" ? 66 : (e.typeId === "skeleton" ? 64 : 62);
  (function() {
    var fy = e.y + 16, hc = e.tier === "rare" ? "#ffd24d" : (e.tier === "magic" ? "#7cc4ff" : "#ff3b3b");
    var rx = Math.max(24, e.radius * 1.55);
    c.save();
    var hg = c.createRadialGradient(e.x, fy, 2, e.x, fy, rx * 1.5);
    hg.addColorStop(0, e.tier === "normal" ? "rgba(255, 50, 40, 0.34)" : "rgba(255, 120, 60, 0.34)");
    hg.addColorStop(1, "rgba(255, 40, 40, 0)");
    c.fillStyle = hg; c.beginPath(); c.ellipse(e.x, fy, rx * 1.5, rx * 0.62, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = hc; c.lineWidth = 2.4; c.globalAlpha = 0.95;
    c.shadowColor = hc; c.shadowBlur = 8;
    c.beginPath(); c.ellipse(e.x, fy, rx, rx * 0.40, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  })();
  if (e.tier === "rare") baseH *= 1.18;
  else if (e.tier === "magic") baseH *= 1.09;
  var aura = e.tier === "rare" ? "#ffd24d" : (e.tier === "magic" ? "#5cb2ff" : null);
  var glow = e.slow > 0 ? "#7ad4ff" : (e.tier === "rare" ? "#ffb830" : null);
  drawSpriteEntity(c, e.typeId, e.x, e.y, baseH, !!e._faceLeft, {
    moving: true,
    walkAnim: G.time * 7 + artHash(e.id),
    phase: artHash(e.id),
    auraColor: aura,
    doubleAura: e.tier === "rare",
    glowColor: glow,
    glowBlur: 10,
    flash: e.flash > 0,
    recoil: e.recoil || 0,
    lunge: e.lunge || 0,
    facing: e.facing,
    footOffset: 16,
    shadowRx: e.radius * 1.5
  });
  if (e.windup > 0) {
    c.save(); c.fillStyle = "#ff4433"; c.shadowColor = "#ff2211"; c.shadowBlur = 12;
    c.beginPath(); c.arc(e.x, e.y - 54, 4 + (1 - e.windup / 0.35) * 4, 0, Math.PI * 2); c.fill();
    c.restore();
  }
}

function drawBossSprite(c, e) {
  if (e.look && drawClassicLook(c, e, true)) return;
  var cx = Math.cos(e.facing || 0);
  if (Math.abs(cx) > 0.15) e._faceLeft = cx < 0;
  var hMap = { butcher: 146, king: 150, lava: 154, bishop: 158, diablo: 168 };
  var targetH = (hMap[e.style] || 148) * 0.84;
  (function() {
    var fy = e.y + 24, rx = e.radius * 1.9;
    c.save();
    var hg = c.createRadialGradient(e.x, fy, 4, e.x, fy, rx * 1.4);
    hg.addColorStop(0, "rgba(255, 40, 50, 0.40)"); hg.addColorStop(1, "rgba(255, 40, 50, 0)");
    c.fillStyle = hg; c.beginPath(); c.ellipse(e.x, fy, rx * 1.4, rx * 0.58, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#ff3a3a"; c.lineWidth = 3.2; c.shadowColor = "#ff3a3a"; c.shadowBlur = 12;
    c.beginPath(); c.ellipse(e.x, fy, rx, rx * 0.40, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  })();
  var auraMap = { butcher: "#ff3c30", king: "#5effb8", lava: "#ff7a28", bishop: "#c86eff", diablo: "#ff243a" };
  var aCol = auraMap[e.style] || "#ff3c30";
  drawSpriteEntity(c, e.style || "butcher", e.x, e.y, targetH, !!e._faceLeft, {
    moving: true,
    walkAnim: G.time * 4.5 + artHash(e.id),
    phase: artHash(e.id),
    auraColor: aCol,
    doubleAura: true,
    glowColor: aCol,
    glowBlur: 18,
    flash: e.flash > 0,
    footOffset: 24,
    shadowRx: e.radius * 1.55
  });
}

/* ========== PROCEDURAL DUNGEON GENERATOR ========== */
var TILE = 48, MAP_W = 88, MAP_H = 88;

function generateDungeon(floorNum) {
  var cfg = getFloorConfig(floorNum);
  var grid = [], explored = [], tileVar = [];
  for (var y = 0; y < MAP_H; y++) {
    grid[y] = []; explored[y] = []; tileVar[y] = [];
    for (var x = 0; x < MAP_W; x++) {
      grid[y][x] = 1; explored[y][x] = 0; tileVar[y][x] = randInt(0, 3);
    }
  }
  var rooms = [];
  for (var attempt = 0; attempt < 190 && rooms.length < 24; attempt++) {
    var rw = randInt(8, 13), rh = randInt(8, 13);
    var rx = randInt(3, MAP_W - rw - 4), ry = randInt(3, MAP_H - rh - 4);
    var overlap = false;
    for (var i = 0; i < rooms.length; i++) {
      var o = rooms[i];
      if (rx <= o.x + o.w + 1 && rx + rw + 1 >= o.x && ry <= o.y + o.h + 1 && ry + rh + 1 >= o.y) { overlap = true; break; }
    }
    if (overlap) continue;
    for (var yy = ry; yy < ry + rh; yy++) for (var xx = rx; xx < rx + rw; xx++) grid[yy][xx] = 0;
    rooms.push({ x: rx, y: ry, w: rw, h: rh, cx: Math.floor(rx + rw / 2), cy: Math.floor(ry + rh / 2) });
  }
  function carveCorridor(x1, y1, x2, y2) {
    var cx = x1, cy = y1;
    while (cx !== x2) {
      for (var d = -1; d <= 2; d++) if (cy + d > 1 && cy + d < MAP_H - 2) grid[cy + d][cx] = 0;
      cx += (x2 > cx ? 1 : -1);
    }
    while (cy !== y2) {
      for (var d2 = -1; d2 <= 2; d2++) if (cx + d2 > 1 && cx + d2 < MAP_W - 2) grid[cy][cx + d2] = 0;
      cy += (y2 > cy ? 1 : -1);
    }
  }
  for (var r = 1; r < rooms.length; r++) carveCorridor(rooms[r - 1].cx, rooms[r - 1].cy, rooms[r].cx, rooms[r].cy);
  if (rooms.length > 4) carveCorridor(rooms[0].cx, rooms[0].cy, rooms[Math.floor(rooms.length / 2)].cx, rooms[Math.floor(rooms.length / 2)].cy);

  var startRoom = rooms[0], bossRoom = rooms[rooms.length - 1], bestD = -1;
  for (var bi = 1; bi < rooms.length; bi++) {
    var dd = dist(startRoom.cx, startRoom.cy, rooms[bi].cx, rooms[bi].cy);
    if (dd > bestD) { bestD = dd; bossRoom = rooms[bi]; }
  }
  var torches = [], props = [], enemies = [];
  var floorMult = 1 + (floorNum - 1) * 0.42;

  for (var ri = 0; ri < rooms.length; ri++) {
    var rm = rooms[ri];
    torches.push({ x: (rm.x + 1.2) * TILE, y: (rm.y + 1.2) * TILE, phase: rand(0, 6.28) });
    torches.push({ x: (rm.x + rm.w - 1.2) * TILE, y: (rm.y + rm.h - 1.2) * TILE, phase: rand(0, 6.28) });
    var barrelCnt = randInt(1, 3);
    for (var b0 = 0; b0 < barrelCnt; b0++) {
      props.push({ id: uid(), type: "barrel", x: (rm.x + rand(1.4, rm.w - 1.4)) * TILE, y: (rm.y + rand(1.4, rm.h - 1.4)) * TILE, hp: 1, opened: false });
    }
    if (Math.random() < 0.72 || rm === bossRoom) {
      props.push({ id: uid(), type: "chest", x: (rm.cx + rand(-1.2, 1.2)) * TILE, y: (rm.cy + rand(-1.2, 1.2)) * TILE, hp: 1, opened: false });
    }
    if (rm === startRoom) continue;
    if (rm === bossRoom) {
      var b = cfg.boss;
      enemies.push({
        id: uid(), isBoss: true, tier: "boss", name: b.name, title: b.title, style: b.style,
        x: (rm.cx + 0.5) * TILE, y: (rm.cy + 0.5) * TILE, vx: 0, vy: 0, radius: b.radius, color: b.color,
        hp: b.hp, maxHp: b.hp, atk: b.atk, spd: b.spd,
        xp: Math.round(280 * floorMult), gold: Math.round(360 * floorMult),
        ranged: false, atkCd: 0, specCd: 2.2, flash: 0, stun: 0, slow: 0, telegraph: null, facing: Math.PI
      });
      for (var bg = 0; bg < 2; bg++) {
        enemies.push(makeEnemy(pick(MONSTER_TYPES), (rm.cx + (bg === 0 ? -2.2 : 2.2)) * TILE, (rm.cy + 1.5) * TILE, floorMult, "normal"));
      }
      continue;
    }
    var cnt = randInt(4, 7);
    var hasElite = Math.random() < 0.62;
    for (var m = 0; m < cnt; m++) {
      var mt = pick(MONSTER_TYPES);
      var ex = (rm.x + rand(1.3, rm.w - 1.3)) * TILE, ey = (rm.y + rand(1.3, rm.h - 1.3)) * TILE;
      var tier = (m === 0 && hasElite) ? (Math.random() < 0.42 ? "rare" : "magic") : "normal";
      enemies.push(makeEnemy(mt, ex, ey, floorMult, tier));
    }
  }
  return {
    floorNum: floorNum, cfg: cfg, grid: grid, explored: explored, tileVar: tileVar,
    rooms: rooms, startRoom: startRoom, bossRoom: bossRoom,
    spawn: { x: (startRoom.cx + 0.5) * TILE, y: (startRoom.cy + 0.5) * TILE },
    torches: torches, props: props, enemies: enemies,
    vplayers: spawnVirtualPlayersForFloor(rooms, startRoom, bossRoom, floorNum),
    vpRespawnQueue: [],
    portal: null
  };
}

function makeEnemy(mt, x, y, floorMult, tier) {
  var tierHp = tier === "rare" ? 2.4 : (tier === "magic" ? 1.6 : 1);
  var tierAtk = tier === "rare" ? 1.42 : (tier === "magic" ? 1.2 : 1);
  var affix = (tier === "rare" || tier === "magic") ? pick(ELITE_AFFIXES) : null;
  var spd = mt.spd * (affix && affix.id === "haste" ? 1.3 : 1);
  var hp = Math.round(mt.hp * floorMult * tierHp);
  return {
    id: uid(), isBoss: false, tier: tier, affix: affix, typeId: mt.id,
    look: mt.look || null, miniBoss: !!mt.miniBoss, atkStyle: mt.atkStyle || null, baseName: mt.name,
    name: (affix ? "[" + affix.name + "] " : "") + mt.name,
    x: x, y: y, vx: 0, vy: 0,
    radius: mt.radius + (tier === "rare" ? 5 : (tier === "magic" ? 2 : 0)),
    color: mt.color, projColor: mt.projColor || "#ff8844",
    hp: hp, maxHp: hp, atk: Math.round(mt.atk * floorMult * tierAtk), spd: spd, ranged: mt.ranged,
    xp: Math.round(mt.xp * floorMult * ((tier === "rare" || tier === "magic") ? 2.5 : 1)),
    gold: Math.round(mt.gold * floorMult * (tier === "rare" ? 3.2 : (tier === "magic" ? 1.8 : 1))),
    atkCd: rand(0.2, 0.8), flash: 0, stun: 0, slow: 0, facing: 0
  };
}

/* ========== MAIN GAME STATE & ENGINE ========== */
var SAVE_KEY = "shadow_aden_lw_v1";
var canvas = document.getElementById("gameCanvas");
var ctx = canvas.getContext("2d");
var mmCanvas = document.getElementById("minimapCanvas");
var mmCtx = mmCanvas.getContext("2d");

var G = {
  mode: "title",
  selectedClass: "knight",
  touchMode: false,
  autoHunt: false,
  autoPot: true,
  autoEquip: true,
  targetId: null,
  pkMode: false,
  summons: [],
  autoSkills: [true, true, true],
  delayedShots: [],
  time: 0, shake: 0, hitstop: 0, camX: 0, camY: 0,
  floor: null, player: null,
  projectiles: [], effects: [], particles: [], floats: [], loots: [], corpses: [], afterimages: [], guards: [],
  ambientDust: [],
  selectedInvId: null, selectedInvSource: "bag",
  selectedEnchId: null, selectedEnchSource: "equip",
  toastTimer: 0, marqueeTimer: 0, saveTimer: 0, hudSyncTimer: 0,
  autoStuckTimer: 0, autoLastX: 0, autoLastY: 0, autoSteerAngle: 0
};

// Pre-seed ambient floating dungeon embers/dust
for (var di = 0; di < 36; di++) {
  G.ambientDust.push({ x: Math.random(), y: Math.random(), vx: rand(-6, 6), vy: rand(-14, -4), r: rand(1.0, 2.3), gold: Math.random() < 0.45, ph: rand(0, 6.28) });
}

var keys = {};
var mouse = { x: 0, y: 0, down: false, rightDown: false };
var joy = { id: null, cx: 0, cy: 0, dx: 0, dy: 0, active: false };
var touchAtkHeld = false, touchAtkId = null;

function resizeCanvas() {
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = Math.max(1, Math.floor(saW() * dpr)), h = Math.max(1, Math.floor(saH() * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
saOn(window, "resize", resizeCanvas);
resizeCanvas();

function setTouchMode(on) {
  G.touchMode = !!on;
  if (G.touchMode) saRoot.classList.add("touch-on");
  else saRoot.classList.remove("touch-on");
  var btn = document.getElementById("btnToggleTouch");
  if (btn) { if (G.touchMode) btn.classList.add("active"); else btn.classList.remove("active"); }
}
var isTouchDevice = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
setTouchMode(isTouchDevice);

function createNewPlayer(classId, customName, customAttrs) {
  var cls = CLASSES[classId] || CLASSES.knight;
  var initName = (customName && String(customName).trim()) ? String(customName).trim().slice(0, 12) : "亞丁勇士";
  var srcA = customAttrs || cls.baseStats;
  var p = {
    name: initName,
    classId: cls.id, level: 1, xp: 0, xpNext: 100, attrPts: 0, rebirth: 0, useRebirthAppearance: true, maxTempleFloor: 1,
    attrs: {
      str: typeof srcA.str === "number" ? srcA.str : cls.baseStats.str,
      con: typeof srcA.con === "number" ? srcA.con : cls.baseStats.con,
      int: typeof srcA.int === "number" ? srcA.int : cls.baseStats.int,
      dex: typeof srcA.dex === "number" ? srcA.dex : cls.baseStats.dex,
      wis: typeof srcA.wis === "number" ? srcA.wis : cls.baseStats.wis,
      cha: typeof srcA.cha === "number" ? srcA.cha : cls.baseStats.cha
    },
    gold: 600,
    tickets: 5, // Launch gift: 5 Mall Gacha Tickets!
    gachaPity: 0, pkCount: 0, alignment: 0, summonType: "ogre", summonCd: 0, castleLordTitle: null, peerlessUnlocked: false, showPeerlessTitle: true, whaleUnlocked: false, activeTitle: null, conqueredCastles: {}, activeGuardType: null,
    potions: 12, greenPots: 5, bravePots: 3, returnScrolls: 3, teleportScrolls: 50,
    wepScrolls: 3, armScrolls: 3, blessWepScrolls: 1, blessArmScrolls: 1,
    potCd: 0, greenTimer: 0, braveTimer: 0,
    expBuffPct: 0, expBuffEndsAt: 0, expBoostBag: { 20: 0, 50: 0, 80: 0 },
    morphId: "m_apprentice",
    unlockedMorphs: ["m_apprentice"],
    floorNum: 1, x: 0, y: 0, facing: 0,
    hp: cls.hpBase, maxHp: cls.hpBase, mp: cls.mpBase, maxMp: cls.mpBase,
    atkCd: 0, skillCds: [0, 0, 0], dodgeCd: 0, invuln: 0,
    whirlTimer: 0, whirlTick: 0, warcryTimer: 0, hasteTimer: 0, royalAuraTimer: 0,
    flash: 0, walkAnim: 0, swingAnim: 0,
    equip: { weapon: null, helm: null, armor: null, amulet: null, ring: null, boots: null },
    bag: []
  };
  // v11: class-specific starter weapon + armor
  var wep = generateItem(1, "green", "weapon", cls.id);
  wep.name = cls.id === "knight" ? "【高級】亞丁騎士長劍" : (cls.id === "elf" ? "【高級】精靈長弓" : "【高級】瑪那魔杖");
  p.equip.weapon = wep;
  p.equip.armor = generateItem(1, "white", "armor", cls.id);
  recalcPlayerStats(p, true);
  return p;
}

/* v1.82c: 體質 CON — natural HP regen per second = 0.6 + CON * 0.12 */
function hpRegenPerSec(p) {
  var con = (p && p.attrs && typeof p.attrs.con === "number" && isFinite(p.attrs.con)) ? p.attrs.con : 12;
  return 0.6 + con * 0.12;
}

function recalcPlayerStats(p, fillVitals) {
  var cls = CLASSES[p.classId] || CLASSES.knight;
  var morph = p.morphId ? getMorphById(p.morphId) : null;
  var eq = { atk: 0, armor: 0, hp: 0, crit: 0, lifeSteal: 0, spd: 0 };
  var legs = {};
  for (var k in p.equip) {
    var it = p.equip[k];
    if (!it) continue;
    var st = getItemEffectiveStats(it);
    eq.atk += st.atk; eq.armor += st.armor; eq.hp += st.hp;
    eq.crit += st.crit; eq.lifeSteal += st.lifeSteal; eq.spd += st.spd;
    if (it.legEffect) legs[it.legEffect.id] = true;
  }
  normalizePlayerAttrs(p);
  var rbB = typeof getRebirthBonus === "function" ? getRebirthBonus(p.rebirth || 0) : { statMult: 1, critBonus: 0, atkSpdBonus: 0, lifeStealBonus: 0 };
  var mainStat = cls.id === "knight" ? p.attrs.str
    : (cls.id === "elf" ? p.attrs.dex
      : (cls.id === "royal" ? (p.attrs.str * 0.72 + p.attrs.cha * 0.45) : p.attrs.int));
  var royalAuraMult = (p.royalAuraTimer > 0) ? 1.24 : 1.0;
  var siegeRoyalBonus = (cls.id === "royal" && G.floor && (G.floor.isCastleSiege || G.floor.isCastleDefense)) ? 1.15 : 1.0;
  // v1.82c: 體質 CON — each point above the class base CON grants +28 Max HP (base HP unchanged)
  var conBaseV = (cls.baseStats && typeof cls.baseStats.con === "number") ? cls.baseStats.con : 12;
  var conV = (typeof p.attrs.con === "number" && isFinite(p.attrs.con)) ? p.attrs.con : conBaseV;
  var conHpBonus = Math.max(0, conV - conBaseV) * 28;
  var conDefBonus = Math.floor(conV / 4);
  var maxHp = Math.round((cls.hpBase + p.attrs.str * 7 + p.attrs.wis * 5 + conHpBonus + (p.level - 1) * 18 + eq.hp) * rbB.statMult);
  var maxMp = Math.round((cls.mpBase + p.attrs.wis * 9 + p.attrs.int * 3 + (p.level - 1) * 9) * rbB.statMult);
  var atk = Math.round((12 + mainStat * 2.3 + p.attrs.int * 0.35 + eq.atk + (morph ? morph.atkBonus : 0)) * rbB.statMult * royalAuraMult * siegeRoyalBonus);
  var armor = Math.round((8 + p.attrs.dex * 0.75 + p.attrs.str * 0.35 + p.attrs.wis * 0.35 + conDefBonus + eq.armor + (legs.frostShield ? 18 : 0) + (morph ? morph.acBonus * 3 : 0)) * rbB.statMult * siegeRoyalBonus);
  var ac = -Math.round(10 + armor * 0.65 + (p.warcryTimer > 0 ? 15 : 0) + (p.royalAuraTimer > 0 ? 14 : 0));
  var crit = clamp(8 + p.attrs.dex * 0.55 + p.attrs.int * 0.25 + eq.crit + (rbB.critBonus || 0) + (p.royalAuraTimer > 0 ? 12 : 0), 5, 92);
  var lifeSteal = clamp(eq.lifeSteal + (legs.vampFang ? 7 : 0) + (rbB.lifeStealBonus || 0), 0, 45);
  var spdMult = 1 + (morph ? morph.moveSpd : 0) + (p.greenTimer > 0 ? 0.25 : 0) + (p.hasteTimer > 0 ? 0.25 : 0) + (p.royalAuraTimer > 0 ? 0.12 : 0);
  var atkSpdMult = 1 + (morph ? morph.atkSpd : 0) + (rbB.atkSpdBonus || 0) + (p.greenTimer > 0 ? 0.25 : 0) + (p.braveTimer > 0 ? 0.22 : 0) + (p.warcryTimer > 0 ? 0.2 : 0) + (p.royalAuraTimer > 0 ? 0.22 : 0);
  var spd = Math.round((cls.spd + p.attrs.dex * 1.4 + eq.spd) * spdMult);
  var chaMult = 1 + Math.max(0, ((p.attrs.cha || 10) - 10) * 0.045);

  p.maxHp = maxHp; p.maxMp = maxMp;
  if (fillVitals) { p.hp = maxHp; p.mp = maxMp; }
  else { p.hp = Math.min(p.hp, maxHp); p.mp = Math.min(p.mp, maxMp); }
  p.derived = { atk: atk, armor: armor, ac: ac, conDef: conDefBonus, hpRegen: hpRegenPerSec(p), crit: crit, lifeSteal: lifeSteal, spd: spd, atkSpdMult: atkSpdMult, chaMult: chaMult, legs: legs };
  if (typeof syncSummonHud === "function") syncSummonHud();
}

/* ========== v1.82c: MALL EXP BOOST TREASURES (10 MIN +20% / +50% / +80%) ========== */
var EXP_BOOST_ITEMS = [
  { pct: 20, key: "expBoost20", icon: "🧪", name: "🧪 經驗藥水 (20%)", short: "經驗藥水", price: 8000, desc: "經驗值 +20%，持續 10 分鐘" },
  { pct: 50, key: "expBoost50", icon: "✨", name: "✨ 強化經驗符石 (50%)", short: "強化經驗符石", price: 25000, desc: "經驗值 +50%，持續 10 分鐘" },
  { pct: 80, key: "expBoost80", icon: "👑", name: "👑 龍之鑽石・極 (80%)", short: "龍之鑽石・極", price: 60000, desc: "經驗值 +80%，持續 10 分鐘" }
];
var EXP_BOOST_DURATION = 600;
var EXP_BOOST_CAP = 3600;
function expBoostItemByPct(pct) {
  for (var i = 0; i < EXP_BOOST_ITEMS.length; i++) if (EXP_BOOST_ITEMS[i].pct === pct) return EXP_BOOST_ITEMS[i];
  return null;
}
function expBoostRemaining(p) {
  if (!p || !(p.expBuffPct > 0) || !(p.expBuffEndsAt > 0)) return 0;
  return Math.max(0, (p.expBuffEndsAt - Date.now()) / 1000);
}
function expBoostActivePct(p) {
  return expBoostRemaining(p) > 0 ? p.expBuffPct : 0;
}
function expBoostFmt(sec) {
  sec = Math.max(0, Math.ceil(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}
function expBoostBagCount(p, pct) {
  if (!p.expBoostBag) p.expBoostBag = { 20: 0, 50: 0, 80: 0 };
  return p.expBoostBag[pct] || 0;
}
// Check whether using pct is allowed right now (lower tier blocked by higher active tier, or same tier at cap)
function expBoostCanUse(p, pct) {
  var rem = expBoostRemaining(p);
  var cur = rem > 0 ? p.expBuffPct : 0;
  if (cur > pct) return { ok: false, msg: "⚠️ 目前已啟用更高等級的經驗加成（EXP +" + cur + "%），未消耗道具與天幣" };
  if (cur === pct && rem + EXP_BOOST_DURATION > EXP_BOOST_CAP + 0.5 && rem >= EXP_BOOST_CAP - 0.5) return { ok: false, msg: "⚠️ 經驗加成 +" + pct + "% 已達 60 分鐘上限，未消耗道具與天幣" };
  return { ok: true };
}
// Apply buff. Returns true if applied.
function applyExpBoost(pct, sourceLabel) {
  var p = G.player; if (!p) return false;
  var chk = expBoostCanUse(p, pct);
  if (!chk.ok) { showToast(chk.msg); return false; }
  var rem = expBoostRemaining(p);
  var cur = rem > 0 ? p.expBuffPct : 0;
  var newRem, verb;
  if (cur === pct) {
    newRem = Math.min(EXP_BOOST_CAP, rem + EXP_BOOST_DURATION);
    verb = "延長";
  } else if (cur > 0 && pct > cur) {
    newRem = Math.max(rem, EXP_BOOST_DURATION);
    verb = "升級";
  } else {
    newRem = EXP_BOOST_DURATION;
    verb = "啟用";
  }
  p.expBuffPct = pct;
  p.expBuffEndsAt = Date.now() + newRem * 1000;
  p._expBuffWasActive = true;
  var it = expBoostItemByPct(pct);
  var msg = (it ? it.icon : "⚡") + " " + verb + "經驗加成 EXP +" + pct + "%！剩餘 " + expBoostFmt(newRem) + (sourceLabel ? "（" + sourceLabel + "）" : "");
  showToast(msg);
  if (typeof pushLwChat === "function") pushLwChat("system", "[經驗加成] " + msg);
  if (typeof AudioEngine !== "undefined" && AudioEngine.sfx) AudioEngine.sfx("levelup");
  updateExpBuffBadge();
  return true;
}
function buyExpBoost(pct, activateNow) {
  var p = G.player; if (!p) return false;
  var it = expBoostItemByPct(pct); if (!it) return false;
  if (p.gold < it.price) { showToast("🪙 天幣不足！需要 " + it.price.toLocaleString() + " 天幣"); return false; }
  if (activateNow) {
    var chk = expBoostCanUse(p, pct);
    if (!chk.ok) { showToast(chk.msg); return false; }
    p.gold -= it.price;
    applyExpBoost(pct, "購買並啟用");
  } else {
    p.gold -= it.price;
    expBoostBagCount(p, pct);
    p.expBoostBag[pct] = (p.expBoostBag[pct] || 0) + 1;
    if (typeof AudioEngine !== "undefined" && AudioEngine.sfx) AudioEngine.sfx("coin");
    showToast("🎒 已買入背包：" + it.name + " x" + p.expBoostBag[pct] + "（背包 → 點擊即可使用）");
  }
  if (typeof renderShopModal === "function" && document.getElementById("shopModal").classList.contains("open")) renderShopModal();
  if (typeof syncHudNow === "function") syncHudNow();
  saveGame();
  return true;
}
function useExpBoostFromBag(pct) {
  var p = G.player; if (!p) return false;
  if (expBoostBagCount(p, pct) <= 0) { showToast("背包中沒有這個經驗寶物"); return false; }
  if (!applyExpBoost(pct, "背包使用")) return false;
  p.expBoostBag[pct] -= 1;
  if (typeof renderInventoryModal === "function" && document.getElementById("invModal").classList.contains("open")) renderInventoryModal();
  saveGame();
  return true;
}
function updateExpBuffBadge() {
  var layer = document.getElementById("hudLayer");
  if (!layer) return;
  var badge = document.getElementById("expBuffBadge");
  var p = G.player;
  var playing = G.mode === "play" && p;
  var rem = playing ? expBoostRemaining(p) : 0;
  if (playing && rem <= 0 && p._expBuffWasActive) {
    p._expBuffWasActive = false;
    var oldPct = p.expBuffPct || 0;
    p.expBuffPct = 0; p.expBuffEndsAt = 0;
    var em = "⌛ 經驗加成 EXP +" + oldPct + "% 已結束";
    showToast(em);
    if (typeof pushLwChat === "function") pushLwChat("system", "[經驗加成] " + em);
    saveGame();
  }
  if (rem <= 0) {
    if (badge) badge.style.display = "none";
    return;
  }
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "expBuffBadge";
    badge.className = "exp-buff-badge";
    layer.appendChild(badge);
  }
  badge.style.display = "flex";
  badge.className = "exp-buff-badge tier-" + p.expBuffPct + (rem <= 30 ? " ending" : "");
  var txt = "⚡ EXP +" + p.expBuffPct + "% " + expBoostFmt(rem);
  if (badge.textContent !== txt) badge.textContent = txt;
  positionExpBuffBadge(badge);
}
function positionExpBuffBadge(badge) {
  // Place under the top-left hero frame / guard strip, avoiding overlap with other HUD elements.
  var layer = document.getElementById("hudLayer");
  var lr = layer.getBoundingClientRect();
  var top = 0, left = 12;
  var ids = ["hudTopLeft", "v18StatusStrip"];
  for (var i = 0; i < ids.length; i++) {
    var el = document.getElementById(ids[i]);
    if (!el) continue;
    var cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    var r = el.getBoundingClientRect();
    if (r.height < 2 || r.width < 2) continue;
    if (ids[i] === "v18StatusStrip") {
      var hasChild = false;
      for (var c = 0; c < el.children.length; c++) {
        var cr = el.children[c].getBoundingClientRect();
        var ccs = window.getComputedStyle(el.children[c]);
        if (cr.height > 2 && ccs.display !== "none") hasChild = true;
      }
      if (!hasChild) continue;
    }
    top = Math.max(top, r.bottom - lr.top);
    if (ids[i] === "hudTopLeft") left = Math.max(10, r.left - lr.left);
  }
  badge.style.top = Math.round(top + 8) + "px";
  badge.style.left = Math.round(left) + "px";
}
if (!window.__expBuffTicker) {
  window.__expBuffTicker = setInterval(function() { try { updateExpBuffBadge(); } catch (e) {} }, 250);
}

function saveGame() {
  if (!G.player) return;
  try {
    var p = G.player;
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      name: playerDisplayName(p), classId: p.classId, level: p.level, xp: p.xp, xpNext: p.xpNext, attrPts: p.attrPts, attrs: p.attrs, rebirth: p.rebirth || 0, useRebirthAppearance: p.useRebirthAppearance !== false, maxTempleFloor: p.maxTempleFloor || 1,
      gold: p.gold, tickets: p.tickets, potions: p.potions, greenPots: p.greenPots, bravePots: p.bravePots,
      returnScrolls: p.returnScrolls, teleportScrolls: (p.teleportScrolls === undefined ? 50 : p.teleportScrolls), wepScrolls: p.wepScrolls, armScrolls: p.armScrolls,
      blessWepScrolls: p.blessWepScrolls, blessArmScrolls: p.blessArmScrolls,
      morphId: p.morphId, unlockedMorphs: p.unlockedMorphs, castleLordTitle: p.castleLordTitle || null, peerlessUnlocked: !!p.peerlessUnlocked, showPeerlessTitle: p.showPeerlessTitle !== false, whaleUnlocked: !!p.whaleUnlocked, activeTitle: p.activeTitle || null, conqueredCastles: p.conqueredCastles || {}, activeGuardType: p.activeGuardType || null,
      floorNum: p.floorNum, equip: p.equip, bag: p.bag,
      expBuffPct: expBoostActivePct(p), expBuffRemainingSec: Math.round(expBoostRemaining(p) * 10) / 10, expBuffSavedAt: Date.now(),
      expBoostBag: p.expBoostBag || { 20: 0, 50: 0, 80: 0 },
      castleTaxReadyAt: p.castleTaxReadyAt || 0,
      autoEquip: G.autoEquip, autoPot: G.autoPot
    }));
  } catch (e) {}
}

function loadSaveMeta() {
  try { var raw = localStorage.getItem(SAVE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}

function showToast(msg) {
  var el = document.getElementById("toastBanner");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  G.toastTimer = 2.6;
}

function broadcastMarquee(msg, style) {
  var el = document.getElementById("worldMarquee");
  if (!el) return;
  el.textContent = msg;
  el.className = "show" + (style ? " " + style : "");
  G.marqueeTimer = 5.5;
}


/* ========== v16: CLASSIC LINEAGE BIOME MAPS & 3-PHASE ORC CASTLE SIEGE ========== */
function generateBiomeDungeon(mapId) {
  var mCfg = WORLD_MAPS[mapId];
  var base = generateDungeon(mCfg.num);
  base.cfg = mCfg;
  base.floorNum = mCfg.num;
  var fm = mCfg.floorMult || 1.6;
  var newEnemies = [];
  for (var i = 0; i < base.enemies.length; i++) {
    var old = base.enemies[i];
    if (old.isBoss) {
      var b = mCfg.boss;
      newEnemies.push({
        id: uid(), isBoss: true, tier: "boss", name: b.name, title: b.title, style: b.style, look: b.look || null,
        x: old.x, y: old.y, vx: 0, vy: 0, radius: b.radius, color: b.color,
        hp: b.hp, maxHp: b.hp, atk: b.atk, spd: b.spd,
        xp: b.xp != null ? b.xp : Math.round(420 * fm), gold: b.gold != null ? b.gold : Math.round(580 * fm),
        ranged: false, atkCd: 0, specCd: 2.0, flash: 0, stun: 0, slow: 0, telegraph: null, facing: Math.PI
      });
    } else {
      var mt = pick(mCfg.monsters);
      newEnemies.push(makeEnemy(mt, old.x, old.y, fm, old.tier));
    }
  }
  base.enemies = newEnemies;
  ensureMapMonsterRoster(base, mCfg);
  return base;
}

/* v1.82c: guarantee every monster type of a biome appears at least once (replace a duplicate normal mob) */
function ensureMapMonsterRoster(base, mCfg) {
  if (!base || !mCfg || !mCfg.monsters) return;
  var fm = mCfg.floorMult || 1.6;
  var normals = [];
  for (var i = 0; i < base.enemies.length; i++) if (!base.enemies[i].isBoss) normals.push(i);
  if (!normals.length) return;
  var cursor = 0;
  for (var m = 0; m < mCfg.monsters.length; m++) {
    var mt = mCfg.monsters[m];
    var found = false;
    for (var j = 0; j < base.enemies.length; j++) {
      var e = base.enemies[j];
      if (!e.isBoss && (e.baseName || e.name) === mt.name) { found = true; break; }
    }
    if (found) continue;
    // pick a normal enemy whose type is duplicated, else any normal
    var idx = -1;
    for (var k = 0; k < normals.length; k++) {
      var cand = base.enemies[normals[(cursor + k) % normals.length]];
      var cnt = 0;
      for (var q = 0; q < base.enemies.length; q++) if (!base.enemies[q].isBoss && (base.enemies[q].baseName || base.enemies[q].name) === (cand.baseName || cand.name)) cnt++;
      if (cnt > 1) { idx = normals[(cursor + k) % normals.length]; cursor = (cursor + k + 1) % normals.length; break; }
    }
    if (idx < 0) { idx = normals[cursor % normals.length]; cursor++; }
    var old = base.enemies[idx];
    var ne = makeEnemy(mt, old.x, old.y, fm, mt.miniBoss ? "rare" : "normal");
    base.enemies[idx] = ne;
  }
}

function enterMap(mapId) {
  if (typeof closeModalsForTransition === "function") closeModalsForTransition(); // v1.82c
  if (mapId === "orc_siege") { enterOrcSiege(); return; }
  var mCfg = WORLD_MAPS[mapId];
  if (!mCfg) return false;
  if (mCfg.reqRebirth && (!G.player || (G.player.rebirth || 0) < mCfg.reqRebirth)) {
    showToast("🔒【" + mCfg.name + "】需達 " + mCfg.reqRebirth + " 轉解鎖！請先練至 Lv.99 完成轉生覺醒。");
    return false;
  }
  G.inVillage = false; G.inInnerHall = false;
  G.siege = null;
  if (AudioEngine.setBgmMode) AudioEngine.setBgmMode("normal");
  G.currentMapId = mapId;
  G.player.floorNum = mCfg.num;
  var _sb = document.getElementById("siegeBarWrap"); if (_sb) _sb.style.display = "none";
  G.floor = generateBiomeDungeon(mapId);
  G.hitstop = 0; if (typeof resetInputState === "function") resetInputState();
  G.player.x = G.floor.spawn.x; G.player.y = G.floor.spawn.y;
  G.camX = G.player.x; G.camY = G.player.y;
  G.targetId = null; G.delayedShots = [];
  ensureGuardsNearPlayer(true); G.projectiles = []; G.effects = []; G.particles = []; G.floats = []; G.loots = []; G.corpses = []; G.afterimages = [];
  ensureGuardsNearPlayer(true);
  if (G.summons && G.player && G.player.classId === "mage") {
    for (var si0 = 0; si0 < G.summons.length; si0++) {
      var sa0 = (si0 / Math.max(1, G.summons.length)) * Math.PI * 2;
      G.summons[si0].x = G.floor.spawn.x + Math.cos(sa0) * 44;
      G.summons[si0].y = G.floor.spawn.y + Math.sin(sa0) * 34;
    }
  } else { G.summons = []; }
  revealFog(G.player.x, G.player.y);
  showToast(mCfg.icon + " 進入【" + mCfg.name + "】— " + mCfg.subtitle + "！");
  pushLwChat("event", "[系統公告] " + mCfg.icon + " 已傳送至【" + mCfg.name + "】（首領：" + mCfg.boss.name + "）！");
  syncHudNow();
  saveGame();
  return true;
}

/* ========== v1.74c: 3RD REBIRTH HEAVENLY TEMPLE 1-100F DUNGEON & ENTRY ========== */
function generateTempleDungeon(tf) {
  var fl = clamp(Math.floor(tf || 1), 1, typeof MAX_TEMPLE_FLOOR === "number" ? MAX_TEMPLE_FLOOR : 100);
  var tCfg = getTempleFloorConfig(fl);
  var base = generateDungeon(15 + (fl % 5));
  base.cfg = tCfg;
  base.floorNum = tCfg.num;
  base.isTemple = true;
  base.templeFloor = fl;
  base.templeCleared = false;
  var fm = tCfg.floorMult || 5.5;
  var newEnemies = [];
  if (tCfg.isTempleBossFloor && tCfg.boss) {
    // Every 10F: Spawn the dedicated named Epic BOSS + elite temple guardians!
    var b = tCfg.boss;
    var bPos = base.bossRoom ? { x: base.bossRoom.cx * TILE, y: base.bossRoom.cy * TILE } : { x: base.spawn.x + 260, y: base.spawn.y };
    var oldBoss = null;
    for (var bi0 = 0; bi0 < base.enemies.length; bi0++) {
      if (base.enemies[bi0].isBoss) { oldBoss = base.enemies[bi0]; break; }
    }
    if (oldBoss) { bPos.x = oldBoss.x; bPos.y = oldBoss.y; }
    newEnemies.push({
      id: uid(), isBoss: true, isTempleBoss: true, templeFloor: fl, tier: "boss",
      name: b.name, title: b.title, style: b.style,
      x: bPos.x, y: bPos.y, vx: 0, vy: 0, radius: b.radius, color: b.color,
      hp: b.hp, maxHp: b.hp, atk: b.atk, spd: b.spd,
      xp: Math.round(2800 * (1 + fl * 0.08)), gold: Math.round(4200 * (1 + fl * 0.12)),
      ranged: false, atkCd: 0, specCd: 1.8, flash: 0, stun: 0, slow: 0, telegraph: null, facing: Math.PI
    });
    var guardAdded = 0;
    for (var gi0 = 0; gi0 < base.enemies.length && guardAdded < 6; gi0++) {
      var ge = base.enemies[gi0];
      if (ge.isBoss) continue;
      var mtG = pick(tCfg.monsters);
      newEnemies.push(makeEnemy(mtG, ge.x, ge.y, fm * 0.45, guardAdded % 2 === 0 ? "rare" : "magic"));
      guardAdded++;
    }
  } else {
    // Normal temple floor (not multiple of 10): strictly normal/elite temple monsters, NO BOSS!
    for (var ni0 = 0; ni0 < base.enemies.length; ni0++) {
      var oldM = base.enemies[ni0];
      if (oldM.isBoss) continue;
      var mtN = pick(tCfg.monsters);
      newEnemies.push(makeEnemy(mtN, oldM.x, oldM.y, fm * 0.35, oldM.tier));
    }
  }
  base.enemies = newEnemies;
  base.portal = null;
  return base;
}

function enterTempleFloor(tf) {
  if (typeof closeModalsForTransition === "function") closeModalsForTransition(); // v1.82c
  if (!G.player || (G.player.rebirth || 0) < 3) {
    showToast("🔒【天梯神殿 1–100 樓】需完成 3 轉（終極神界覺醒）才能進入！");
    return false;
  }
  var fl = clamp(Math.floor(tf || 1), 1, typeof MAX_TEMPLE_FLOOR === "number" ? MAX_TEMPLE_FLOOR : 100);
  G.inVillage = false; G.inInnerHall = false;
  G.siege = null;
  if (AudioEngine.setBgmMode) AudioEngine.setBgmMode("normal");
  G.currentMapId = "heavenly_temple";
  G.player.maxTempleFloor = Math.max(G.player.maxTempleFloor || 1, fl);
  G.player.floorNum = 100 + fl;
  var _sb = document.getElementById("siegeBarWrap"); if (_sb) _sb.style.display = "none";
  G.floor = generateTempleDungeon(fl);
  G.hitstop = 0; if (typeof resetInputState === "function") resetInputState();
  G.player.x = G.floor.spawn.x; G.player.y = G.floor.spawn.y;
  G.camX = G.player.x; G.camY = G.player.y;
  G.targetId = null; G.delayedShots = [];
  ensureGuardsNearPlayer(true); G.projectiles = []; G.effects = []; G.particles = []; G.floats = []; G.loots = []; G.corpses = []; G.afterimages = [];
  if (G.summons && G.player && G.player.classId === "mage") {
    for (var siT = 0; siT < G.summons.length; siT++) {
      var saT = (siT / Math.max(1, G.summons.length)) * Math.PI * 2;
      G.summons[siT].x = G.floor.spawn.x + Math.cos(saT) * 44;
      G.summons[siT].y = G.floor.spawn.y + Math.sin(saT) * 34;
    }
  } else { G.summons = []; }
  revealFog(G.player.x, G.player.y);
  var isBF = (fl % 10 === 0);
  if (isBF && G.floor.cfg.boss) {
    showToast("🏛️ 進入【天梯神殿 第 " + fl + " 樓】☠️ 史詩BOSS層：" + G.floor.cfg.boss.name + "！");
    pushLwChat("event", "[天梯神殿] 🏛️ 已進入第 " + fl + " 樓（☠️ 鎮守BOSS：" + G.floor.cfg.boss.name + "）！");
  } else {
    showToast("🏛️ 進入【天梯神殿 第 " + fl + " / 100 樓】！清光神殿守衛開啟下一樓天梯光門！");
    pushLwChat("event", "[天梯神殿] 🏛️ 已進入第 " + fl + " / 100 樓！");
  }
  syncHudNow();
  saveGame();
  return true;
}
window.enterTempleFloor = enterTempleFloor;

function generateOrcSiegeMap() {
  var cfg = WORLD_MAPS.orc_siege;
  var grid = [], explored = [], tileVar = [];
  for (var y = 0; y < MAP_H; y++) {
    grid[y] = []; explored[y] = []; tileVar[y] = [];
    for (var x = 0; x < MAP_W; x++) {
      grid[y][x] = 1; explored[y][x] = 1; tileVar[y][x] = (x + y) % 4;
    }
  }
  for (var oy = 48; oy <= 62; oy++) for (var ox = 28; ox <= 58; ox++) grid[oy][ox] = 0;
  for (var iy = 22; iy <= 43; iy++) for (var ix = 28; ix <= 58; ix++) grid[iy][ix] = 0;

  var torches = [
    { x: 40.5 * TILE, y: 48.2 * TILE, phase: 0.2 },
    { x: 46.5 * TILE, y: 48.2 * TILE, phase: 1.4 },
    { x: 36.5 * TILE, y: 54.5 * TILE, phase: 2.1 },
    { x: 50.5 * TILE, y: 54.5 * TILE, phase: 3.0 },
    { x: 39.5 * TILE, y: 32.5 * TILE, phase: 0.8 },
    { x: 47.5 * TILE, y: 32.5 * TILE, phase: 1.9 },
    { x: 40.5 * TILE, y: 42.5 * TILE, phase: 2.6 },
    { x: 46.5 * TILE, y: 42.5 * TILE, phase: 3.8 }
  ];

  var enemies = [];
  var gate = {
    id: uid(), isBoss: false, isSiegeObj: true, siegeKind: "gate", immobile: true, tier: "rare",
    name: "🏰 妖堡大城門", x: 43.5 * TILE, y: 47.3 * TILE, vx: 0, vy: 0,
    radius: 56, color: "#f59e0b", hp: 2200, maxHp: 2200, atk: 0, spd: 0, ranged: false,
    xp: 260, gold: 800, atkCd: 99, flash: 0, stun: 0, slow: 0, facing: Math.PI / 2
  };
  enemies.push(gate);

  var tower = {
    id: uid(), isBoss: false, isSiegeObj: true, siegeKind: "tower", immobile: true, tier: "rare",
    name: "⚡ 妖堡守護塔", x: 43.5 * TILE, y: 32.5 * TILE, vx: 0, vy: 0,
    radius: 44, color: "#38bdf8", hp: 2600, maxHp: 2600, atk: 0, spd: 0, ranged: false,
    xp: 340, gold: 1200, atkCd: 99, flash: 0, stun: 0, slow: 0, facing: Math.PI / 2
  };
  enemies.push(tower);

  var guardSpots = [
    [40.5, 49.5], [46.5, 49.5], [38.5, 51.5], [48.5, 51.5],
    [40.0, 36.0], [47.0, 36.0], [41.5, 30.5], [45.5, 30.5]
  ];
  for (var gi = 0; gi < guardSpots.length; gi++) {
    var gmt = cfg.monsters[gi % cfg.monsters.length];
    enemies.push(makeEnemy(gmt, guardSpots[gi][0] * TILE, guardSpots[gi][1] * TILE, 1.35, "normal"));
  }

  var vplayers = [];
  var allyDefs = [
    { name: "【我方血盟】戰神劍聖", classId: "knight", dx: -95, dy: -20 },
    { name: "【我方血盟】神射妖精", classId: "elf",    dx: 95,  dy: -15 },
    { name: "【我方血盟】烈焰大法", classId: "mage",   dx: -55, dy: 45 },
    { name: "【我方血盟】聖光騎士", classId: "knight", dx: 55,  dy: 45 },
    { name: "【我方血盟】疾風妖精", classId: "elf",    dx: 0,   dy: -55 }
  ];
  var spawnX = 43.5 * TILE, spawnY = 55.5 * TILE;
  for (var ai = 0; ai < allyDefs.length; ai++) {
    var ad = allyDefs[ai];
    var avp = makeVirtualPlayer({ name: ad.name, classId: ad.classId }, spawnX + ad.dx, spawnY + ad.dy, 4);
    avp.isAlly = true; avp.hostile = false; avp.maxHp = avp.hp = 920; avp.atk = 42; avp.spd = 152;
    avp.chatText = ai === 0 ? "兄弟們衝啊！攻破妖堡大城門！" : (ai === 2 ? "暴風雪流星雨準備！" : null);
    avp.chatTimer = avp.chatText ? 3.5 : 0;
    vplayers.push(avp);
  }
  var defDefs = [
    { name: "【紅獅守城盟】鐵壁戰神", classId: "knight", tx: 42.0, ty: 49.8 },
    { name: "【紅獅守城盟】血箭獵手", classId: "elf",    tx: 45.2, ty: 49.8 },
    { name: "【紅獅守城盟】暗黑法王", classId: "mage",   tx: 41.2, ty: 34.5 },
    { name: "【紅獅守城盟】烈火狂戰", classId: "knight", tx: 45.8, ty: 34.5 },
    { name: "【紅獅守城盟】妖堡祭司", classId: "mage",   tx: 43.5, ty: 29.5 }
  ];
  for (var di = 0; di < defDefs.length; di++) {
    var dd = defDefs[di];
    var dvp = makeVirtualPlayer({ name: dd.name, classId: dd.classId }, dd.tx * TILE, dd.ty * TILE, 4);
    dvp.isSiegeDefender = true; dvp.hostile = true; dvp.maxHp = dvp.hp = 540; dvp.atk = 22; dvp.spd = 136;
    dvp.chatText = di === 0 ? "想搶妖堡？先過紅獅盟這關！" : null;
    dvp.chatTimer = dvp.chatText ? 3.5 : 0;
    vplayers.push(dvp);
  }

  return {
    floorNum: cfg.num, cfg: cfg, grid: grid, explored: explored, tileVar: tileVar,
    rooms: [{ x: 28, y: 48, w: 30, h: 14, cx: 43, cy: 55 }, { x: 28, y: 22, w: 30, h: 21, cx: 43, cy: 32 }],
    startRoom: { x: 28, y: 48, w: 30, h: 14, cx: 43, cy: 55 },
    bossRoom: { x: 28, y: 22, w: 30, h: 21, cx: 43, cy: 32 },
    spawn: { x: spawnX, y: spawnY },
    torches: torches, props: [], enemies: enemies, vplayers: vplayers, vpRespawnQueue: [], portal: null,
    _siegeGate: gate, _siegeTower: tower
  };
}

function generateCastleSiegeMap(castleId) {
  var cid = CASTLE_SIEGES[castleId] ? castleId : "orc_siege";
  var sc = CASTLE_SIEGES[cid];
  var cfg = WORLD_MAPS[cid];
  var grid = [], explored = [], tileVar = [];
  for (var y = 0; y < MAP_H; y++) {
    grid[y] = []; explored[y] = []; tileVar[y] = [];
    for (var x = 0; x < MAP_W; x++) {
      grid[y][x] = 1; explored[y][x] = 1; tileVar[y][x] = (x + y) % 4;
    }
  }
  for (var oy = 48; oy <= 62; oy++) for (var ox = 27; ox <= 59; ox++) grid[oy][ox] = 0;
  for (var iy = 21; iy <= 43; iy++) for (var ix = 27; ix <= 59; ix++) grid[iy][ix] = 0;

  var torches = [
    { x: 40.5 * TILE, y: 48.2 * TILE, phase: 0.2 },
    { x: 46.5 * TILE, y: 48.2 * TILE, phase: 1.4 },
    { x: 35.5 * TILE, y: 54.5 * TILE, phase: 2.1 },
    { x: 51.5 * TILE, y: 54.5 * TILE, phase: 3.0 },
    { x: 38.5 * TILE, y: 32.5 * TILE, phase: 0.8 },
    { x: 48.5 * TILE, y: 32.5 * TILE, phase: 1.9 },
    { x: 40.5 * TILE, y: 42.5 * TILE, phase: 2.6 },
    { x: 46.5 * TILE, y: 42.5 * TILE, phase: 3.8 }
  ];

  var hpScale = cid === "heine_siege" ? 1.45 : (cid === "giran_siege" ? 1.22 : 1.0);
  var enemies = [];
  var gate = {
    id: uid(), isBoss: false, isSiegeObj: true, siegeKind: "gate", immobile: true, tier: "rare",
    name: sc.gateName, x: 43.5 * TILE, y: 47.3 * TILE, vx: 0, vy: 0,
    radius: 56, color: sc.accent, hp: Math.round(2200 * hpScale), maxHp: Math.round(2200 * hpScale), atk: 0, spd: 0, ranged: false,
    xp: 320, gold: 1000, atkCd: 99, flash: 0, stun: 0, slow: 0, facing: Math.PI / 2
  };
  enemies.push(gate);

  var tower = {
    id: uid(), isBoss: false, isSiegeObj: true, siegeKind: "tower", immobile: true, tier: "rare",
    name: sc.towerName, x: 43.5 * TILE, y: 32.5 * TILE, vx: 0, vy: 0,
    radius: 44, color: "#38bdf8", hp: Math.round(2600 * hpScale), maxHp: Math.round(2600 * hpScale), atk: 0, spd: 0, ranged: false,
    xp: 420, gold: 1400, atkCd: 99, flash: 0, stun: 0, slow: 0, facing: Math.PI / 2
  };
  enemies.push(tower);

  var totalInit = sc.waveInit || 10;
  for (var gi = 0; gi < totalInit; gi++) {
    var gmt = cfg.monsters[gi % cfg.monsters.length];
    var isOuter = gi < Math.ceil(totalInit * 0.55);
    var gx = (34 + (gi % 6) * 3.8 + (Math.random() - 0.5) * 1.4) * TILE;
    var gy = (isOuter ? (49.2 + (gi % 3) * 1.8) : (30.5 + (gi % 4) * 2.6)) * TILE;
    enemies.push(makeEnemy(gmt, gx, gy, cfg.floorMult, gi % 5 === 0 ? "elite" : "normal"));
  }

  var vplayers = [];
  var allyDefs = [
    { name: "【我方血盟】戰神劍聖", classId: "knight", dx: -105, dy: -20 },
    { name: "【我方血盟】神射妖精", classId: "elf",    dx: 105,  dy: -15 },
    { name: "【我方血盟】烈焰大法", classId: "mage",   dx: -60,  dy: 48 },
    { name: "【我方血盟】聖光騎士", classId: "knight", dx: 60,   dy: 48 },
    { name: "【我方血盟】疾風妖精", classId: "elf",    dx: 0,    dy: 78 }
  ];
  var sx = 43.5 * TILE, sy = 56.5 * TILE;
  for (var ai = 0; ai < allyDefs.length; ai++) {
    var ad = allyDefs[ai];
    vplayers.push({
      id: uid(), name: ad.name, classId: ad.classId, isAlly: true, isSiegeDefender: false,
      x: sx + ad.dx, y: sy + ad.dy, vx: 0, vy: 0, hp: 960, maxHp: 960, atk: 52, spd: 162,
      radius: 17, atkCd: 0.4, walkAnim: 0, facing: -Math.PI / 2, flash: 0, swingAnim: 0, level: 9
    });
  }
  var defCount = cid === "heine_siege" ? 7 : (cid === "giran_siege" ? 6 : 5);
  var defClasses = ["knight", "elf", "mage"];
  for (var di = 0; di < defCount; di++) {
    var dCls = defClasses[di % 3];
    var isOutD = di < Math.ceil(defCount * 0.5);
    vplayers.push({
      id: uid(), name: sc.defenderClan + (dCls === "knight" ? "重甲衛士" : (dCls === "elf" ? "城牆狙擊手" : "守城魔導")) + (di + 1),
      classId: dCls, isAlly: false, isSiegeDefender: true,
      x: (36.5 + (di % 5) * 3.4) * TILE, y: (isOutD ? 50.2 : 35.5) * TILE,
      vx: 0, vy: 0, hp: Math.round(520 * hpScale), maxHp: Math.round(520 * hpScale), atk: Math.round(26 * hpScale), spd: 146,
      radius: 17, atkCd: 0.7, walkAnim: 0, facing: Math.PI / 2, flash: 0, swingAnim: 0, level: sc.recLv + 2
    });
  }

  return {
    floorNum: cfg.num, cfg: cfg, grid: grid, explored: explored, tileVar: tileVar,
    enemies: enemies, vplayers: vplayers, torches: torches, props: [], portal: null,
    spawn: { x: sx, y: sy }, siegeGate: gate, siegeTower: tower, castleId: cid
  };
}

function spawnSiegeReinforcements(castleId, count, yTile) {
  if (!G.floor) return;
  var cfg = WORLD_MAPS[castleId] || WORLD_MAPS.orc_siege;
  for (var i = 0; i < count; i++) {
    var mt = cfg.monsters[i % cfg.monsters.length];
    var rx = (34 + (i % 5) * 4.5 + (Math.random() - 0.5) * 1.5) * TILE;
    var ry = (yTile + (Math.random() - 0.5) * 2.5) * TILE;
    G.floor.enemies.push(makeEnemy(mt, rx, ry, cfg.floorMult, i === 0 ? "elite" : "normal"));
  }
}

function enterCastleSiege(castleId) {
  if (typeof closeModalsForTransition === "function") closeModalsForTransition(); // v1.82c
  var cid = CASTLE_SIEGES[castleId] ? castleId : "orc_siege";
  var sc = CASTLE_SIEGES[cid];
  G.inVillage = false; G.inInnerHall = false;
  G.currentMapId = cid;
  G.floor = generateCastleSiegeMap(cid);
  decorateSiegeClanAllies(G.floor, false);
  G.siege = { active: true, castleId: cid, phase: 1, gate: G.floor.siegeGate, tower: G.floor.siegeTower, boss: null, crownClaimed: false };
  G.player.x = G.floor.spawn.x;
  G.player.y = G.floor.spawn.y;
  G.camX = G.player.x; G.camY = G.player.y;
  G.hitstop = 0; if (typeof resetInputState === "function") resetInputState();
  G.targetId = null; G.delayedShots = []; G.projectiles = []; G.effects = []; G.particles = []; G.floats = []; G.loots = []; G.corpses = []; G.afterimages = [];
  if (G.summons) { for (var si = 0; si < G.summons.length; si++) { G.summons[si].x = G.player.x + (si - 1) * 32; G.summons[si].y = G.player.y + 34; } }
  ensureGuardsNearPlayer(true);
  if (AudioEngine.setBgmMode) AudioEngine.setBgmMode("siege");
  AudioEngine.sfx("war_horn");
  showToast("🏰 " + sc.name + "攻城戰開打！階段 1/3：集火攻破【" + sc.gateName + "】！");
  broadcastMarquee("⚔️【" + sc.name + "攻城戰】戰鼓雷鳴！" + sc.name + "大軍全面開戰！", "epic");
  pushLwChat("event", "[活動公告] 🏰 " + sc.name + "攻城戰開打！大批守軍與敵盟湧出迎戰，快與我方血盟衝破城門！");
  syncSiegeHud();
  syncHudNow();
  saveGame();
}

function enterOrcSiege() {
  enterCastleSiege("orc_siege");
}

/* ========== v1.73c: CASTLE LORD EXCLUSIVE 5-WAVE CASTLE DEFENSE SIEGE ========== */
var DEFENSE_WAVE_COUNTS = [30, 40, 25, 10, 5];
var DEFENSE_BOSS_TAUNTS = [
  "作弊啦！！怎麼打不下來！",
  "出來PK啊！城主敢不敢單挑！",
  "外掛啦！作弊城主！",
  "兄弟們圍死他！作弊仔！",
  "作弊啦！出來PK啦！"
];
var DEFENSE_GUARD_TAUNTS = [
  "城主開外掛啦！",
  "作弊啦！出來PK！",
  "圍死這個作弊城主！",
  "敢不敢出來單挑PK！"
];

function generateCastleDefenseMap(castleId) {
  var cid = CASTLE_SIEGES[castleId] ? castleId : "orc_siege";
  var sc = CASTLE_SIEGES[cid];
  var cfg = WORLD_MAPS[cid];
  var grid = [], explored = [], tileVar = [];
  for (var y = 0; y < MAP_H; y++) {
    grid[y] = []; explored[y] = []; tileVar[y] = [];
    for (var x = 0; x < MAP_W; x++) {
      grid[y][x] = 1; explored[y][x] = 1; tileVar[y][x] = (x + y) % 4;
    }
  }
  // Outer court + open castle gate corridor + inner courtyard
  for (var oy = 48; oy <= 62; oy++) for (var ox = 27; ox <= 59; ox++) grid[oy][ox] = 0;
  for (var gy = 44; gy <= 47; gy++) for (var gx = 41; gx <= 46; gx++) grid[gy][gx] = 0;
  for (var iy = 21; iy <= 43; iy++) for (var ix = 27; ix <= 59; ix++) grid[iy][ix] = 0;

  var torches = [
    { x: 40.5 * TILE, y: 48.2 * TILE, phase: 0.2 },
    { x: 46.5 * TILE, y: 48.2 * TILE, phase: 1.4 },
    { x: 35.5 * TILE, y: 54.5 * TILE, phase: 2.1 },
    { x: 51.5 * TILE, y: 54.5 * TILE, phase: 3.0 },
    { x: 38.5 * TILE, y: 32.5 * TILE, phase: 0.8 },
    { x: 48.5 * TILE, y: 32.5 * TILE, phase: 1.9 },
    { x: 40.5 * TILE, y: 42.5 * TILE, phase: 2.6 },
    { x: 46.5 * TILE, y: 42.5 * TILE, phase: 3.8 }
  ];

  var hpScale = cid === "heine_siege" ? 1.35 : (cid === "giran_siege" ? 1.18 : 1.0);
  var towerMaxHp = Math.round(12000 * hpScale);
  var defenseTower = {
    id: uid(), isBoss: false, isSiegeObj: true, isFriendlyTower: true, siegeKind: "tower", immobile: true,
    name: sc.name + "・守護塔（我方）", x: 43.5 * TILE, y: 32.5 * TILE, vx: 0, vy: 0,
    radius: 44, color: "#38bdf8", hp: towerMaxHp, maxHp: towerMaxHp, flash: 0
  };

  var sx = 43.5 * TILE, sy = 36.8 * TILE;
  var vplayers = [];
  var allyDefs = [
    { name: "【我方血盟】護城劍聖", classId: "knight", dx: -95, dy: 28 },
    { name: "【我方血盟】神射箭師", classId: "elf",    dx: 95,  dy: 28 },
    { name: "【我方血盟】冰焰大法", classId: "mage",   dx: -62, dy: -26 },
    { name: "【我方血盟】聖光重騎", classId: "knight", dx: 62,  dy: -26 },
    { name: "【我方血盟】疾風巡守", classId: "elf",    dx: 0,   dy: 66 }
  ];
  for (var ai = 0; ai < allyDefs.length; ai++) {
    var ad = allyDefs[ai];
    vplayers.push({
      id: uid(), isVPlayer: true, name: ad.name, classId: ad.classId, isAlly: true, isSiegeDefender: false,
      x: sx + ad.dx, y: sy + ad.dy, vx: 0, vy: 0, hp: 1400, maxHp: 1400, atk: 58, spd: 170,
      radius: 17, atkCd: 0.4, atkDur: 0.36, walkAnim: 0, facing: Math.PI / 2, flash: 0, swingAnim: 0, level: 12
    });
  }

  return {
    floorNum: cfg.num, cfg: cfg, grid: grid, explored: explored, tileVar: tileVar,
    enemies: [], vplayers: vplayers, torches: torches, props: [], portal: null,
    spawn: { x: sx, y: sy }, defenseTower: defenseTower, castleId: cid
  };
}

function spawnDefenseInvader(waveNum, isBoss, idxInWave) {
  if (!G.floor || !G.siege || G.siege.mode !== "defense") return null;
  var cid = G.siege.castleId || "orc_siege";
  var hpScale = cid === "heine_siege" ? 1.25 : (cid === "giran_siege" ? 1.12 : 1.0);
  var pLv = G.player ? Math.max(1, G.player.level || 1) : 1;
  var pAtk = (G.player && G.player.derived) ? Math.max(30, G.player.derived.atk || 40) : 45;
  var clsPool = ["knight", "elf", "mage"];
  var cls = isBoss ? "knight" : clsPool[(idxInWave + waveNum) % 3];
  var baseHp = Math.round((160 + pAtk * 2.1 + waveNum * 45) * hpScale);
  var hp = isBoss ? Math.round(baseHp * 5.2) : baseHp;
  var atk = isBoss ? Math.round((28 + waveNum * 4) * hpScale) : Math.round((12 + waveNum * 2.2) * hpScale);
  var sx = (41.6 + ((idxInWave % 5) * 0.95) + rand(-0.35, 0.35)) * TILE;
  var sy = (48.8 + Math.floor(idxInWave % 4) * 1.15 + rand(-0.3, 0.3)) * TILE;
  var vp = {
    id: uid(),
    isVPlayer: true,
    name: isBoss ? "敵盟盟主" : "敵盟侵襲者",
    hideNameCrestOnly: true,
    clanCrest: isBoss ? 2 : ((waveNum - 1 + (idxInWave % 5)) % 5),
    classId: cls,
    isAlly: false,
    isSiegeDefender: true,
    isDefenseInvader: true,
    isDefenseBoss: !!isBoss,
    hostile: true,
    x: sx, y: sy, vx: 0, vy: 0,
    hp: hp, maxHp: hp, atk: atk,
    spd: isBoss ? 154 : (148 + (idxInWave % 3) * 8),
    radius: isBoss ? 24 : 17,
    atkCd: rand(0.25, 0.8), atkDur: 0.36,
    walkAnim: rand(0, 6), facing: -Math.PI / 2,
    flash: 0, swingAnim: 0, hitFrozen: 0, squash: 0,
    level: Math.max(8, pLv),
    chatText: "", chatTimer: 0
  };
  G.floor.vplayers.push(vp);
  return vp;
}

function enterCastleDefense(castleId) {
  if (typeof closeModalsForTransition === "function") closeModalsForTransition(); // v1.82c
  var cid = CASTLE_SIEGES[castleId] ? castleId : "orc_siege";
  var sc = CASTLE_SIEGES[cid];
  if (!G.player || !G.player.conqueredCastles || !G.player.conqueredCastles[cid]) {
    showToast("🔒 需先攻下【" + sc.name + "】成為城主，才能開啟守城戰！");
    return;
  }
  G.inVillage = false; G.inInnerHall = false;
  G.currentMapId = cid;
  G.floor = generateCastleDefenseMap(cid);
  decorateSiegeClanAllies(G.floor, true);
  G.siege = {
    active: true,
    mode: "defense",
    castleId: cid,
    timeLeft: 300,
    endsAt: Date.now() + 300000,
    maxTime: 300,
    wave: 1,
    waveCounts: DEFENSE_WAVE_COUNTS.slice(),
    waveTotal: DEFENSE_WAVE_COUNTS[0],
    waveSpawned: 0,
    waveKilled: 0,
    spawnCd: 0.15,
    bossSpawned: false,
    bossRef: null,
    bossTauntCd: 1.5,
    defenseTower: G.floor.defenseTower,
    ended: false,
    victory: false,
    totalKilled: 0
  };
  G.player.x = G.floor.spawn.x;
  G.player.y = G.floor.spawn.y;
  G.camX = G.player.x; G.camY = G.player.y;
  G.hitstop = 0; if (typeof resetInputState === "function") resetInputState();
  G.targetId = null; G.delayedShots = []; G.projectiles = []; G.effects = []; G.particles = []; G.floats = []; G.loots = []; G.corpses = []; G.afterimages = [];
  if (G.summons) {
    for (var si = 0; si < G.summons.length; si++) {
      G.summons[si].x = G.player.x + (si - 1) * 34;
      G.summons[si].y = G.player.y + 30;
    }
  }
  ensureGuardsNearPlayer(true);
  if (AudioEngine.setBgmMode) AudioEngine.setBgmMode("siege");
  AudioEngine.sfx("war_horn");

  // Spawn initial vanguard batch immediately so enemies are visible rushing in!
  for (var initI = 0; initI < 12; initI++) {
    var inv = spawnDefenseInvader(1, false, G.siege.waveSpawned);
    if (inv) {
      inv.y = (44.2 + (initI % 4) * 1.4) * TILE;
      G.siege.waveSpawned++;
    }
  }

  showToast("🛡️ " + sc.name + "【守城戰】開打！第 1/5 波 30 名敵盟大軍壓境！限時 05:00 守住守護塔！");
  broadcastMarquee("🛡️【城主守城戰】敵盟五波大軍進犯" + sc.name + "！全軍死守守護塔！", "epic");
  pushLwChat("event", "[守城戰報] 🛡️ " + sc.name + "守城戰開打！第 1/5 波（30 名敵軍）正衝過城門，限時 5 分鐘！");
  syncSiegeHud();
  syncHudNow();
  saveGame();
}
window.enterCastleDefense = enterCastleDefense;

function onDefenseInvaderKilled(vp) {
  if (!vp || !vp.isDefenseInvader || vp._defCounted) return;
  vp._defCounted = true;
  if (!G.siege || G.siege.mode !== "defense" || G.siege.ended) return;
  var s = G.siege;
  s.waveKilled++;
  s.totalKilled++;

  // Wave 5 Boss slain -> IMMEDIATE EARLY VICTORY!
  if (vp.isDefenseBoss) {
    // Clear remaining wave 5 guards dramatically
    if (G.floor && G.floor.vplayers) {
      for (var ri = G.floor.vplayers.length - 1; ri >= 0; ri--) {
        var rvp = G.floor.vplayers[ri];
        if (rvp.isDefenseInvader && rvp.id !== vp.id) {
          spawnParticles(rvp.x, rvp.y - 16, "#ffd24c", 16, 180, 0.55);
          rvp._defCounted = true;
          rvp.hp = 0;
        }
      }
    }
    endCastleDefense(true, "boss_slain");
    return;
  }

  // Wave cleared -> advance to next wave!
  if (s.waveKilled >= s.waveTotal && s.wave < 5) {
    s.wave++;
    s.waveTotal = s.waveCounts[s.wave - 1];
    s.waveSpawned = 0;
    s.waveKilled = 0;
    s.spawnCd = 0.25;
    AudioEngine.sfx("war_horn");
    G.shake = Math.max(G.shake, 8);
    if (s.wave < 5) {
      var waveLabels = ["", "先鋒", "主力大軍", "精銳突擊隊", "皇家親衛隊", "敵盟盟主決戰"];
      showToast("⚔️ 第 " + s.wave + "/5 波【" + waveLabels[s.wave] + "】" + s.waveTotal + " 名敵軍湧入城門！");
      broadcastMarquee("⚔️【守城戰報】第 " + (s.wave - 1) + " 波全殲！第 " + s.wave + "/5 波（" + s.waveTotal + " 人）大舉壓境！", "hero");
      pushLwChat("event", "[守城戰報] ⚔️ 第 " + s.wave + "/5 波來襲！共有 " + s.waveTotal + " 名敵盟戰士衝進內城！");
    } else {
      // Spawn Wave 5 immediately: 1 Enemy Clan Lord Boss + 4 Elite Guards!
      var boss = spawnDefenseInvader(5, true, 0);
      if (boss) {
        boss.x = 43.5 * TILE; boss.y = 43.2 * TILE;
        s.bossRef = boss;
        s.bossSpawned = true;
        s.waveSpawned++;
        vpSay(boss, "作弊啦！！怎麼打不下來！出來PK啊！");
      }
      for (var gi = 1; gi < 5; gi++) {
        var gd = spawnDefenseInvader(5, false, gi);
        if (gd) {
          gd.x = (41.5 + gi * 1.0) * TILE; gd.y = 44.5 * TILE;
          gd.hp = Math.round(gd.hp * 1.35); gd.maxHp = gd.hp;
          s.waveSpawned++;
          if (gi === 1) vpSay(gd, "外掛啦！作弊城主！");
        }
      }
      s.bossTauntCd = 2.6;
      showToast("👑 最終第 5/5 波！敵盟盟主親率 4 名親衛叫陣！斬殺敵盟盟主立即提前勝利！");
      broadcastMarquee("🔥【最終決戰】敵盟盟主率親衛殺到！喊話：「作弊啦！出來PK啊！」擊殺盟主立即勝利！", "epic");
      pushLwChat("drama", "[敵盟盟主] 😡 作弊啦！！怎麼打不下來！城主有種出來PK啊！");
      pushLwChat("drama", "[敵盟親衛] 🤬 外掛啦！作弊城主！兄弟們圍死他！");
    }
    syncSiegeHud();
  }
}

function endCastleDefense(victory, reason) {
  if (!G.siege || G.siege.mode !== "defense" || G.siege.ended) return;
  var s = G.siege;
  s.ended = true;
  s.victory = !!victory;
  var cid = s.castleId || "orc_siege";
  var sc = CASTLE_SIEGES[cid] || CASTLE_SIEGES.orc_siege;
  var p = G.player;

  if (victory && p) {
    p.gold += 20000;
    p.tickets = (p.tickets || 0) + 12;
    p.blessWepScrolls = (p.blessWepScrolls || 0) + 3;
    p.blessArmScrolls = (p.blessArmScrolls || 0) + 3;
    AudioEngine.sfx("siege_victory");
    G.shake = 16;
    spawnParticles(p.x, p.y - 24, "#fde047", 70, 320, 1.1);
    spawnParticles(p.x, p.y - 24, "#38bdf8", 40, 260, 0.9);
    var msg = (reason === "boss_slain")
      ? "👑 守城大捷！斬殺敵盟盟主，提前結束守城戰！（+20,000 天幣 • +12 抽獎券 • 祝福武防卷×3）"
      : "👑 守城成功！堅守 5 分鐘擊退" + sc.name + "來犯敵軍！（+20,000 天幣 • +12 抽獎券 • 祝福武防卷×3）";
    showToast(msg);
    broadcastMarquee("👑【守城大捷】城主成功守住" + sc.name + "！" + (reason === "boss_slain" ? "斬殺敵盟盟主提前獲勝！" : "5 分鐘鐵壁防線無人能破！"), "epic");
    pushLwChat("event", "[全服慶賀] " + msg);
  } else {
    AudioEngine.sfx("siege_boom");
    G.shake = 14;
    showToast("💥 " + sc.name + "守護塔遭到摧毀，守城失敗！可重整裝備後隨時再戰！");
    broadcastMarquee("💥【守城失利】" + sc.name + "守護塔倒塌！城主可重整旗鼓再次迎戰！", "hero");
    pushLwChat("system", "[守城戰報] 💥 守護塔血量歸零，守城失敗！點擊右上【🏰 攻城】可隨時重新開戰。");
  }
  syncSiegeHud();
  syncHudNow();
  saveGame();
}

function updateCastleDefense(dt) {
  if (!G.siege || G.siege.mode !== "defense" || G.siege.ended || !G.floor) return;
  var s = G.siege;

  // Countdown 5:00 red timer (v1.82c: real elapsed wall-clock time)
  if (!s.endsAt) s.endsAt = Date.now() + Math.max(0, s.timeLeft) * 1000;
  s.timeLeft = Math.max(0, (s.endsAt - Date.now()) / 1000);
  if (s.timeLeft <= 0) {
    endCastleDefense(true, "timeout");
    return;
  }

  // Guardian tower destroyed -> defeat
  if (s.defenseTower && s.defenseTower.flash > 0) s.defenseTower.flash = Math.max(0, s.defenseTower.flash - dt);
  if (s.defenseTower && s.defenseTower.hp <= 0) {
    s.defenseTower.hp = 0;
    endCastleDefense(false, "tower_destroyed");
    return;
  }

  // Count currently alive invaders on field
  var aliveInv = 0;
  for (var i = 0; i < G.floor.vplayers.length; i++) {
    if (G.floor.vplayers[i].isDefenseInvader && G.floor.vplayers[i].hp > 0) aliveInv++;
  }

  // Smoothly pour remaining enemies of current wave (up to 16 on-screen simultaneously for silky FPS)
  if (s.wave < 5 && s.waveSpawned < s.waveTotal) {
    s.spawnCd -= dt;
    if (s.spawnCd <= 0 && aliveInv < 16) {
      var batch = Math.min(3, s.waveTotal - s.waveSpawned, 16 - aliveInv);
      for (var b = 0; b < batch; b++) {
        spawnDefenseInvader(s.wave, false, s.waveSpawned);
        s.waveSpawned++;
      }
      s.spawnCd = 0.55;
    }
  }

  // Wave 5 Boss & Royal Guards rage taunts ("作弊啦" / "出來PK")
  if (s.wave === 5 && s.bossSpawned && s.bossRef && s.bossRef.hp > 0) {
    s.bossTauntCd -= dt;
    if (s.bossTauntCd <= 0) {
      s.bossTauntCd = 3.2;
      var taunt = pick(DEFENSE_BOSS_TAUNTS);
      vpSay(s.bossRef, taunt);
      pushLwChat("drama", "[敵盟盟主] 😡 " + taunt);
      // Also make one random surviving guard chime in
      for (var gi2 = 0; gi2 < G.floor.vplayers.length; gi2++) {
        var gvp = G.floor.vplayers[gi2];
        if (gvp.isDefenseInvader && !gvp.isDefenseBoss && gvp.hp > 0 && Math.random() < 0.5) {
          vpSay(gvp, pick(DEFENSE_GUARD_TAUNTS));
          break;
        }
      }
    }
  }
}

function drawClanCrest(c, x, y, crestId, isBoss) {
  c.save();
  c.translate(x, y);
  var r = isBoss ? 11 : 8.5;

  // High-contrast dark backing shield/plate so crest pops on any terrain
  c.fillStyle = "rgba(8, 6, 14, 0.92)";
  c.strokeStyle = isBoss ? "#fde047" : "#f5c954";
  c.lineWidth = isBoss ? 2.2 : 1.6;
  if (isBoss) { c.shadowColor = "#ff2e4c"; c.shadowBlur = 12; }
  c.beginPath();
  c.moveTo(-r, -r * 0.85);
  c.lineTo(r, -r * 0.85);
  c.lineTo(r, r * 0.15);
  c.lineTo(0, r * 1.05);
  c.lineTo(-r, r * 0.15);
  c.closePath();
  c.fill();
  c.stroke();
  c.shadowBlur = 0;

  var cid = crestId % 5;
  if (cid === 0) {
    // Crimson & Gold Cross Shield
    c.fillStyle = "#dc2626";
    c.fillRect(-r * 0.65, -r * 0.55, r * 1.3, r * 0.95);
    c.fillStyle = "#fde047";
    c.fillRect(-1.5, -r * 0.6, 3, r * 1.25);
    c.fillRect(-r * 0.6, -1.5, r * 1.2, 3);
  } else if (cid === 1) {
    // Red Lion Flame Emblem
    c.fillStyle = "#ef4444";
    c.beginPath(); c.arc(0, -1, r * 0.55, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fbbf24";
    c.beginPath();
    c.moveTo(0, -r * 0.62); c.lineTo(r * 0.45, 0); c.lineTo(0, r * 0.58); c.lineTo(-r * 0.45, 0);
    c.closePath(); c.fill();
  } else if (cid === 2) {
    // Black-Purple Dragon Emblem
    c.fillStyle = "#9333ea";
    c.beginPath();
    c.moveTo(-r * 0.62, -r * 0.45); c.lineTo(0, r * 0.65); c.lineTo(r * 0.62, -r * 0.45);
    c.lineTo(0, -r * 0.1); c.closePath(); c.fill();
    c.fillStyle = "#f43f5e";
    c.beginPath(); c.arc(0, -r * 0.15, r * 0.28, 0, Math.PI * 2); c.fill();
  } else if (cid === 3) {
    // Crossed Blood Swords
    c.strokeStyle = "#f87171"; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(-r * 0.55, -r * 0.5); c.lineTo(r * 0.55, r * 0.55); c.stroke();
    c.beginPath(); c.moveTo(r * 0.55, -r * 0.5); c.lineTo(-r * 0.55, r * 0.55); c.stroke();
    c.fillStyle = "#fde047";
    c.beginPath(); c.arc(0, 0, 2.5, 0, Math.PI * 2); c.fill();
  } else {
    // Violet Eagle Wings
    c.fillStyle = "#a855f7";
    c.beginPath();
    c.moveTo(-r * 0.7, -r * 0.35); c.lineTo(-r * 0.1, 0); c.lineTo(-r * 0.5, r * 0.45);
    c.lineTo(0, r * 0.15); c.lineTo(r * 0.5, r * 0.45); c.lineTo(r * 0.1, 0);
    c.lineTo(r * 0.7, -r * 0.35); c.lineTo(0, -r * 0.55); c.closePath(); c.fill();
    c.fillStyle = "#e0f2fe";
    c.beginPath(); c.arc(0, -1, 2.1, 0, Math.PI * 2); c.fill();
  }

  // Golden Crown Halo above Enemy Clan Lord Boss crest (still ZERO text name!)
  if (isBoss) {
    c.fillStyle = "#fde047";
    c.strokeStyle = "#92400e";
    c.lineWidth = 1.2;
    c.shadowColor = "#fde047";
    c.shadowBlur = 10;
    c.beginPath();
    c.moveTo(-9, -r - 2);
    c.lineTo(-10, -r - 11);
    c.lineTo(-4, -r - 6);
    c.lineTo(0, -r - 13);
    c.lineTo(4, -r - 6);
    c.lineTo(10, -r - 11);
    c.lineTo(9, -r - 2);
    c.closePath();
    c.fill();
    c.stroke();
  }
  c.restore();
}


function _unusedOldEnterOrcSiege() {
  G.inVillage = false; G.inInnerHall = false;
  G.currentMapId = "orc_siege";
  G.player.floorNum = WORLD_MAPS.orc_siege.num;
  G.floor = generateOrcSiegeMap();
  G.siege = { phase: 1, gate: G.floor._siegeGate, tower: G.floor._siegeTower, boss: null, crownClaimed: false };
  G.player.x = G.floor.spawn.x; G.player.y = G.floor.spawn.y;
  G.camX = G.player.x; G.camY = G.player.y;
  G.targetId = null; G.delayedShots = []; G.projectiles = []; G.effects = []; G.particles = []; G.floats = []; G.loots = []; G.corpses = []; G.afterimages = [];
  if (G.summons && G.player && G.player.classId === "mage") {
    for (var si0 = 0; si0 < G.summons.length; si0++) {
      var sa0 = (si0 / Math.max(1, G.summons.length)) * Math.PI * 2;
      G.summons[si0].x = G.floor.spawn.x + Math.cos(sa0) * 44;
      G.summons[si0].y = G.floor.spawn.y + Math.sin(sa0) * 34;
    }
  } else { G.summons = []; }
  AudioEngine.sfx("war_horn");
  showToast("🏰 妖堡攻城戰開打！階段 1/3：集火攻破【妖堡大城門】！");
  broadcastMarquee("🏰【妖堡攻城戰開打】我方血盟 5 名精銳已集結城外，全軍進攻妖魔城堡！", "hero");
  pushLwChat("system", "[系統公告] 🏰【妖堡攻城戰開打】全軍集結妖魔城堡！攻破城門 → 摧毀守護塔 → 奪取王冠！");
  pushLwChat("manhunt", "[公頻] 【戰神盟】全體集火妖堡城門！法師暴風雪流星雨砸下去！");
  syncSiegeHud();
  syncHudNow();
}

function syncSiegeHud() {
  var wrap = document.getElementById("siegeBarWrap");
  if (!wrap) return;
  if (!G.siege) { wrap.style.display = "none"; wrap.classList.remove("defense-mode"); return; }
  wrap.style.display = "block";
  var phEl = document.getElementById("siegePhaseText");
  var hpEl = document.getElementById("siegeObjHpText");
  var fill = document.getElementById("siegeHpFill");
  var timerEl = document.getElementById("siegeDefenseTimer");
  if (!timerEl) {
    var _sh = wrap.querySelector(".siege-head");
    if (_sh) {
      timerEl = document.createElement("span");
      timerEl.id = "siegeDefenseTimer";
      timerEl.className = "siege-def-timer";
      _sh.insertBefore(timerEl, _sh.firstChild);
    }
  }

  if (G.siege.mode === "defense") {
    if (!G.siege.ended && G.siege.endsAt) G.siege.timeLeft = Math.max(0, (G.siege.endsAt - Date.now()) / 1000);
    wrap.classList.add("defense-mode");
    var s = G.siege;
    var sc = CASTLE_SIEGES[s.castleId] || CASTLE_SIEGES.orc_siege;
    var secs = Math.max(0, Math.ceil(s.timeLeft));
    var mm = String(Math.floor(secs / 60)).padStart(2, "0");
    var ss = String(secs % 60).padStart(2, "0");
    if (timerEl) {
      timerEl.style.display = "inline-flex";
      timerEl.textContent = "⏱ 守城倒數 " + mm + ":" + ss;
      timerEl.classList.toggle("urgent", secs <= 60 && !s.ended);
    }
    var rem = Math.max(0, s.waveTotal - s.waveKilled);
    if (s.ended) {
      if (phEl) phEl.textContent = s.victory ? ("👑 " + sc.name + "守城大捷！獎勵已發放") : ("💥 " + sc.name + "守城失敗！");
    } else {
      if (phEl) phEl.textContent = "🛡️ 第 " + s.wave + "/5 波 • 剩餘敵軍 " + rem + " / " + s.waveTotal + (s.wave === 5 ? "（斬殺敵盟盟主提前勝利！）" : "");
    }
    var tw = s.defenseTower;
    if (tw) {
      var tp = clamp((tw.hp / tw.maxHp) * 100, 0, 100);
      if (hpEl) hpEl.textContent = "守護塔 " + Math.max(0, Math.round(tw.hp)) + " / " + tw.maxHp;
      if (fill) fill.style.width = tp + "%";
    }
    return;
  }

  wrap.classList.remove("defense-mode");
  if (timerEl) timerEl.style.display = "none";
  var obj = null, title = "", pct = 100;
  var scA = CASTLE_SIEGES[G.siege.castleId] || CASTLE_SIEGES.orc_siege;
  if (G.siege.crownClaimed) {
    title = "👑 攻城勝利！你已登基成為" + (scA.lordTitle || "【城主】") + "！";
    if (hpEl) hpEl.textContent = "可隨時再戰";
    pct = 100;
  } else if (G.siege.phase === 1) {
    obj = G.siege.gate;
    title = "🏰 階段 1/3：攻破" + scA.gateName;
  } else if (G.siege.phase === 2) {
    obj = G.siege.tower;
    title = "⚡ 階段 2/3：摧毀" + scA.towerName;
  } else if (G.siege.phase === 3) {
    obj = G.siege.boss;
    if (obj && obj.hp > 0) title = "☠ 階段 3/3：擊敗" + (obj.name || "城主");
    else { title = "👑 階段 3/3：拾取【" + scA.crownName + "】登基城主！"; if (hpEl) hpEl.textContent = "點擊拾取"; pct = 100; }
  }
  if (phEl) phEl.textContent = title;
  if (obj && obj.hp > 0) {
    pct = clamp((obj.hp / obj.maxHp) * 100, 0, 100);
    if (hpEl) hpEl.textContent = Math.max(0, Math.round(obj.hp)) + " / " + obj.maxHp;
  }
  if (fill) fill.style.width = pct + "%";
}

function onSiegeObjectiveKilled(e) {
  if (!G.siege || !G.floor) return;
  var cid = G.siege.castleId || "orc_siege";
  var sc = CASTLE_SIEGES[cid] || CASTLE_SIEGES.orc_siege;
  var wCfg = WORLD_MAPS[cid] || WORLD_MAPS.orc_siege;
  if (e.siegeKind === "gate" && G.siege.phase === 1) {
    G.siege.phase = 2;
    for (var gy = 44; gy <= 47; gy++) {
      for (var gx = 42; gx <= 45; gx++) G.floor.grid[gy][gx] = 0;
    }
    spawnSiegeReinforcements(cid, sc.waveP2 || 5, 36.5);
    G.shake = 18;
    AudioEngine.sfx("siege_boom");
    spawnParticles(e.x, e.y - 16, "#ff7a22", 52, 290, 0.9);
    G.effects.push({ type: "ring", x: e.x, y: e.y, r: 16, maxR: 170, color: "#ff6a22", life: 0.55, maxLife: 0.55 });
    showToast("💥 " + sc.gateName + "已被攻破！階段 2/3：摧毀【" + sc.towerName + "】！（敵軍增援湧出！）");
    broadcastMarquee("★【攻城戰報】" + sc.name + "大城門已被攻破！敵軍增援衝出迎戰！", "hero");
    pushLwChat("system", "[系統公告] ★【攻城戰報】" + sc.name + "大城門已被攻破！全軍衝進內城！");
    syncSiegeHud();
  } else if (e.siegeKind === "tower" && G.siege.phase === 2) {
    G.siege.phase = 3;
    spawnSiegeReinforcements(cid, sc.waveP3 || 5, 29.5);
    G.shake = 16;
    AudioEngine.sfx("siege_boom");
    spawnParticles(e.x, e.y - 30, "#38bdf8", 55, 280, 0.9);
    G.effects.push({ type: "ring", x: e.x, y: e.y, r: 14, maxR: 180, color: "#38bdf8", life: 0.55, maxLife: 0.55 });
    var bCfg = wCfg.boss;
    var boss = {
      id: uid(), isBoss: true, isSiegeBoss: true, tier: "boss", name: bCfg.name, title: bCfg.title, style: bCfg.style,
      x: 43.5 * TILE, y: 28.5 * TILE, vx: 0, vy: 0, radius: bCfg.radius, color: bCfg.color,
      hp: bCfg.hp, maxHp: bCfg.hp, atk: bCfg.atk, spd: bCfg.spd,
      xp: 900, gold: 3200, ranged: false, atkCd: 0.6, specCd: 2.0, flash: 0, stun: 0, slow: 0, telegraph: null, facing: Math.PI / 2
    };
    G.floor.enemies.push(boss);
    G.siege.boss = boss;
    showToast("⚡ " + sc.towerName + "倒塌！階段 3/3：擊敗【" + bCfg.name + "】奪取【" + sc.crownName + "】！");
    broadcastMarquee("★【攻城戰報】" + sc.name + "守護塔倒塌！" + bCfg.name + "親自出戰！", "hero");
    pushLwChat("system", "[系統公告] ★【攻城戰報】" + sc.name + "守護塔已倒塌！" + bCfg.name + "親自出戰！");
    syncSiegeHud();
  } else if (e.isSiegeBoss && G.siege.phase === 3) {
    G.shake = 14;
    AudioEngine.sfx("legendary");
    G.loots.push({ id: uid(), kind: "crown", data: cid, x: e.x, y: e.y, bob: 0 });
    showToast("👑 擊敗城主！快拾取閃耀金光的【" + sc.crownName + "】登基城主並解鎖專屬守衛！");
    broadcastMarquee("★【攻城戰報】" + sc.name + "城主已伏誅！【👑 " + sc.crownName + "】掉落於內城廣場！", "hero");
    pushLwChat("system", "[系統公告] 👑 快拾取【👑 " + sc.crownName + "】登基城主並解鎖城主專屬守衛！");
    syncSiegeHud();
  }
}

function claimCastleCrown(castleId) {
  var p = G.player;
  if (!p) return;
  var cid = (castleId && CASTLE_SIEGES[castleId]) ? castleId : ((G.siege && G.siege.castleId) || "orc_siege");
  var sc = CASTLE_SIEGES[cid];
  var gInfo = CASTLE_GUARDS[sc.guardKey];
  if (G.siege) G.siege.crownClaimed = true;
  if (!p.conqueredCastles) p.conqueredCastles = {};
  p.conqueredCastles[cid] = true;
  p.gold += sc.taxGold;
  p.tickets += sc.taxTickets;
  p.blessWepScrolls += 2;
  p.blessArmScrolls += 2;
  p.castleLordTitle = sc.lordTitle;
  p.peerlessUnlocked = true;
  if (!p.activeTitle) p.activeTitle = "castle";
  AudioEngine.sfx("siege_victory");
  G.effects.push({ type: "pillar", x: p.x, y: p.y, color: "#fde047", life: 1.8, maxLife: 1.8 });
  spawnParticles(p.x, p.y - 30, "#fde047", 65, 260, 1.1);
  addFloat(p.x, p.y - 120, "👑 登基" + sc.lordTitle + "！解鎖【" + gInfo.name + "】", "#fde047", 19, true);
  showToast("👑 奪取【" + sc.crownName + "】！+" + sc.taxGold.toLocaleString() + "天幣、+" + sc.taxTickets + "券，解鎖守衛【" + gInfo.name + "】！");
  broadcastMarquee("★【全服攻城捷報】" + peerlessPrefix() + "玩家奪取【👑 " + sc.crownName + "】登基" + sc.lordTitle + "！解鎖【" + gInfo.name + "】！", "epic");
  pushLwChat("system", "[系統公告] ★【全服攻城捷報】" + peerlessPrefix() + "玩家攻下" + sc.name + "登基" + sc.lordTitle + "！解鎖專屬守衛【" + gInfo.name + "】！");
  selectCastleGuard(sc.guardKey);
  syncSiegeHud();
  syncHudNow();
  saveGame();
}

function claimOrcCrown() {
  claimCastleCrown((G.siege && G.siege.castleId) || "orc_siege");
}

function _unusedOldClaimOrcCrown() {
  var p = G.player;
  if (!p) return;
  if (G.siege) G.siege.crownClaimed = true;
  p.gold += 15000;
  p.tickets += 10;
  p.blessWepScrolls += 2;
  p.blessArmScrolls += 2;
  p.castleLordTitle = "👑 [妖堡城主]";
  p.peerlessUnlocked = true;
  if (p.showPeerlessTitle === undefined) p.showPeerlessTitle = true;
  AudioEngine.sfx("siege_victory");
  G.effects.push({ type: "pillar", x: p.x, y: p.y, color: "#fde047", life: 1.8, maxLife: 1.8 });
  spawnParticles(p.x, p.y - 30, "#fde047", 65, 260, 1.1);
  addFloat(p.x, p.y - 120, "👑 登基【妖堡城主】！+15000天幣 +10抽獎券", "#fde047", 19, true);
  showToast("👑 恭喜奪取【妖堡王冠】！獲得城稅：+15,000天幣、10張抽獎券、祝福武防卷×2！");
  broadcastMarquee("★【全服攻城捷報】" + peerlessPrefix() + "玩家成功奪取【👑 妖堡王冠】，登基成為新任【妖堡城主】！", "hero");
  pushLwChat("system", "[系統公告] ★【全服攻城捷報】玩家成功奪取【👑 妖堡王冠】，登基成為新任【妖堡城主】！");
  syncSiegeHud();
  syncHudNow();
  saveGame();
}

function drawSiegeStructure(c, e) {
  c.save();
  var hpRatio = Math.max(0, e.hp / e.maxHp);
  if (e.siegeKind === "gate") {
    var gw = 192, gh = 78;
    c.fillStyle = "rgba(0,0,0,0.5)";
    c.beginPath(); c.ellipse(e.x, e.y + 16, gw * 0.54, 16, 0, 0, Math.PI * 2); c.fill();
    var gg = c.createLinearGradient(e.x - gw / 2, e.y - gh, e.x + gw / 2, e.y + 10);
    gg.addColorStop(0, e.flash > 0 ? "#fff2cc" : "#6b3e1e");
    gg.addColorStop(0.5, e.flash > 0 ? "#ffd27a" : "#4a2810");
    gg.addColorStop(1, "#2b1608");
    c.fillStyle = gg;
    c.fillRect(e.x - gw / 2, e.y - gh, gw, gh + 10);
    c.strokeStyle = "#d4a64a"; c.lineWidth = 3;
    c.strokeRect(e.x - gw / 2, e.y - gh, gw, gh + 10);
    c.strokeStyle = "#1c0e06"; c.lineWidth = 2;
    for (var px = -gw / 2 + 24; px < gw / 2; px += 24) {
      c.beginPath(); c.moveTo(e.x + px, e.y - gh); c.lineTo(e.x + px, e.y + 10); c.stroke();
    }
    c.fillStyle = "#52525b";
    c.fillRect(e.x - gw / 2, e.y - gh + 16, gw, 10);
    c.fillRect(e.x - gw / 2, e.y - 24, gw, 10);
    if (hpRatio < 0.7) {
      c.strokeStyle = "#ff6a22"; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(e.x - 28, e.y - gh + 8); c.lineTo(e.x - 6, e.y - 36); c.lineTo(e.x + 18, e.y - 6); c.stroke();
    }
    var bw = 148, by = e.y - gh - 20;
    c.fillStyle = "rgba(0,0,0,0.88)"; c.fillRect(e.x - bw / 2 - 2, by - 2, bw + 4, 12);
    c.strokeStyle = "#fbbf24"; c.lineWidth = 1.5; c.strokeRect(e.x - bw / 2 - 2, by - 2, bw + 4, 12);
    c.fillStyle = "#f59e0b"; c.fillRect(e.x - bw / 2, by, bw * hpRatio, 8);
    c.font = "900 13px sans-serif"; c.textAlign = "center";
    c.strokeStyle = "#000"; c.lineWidth = 3.5;
    c.strokeText(e.name + " (" + Math.round(e.hp) + "/" + e.maxHp + ")", e.x, by - 6);
    c.fillStyle = "#fde047";
    c.fillText(e.name + " (" + Math.round(e.hp) + "/" + e.maxHp + ")", e.x, by - 6);
  } else {
    var pulse = 1 + Math.sin(G.time * 4.5) * 0.1;
    var rg = c.createRadialGradient(e.x, e.y - 64, 6, e.x, e.y - 64, 96 * pulse);
    rg.addColorStop(0, "rgba(125, 211, 252, 0.72)");
    rg.addColorStop(0.5, "rgba(56, 189, 248, 0.28)");
    rg.addColorStop(1, "rgba(56, 189, 248, 0)");
    c.fillStyle = rg; c.beginPath(); c.arc(e.x, e.y - 64, 96 * pulse, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#38bdf8"; c.lineWidth = 2.6;
    c.beginPath(); c.ellipse(e.x, e.y + 12, 46, 18, 0, 0, Math.PI * 2); c.stroke();
    c.fillStyle = e.flash > 0 ? "#ffffff" : "#334155";
    c.strokeStyle = "#94a3b8"; c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(e.x - 28, e.y + 12); c.lineTo(e.x - 18, e.y - 88); c.lineTo(e.x, e.y - 116);
    c.lineTo(e.x + 18, e.y - 88); c.lineTo(e.x + 28, e.y + 12); c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = "#7dd3fc"; c.shadowColor = "#38bdf8"; c.shadowBlur = 18;
    c.beginPath(); c.moveTo(e.x, e.y - 110); c.lineTo(e.x + 13, e.y - 78); c.lineTo(e.x, e.y - 46); c.lineTo(e.x - 13, e.y - 78); c.closePath(); c.fill();
    c.shadowBlur = 0;
    var tbw = 134, tby = e.y - 134;
    c.fillStyle = "rgba(0,0,0,0.88)"; c.fillRect(e.x - tbw / 2 - 2, tby - 2, tbw + 4, 11);
    c.strokeStyle = "#38bdf8"; c.lineWidth = 1.4; c.strokeRect(e.x - tbw / 2 - 2, tby - 2, tbw + 4, 11);
    c.fillStyle = "#38bdf8"; c.fillRect(e.x - tbw / 2, tby, tbw * hpRatio, 7);
    c.font = "900 13px sans-serif"; c.textAlign = "center";
    c.strokeStyle = "#000"; c.lineWidth = 3.5;
    c.strokeText(e.name + " (" + Math.round(e.hp) + "/" + e.maxHp + ")", e.x, tby - 6);
    c.fillStyle = "#bae6fd";
    c.fillText(e.name + " (" + Math.round(e.hp) + "/" + e.maxHp + ")", e.x, tby - 6);
  }
  c.restore();
}

function enterFloor(floorNum) {
  if (typeof closeModalsForTransition === "function") closeModalsForTransition(); // v1.82c
  G.inVillage = false; G.inInnerHall = false;
  G.siege = null;
  if (AudioEngine.setBgmMode) AudioEngine.setBgmMode("normal");
  G.currentMapId = "floor_" + floorNum;
  var _sb = document.getElementById("siegeBarWrap"); if (_sb) _sb.style.display = "none";
  G.player.floorNum = floorNum;
  G.hitstop = 0; if (typeof resetInputState === "function") resetInputState();
  G.floor = generateDungeon(floorNum);
  G.player.x = G.floor.spawn.x; G.player.y = G.floor.spawn.y;
  G.camX = G.player.x; G.camY = G.player.y;
  G.targetId = null; G.delayedShots = []; G.projectiles = []; G.effects = []; G.particles = []; G.floats = []; G.loots = []; G.corpses = []; G.afterimages = [];
  if (G.summons && G.player && G.player.classId === "mage") {
    for (var si0 = 0; si0 < G.summons.length; si0++) {
      var sa0 = (si0 / Math.max(1, G.summons.length)) * Math.PI * 2;
      G.summons[si0].x = G.floor.spawn.x + Math.cos(sa0) * 44;
      G.summons[si0].y = G.floor.spawn.y + Math.sin(sa0) * 34;
    }
  } else { G.summons = []; }
  revealFog(G.player.x, G.player.y);
  showToast("進入第 " + floorNum + " 層 — " + G.floor.cfg.name);
  syncHudNow();
  saveGame();
}

function isWallAt(wx, wy) {
  var tx = Math.floor(wx / TILE), ty = Math.floor(wy / TILE);
  if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
  return G.floor.grid[ty][tx] === 1;
}

function moveWithCollision(ent, dx, dy) {
  var r = ent.radius || 14;
  var nx = ent.x + dx;
  if (!isWallAt(nx - r, ent.y - r) && !isWallAt(nx + r, ent.y - r) && !isWallAt(nx - r, ent.y + r) && !isWallAt(nx + r, ent.y + r)) ent.x = nx;
  var ny = ent.y + dy;
  if (!isWallAt(ent.x - r, ny - r) && !isWallAt(ent.x + r, ny - r) && !isWallAt(ent.x - r, ny + r) && !isWallAt(ent.x + r, ny + r)) ent.y = ny;
}

function revealFog(wx, wy) {
  var cx = Math.floor(wx / TILE), cy = Math.floor(wy / TILE), rad = 10;
  for (var dy = -rad; dy <= rad; dy++) {
    for (var dx = -rad; dx <= rad; dx++) {
      if (dx * dx + dy * dy > rad * rad) continue;
      var tx = cx + dx, ty = cy + dy;
      if (tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H) G.floor.explored[ty][tx] = 1;
    }
  }
}

function spawnParticles(x, y, color, count, speed, life) {
  for (var i = 0; i < count; i++) {
    var a = rand(0, Math.PI * 2), sp = rand(speed * 0.3, speed);
    G.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rand(2, 4.5), color: color, life: life * rand(0.6, 1.15), maxLife: life });
  }
}

function addFloat(x, y, text, color, size, isCrit) {
  G.floats.push({
    x: x + rand(-14, 14), y: y,
    vx: rand(-48, 48), vy: isCrit ? rand(-155, -130) : rand(-118, -92),
    text: text, color: color || "#fff", size: size || 14, isCrit: !!isCrit,
    life: isCrit ? 1.05 : 0.85, maxLife: isCrit ? 1.05 : 0.85
  });
}


/* ========== v13: AI VIRTUAL PLAYERS + FORCED PK + GOD-WEAPON VFX ========== */

/* ========== v14.1: VIRTUAL PLAYER KILL-STEAL / CROWDING TRASH TALK ========== */
var VP_TRASH_LINES = ["搶屁喔 嫩B", "不要貼怪啦 欠殺", "看屁阿 閃開", "怪很少還一直搶", "白目喔", "PK阿"];
var VP_PK_LINES = ["敢開紅？欠殺喔！", "找死是不是？", "開紅就別想走！"];


var FUNNY_VP_IDS = ["軟今天", "烤秋琴", "咖哩涼", "夏夕夏景", "靈刀武西郎", "苗栗小五郎", "火雞味鍋巴", "阿魯巴的內褲", "思克巴的奶罩", "含笑半步癲", "奪命香雞腿", "一賣裝專用", "V掛網機V", "我要打十個", "謝謝你9527", "可是瑞凡", "常威打來福", "老爺我還要", "猛騎D乳頭"];

/* ========== v14.3: LINEAGE WORLD / TRADE CHAT BOX ========== */
var LW_CHAT_POOL = [
  { ch: "world", text: "[公頻] 亞丁劍聖：地監3樓缺法師補血++" },
  { ch: "world", text: "[公頻] 風語妖精：打首領缺坦 紅變紫變來" },
  { ch: "world", text: "[公頻] 暗影魔導：有人要一起掛說話之島嗎？" },
  { ch: "world", text: "[公頻] 黑騎霸主：說話之島2樓團練缺妖精三重矢++" },
  { ch: "trade", text: "[交易] 亞丁富商：賣 +7 瑟魯基之劍 密我報價" },
  { ch: "trade", text: "[交易] 魔導小美：高價收 召喚控制戒指！" },
  { ch: "trade", text: "[交易] 誠信幣商：大量收天幣／武防卷 意者密" },
  { ch: "trade", text: "[交易] 烈焰騎士：賣 祝福武卷 意者直密" },
  { ch: "trade", text: "[交易] 精靈商會：收 沙哈之弓／惡夢長弓 帶價密" },
  { ch: "drama", text: "[公頻] 銀箭獵手：誰在2樓搶我怪？出來PK阿" },
  { ch: "drama", text: "[公頻] 烈火狂戰：白目喔 自己打太慢 怕了吧" },
  { ch: "drama", text: "[公頻] 冰霜大法：怪很少還一直搶，再搶就PK阿" },
  { ch: "ad", text: "[官方廣告] 💰【快速變強捷徑】打怪太慢？點右上「商城 → 模擬儲值 NT$100,000」免花真錢秒領神豪幣，直購 +12 七彩神武、+9 神裝，立刻成為【台幣戰士】碾壓全服！" },
  { ch: "ad", text: "[官方廣告] 🔥【限時抽卡】神話紅變・紫變機率限時 UP！抽越多賺越多，下一個歐皇就是你！" },
  { ch: "system", text: "[系統公告] ★ 恭喜【亞丁課長】在商城抽抽樂獲得【神話】紫變・屠龍者！" },
  { ch: "system", text: "[系統公告] ★ 恭喜【戰神阿豪】成功將【+11 烈炎劍】強化突破！" },
  { ch: "system", text: "[系統公告] ⚠️ 系統提醒：紅名玩家將遭亞丁討伐隊追殺，請多打怪累積正義值漂白！" },
  { ch: "event", text: "[活動公告] 🎁【週末狂歡活動】說話之島地監掉寶率 UP！擊殺首領必掉商城抽獎券與祝福卷軸！" },
  { ch: "event", text: "[活動公告] ⚔️【血盟攻城預告】本週日晚上 20:00 奇岩城攻城戰開打，快號召盟友組隊備戰！" },
  /* v19 funny virtual player chat */
  { ch: "world", text: "[公頻] 軟今天：地監3樓缺法師補血++" },
  { ch: "trade", text: "[交易] 軟今天：高價收 召喚控制戒指！" },
  { ch: "trade", text: "[交易] 烤秋琴：高價收 召喚控制戒指！" },
  { ch: "world", text: "[公頻] 烤秋琴：2樓團練缺妖精三重矢++" },
  { ch: "world", text: "[公頻] 咖哩涼：有人要一起掛說話之島嗎？" },
  { ch: "trade", text: "[交易] 咖哩涼：賣 祝福武卷 意者直密" },
  { ch: "trade", text: "[交易] 夏夕夏景：賣 祝福武卷 意者直密" },
  { ch: "world", text: "[公頻] 夏夕夏景：怪很少還一直搶，再搶就PK阿" },
  { ch: "world", text: "[公頻] 靈刀武西郎：誰在2樓搶我怪？出來PK阿" },
  { ch: "trade", text: "[交易] 靈刀武西郎：收購 +6 以上武器 價錢好談" },
  { ch: "trade", text: "[交易] 苗栗小五郎：收購 +6 以上武器 價錢好談" },
  { ch: "world", text: "[公頻] 苗栗小五郎：打首領缺坦 紅變紫變來" },
  { ch: "world", text: "[公頻] 火雞味鍋巴：地監3樓缺法師補血++" },
  { ch: "trade", text: "[交易] 火雞味鍋巴：高價收 召喚控制戒指！" },
  { ch: "trade", text: "[交易] 阿魯巴的內褲：高價收 召喚控制戒指！" },
  { ch: "world", text: "[公頻] 阿魯巴的內褲：2樓團練缺妖精三重矢++" },
  { ch: "world", text: "[公頻] 思克巴的奶罩：有人要一起掛說話之島嗎？" },
  { ch: "trade", text: "[交易] 思克巴的奶罩：賣 祝福武卷 意者直密" },
  { ch: "trade", text: "[交易] 含笑半步癲：賣 祝福武卷 意者直密" },
  { ch: "world", text: "[公頻] 含笑半步癲：怪很少還一直搶，再搶就PK阿" },
  { ch: "world", text: "[公頻] 奪命香雞腿：誰在2樓搶我怪？出來PK阿" },
  { ch: "trade", text: "[交易] 奪命香雞腿：收購 +6 以上武器 價錢好談" },
  { ch: "trade", text: "[交易] 一賣裝專用：收購 +6 以上武器 價錢好談" },
  { ch: "world", text: "[公頻] 一賣裝專用：打首領缺坦 紅變紫變來" },
  { ch: "world", text: "[公頻] V掛網機V：地監3樓缺法師補血++" },
  { ch: "trade", text: "[交易] V掛網機V：高價收 召喚控制戒指！" },
  { ch: "trade", text: "[交易] 我要打十個：高價收 召喚控制戒指！" },
  { ch: "world", text: "[公頻] 我要打十個：2樓團練缺妖精三重矢++" },
  { ch: "world", text: "[公頻] 謝謝你9527：有人要一起掛說話之島嗎？" },
  { ch: "trade", text: "[交易] 謝謝你9527：賣 祝福武卷 意者直密" },
  { ch: "trade", text: "[交易] 可是瑞凡：賣 祝福武卷 意者直密" },
  { ch: "world", text: "[公頻] 可是瑞凡：怪很少還一直搶，再搶就PK阿" },
  { ch: "world", text: "[公頻] 常威打來福：誰在2樓搶我怪？出來PK阿" },
  { ch: "trade", text: "[交易] 常威打來福：收購 +6 以上武器 價錢好談" },
  { ch: "trade", text: "[交易] 老爺我還要：收購 +6 以上武器 價錢好談" },
  { ch: "world", text: "[公頻] 老爺我還要：打首領缺坦 紅變紫變來" },
  { ch: "world", text: "[公頻] 猛騎D乳頭：地監3樓缺法師補血++" },
  { ch: "trade", text: "[交易] 猛騎D乳頭：高價收 召喚控制戒指！" }
];

function pushLwChat(ch, text) {
  if (!G.lwChat) G.lwChat = [];
  G.lwChat.push({ ch: ch, text: text });
  if (G.lwChat.length > 40) G.lwChat.shift();
  renderLwChat();
}

function renderLwChat() {
  var list = document.getElementById("lwChatList");
  if (!list) return;
  var filter = G.lwChatFilter || "all";
  clearEl(list);
  var msgs = (G.lwChat || []).filter(function(m) {
    if (filter === "all") return true;
    if (filter === "world") return m.ch === "world" || m.ch === "drama" || m.ch === "ad" || m.ch === "system" || m.ch === "event" || m.ch === "manhunt";
    return m.ch === filter;
  });
  msgs = msgs.slice(-5);
  for (var i = 0; i < msgs.length; i++) {
    var m = msgs[i];
    var row = mkEl("div", "lw-chat-line ch-" + m.ch);
    var tagMatch = /^(\[[^\]]+\])\s*(.*)$/.exec(m.text || "");
    if (tagMatch) {
      row.appendChild(mkEl("span", "lw-chat-tag", tagMatch[1] + " "));
      row.appendChild(mkEl("span", "", tagMatch[2]));
    } else {
      row.textContent = m.text;
    }
    list.appendChild(row);
  }
  var tabs = ["all", "world", "trade"];
  for (var t = 0; t < tabs.length; t++) {
    var b = document.getElementById("lwChatTab_" + tabs[t]);
    if (b) { if (tabs[t] === filter) b.classList.add("active"); else b.classList.remove("active"); }
  }
}

function setLwChatFilter(f) {
  G.lwChatFilter = f;
  renderLwChat();
}

function toggleLwChatCollapse() {
  G.lwChatCollapsed = !G.lwChatCollapsed;
  var box = document.getElementById("lwChatBox");
  var btn = document.getElementById("lwChatCollapse");
  if (box) { if (G.lwChatCollapsed) box.classList.add("collapsed"); else box.classList.remove("collapsed"); }
  if (btn) btn.textContent = G.lwChatCollapsed ? "展開" : "收合";
}

function updateLwChat(dt) {
  if (G.mode !== "play") return;
  if (!G.lwChat) {
    G.lwChat = []; G.lwChatTimer = 1.2;
    G.lwChat.push({ ch: "event", text: "[活動公告] 🎁【週末狂歡活動】說話之島地監掉寶率 UP！擊殺首領必掉商城抽獎券與祝福卷軸！" });
    G.lwChat.push({ ch: "ad", text: "[官方廣告] 💎【官方抽抽樂】100抽必出 +11 祝福瑟魯基之劍／+11 烈炎劍！馬上點擊右上「商城」試手氣！" });
    renderLwChat();
  }
  G.lwChatTimer = (G.lwChatTimer || 0) - dt;
  if (G.lwChatTimer <= 0) {
    G.lwChatTimer = rand(4, 7);
    var m = pick(LW_CHAT_POOL);
    pushLwChat(m.ch, m.text);
  }
}

function vpSay(vp, text) {
  if (!vp || vp.hp <= 0) return false;
  if ((vp.chatCd || 0) > G.time) return false;
  vp.chatText = text;
  vp.chatTimer = 3.2;
  vp.chatCd = G.time + rand(4.5, 6.0);
  showToast("💬 " + vp.name + "：" + text);
  pushLwChat("drama", "[公頻] " + vp.name + "：" + text + "！");
  return true;
}

function vpComplainSteal(mob, reason) {
  if (!mob || !G.floor || !G.floor.vplayers) return;
  var owner = null;
  if (mob.lastVpId && (G.time - (mob.lastVpAt || -99)) < 6.0) {
    for (var i = 0; i < G.floor.vplayers.length; i++) {
      var vp = G.floor.vplayers[i];
      if (vp.id === mob.lastVpId && vp.hp > 0 && !vp.hostile) { owner = vp; break; }
    }
  }
  if (!owner) {
    // Virtual player currently targeting / standing next to this monster
    var bestD = 150;
    for (var j = 0; j < G.floor.vplayers.length; j++) {
      var v2 = G.floor.vplayers[j];
      if (v2.hp <= 0 || v2.hostile) continue;
      var d = dist(v2.x, v2.y, mob.x, mob.y);
      if (d < bestD) { bestD = d; owner = v2; }
    }
  }
  if (!owner) return;
  var line = pick(VP_TRASH_LINES);
  vpSay(owner, line);
}


/* ========== v15: ALIGNMENT (-32723 ~ +32723) + RED-NAME BOUNTY MANHUNT ========== */
var ALIGN_MIN = -32723, ALIGN_MAX = 32723;

function clampAlignment(v) {
  v = Math.round(v || 0);
  return Math.max(ALIGN_MIN, Math.min(ALIGN_MAX, v));
}

function alignmentLabel(a) {
  a = a || 0;
  if (a > 0) return "正義 +" + a;
  if (a < 0) return "邪惡 " + a;
  return "中立 0";
}

function alignmentColor(a) {
  a = a || 0;
  if (a > 0) {
    var t = Math.min(1, a / ALIGN_MAX);
    var r = Math.round(96 + (37 - 96) * t), g = Math.round(165 + (99 - 165) * t), b = Math.round(250 + (235 - 250) * t);
    return "rgb(" + r + "," + g + "," + b + ")";
  }
  if (a < 0) {
    var t2 = Math.min(1, -a / 32723);
    var r2 = Math.round(248 + (220 - 248) * t2), g2 = Math.round(113 + (38 - 113) * t2), b2 = Math.round(113 + (38 - 113) * t2);
    return "rgb(" + r2 + "," + g2 + "," + b2 + ")";
  }
  return "#f8fafc";
}

function isBountyTarget(vp) {
  return !!(vp && vp.isBountyHunter && vp.hostile && vp.hp > 0);
}

function canHitVirtualPlayer(vp) {
  if (!vp || vp.hp <= 0 || vp.isAlly) return false;
  if (vp.isSiegeDefender) return true;
  if (G.pkMode) return true;
  return isBountyTarget(vp);
}

function activeBountyCount() {
  if (!G.floor || !G.floor.vplayers) return 0;
  var n = 0;
  for (var i = 0; i < G.floor.vplayers.length; i++) if (isBountyTarget(G.floor.vplayers[i])) n++;
  return n;
}

function changeAlignment(delta, reason) {
  var p = G.player;
  if (!p) return;
  var before = p.alignment || 0;
  p.alignment = clampAlignment(before + delta);
  if (delta > 0) addFloat(p.x - 10, p.y - 96, "+正義 " + delta, "#7db4ff", 12);
  else if (delta < 0) addFloat(p.x - 10, p.y - 96, "邪惡 " + delta, "#ff5a66", 13, true);
  if (before >= 0 && p.alignment < 0) startManhunt();
  if (before < 0 && p.alignment >= 0) bleachAlignment();
  syncHudNow();
}

function findWalkableNear(cx, cy, minR, maxR) {
  for (var t = 0; t < 28; t++) {
    var a = rand(0, Math.PI * 2), r = rand(minR, maxR);
    var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8;
    if (!isWallAt(x, y) && !isWallAt(x + 16, y) && !isWallAt(x - 16, y)) return { x: x, y: y };
  }
  return { x: cx + 80, y: cy };
}

function spawnBountySquad() {
  var p = G.player;
  if (!p || !G.floor || G.inVillage) return 0;
  if (!G.floor.vplayers) G.floor.vplayers = [];
  var evil = -(p.alignment || 0);
  var n = evil >= 12000 ? randInt(5, 6) : (evil >= 6000 ? randInt(4, 5) : randInt(2, 4));
  n = Math.max(2, Math.min(6, n));
  var classes = ["knight", "elf", "mage"];
  var names = ["【亞丁討伐隊】正義騎士", "【亞丁討伐隊】制裁妖精", "【亞丁討伐隊】審判法師", "【光明盟】討伐劍士", "【聖殿】驅邪射手", "【裁決所】紅名剋星"].concat(FUNNY_VP_IDS);
  var bountyUsed = {};
  for (var i = 0; i < n; i++) {
    var pos = findWalkableNear(p.x, p.y, 300, 430);
    var bName = names[randInt(0, names.length - 1)];
    for (var bt = 0; bt < 8 && bountyUsed[bName]; bt++) bName = names[randInt(0, names.length - 1)];
    bountyUsed[bName] = true;
    var tpl = { name: bName, clan: "亞丁討伐隊", classId: classes[i % 3] };
    var vp = makeVirtualPlayer(tpl, pos.x, pos.y, p.floorNum || 1);
    vp.isBountyHunter = true;
    vp.hostile = true;
    vp.hp = vp.maxHp = Math.round(vp.maxHp * 0.85);
    vp.chatCd = 0;
    vpSay(vp, pick(["紅名受死！", "組隊殺紅人！", "亂殺人還敢跑？", "看你往哪逃！"]));
    G.floor.vplayers.push(vp);
  }
  G.bountyRespawnCd = 0;
  return n;
}

function startManhunt() {
  var p = G.player;
  if (!p || (p.alignment || 0) >= 0) return;
  if (activeBountyCount() > 0) return;
  var n = spawnBountySquad();
  if (n <= 0) n = 3;
  var fl = p.floorNum || 1;
  var mhA = pick(FUNNY_VP_IDS), mhB = pick(FUNNY_VP_IDS), mhC = pick(FUNNY_VP_IDS);
  G.manhuntQueue = [
    { t: 0.2, text: "[公頻] " + mhA + "：第" + fl + "層有紅名亂殺人！大家組隊一起圍毆他！" },
    { t: 1.4, text: "[公頻] " + mhB + "：++ 馬上過去殺紅人！" },
    { t: 2.6, text: "[公頻] " + mhC + "：紅名別跑，我們 " + n + " 個人來圍你了！" }
  ];
  showToast("⚔️ 你已成為紅名！亞丁討伐隊正在公頻組隊追殺你！");
}

function bleachAlignment() {
  var p = G.player;
  if (p) p.forcedRed = false;
  if (G.floor && G.floor.vplayers) {
    for (var i = 0; i < G.floor.vplayers.length; i++) {
      var vp = G.floor.vplayers[i];
      if (vp.isBountyHunter) {
        vp.hostile = false;
        vp.isBountyHunter = false;
        vp.chatCd = 0;
        vpSay(vp, "洗白了，撤隊！");
      }
    }
  }
  G.manhuntQueue = [];
  G.bountyRespawnCd = 0;
  showToast("✨ 已成功漂白重回正義！討伐玩家解除對你的仇恨！");
  pushLwChat("system", "[系統公告] ✨ 已成功漂白重回正義！討伐玩家解除對你的仇恨！");
}

function updateManhunt(dt) {
  var p = G.player;
  if (!p) return;
  if (G.manhuntQueue && G.manhuntQueue.length) {
    for (var i = G.manhuntQueue.length - 1; i >= 0; i--) {
      G.manhuntQueue[i].t -= dt;
      if (G.manhuntQueue[i].t <= 0) {
        pushLwChat("manhunt", G.manhuntQueue[i].text);
        G.manhuntQueue.splice(i, 1);
      }
    }
  }
  if ((p.alignment || 0) < 0 && !G.inVillage && G.floor && activeBountyCount() === 0) {
    G.bountyRespawnCd = (G.bountyRespawnCd || 25) - dt;
    if (G.bountyRespawnCd <= 0) {
      spawnBountySquad();
      pushLwChat("manhunt", "[公頻] 【戰神盟】亞丁劍聖：紅名還在第" + (p.floorNum || 1) + "層！討伐隊再次集結！");
      G.bountyRespawnCd = 25;
    }
  }
}

function syncPkButtons() {
  var ids = ["touchPkBtn", "topPkBtn"];
  for (var i = 0; i < ids.length; i++) {
    var btn = document.getElementById(ids[i]);
    if (!btn) continue;
    if (G.pkMode) { btn.classList.add("pk-on"); btn.textContent = "⚔️ PK:開"; }
    else { btn.classList.remove("pk-on"); btn.textContent = "🛡️ 和平"; }
  }
  var cyc = document.getElementById("btnCyclePkPlayer");
  if (cyc) cyc.style.display = G.pkMode ? "inline-block" : "none";
  var cyc2 = document.getElementById("touchCyclePkBtn");
  if (cyc2) cyc2.style.display = G.pkMode ? "flex" : "none";
}

function aliveVirtualPlayersSorted() {
  var p = G.player, list = [];
  if (!G.floor || !G.floor.vplayers || !p) return list;
  for (var i = 0; i < G.floor.vplayers.length; i++) {
    var vp = G.floor.vplayers[i];
    if (vp.hp > 0) list.push(vp);
  }
  list.sort(function(a, b) {
    if (!!b.hostile !== !!a.hostile) return b.hostile ? 1 : -1;
    return dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y);
  });
  return list;
}

function lockVirtualPlayer(vp, announce) {
  if (!vp) return null;
  G.targetId = vp.id;
  G.effects.push({ type: "ring", x: vp.x, y: vp.y + 14, r: 52, maxR: 26, color: "#ff2244", life: 0.42, maxLife: 0.42 });
  if (announce) showToast("🎯 已鎖定敵對玩家：" + vp.name);
  syncHudNow();
  return vp;
}

function cyclePkPlayer() {
  if (!G.player || G.mode !== "play") return null;
  if (!G.pkMode) togglePkMode(true);
  if (!G.pkMode) return null;
  var list = aliveVirtualPlayersSorted();
  if (list.length === 0) { showToast("目前地圖上沒有其他玩家"); return null; }
  var idx = -1;
  for (var i = 0; i < list.length; i++) if (list[i].id === G.targetId) { idx = i; break; }
  var next = idx === -1 ? list[0] : list[(idx + 1) % list.length];
  AudioEngine.sfx("coin");
  return lockVirtualPlayer(next, true);
}

function togglePkMode(forceVal) {
  G.pkMode = (typeof forceVal === "boolean") ? forceVal : !G.pkMode;
  AudioEngine.sfx(G.pkMode ? "warcry" : "coin");
  syncPkButtons();
  if (G.pkMode) {
    var list = aliveVirtualPlayersSorted();
    if (list.length > 0 && G.floor && !G.inVillage) {
      lockVirtualPlayer(list[0], false);
      showToast("⚔️ 已開啟【強制PK模式】鎖定敵對玩家：" + list[0].name);
    } else {
      showToast("⚔️ 已開啟【強制PK模式】！可直接鎖定並擊殺其他玩家（小心變紅人）");
    }
  } else {
    showToast("🛡️ 已切換為【和平模式】，攻擊不會誤傷其他玩家");
    if (G.targetId && G.floor && G.floor.vplayers) {
      for (var i = 0; i < G.floor.vplayers.length; i++) {
        if (G.floor.vplayers[i].id === G.targetId) { G.targetId = null; break; }
      }
    }
  }
  syncHudNow();
}

function makeVirtualPlayer(tpl, x, y, floorNum) {
  var mult = 1 + (floorNum - 1) * 0.45;
  var cls = tpl.classId || "knight";
  var hp = Math.round((cls === "knight" ? 360 : (cls === "elf" ? 290 : 260)) * mult);
  return {
    id: uid(), isVPlayer: true,
    name: tpl.name, clan: tpl.clan, classId: cls,
    x: x, y: y, vx: 0, vy: 0, radius: 17,
    hp: hp, maxHp: hp,
    atk: Math.round((cls === "knight" ? 24 : 22) * mult),
    spd: cls === "elf" ? 132 : 118,
    potions: 5, potCd: 0,
    atkCd: rand(0.2, 0.8), atkDur: 0.36, swingAnim: 0,
    walkAnim: rand(0, 6), _moving: false, _faceLeft: false, facing: rand(0, 6.28),
    hostile: false, flash: 0, hitFrozen: 0, pendingKb: null, squash: 0,
    roamX: x, roamY: y, roamTimer: rand(1, 3)
  };
}

function spawnVirtualPlayersForFloor(rooms, startRoom, bossRoom, floorNum) {
  var list = [];
  if (!rooms || rooms.length < 2) return list;
  var used = {};
  var others = [];
  for (var i = 0; i < rooms.length; i++) {
    if (rooms[i] !== startRoom && rooms[i] !== bossRoom) others.push(rooms[i]);
  }
  others.sort(function(a, b) {
    return dist(startRoom.cx, startRoom.cy, a.cx, a.cy) - dist(startRoom.cx, startRoom.cy, b.cx, b.cy);
  });
  var count = Math.min(5, Math.max(4, others.length));
  for (var vi = 0; vi < count; vi++) {
    var rm = others[vi % others.length];
    var tpl = VIRTUAL_PLAYER_POOL[randInt(0, VIRTUAL_PLAYER_POOL.length - 1)];
    for (var t = 0; t < 6 && used[tpl.name]; t++) tpl = VIRTUAL_PLAYER_POOL[randInt(0, VIRTUAL_PLAYER_POOL.length - 1)];
    used[tpl.name] = true;
    var vx = (rm.cx + rand(-1.8, 1.8)) * TILE;
    var vy = (rm.cy + rand(-1.8, 1.8)) * TILE;
    list.push(makeVirtualPlayer(tpl, vx, vy, floorNum));
  }
  return list;
}

function triggerGodWeaponFx(target, isCrit) {
  var p = G.player;
  if (!p || !p.equip || !p.equip.weapon || !p.equip.weapon.specialFx) return;
  var fx = p.equip.weapon.specialFx;
  if (fx === "inferno_flame") {
    var fireDmg = Math.max(12, Math.round(p.derived.atk * (isCrit ? 0.36 : 0.24)));
    target.hp -= fireDmg;
    G.effects.push({ type: "flame_pillar", x: target.x, y: target.y, life: 0.58, maxLife: 0.58 });
    G.effects.push({ type: "ring", x: target.x, y: target.y + 8, r: 10, maxR: 78, color: "#ff5a1f", life: 0.34, maxLife: 0.34 });
    for (var fi = 0; fi < 16; fi++) {
      var fa = rand(0, Math.PI * 2), fsp = rand(40, 175);
      G.particles.push({ x: target.x + rand(-14, 14), y: target.y - rand(6, 36), vx: Math.cos(fa) * fsp, vy: -rand(80, 210), r: rand(2.5, 5.2), color: fi % 2 ? "#ffae2b" : "#ff3b14", life: 0.45, maxLife: 0.45 });
    }
    addFloat(target.x + rand(-14, 14), target.y - 68, "🔥烈炎 +" + fireDmg, "#ff7c2b", 15);
  } else if (fx === "holy_blessed") {
    var holyDmg = Math.max(12, Math.round(p.derived.atk * (isCrit ? 0.34 : 0.22)));
    target.hp -= holyDmg;
    G.effects.push({ type: "holy_pillar", x: target.x, y: target.y, life: 0.54, maxLife: 0.54 });
    G.effects.push({ type: "ring", x: target.x, y: target.y + 8, r: 12, maxR: 72, color: "#ffe570", life: 0.32, maxLife: 0.32 });
    for (var hi = 0; hi < 14; hi++) {
      var ha = rand(0, Math.PI * 2), hsp = rand(35, 145);
      G.particles.push({ x: target.x + rand(-12, 12), y: target.y - rand(8, 42), vx: Math.cos(ha) * hsp, vy: -rand(60, 165), r: rand(2.2, 4.4), color: hi % 2 ? "#ffffff" : "#ffe066", life: 0.42, maxLife: 0.42 });
    }
    addFloat(target.x + rand(-14, 14), target.y - 68, "✨聖光 +" + holyDmg, "#ffe675", 15);
  }
}


function pkDropLabel(it) {
  var base = String(it.name || "").replace(/^【[^】]+】/, "");
  return "【" + RARITY_NAMES[it.rarity] + "】+" + (it.enhance || 0) + " " + base;
}

function dropVirtualPlayerGear(vp) {
  var p = G.player;
  var elite = !!(vp.isBountyHunter || vp.isSiegeDefender);
  var count = elite ? randInt(1, 3) : randInt(1, 2);
  var dropped = [];
  for (var i = 0; i < count; i++) {
    var roll = Math.random();
    var rar;
    if (elite) rar = roll < 0.34 ? "purple" : (roll < 0.76 ? "red" : "blue");
    else rar = roll < 0.10 ? "purple" : (roll < 0.38 ? "red" : (roll < 0.74 ? "blue" : "green"));
    var it = generateItem(Math.max(p.floorNum || 1, elite ? 3 : 2), rar, null, null, p.classId);
    it.enhance = elite ? randInt(5, 9) : randInt(3, 8);
    it.value = Math.round((it.value || 40) * (1 + it.enhance * 0.16));
    var ang = (Math.PI * 2 * i) / count + rand(-0.35, 0.35);
    var rad = rand(24, 46);
    spawnLoot(vp.x + Math.cos(ang) * rad, vp.y + Math.sin(ang) * rad * 0.72, "item", it);
    var label = pkDropLabel(it);
    addFloat(vp.x + Math.cos(ang) * rad, vp.y - 36 + Math.sin(ang) * 10, label, rarityHex(it.rarity), 14, true);
    dropped.push(it);
  }
  AudioEngine.sfx("legendary");
  dropped.sort(function(a, b) {
    var rr = (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0);
    if (rr) return rr;
    return (b.enhance || 0) - (a.enhance || 0);
  });
  var best = dropped[0];
  var bestLabel = pkDropLabel(best);
  if (elite) {
    pushLwChat("drama", "[公頻] " + vp.name + "：可惡！討伐紅名反而噴了" + bestLabel + "，盟友快來補刀！");
  } else if (Math.random() < 0.5) {
    pushLwChat("drama", "[公頻] " + vp.name + "：幹！被紅人殺噴了" + bestLabel + "！誰幫我撿一下！！");
  } else {
    pushLwChat("drama", "[公頻] " + vp.name + "：靠北啦！我存好久的" + bestLabel + "噴掉了！！");
  }
}

function damageVPlayer(vp, rawDmg, isSkill, hitAng) {
  if (!vp || vp.hp <= 0 || !canHitVirtualPlayer(vp)) return;
  var p = G.player;
  var isCrit = Math.random() < (p.derived.crit / 100);
  var dmg = Math.max(8, Math.round(rawDmg * rand(0.9, 1.12) * (isCrit ? 1.85 : 1)));
  vp.hp -= dmg;
  vp.flash = 0.14;
  vp.hitFrozen = isCrit ? 0.15 : 0.11;
  vp.hostile = true;
  if (!vp.isDefenseInvader) vpSay(vp, pick(VP_PK_LINES));
  if (!G.targetId) G.targetId = vp.id;

  var ang = typeof hitAng === "number" ? hitAng : Math.atan2(vp.y - p.y, vp.x - p.x);
  vp.pendingKb = { ang: ang, dist: isCrit ? 22 : 13, isCrit: isCrit };
  G.hitstop = Math.max(G.hitstop, isCrit ? 0.082 : (isSkill ? 0.068 : 0.052));
  G.shake = Math.max(G.shake, isCrit ? 6.5 : 3.2);
  AudioEngine.sfx(isCrit ? "crit_heavy" : "hit_heavy");
  G.effects.push({ type: "hit_spark", x: vp.x, y: vp.y - 24, angle: ang, color: isCrit ? "#ffe875" : "#ff6677", isCrit: isCrit, life: 0.24, maxLife: 0.24 });
  addFloat(vp.x + rand(-12, 12), vp.y - 46, isCrit ? (dmg + "!") : String(dmg), isCrit ? "#ffe047" : "#ff7788", isCrit ? 22 : 15, isCrit);

  triggerGodWeaponFx(vp, isCrit);

  if (vp.hp <= 0) {
    vp.hp = 0;
    AudioEngine.sfx("legendary");
    if (!vp.isSiegeDefender) p.pkCount = (p.pkCount || 0) + 1;
    if (!vp.isBountyHunter && !vp.isSiegeDefender) changeAlignment(-4000, "pk");
    var vpXp = Math.round(34 * (1 + (Math.max(1, p.floorNum || 1) - 1) * 0.42) * 2.5);
    gainXp(vpXp, vp.x, vp.y - 64);
    spawnLoot(vp.x - 16, vp.y, "gold", randInt(260, 520) * p.floorNum);
    spawnLoot(vp.x + 16, vp.y - 8, "scroll", Math.random() < 0.5 ? "wepScroll" : "armScroll");
    spawnLoot(vp.x, vp.y + 14, "ticket", randInt(1, 2));
    dropVirtualPlayerGear(vp);
    if (vp.isDefenseInvader) {
      onDefenseInvaderKilled(vp);
    } else if (vp.isSiegeDefender) {
      pushLwChat("manhunt", "[公頻] ⚔️ 我方擊殺了守城敵盟 " + vp.name + "！持續推進！");
    } else {
      broadcastMarquee("★【全服PK公告】玩家強制擊殺了 " + vp.name + "！成為邪惡紅人（PK:" + p.pkCount + "）！", "hero");
      pushLwChat("drama", "[公頻] " + vp.name + "：白目喔！有人在" + p.floorNum + "樓開紅殺人，盟友快來支援！");
      addFloat(p.x, p.y - 86, "☠ PK 擊殺！紅人 +" + p.pkCount, "#ff3344", 18, true);
    }
    if (G.targetId === vp.id) G.targetId = null;
    if (G.floor && G.floor.vpRespawnQueue) G.floor.vpRespawnQueue.push(7.5);
    syncHudNow();
  }
}

var VP_DUEL_OPENERS = ["搶屁喔 嫩B", "怪很少還一直搶", "不要貼怪啦 欠殺", "這點我包的 滾開"];
var VP_DUEL_RETORTS = ["白目喔 來PK阿", "PK阿 怕了吧", "看屁阿 閃開", "輸不起喔 來單挑"];
var VP_POT_LINES = ["喝水硬撐！", "怕了吧！", "水還多著咧！", "打不死我啦！"];

function findVpById(id) {
  if (!id || !G.floor || !G.floor.vplayers) return null;
  for (var i = 0; i < G.floor.vplayers.length; i++) {
    if (G.floor.vplayers[i].id === id && G.floor.vplayers[i].hp > 0) return G.floor.vplayers[i];
  }
  return null;
}

function isVpDuelEligible(vp) {
  return !!(vp && vp.hp > 0 && !vp.isBountyHunter && !vp.isAlly && !vp.isSiegeDefender && !vp.hostile && !vp.duelTargetId);
}

function startVirtualPlayerDuel(a, b) {
  if (!isVpDuelEligible(a) || !isVpDuelEligible(b) || a.id === b.id) return false;
  a.duelTargetId = b.id; b.duelTargetId = a.id;
  a.potions = randInt(4, 6); b.potions = randInt(4, 6);
  a.potCd = 0.2; b.potCd = 0.2;
  a.duelTimer = 0; b.duelTimer = 0;
  var lineA = pick(VP_DUEL_OPENERS);
  var lineB = pick(VP_DUEL_RETORTS);
  a.chatText = lineA; a.chatTimer = 3.8; a.chatCd = G.time + 3.5;
  b.chatText = lineB; b.chatTimer = 4.2; b.chatCd = G.time + 3.5;
  pushLwChat("drama", "[公頻] " + a.name + "：" + b.name + " " + lineA + "！");
  pushLwChat("drama", "[公頻] " + b.name + "：" + lineB + "！");
  showToast("⚔️ " + a.name + " 與 " + b.name + " 吵起來開紅互砍 PK 了！");
  G.vpDuelCooldown = rand(18, 28);
  return true;
}

function triggerRandomVirtualPlayerDuel(nearPlayer) {
  if (!G.floor || !G.floor.vplayers || G.floor.vplayers.length < 2) return false;
  var cands = [];
  for (var i = 0; i < G.floor.vplayers.length; i++) {
    if (isVpDuelEligible(G.floor.vplayers[i])) cands.push(G.floor.vplayers[i]);
  }
  if (cands.length < 2) return false;
  var p = G.player;
  if (nearPlayer && p) {
    cands.sort(function(u, v) { return dist(u.x, u.y, p.x, p.y) - dist(v.x, v.y, p.x, p.y); });
  }
  var bestA = cands[0], bestB = cands[1], bestD = dist(cands[0].x, cands[0].y, cands[1].x, cands[1].y);
  if (!nearPlayer) {
    for (var ai = 0; ai < cands.length; ai++) {
      for (var bi = ai + 1; bi < cands.length; bi++) {
        var d = dist(cands[ai].x, cands[ai].y, cands[bi].x, cands[bi].y);
        if (d < bestD) { bestD = d; bestA = cands[ai]; bestB = cands[bi]; }
      }
    }
  }
  return startVirtualPlayerDuel(bestA, bestB);
}
window.triggerVpDuelNow = triggerRandomVirtualPlayerDuel;

function drawVirtualPlayer(c, vp) {
  var cx = Math.cos(vp.facing || 0);
  if (Math.abs(cx) > 0.12) vp._faceLeft = cx < 0;
  var sheetKey = vp.classId === "elf" ? "elf_sheet" : (vp.classId === "mage" ? "mage_sheet" : "knight_sheet");
  var sheetImg = SpriteImgs[sheetKey];
  var targetH = vp.isDefenseBoss ? 114 : 90;
  var row = 0, col = 0;
  if (vp.swingAnim > 0) {
    var ap = clamp(1 - vp.swingAnim / (vp.atkDur || 0.36), 0, 1);
    row = 1; col = Math.min(3, Math.floor(ap * 4));
  } else if (vp._moving) {
    row = 0; col = Math.floor(vp.walkAnim * 0.95) % 4;
  }
  var jx = vp.hitFrozen > 0 ? rand(-4, 4) : 0;
  var jy = vp.hitFrozen > 0 ? rand(-2.5, 2.5) : 0;
  var sq = vp.squash || 0;
  var sx = 1 + sq * 0.22, sy = 1 - sq * 0.18;

  var isRedVp = !!(vp.hostile || vp.duelTargetId || (vp.duelRedTimer && vp.duelRedTimer > 0));
  c.save();
  var rc = isRedVp ? "#ff3b4e" : "#4de2ff";
  c.strokeStyle = rc; c.lineWidth = isRedVp ? 2.6 : 1.8; c.globalAlpha = 0.88;
  c.beginPath(); c.ellipse(vp.x, vp.y + 15, 22, 9, 0, 0, Math.PI * 2); c.stroke();
  if (vp.potGlow && vp.potGlow > 0) {
    var pgA = Math.min(1, vp.potGlow / 0.75);
    c.strokeStyle = "#ff2e55"; c.lineWidth = 3.2; c.globalAlpha = pgA * 0.92;
    c.shadowColor = "#ff2e55"; c.shadowBlur = 16;
    c.beginPath(); c.ellipse(vp.x, vp.y + 10, 26 + (1 - pgA) * 10, 12, 0, 0, Math.PI * 2); c.stroke();
    var pGrad = c.createRadialGradient(vp.x, vp.y - 26, 4, vp.x, vp.y - 26, 36);
    pGrad.addColorStop(0, "rgba(255, 65, 95, " + (pgA * 0.55) + ")");
    pGrad.addColorStop(1, "rgba(255, 40, 75, 0)");
    c.fillStyle = pGrad;
    c.beginPath(); c.arc(vp.x, vp.y - 26, 36, 0, Math.PI * 2); c.fill();
  }
  c.restore();

  if (spriteReady(sheetImg)) {
    drawHeroSheetFrame(c, sheetImg, row, col, vp.x + jx, vp.y + 16 + jy, targetH * sy, !!vp._faceLeft, {
      flash: vp.flash > 0 || vp.hitFrozen > 0,
      scaleX: sx,
      scaleY: 1,
      glowColor: vp.hostile ? "#ff3b4e" : null,
      glowBlur: vp.hostile ? 10 : 0
    });
  }
  if (vp.isDefenseBoss) {
    c.save();
    c.strokeStyle = "#fde047"; c.lineWidth = 3; c.shadowColor = "#ff2e4c"; c.shadowBlur = 16;
    c.beginPath(); c.ellipse(vp.x, vp.y + 16, 32, 13, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  }
  var bw = vp.isDefenseBoss ? 72 : 54, barY = vp.y - targetH + 4;
  c.fillStyle = "rgba(0,0,0,0.82)"; c.fillRect(vp.x - bw / 2 - 1, barY - 1, bw + 2, 6);
  c.strokeStyle = vp.isDefenseBoss ? "#fde047" : (vp.hostile ? "#ff4455" : "#4ca8cc"); c.lineWidth = 1; c.strokeRect(vp.x - bw / 2 - 1, barY - 1, bw + 2, 6);
  c.fillStyle = vp.isDefenseBoss ? "#ff2e4c" : (vp.hostile ? "#ff3e4e" : "#4de2ff");
  c.fillRect(vp.x - bw / 2, barY, bw * Math.max(0, vp.hp / vp.maxHp), 4);
  if (vp.hideNameCrestOnly) {
    // Classic Lineage Castle Defense: NO text name above head — ONLY crisp Clan Crest (+ Crown for Boss)!
    drawClanCrest(c, vp.x, barY - 13, vp.clanCrest || 0, !!vp.isDefenseBoss);
  } else {
    c.font = "bold 11px sans-serif"; c.textAlign = "center";
    c.strokeStyle = "#000"; c.lineWidth = 3;
    c.strokeText(vp.name, vp.x, barY - 4);
    c.fillStyle = isRedVp ? "#ff5c6c" : "#8cf0ff";
    c.fillText(vp.name, vp.x, barY - 4);
  }
  if (vp.duelTargetId) {
    c.font = "900 10.5px sans-serif";
    c.strokeStyle = "#000"; c.lineWidth = 3;
    c.strokeText("⚔️ PK互砍中", vp.x, barY - 17);
    c.fillStyle = "#ff6b6b";
    c.fillText("⚔️ PK互砍中", vp.x, barY - 17);
  }
  if (vp.isBountyHunter) {
    c.font = "900 11px sans-serif";
    c.strokeStyle = "#000"; c.lineWidth = 3;
    c.strokeText("⚔️ [討伐]", vp.x, barY - 17);
    c.fillStyle = "#ff4d5e";
    c.fillText("⚔️ [討伐]", vp.x, barY - 17);
    c.save();
    c.strokeStyle = "#ff2a3c"; c.lineWidth = 2.4; c.globalAlpha = 0.9;
    c.beginPath(); c.ellipse(vp.x, vp.y + 15, 26, 11, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  if (vp.isAlly) {
    c.font = "900 11px sans-serif"; c.textAlign = "center";
    c.strokeStyle = "#000"; c.lineWidth = 3;
    var allyTag = vp.isVirtualClanAlly ? "🛡️ 虛擬盟友" : "🛡️ [我方血盟]";
    c.strokeText(allyTag, vp.x, barY - 18);
    c.fillStyle = vp.isVirtualClanAlly ? "#5eead4" : "#38bdf8";
    c.fillText(allyTag, vp.x, barY - 18);
    c.save();
    c.strokeStyle = vp.isVirtualClanAlly ? "#34d399" : "#38bdf8"; c.lineWidth = 2.2; c.globalAlpha = 0.85;
    c.beginPath(); c.ellipse(vp.x, vp.y + 15, 25, 10, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  if (vp.chatTimer > 0 && vp.chatText) {
    var bAlpha = Math.min(1, vp.chatTimer / 0.6);
    c.save();
    c.globalAlpha = bAlpha;
    c.font = "900 14px sans-serif"; c.textAlign = "center";
    var tw = c.measureText(vp.chatText).width;
    var bw2 = tw + 22, bh2 = 26;
    var bx = vp.x - bw2 / 2, by = barY - 22 - bh2 - 6;
    c.fillStyle = "rgba(14,10,16,0.88)";
    c.strokeStyle = vp.hostile ? "#ef4444" : "#f97316"; c.lineWidth = 2;
    c.beginPath();
    if (c.roundRect) c.roundRect(bx, by, bw2, bh2, 8); else c.rect(bx, by, bw2, bh2);
    c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(vp.x - 7, by + bh2 - 0.5); c.lineTo(vp.x + 7, by + bh2 - 0.5); c.lineTo(vp.x, by + bh2 + 8); c.closePath();
    c.fillStyle = "rgba(14,10,16,0.88)"; c.fill();
    c.strokeStyle = vp.hostile ? "#ef4444" : "#f97316";
    c.beginPath(); c.moveTo(vp.x - 7, by + bh2); c.lineTo(vp.x, by + bh2 + 8); c.lineTo(vp.x + 7, by + bh2); c.stroke();
    c.fillStyle = "#ffffff";
    c.fillText(vp.chatText, vp.x, by + 18);
    c.restore();
  }
}

function updateVirtualPlayers(dt) {
  if (!G.floor || !G.floor.vplayers) return;
  var p = G.player;
  if (!G.siege && !G.inVillage && G.floor.vplayers.length >= 2) {
    if (G.vpDuelCooldown === undefined) G.vpDuelCooldown = rand(10, 16);
    G.vpDuelCooldown -= dt;
    if (G.vpDuelCooldown <= 0) {
      var anyActiveDuel = false;
      for (var dci = 0; dci < G.floor.vplayers.length; dci++) {
        if (G.floor.vplayers[dci].duelTargetId) { anyActiveDuel = true; break; }
      }
      if (!anyActiveDuel) triggerRandomVirtualPlayerDuel(true);
      else G.vpDuelCooldown = rand(14, 22);
    }
  }
  if (G.floor.vpRespawnQueue) {
    for (var qi = G.floor.vpRespawnQueue.length - 1; qi >= 0; qi--) {
      G.floor.vpRespawnQueue[qi] -= dt;
      if (G.floor.vpRespawnQueue[qi] <= 0) {
        G.floor.vpRespawnQueue.splice(qi, 1);
        var rm = pick(G.floor.rooms);
        if (rm && rm !== G.floor.startRoom) {
          var tpl = pick(VIRTUAL_PLAYER_POOL);
          G.floor.vplayers.push(makeVirtualPlayer(tpl, (rm.cx + rand(-1.5, 1.5)) * TILE, (rm.cy + rand(-1.5, 1.5)) * TILE, p.floorNum));
        }
      }
    }
  }
  for (var i = G.floor.vplayers.length - 1; i >= 0; i--) {
    var vp = G.floor.vplayers[i];
    if (vp.hp <= 0) {
      if (vp.isDefenseInvader) onDefenseInvaderKilled(vp);
      if (vp.isVirtualClanAlly && G.siege) {
        if (!G.floor.clanAllyRespawn) G.floor.clanAllyRespawn = [];
        G.floor.clanAllyRespawn.push({ t: 6.0, vp: vp });
        addFloat(vp.x, vp.y - 50, "盟友撤退重整…", "#5eead4", 11);
      }
      G.floor.vplayers.splice(i, 1); continue;
    }
    if (vp.flash > 0) vp.flash = Math.max(0, vp.flash - dt);
    if (vp.hitFrozen > 0) vp.hitFrozen = Math.max(0, vp.hitFrozen - dt);
    if (vp.squash > 0) vp.squash = Math.max(0, vp.squash - dt * 5.5);
    if (vp.atkCd > 0) vp.atkCd -= dt;
    if (vp.potCd > 0) vp.potCd -= dt;
    if (vp.potGlow > 0) vp.potGlow = Math.max(0, vp.potGlow - dt);
    if (vp.duelRedTimer > 0) vp.duelRedTimer = Math.max(0, vp.duelRedTimer - dt);
    if (vp.swingAnim > 0) vp.swingAnim = Math.max(0, vp.swingAnim - dt);
    if (vp.chatTimer > 0) vp.chatTimer = Math.max(0, vp.chatTimer - dt);
    vp._moving = false;
    if (!vp.hostile && !vp.isAlly && !vp.duelTargetId && p && !G.inVillage && dist(vp.x, vp.y, p.x, p.y) < 95) {
      var hunting = false;
      for (var hmi = 0; hmi < G.floor.enemies.length; hmi++) {
        var hme = G.floor.enemies[hmi];
        if (hme.hp > 0 && !hme.isBoss && dist(vp.x, vp.y, hme.x, hme.y) < 380) { hunting = true; break; }
      }
      if (hunting) vpSay(vp, pick(VP_TRASH_LINES));
    }

    // v1.72c: Drink Red Potions while fighting (65% threshold during PK/duel, 1.6s CD, visible 🧪 +XX & red glow!)
    var potThresh = (vp.duelTargetId || vp.hostile) ? 0.65 : 0.45;
    if (vp.hp < vp.maxHp * potThresh && vp.potions > 0 && vp.potCd <= 0) {
      vp.potions--;
      vp.potCd = (vp.duelTargetId || vp.hostile) ? 1.6 : 2.6;
      vp.potGlow = 0.75;
      var heal = Math.round(vp.maxHp * ((vp.duelTargetId || vp.hostile) ? rand(0.24, 0.34) : 0.36));
      vp.hp = Math.min(vp.maxHp, vp.hp + heal);
      addFloat(vp.x, vp.y - 72, "🧪 +" + heal, "#4ade80", 14, true);
      spawnParticles(vp.x, vp.y - 18, "#ff3b5c", 10, 85, 0.42);
      spawnParticles(vp.x, vp.y - 24, "#4ade80", 6, 65, 0.36);
      if ((vp.duelTargetId || vp.hostile) && Math.random() < 0.38 && vp.chatTimer <= 0.4) {
        vp.chatText = pick(VP_POT_LINES); vp.chatTimer = 2.2;
      }
    }

    var atkRange = vp.classId === "knight" ? 66 : (vp.classId === "elf" ? 235 : 210);
    if (vp.isAlly && G.siege) {
      // Allied Clan AI: attack nearby siege defenders, Defense Invaders, Orc Guards, or active Siege Objective!
      var allyTgt = null, bestAD = (G.siege.mode === "defense") ? 1300 : 520;
      for (var avi = 0; avi < G.floor.vplayers.length; avi++) {
        var avp = G.floor.vplayers[avi];
        if (!avp.isSiegeDefender || avp.hp <= 0) continue;
        var dav = dist(vp.x, vp.y, avp.x, avp.y);
        if (dav < bestAD) { bestAD = dav; allyTgt = avp; }
      }
      if (!allyTgt) {
        for (var aei = 0; aei < G.floor.enemies.length; aei++) {
          var aen = G.floor.enemies[aei];
          if (aen.hp <= 0) continue;
          if (aen.isSiegeObj && aen.siegeKind === "tower" && G.siege.phase < 2) continue;
          var dae = dist(vp.x, vp.y, aen.x, aen.y);
          if (dae < (aen.isSiegeObj ? 900 : bestAD)) {
            if (!allyTgt || !aen.isSiegeObj || dae < bestAD) { bestAD = dae; allyTgt = aen; }
          }
        }
      }
      if (allyTgt) {
        var aa = Math.atan2(allyTgt.y - vp.y, allyTgt.x - vp.x);
        vp.facing = aa;
        var effRange = atkRange + (allyTgt.radius || 18) * 0.85;
        if (bestAD > effRange) {
          moveWithCollision(vp, Math.cos(aa) * vp.spd * dt, Math.sin(aa) * vp.spd * dt);
          vp._moving = true; vp.walkAnim += dt * 10;
        } else if (vp.atkCd <= 0) {
          vp.atkCd = vp.classId === "knight" ? 0.82 : 1.02;
          vp.swingAnim = vp.atkDur;
          if (vp.classId === "knight") {
            G.effects.push({ type: "blade_sweep", x: vp.x + Math.cos(aa) * 14, y: vp.y - 22, angle: aa, radius: 72, color: "#38bdf8", flip: Math.random() < 0.5, life: 0.22, maxLife: 0.22 });
          } else {
            G.effects.push({ type: "bolt", pts: [{ x: vp.x, y: vp.y - 22 }, { x: allyTgt.x, y: allyTgt.y - 24 }], color: vp.classId === "elf" ? "#7cffb2" : "#78d4ff", life: 0.16, maxLife: 0.16 });
          }
          if (allyTgt.isVPlayer) {
            allyTgt.hp -= vp.atk; allyTgt.flash = 0.12;
            addFloat(allyTgt.x, allyTgt.y - 44, String(vp.atk), "#7ce8ff", 12);
            if (allyTgt.hp <= 0) {
              allyTgt.hp = 0;
              spawnParticles(allyTgt.x, allyTgt.y - 16, "#ff5566", 12, 120, 0.4);
              if (allyTgt.isDefenseInvader) onDefenseInvaderKilled(allyTgt);
            }
          } else {
            allyTgt.hp -= vp.atk; allyTgt.flash = 0.12;
            addFloat(allyTgt.x, allyTgt.y - 48, String(vp.atk), "#7ce8ff", 12);
            if (allyTgt.hp <= 0) { allyTgt.hp = 0; onEnemyKilled(allyTgt); }
          }
        }
      }
      continue;
    }
    if (vp.isDefenseInvader && G.siege && G.siege.mode === "defense") {
      // Castle Defense Invader AI: march through open gate -> inner courtyard -> attack Player / Allies / Guardian Tower!
      var tw = G.siege.defenseTower;
      if (vp.y > 44.5 * TILE) {
        var gateX = 43.5 * TILE, gateY = 43.0 * TILE;
        var ga = Math.atan2(gateY - vp.y, gateX - vp.x);
        vp.facing = ga;
        moveWithCollision(vp, Math.cos(ga) * vp.spd * dt, Math.sin(ga) * vp.spd * dt);
        vp._moving = true; vp.walkAnim += dt * 10;
        continue;
      }
      var invTgt = null, bestID = 9999;
      if (p && p.hp > 0) {
        var dp0 = dist(vp.x, vp.y, p.x, p.y);
        if (dp0 < 360) { invTgt = p; bestID = dp0; }
      }
      for (var dvi0 = 0; dvi0 < G.floor.vplayers.length; dvi0++) {
        var dvp0 = G.floor.vplayers[dvi0];
        if (!dvp0.isAlly || dvp0.hp <= 0) continue;
        var ddv0 = dist(vp.x, vp.y, dvp0.x, dvp0.y);
        if (ddv0 < Math.min(280, bestID)) { bestID = ddv0; invTgt = dvp0; }
      }
      if (!invTgt && tw && tw.hp > 0) {
        invTgt = tw;
        bestID = dist(vp.x, vp.y, tw.x, tw.y);
      }
      if (invTgt) {
        var ia = Math.atan2(invTgt.y - vp.y, invTgt.x - vp.x);
        vp.facing = ia;
        var effR = atkRange + (invTgt.radius || 18) * 0.75;
        if (bestID > effR) {
          moveWithCollision(vp, Math.cos(ia) * vp.spd * dt, Math.sin(ia) * vp.spd * dt);
          vp._moving = true; vp.walkAnim += dt * 10;
        } else if (vp.atkCd <= 0) {
          vp.atkCd = vp.classId === "knight" ? 0.95 : 1.15;
          vp.swingAnim = vp.atkDur;
          if (invTgt === p) {
            if (vp.classId === "knight") {
              G.effects.push({ type: "blade_sweep", x: vp.x + Math.cos(ia) * 12, y: vp.y - 22, angle: ia, radius: 72, color: "#ff4455", flip: Math.random() < 0.5, life: 0.22, maxLife: 0.22 });
              damagePlayer(vp.atk, null);
            } else {
              G.projectiles.push({ friendly: false, x: vp.x, y: vp.y - 22, vx: Math.cos(ia) * 410, vy: Math.sin(ia) * 410, r: 6.5, dmg: vp.atk, color: "#ff6677", life: 1.2, arrow: vp.classId === "elf", arcane: vp.classId === "mage" });
            }
          } else if (invTgt === tw) {
            tw.hp = Math.max(0, tw.hp - vp.atk);
            tw.flash = 0.14;
            if (vp.classId !== "knight") G.effects.push({ type: "bolt", pts: [{ x: vp.x, y: vp.y - 22 }, { x: tw.x, y: tw.y - 42 }], color: "#ff5566", life: 0.16, maxLife: 0.16 });
            addFloat(tw.x + rand(-24, 24), tw.y - 90, "-" + vp.atk, "#ff5566", 13);
          } else {
            invTgt.hp -= vp.atk; invTgt.flash = 0.12;
            if (vp.classId !== "knight") G.effects.push({ type: "bolt", pts: [{ x: vp.x, y: vp.y - 22 }, { x: invTgt.x, y: invTgt.y - 22 }], color: "#ff6677", life: 0.16, maxLife: 0.16 });
            if (invTgt.hp <= 0) { invTgt.hp = Math.round(invTgt.maxHp * 0.55); addFloat(invTgt.x, invTgt.y - 60, "盟友重整旗鼓！", "#38bdf8", 11); }
          }
        }
      }
      continue;
    }
    if (vp.isSiegeDefender && G.siege) {
      // Enemy Defender AI: fight nearest Ally or Player
      var defTgt = p, bestDD = (p && p.hp > 0) ? dist(vp.x, vp.y, p.x, p.y) : 9999;
      for (var dvi = 0; dvi < G.floor.vplayers.length; dvi++) {
        var dvp = G.floor.vplayers[dvi];
        if (!dvp.isAlly || dvp.hp <= 0) continue;
        var ddv = dist(vp.x, vp.y, dvp.x, dvp.y);
        if (ddv < bestDD) { bestDD = ddv; defTgt = dvp; }
      }
      if (defTgt && bestDD < 560) {
        var da = Math.atan2(defTgt.y - vp.y, defTgt.x - vp.x);
        vp.facing = da;
        if (bestDD > atkRange - 8) {
          moveWithCollision(vp, Math.cos(da) * vp.spd * dt, Math.sin(da) * vp.spd * dt);
          vp._moving = true; vp.walkAnim += dt * 10;
        } else if (vp.atkCd <= 0) {
          vp.atkCd = vp.classId === "knight" ? 0.92 : 1.12;
          vp.swingAnim = vp.atkDur;
          if (defTgt === p) {
            if (vp.classId === "knight") {
              G.effects.push({ type: "blade_sweep", x: vp.x + Math.cos(da) * 12, y: vp.y - 22, angle: da, radius: 72, color: "#ff5566", flip: Math.random() < 0.5, life: 0.22, maxLife: 0.22 });
              damagePlayer(vp.atk, null);
            } else {
              G.projectiles.push({ friendly: false, x: vp.x, y: vp.y - 22, vx: Math.cos(da) * 410, vy: Math.sin(da) * 410, r: 6.5, dmg: vp.atk, color: "#ff7788", life: 1.2, arrow: vp.classId === "elf", arcane: vp.classId === "mage" });
            }
          } else {
            defTgt.hp -= vp.atk; defTgt.flash = 0.12;
            if (vp.classId !== "knight") G.effects.push({ type: "bolt", pts: [{ x: vp.x, y: vp.y - 22 }, { x: defTgt.x, y: defTgt.y - 22 }], color: "#ff6677", life: 0.16, maxLife: 0.16 });
            if (defTgt.hp <= 0) { defTgt.hp = Math.round(defTgt.maxHp * 0.55); addFloat(defTgt.x, defTgt.y - 60, "盟友重整旗鼓！", "#38bdf8", 11); }
          }
        }
      }
      continue;
    }
    if (vp.hostile && p && p.hp > 0) {
      var dp = dist(vp.x, vp.y, p.x, p.y);
      var ap = Math.atan2(p.y - vp.y, p.x - vp.x);
      vp.facing = ap;
      if (dp > atkRange - 12) {
        moveWithCollision(vp, Math.cos(ap) * vp.spd * dt, Math.sin(ap) * vp.spd * dt);
        vp._moving = true; vp.walkAnim += dt * 10;
      } else if (vp.atkCd <= 0) {
        vp.atkCd = vp.classId === "knight" ? 0.85 : 1.05;
        vp.swingAnim = vp.atkDur;
        if (vp.classId === "knight") {
          G.effects.push({ type: "blade_sweep", x: vp.x + Math.cos(ap) * 12, y: vp.y - 22, angle: ap, radius: 74, color: "#ff5566", flip: Math.random() < 0.5, life: 0.22, maxLife: 0.22 });
          damagePlayer(vp.atk, null);
          if (Math.random() < 0.7) { vp.chatCd = 0; vpSay(vp, "怕了吧"); }
        } else {
          G.projectiles.push({ friendly: false, x: vp.x, y: vp.y - 22, vx: Math.cos(ap) * 430, vy: Math.sin(ap) * 430, r: 6.5, dmg: vp.atk, color: vp.classId === "elf" ? "#ff7788" : "#c878ff", life: 1.2, arrow: vp.classId === "elf", arcane: vp.classId === "mage" });
        }
      }
      continue;
    }

    // v1.72c: Virtual Player vs Virtual Player Mutual PK Duel!
    if (vp.duelTargetId) {
      var opp = findVpById(vp.duelTargetId);
      if (!opp || opp.hp <= 0) {
        vp.duelTargetId = null;
      } else {
        var dOpp = dist(vp.x, vp.y, opp.x, opp.y);
        var aOpp = Math.atan2(opp.y - vp.y, opp.x - vp.x);
        vp.facing = aOpp;
        if (dOpp > atkRange - 6) {
          moveWithCollision(vp, Math.cos(aOpp) * (vp.spd * 1.12) * dt, Math.sin(aOpp) * (vp.spd * 1.12) * dt);
          vp._moving = true; vp.walkAnim += dt * 11;
        } else if (vp.atkCd <= 0) {
          vp.atkCd = vp.classId === "knight" ? 0.78 : 0.94;
          vp.swingAnim = vp.atkDur;
          var dDmg = Math.round(vp.atk * rand(1.15, 1.55));
          if (vp.classId === "knight") {
            G.effects.push({ type: "blade_sweep", x: vp.x + Math.cos(aOpp) * 14, y: vp.y - 22, angle: aOpp, radius: 74, color: "#ff5a36", flip: Math.random() < 0.5, life: 0.22, maxLife: 0.22 });
          } else {
            G.effects.push({ type: "bolt", pts: [{ x: vp.x, y: vp.y - 22 }, { x: opp.x, y: opp.y - 22 }], color: vp.classId === "elf" ? "#ff9f43" : "#d946ef", life: 0.18, maxLife: 0.18 });
          }
          opp.hp -= dDmg;
          opp.flash = 0.14; opp.squash = 0.85;
          spawnParticles(opp.x, opp.y - 18, "#ffaa44", 8, 120, 0.32);
          addFloat(opp.x, opp.y - 50, "-" + dDmg, "#ff9944", 13, true);
          if (opp.hp <= 0) {
            opp.hp = 0;
            vp.duelTargetId = null;
            vp.duelRedTimer = 18;
            vp.chatText = "怕了吧！"; vp.chatTimer = 3.6;
            spawnParticles(opp.x, opp.y - 16, "#ff3b4e", 20, 150, 0.55);
            var flN = p ? Math.max(1, p.floorNum || 1) : 1;
            spawnLoot(opp.x - 16, opp.y, "gold", randInt(120, 260) * flN);
            var duelDrop = generateItem(flN, Math.random() < 0.35 ? "red" : "blue", null, null);
            duelDrop.enhance = randInt(3, 6);
            spawnLoot(opp.x + 16, opp.y, "item", duelDrop);
            pushLwChat("drama", "[公頻] " + opp.name + "：" + vp.name + " 你給我記住！偷襲我還害我噴裝【+" + duelDrop.enhance + " " + duelDrop.name + "】！");
            showToast("💀 " + vp.name + " PK 擊殺了 " + opp.name + "，對方噴出裝備可撿漏！");
            if (!G.floor.vpRespawnQueue) G.floor.vpRespawnQueue = [];
            G.floor.vpRespawnQueue.push(rand(5, 8));
          }
        }
        continue;
      }
    } else if (!G.siege && !G.inVillage && isVpDuelEligible(vp) && (G.vpDuelCooldown || 0) <= 6) {
      for (var pxi = 0; pxi < G.floor.vplayers.length; pxi++) {
        var otherVp = G.floor.vplayers[pxi];
        if (otherVp.id !== vp.id && isVpDuelEligible(otherVp) && dist(vp.x, vp.y, otherVp.x, otherVp.y) < 160) {
          startVirtualPlayerDuel(vp, otherVp);
          break;
        }
      }
      if (vp.duelTargetId) continue;
    }

    var targetMob = null, bestD = 380;
    for (var mi = 0; mi < G.floor.enemies.length; mi++) {
      var me = G.floor.enemies[mi];
      if (me.hp <= 0 || me.isBoss) continue;
      var dm = dist(vp.x, vp.y, me.x, me.y);
      if (dm < bestD) { bestD = dm; targetMob = me; }
    }
    if (targetMob) {
      var am = Math.atan2(targetMob.y - vp.y, targetMob.x - vp.x);
      vp.facing = am;
      if (bestD > atkRange) {
        moveWithCollision(vp, Math.cos(am) * vp.spd * dt, Math.sin(am) * vp.spd * dt);
        vp._moving = true; vp.walkAnim += dt * 10;
      } else if (vp.atkCd <= 0) {
        vp.atkCd = vp.classId === "knight" ? 0.92 : 1.12;
        vp.swingAnim = vp.atkDur;
        if (vp.classId === "knight") {
          G.effects.push({ type: "blade_sweep", x: vp.x + Math.cos(am) * 12, y: vp.y - 22, angle: am, radius: 70, color: "#7ce8ff", flip: Math.random() < 0.5, life: 0.22, maxLife: 0.22 });
          targetMob.hp -= vp.atk; targetMob.flash = 0.1; targetMob.lastVpId = vp.id; targetMob.lastVpAt = G.time;
          addFloat(targetMob.x, targetMob.y - 42, String(vp.atk), "#9eeeff", 12);
          if (targetMob.hp <= 0) { targetMob.hp = 0; spawnParticles(targetMob.x, targetMob.y - 14, "#ff5544", 10, 100, 0.4); onEnemyKilled(targetMob); }
        } else {
          G.effects.push({ type: "bolt", pts: [{ x: vp.x, y: vp.y - 22 }, { x: targetMob.x, y: targetMob.y - 20 }], color: vp.classId === "elf" ? "#7cffb2" : "#80d4ff", life: 0.16, maxLife: 0.16 });
          targetMob.hp -= vp.atk; targetMob.flash = 0.1; targetMob.lastVpId = vp.id; targetMob.lastVpAt = G.time;
          addFloat(targetMob.x, targetMob.y - 42, String(vp.atk), "#9eeeff", 12);
          if (targetMob.hp <= 0) { targetMob.hp = 0; spawnParticles(targetMob.x, targetMob.y - 14, "#ff5544", 10, 100, 0.4); onEnemyKilled(targetMob); }
        }
      }
    } else {
      vp.roamTimer -= dt;
      if (vp.roamTimer <= 0 || dist(vp.x, vp.y, vp.roamX, vp.roamY) < 28) {
        var rrm = pick(G.floor.rooms);
        if (rrm) { vp.roamX = (rrm.cx + rand(-2.5, 2.5)) * TILE; vp.roamY = (rrm.cy + rand(-2.5, 2.5)) * TILE; }
        vp.roamTimer = rand(3.5, 6.5);
      }
      var ar = Math.atan2(vp.roamY - vp.y, vp.roamX - vp.x);
      vp.facing = ar;
      moveWithCollision(vp, Math.cos(ar) * (vp.spd * 0.72) * dt, Math.sin(ar) * (vp.spd * 0.72) * dt);
      vp._moving = true; vp.walkAnim += dt * 8;
    }
  }
}


/* ========== v14: CLASSIC LINEAGE MAGE SUMMONING SYSTEM ========== */
/* v1.82c: identify the 召喚控制戒指 item (flag, baseName or name) */
function isSummonControlRingItem(it) {
  if (!it) return false;
  if (it.isSummonControlRing) return true;
  if (it.baseName && String(it.baseName).indexOf("召喚控制戒指") !== -1) return true;
  return !!(it.name && String(it.name).indexOf("召喚控制戒指") !== -1);
}
/* v1.82c: 召喚控制戒指 — 只要放在背包道具內（或裝備中）即生效，免裝備 */
function hasSummonControlRing(p) {
  if (!p) return false;
  if (p.equip) {
    if (isSummonControlRingItem(p.equip.ring)) return true;
    for (var sk in p.equip) { if (isSummonControlRingItem(p.equip[sk])) return true; }
  }
  if (p.bag && p.bag.length) {
    for (var i = 0; i < p.bag.length; i++) { if (isSummonControlRingItem(p.bag[i])) return true; }
  }
  return false;
}
/* v1.82c: tapping / using the ring from the bag — never consumed, never forced to equip */
function activateSummonRingFromBag() {
  var p = G.player;
  if (!p) return;
  var msg = "💍 召喚控制戒指已在背包內生效！可直接點擊召喚列召喚獨眼巨人／幻象眼球／死亡騎士";
  if (typeof closeAllModals === "function") closeAllModals();
  G.mode = "play";
  if (p.classId === "mage") {
    var order = ["cyclops", "gaze_eye", "summon_dk"];
    var idx = order.indexOf(p.summonType);
    p.summonType = order[(idx + 1) % order.length];
    if (typeof syncSummonHud === "function") syncSummonHud();
    var bar = document.getElementById("mageSummonBar");
    if (bar) {
      bar.classList.remove("sum-ring-focus");
      void bar.offsetWidth;
      bar.classList.add("sum-ring-focus");
      setTimeout(function() { bar.classList.remove("sum-ring-focus"); }, 2200);
    }
    showToast(msg);
  } else {
    showToast("💍 召喚控制戒指已在背包內生效（免裝備）！專屬召喚為法師專用");
  }
  try { AudioEngine.sfx("coin"); } catch (_e) {}
}

/* v1.82c: 魅力 CHA 決定法師召喚物上限：<14 → 2，14–19 → 3，20–25 → 4，≥26 → 5 */
function getMaxSummons(p) {
  if (!p || p.classId !== "mage") return 0;
  var cha = (p.attrs && typeof p.attrs.cha === "number" && isFinite(p.attrs.cha)) ? p.attrs.cha : 0;
  if (cha >= 26) return 5;
  if (cha >= 20) return 4;
  if (cha >= 14) return 3;
  return 2;
}
/* v1.82c: 魅力 CHA 決定城主守衛上限：<16 → 3，16–21 → 4，22–27 → 5，≥28 → 6 */
function getMaxCastleGuards(p) {
  var cha = (p && p.attrs && typeof p.attrs.cha === "number" && isFinite(p.attrs.cha)) ? p.attrs.cha : 0;
  if (cha >= 28) return 6;
  if (cha >= 22) return 5;
  if (cha >= 16) return 4;
  return 3;
}

function selectSummonType(tid) {
  if (!G.player || !SUMMON_TYPES[tid]) return;
  var tpl = SUMMON_TYPES[tid];
  if (tpl.requiresRing && !hasSummonControlRing(G.player)) {
    AudioEngine.sfx("hit");
    showToast("🔒 背包需持有【召喚控制戒指】才可召喚此獨特神獸（放在道具內即生效・免裝備，可於村莊商店購買）！");
    addFloat(G.player.x, G.player.y - 84, "🔒 背包需持有【召喚控制戒指】", "#fbbf24", 13, true);
    return;
  }
  G.player.summonType = tid;
  AudioEngine.sfx("coin");
  syncSummonHud();
  showToast("🔮 已切換召喚獸：【" + tpl.fullName + "】— " + tpl.desc);
}

function syncSummonHud() {
  var bar = document.getElementById("mageSummonBar");
  if (!bar) return;
  var p = G.player;
  if (!p || p.classId !== "mage" || G.mode !== "play") {
    bar.style.display = "none";
    return;
  }
  bar.style.display = "flex";
  var hasRing = hasSummonControlRing(p);
  var sel = p.summonType || "ogre";
  if (!hasRing && SUMMON_TYPES[sel] && SUMMON_TYPES[sel].requiresRing) {
    sel = "ogre";
    p.summonType = "ogre";
  }
  var map = {
    ogre: "sumPickOgre",
    panther: "sumPickPanther",
    firebeast: "sumPickFire",
    cyclops: "sumPickCyclops",
    gaze_eye: "sumPickGazeEye",
    summon_dk: "sumPickDk"
  };
  for (var k in map) {
    var el = document.getElementById(map[k]);
    if (!el) continue;
    var isRingOnly = !!(SUMMON_TYPES[k] && SUMMON_TYPES[k].requiresRing);
    if (isRingOnly) {
      if (hasRing) {
        el.classList.remove("locked");
        el.classList.add("ring-unlocked");
      } else {
        el.classList.add("locked");
        el.classList.remove("ring-unlocked");
      }
    }
    if (k === sel) el.classList.add("active");
    else el.classList.remove("active");
  }
  var badge = document.getElementById("sumCountBadge");
  if (badge) {
    var maxS = getMaxSummons(p);
    var curS = G.summons ? G.summons.length : 0;
    badge.textContent = curS + "/" + maxS + (hasRing ? " ★召戒" : "");
  }
}

function castSummon(typeOverride) {
  var p = G.player;
  if (!p || p.classId !== "mage" || G.mode !== "play") return false;
  if ((p.summonCd || 0) > 0) return false;
  var tid = (typeOverride && SUMMON_TYPES[typeOverride]) ? typeOverride : (p.summonType || "ogre");
  var tpl = SUMMON_TYPES[tid];
  var hasRing = hasSummonControlRing(p);
  if (tpl.requiresRing && !hasRing) {
    if (typeOverride) {
      AudioEngine.sfx("hit");
      showToast("🔒 背包需持有【召喚控制戒指】才可召喚此獨特神獸（放在道具內即生效・免裝備，可於村莊商店購買）！");
      return false;
    }
    tid = "ogre";
    p.summonType = "ogre";
    tpl = SUMMON_TYPES[tid];
  }
  var mpCost = 18;
  if (p.mp < mpCost) {
    if (!G.autoHunt) addFloat(p.x, p.y - 82, "魔力不足（需 " + mpCost + " MP）", "#68b5ff", 13);
    return false;
  }
  var maxS = getMaxSummons(p);
  var chaBuff = (p.derived && p.derived.chaMult) ? p.derived.chaMult : 1.0;
  var ringBuff = (hasRing ? 1.35 : 1.0) * chaBuff;

  p.mp -= mpCost;
  p.summonCd = 0.75;
  p.swingAnim = 0.28;
  if (!G.summons) G.summons = [];
  if (G.summons.length >= maxS) G.summons.shift();

  var ang = (p.facing || 0) + rand(-0.6, 0.6);
  var sx = p.x + Math.cos(ang) * 56;
  var sy = p.y + Math.sin(ang) * 44;
  if (!G.inVillage && isWallAt(sx, sy)) { sx = p.x; sy = p.y; }

  var maxHp = Math.round((tpl.hpBase + (p.level - 1) * tpl.hpPerLv + (p.derived.atk || 20) * 2.2) * ringBuff);
  var atk = Math.round((tpl.atkBase + (p.level - 1) * tpl.atkPerLv + (p.derived.atk || 20) * 0.62) * ringBuff);
  var sum = {
    id: uid(), isSummon: true, typeId: tid,
    name: tpl.name, icon: tpl.icon, sprite: tpl.sprite,
    x: sx, y: sy, radius: tpl.radius, targetH: tpl.targetH,
    hp: maxHp, maxHp: maxHp, atk: atk, spd: tpl.spd,
    atkCd: 0.25, baseAtkCd: tpl.atkCd, range: tpl.range, crit: tpl.crit,
    tauntRange: tpl.tauntRange, color: tpl.color,
    requiresRing: !!tpl.requiresRing, ranged: !!tpl.ranged,
    floating: !!tpl.floating, darkAura: !!tpl.darkAura,
    aoeRadius: tpl.aoeRadius || 0, defReduction: tpl.defReduction || 0,
    ringBuffed: ringBuff > 1,
    facing: p.facing || 0, _faceLeft: false, walkAnim: rand(0, 6),
    lunge: 0, flash: 0
  };
  G.summons.push(sum);

  AudioEngine.sfx("levelup");
  var cCol = tid === "summon_dk" ? "#581c87" : (tid === "cyclops" ? "#ff9b38" : (tid === "gaze_eye" ? "#38bdf8" : "#7c9bff"));
  var pCol = tid === "summon_dk" ? "#1e0533" : (tid === "cyclops" ? "#fbbf24" : (tid === "gaze_eye" ? "#a855f7" : "#9c6bff"));
  G.effects.push({ type: "summon_circle", x: sx, y: sy, color: cCol, life: 0.85, maxLife: 0.85 });
  G.effects.push({ type: "pillar", x: sx, y: sy, color: pCol, life: 0.68, maxLife: 0.68 });
  for (var pi = 0; pi < 20; pi++) {
    var pa = rand(0, Math.PI * 2), psp = rand(40, 155);
    var ptc = tid === "summon_dk" ? (pi % 2 ? "#140424" : "#c026d3") : (pi % 2 ? cCol : pCol);
    G.particles.push({ x: sx, y: sy - 10, vx: Math.cos(pa) * psp, vy: -rand(50, 165), r: rand(2.4, 4.8), color: ptc, life: 0.56, maxLife: 0.56 });
  }
  addFloat(sx, sy - 70, (tpl.requiresRing ? "💍 獨特召喚【" : "🔮 召喚【") + tpl.name + "】！", tid === "summon_dk" ? "#e879f9" : (tid === "cyclops" ? "#fdba74" : "#8cf4ff"), 15, true);
  syncSummonHud();
  return sum;
}

function drawSummon(c, s) {
  var cx = Math.cos(s.facing || 0);
  if (Math.abs(cx) > 0.12) s._faceLeft = cx < 0;
  var phase = artHash(s.id);
  var t = G.time || 0;
  var fy = s.y + 15;
  var floatOff = s.floating ? (Math.sin(t * 4.0 + phase) * 7 - 12) : 0;

  c.save();
  if (s.typeId === "summon_dk" || s.darkAura) {
    var pulse = 0.86 + Math.sin(t * 5.2 + phase) * 0.14;
    var dg = c.createRadialGradient(s.x, fy, 4, s.x, fy, 44 * pulse);
    dg.addColorStop(0, "rgba(4, 1, 10, 0.95)");
    dg.addColorStop(0.52, "rgba(28, 6, 48, 0.80)");
    dg.addColorStop(0.82, "rgba(126, 34, 206, 0.46)");
    dg.addColorStop(1, "rgba(0, 0, 0, 0)");
    c.fillStyle = dg;
    c.beginPath(); c.ellipse(s.x, fy, 44 * pulse, 18 * pulse, 0, 0, Math.PI * 2); c.fill();

    c.strokeStyle = "#090212"; c.lineWidth = 4.2; c.globalAlpha = 0.94;
    c.beginPath(); c.ellipse(s.x, fy, 30 * pulse, 12.5 * pulse, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "#9333ea"; c.lineWidth = 1.8; c.globalAlpha = 0.92;
    c.shadowColor = "#7e22ce"; c.shadowBlur = 14;
    c.beginPath(); c.ellipse(s.x, fy, 26 * pulse, 10.5 * pulse, 0, 0, Math.PI * 2); c.stroke();

    var bodyY = s.y - 26;
    var ag = c.createRadialGradient(s.x, bodyY, 8, s.x, bodyY, 54 * pulse);
    ag.addColorStop(0, "rgba(5, 2, 12, 0.92)");
    ag.addColorStop(0.55, "rgba(22, 4, 40, 0.76)");
    ag.addColorStop(0.80, "rgba(147, 51, 234, 0.38)");
    ag.addColorStop(1, "rgba(0, 0, 0, 0)");
    c.fillStyle = ag;
    c.beginPath(); c.ellipse(s.x, bodyY, 44 * pulse, 56 * pulse, 0, 0, Math.PI * 2); c.fill();

    for (var wi = 0; wi < 6; wi++) {
      var wa = t * 2.8 + wi * (Math.PI / 3) + phase;
      var wx = s.x + Math.cos(wa) * (24 + Math.sin(t * 4 + wi) * 6);
      var wy = s.y - 6 - ((t * 44 + wi * 14) % 58);
      var wr = 5.5 + Math.sin(t * 6 + wi) * 2.2;
      c.fillStyle = wi % 2 === 0 ? "rgba(8, 2, 16, 0.90)" : "rgba(126, 34, 206, 0.68)";
      c.shadowColor = wi % 2 === 0 ? "#000000" : "#e11d48";
      c.shadowBlur = 10;
      c.beginPath(); c.arc(wx, wy, wr, 0, Math.PI * 2); c.fill();
    }
    c.lineWidth = 1.8;
    for (var ai = 0; ai < 2; ai++) {
      var aAng = t * 5.5 + ai * Math.PI + phase;
      var ax0 = s.x + Math.cos(aAng) * 22, ay0 = s.y - 8;
      var ax1 = s.x + Math.cos(aAng + 0.5) * 30, ay1 = s.y - 34;
      var ax2 = s.x + Math.cos(aAng - 0.3) * 18, ay2 = s.y - 56;
      c.strokeStyle = ai === 0 ? "#c084fc" : "#f43f5e";
      c.shadowColor = "#581c87"; c.shadowBlur = 12;
      c.beginPath(); c.moveTo(ax0, ay0); c.lineTo(ax1, ay1); c.lineTo(ax2, ay2); c.stroke();
    }
  } else if (s.typeId === "gaze_eye") {
    c.strokeStyle = "#38bdf8"; c.lineWidth = 2.0; c.globalAlpha = 0.88;
    c.shadowColor = "#a855f7"; c.shadowBlur = 12;
    c.beginPath(); c.ellipse(s.x, fy, 22, 9, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "#c084fc"; c.lineWidth = 1.4; c.globalAlpha = 0.72;
    c.beginPath(); c.ellipse(s.x, fy, 28, 11.5, 0, 0, Math.PI * 2); c.stroke();
  } else if (s.typeId === "cyclops") {
    c.strokeStyle = "#ff9b38"; c.lineWidth = 2.4; c.globalAlpha = 0.92;
    c.shadowColor = "#ff9b38"; c.shadowBlur = 10;
    c.beginPath(); c.ellipse(s.x, fy, 28, 11.5, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "#ffe066"; c.lineWidth = 1.5; c.globalAlpha = 0.78;
    c.beginPath(); c.ellipse(s.x, fy, 33, 13.5, 0, 0, Math.PI * 2); c.stroke();
  } else {
    c.strokeStyle = "#4dffe8"; c.lineWidth = 2.0; c.globalAlpha = 0.88;
    c.beginPath(); c.ellipse(s.x, fy, 22, 9, 0, 0, Math.PI * 2); c.stroke();
    if (s.ringBuffed) {
      c.strokeStyle = "#ffe066"; c.lineWidth = 1.4; c.globalAlpha = 0.72;
      c.beginPath(); c.ellipse(s.x, fy, 26, 11, 0, 0, Math.PI * 2); c.stroke();
    }
  }
  c.restore();

  var glowCol = s.typeId === "summon_dk" ? "#090214"
    : (s.typeId === "gaze_eye" ? "#60d8ff"
    : (s.typeId === "cyclops" ? "#ff9b38"
    : (s.typeId === "firebeast" ? "#ff6b2b" : (s.ringBuffed ? "#6df0ff" : null))));
  var glowBl = s.typeId === "summon_dk" ? 24 : (s.typeId === "gaze_eye" ? 14 : (s.typeId === "cyclops" ? 12 : (s.typeId === "firebeast" ? 10 : 7)));

  drawSpriteEntity(c, s.sprite, s.x, s.y + floatOff, s.targetH || 70, !!s._faceLeft, {
    moving: true,
    walkAnim: s.walkAnim || 0,
    phase: phase,
    glowColor: glowCol,
    glowBlur: glowBl,
    flash: s.flash > 0,
    lunge: s.lunge || 0,
    facing: s.facing,
    footOffset: 15 - floatOff,
    shadowRx: s.floating ? s.radius * 1.15 : s.radius * 1.45,
    friendly: true
  });

  if (s.typeId === "summon_dk" || s.darkAura) {
    c.save();
    for (var fi = 0; fi < 3; fi++) {
      var fa = -t * 3.6 + fi * 2.1 + phase;
      var fx = s.x + Math.cos(fa) * 20;
      var fy2 = s.y - 18 + Math.sin(fa * 1.7) * 18;
      c.fillStyle = fi === 0 ? "rgba(6, 2, 14, 0.85)" : "rgba(168, 85, 247, 0.72)";
      c.shadowColor = "#000000"; c.shadowBlur = 8;
      c.beginPath(); c.arc(fx, fy2, 4.2, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  var bw = s.requiresRing ? 58 : 50;
  var barY = s.y + floatOff - (s.targetH || 70) + 2;
  c.fillStyle = "rgba(0,0,0,0.85)"; c.fillRect(s.x - bw / 2 - 1, barY - 1, bw + 2, 6);
  var borderCol = s.typeId === "summon_dk" ? "#c084fc" : (s.typeId === "cyclops" ? "#fbbf24" : "#48d8e8");
  var fillCol = s.typeId === "summon_dk" ? "#a855f7" : (s.typeId === "cyclops" ? "#ff9b38" : "#4dffe8");
  c.strokeStyle = borderCol; c.lineWidth = 1; c.strokeRect(s.x - bw / 2 - 1, barY - 1, bw + 2, 6);
  c.fillStyle = fillCol;
  c.fillRect(s.x - bw / 2, barY, bw * Math.max(0, s.hp / s.maxHp), 4);
  c.font = "bold 11px sans-serif"; c.textAlign = "center";
  c.strokeStyle = "#000"; c.lineWidth = 3;
  var lbl = s.typeId === "summon_dk" ? "[暗黑神獸] 死亡騎士" : (s.requiresRing ? "[神獸] " + s.name : "[召喚] " + s.name);
  c.strokeText(lbl, s.x, barY - 4);
  c.fillStyle = s.typeId === "summon_dk" ? "#e879f9" : (s.typeId === "cyclops" ? "#fde68a" : (s.typeId === "gaze_eye" ? "#7dd3fc" : "#7af8ff"));
  c.fillText(lbl, s.x, barY - 4);
}


/* ========== v1.82c: CASTLE LORD "SUMMON GUARD" HUD BUTTON (CHA-SCALED 3~6 GUARDS) ========== */
var CASTLE_GUARD_MAX = 3;
function guardFormationOffset(i) {
  var offs = [{ x: -54, y: 26 }, { x: 54, y: 26 }, { x: 0, y: 66 }, { x: -92, y: 58 }, { x: 92, y: 58 }, { x: -46, y: 104 }, { x: 46, y: 104 }];
  return offs[((i % offs.length) + offs.length) % offs.length];
}
function isCastleLordPlayer(p) {
  if (!p) return false;
  var c = p.conqueredCastles || {};
  return !!(c.orc_siege || c.giran_siege || c.heine_siege || p.castleLordTitle);
}
function castleLordGuardKey(p) {
  var c = p.conqueredCastles || {};
  if (p.activeGuardType && CASTLE_GUARDS[p.activeGuardType] && p.activeGuardType !== "royal_guard") {
    var ak = p.activeGuardType, cid = CASTLE_GUARDS[ak].castleId;
    if (!cid || c[cid] || p.castleLordTitle) return ak;
  }
  if (c.orc_siege) return "orc";
  if (c.giran_siege) return "giran";
  if (c.heine_siege) return "heine";
  return "orc";
}
function aliveCastleGuards() {
  var out = [];
  if (!G.guards) return out;
  for (var i = 0; i < G.guards.length; i++) if (G.guards[i].hp > 0 && G.guards[i].guardKey !== "royal_guard") out.push(G.guards[i]);
  return out;
}
function makeCastleGuard(p, guardKey, idx) {
  var gd = CASTLE_GUARDS[guardKey];
  var chaMult = (p.derived && p.derived.chaMult) ? p.derived.chaMult : 1.0;
  var royalAllyBonus = (p.classId === "royal") ? 1.18 : 1.0;
  var maxHp = Math.round(p.maxHp * gd.hpMult * chaMult * royalAllyBonus);
  var atk = Math.max(24, Math.round(p.derived.atk * gd.atkMult * chaMult * royalAllyBonus));
  var fo = guardFormationOffset(idx);
  var gx = p.x + fo.x, gy = p.y + fo.y;
  if (!G.inVillage && G.floor && typeof findWalkableNear === "function") {
    var sp = findWalkableNear(gx, gy, 0, 40);
    if (sp) { gx = sp.x; gy = sp.y; }
  }
  return {
    id: uid(), guardKey: guardKey, name: gd.name, sprite: gd.sprite, color: gd.color,
    x: gx, y: gy, vx: 0, vy: 0, hp: maxHp, maxHp: maxHp, atk: atk,
    range: gd.range, atkCd: 0.25 + idx * 0.18, cdBase: gd.cd,
    radius: 17, facing: 0, faceLeft: false, walkAnim: idx * 1.5, flash: 0, lunge: 0, stuckTimer: 0
  };
}
function regroupCastleGuards() {
  var p = G.player;
  var alive = aliveCastleGuards();
  for (var i = 0; i < alive.length; i++) {
    var g = alive[i];
    var fo = guardFormationOffset(i);
    var gx = p.x + fo.x, gy = p.y + fo.y;
    if (!G.inVillage && G.floor && typeof findWalkableNear === "function") {
      var sp = findWalkableNear(gx, gy, 0, 36);
      if (sp) { gx = sp.x; gy = sp.y; }
    }
    g.x = gx; g.y = gy; g.vx = 0; g.vy = 0; g.stuckTimer = 0;
    G.effects.push({ type: "summon_circle", x: g.x, y: g.y, color: g.color || "#fde047", life: 0.6, maxLife: 0.6 });
  }
}
function castleGuardButtonTap() {
  var p = G.player;
  if (!p || !isCastleLordPlayer(p)) return;
  if (!G.guards) G.guards = [];
  // drop dead entries
  for (var d = G.guards.length - 1; d >= 0; d--) if (G.guards[d].hp <= 0) G.guards.splice(d, 1);
  var alive = aliveCastleGuards();
  if (alive.length >= getMaxCastleGuards(p)) {
    regroupCastleGuards();
    showToast("🛡️ " + alive.length + " 位城堡守衛已集結！");
    AudioEngine.sfx("coin");
    syncCastleGuardBtn();
    return;
  }
  // remove royal escort placeholders when calling castle guards
  for (var r = G.guards.length - 1; r >= 0; r--) if (G.guards[r].guardKey === "royal_guard") G.guards.splice(r, 1);
  var gk = castleLordGuardKey(p);
  p.activeGuardType = gk;
  var idx = aliveCastleGuards().length;
  var ng = makeCastleGuard(p, gk, idx);
  G.guards.push(ng);
  G.effects.push({ type: "ring", x: ng.x, y: ng.y, r: 10, maxR: 52, color: ng.color, life: 0.4, maxLife: 0.4 });
  spawnParticles(ng.x, ng.y - 16, ng.color, 16, 120, 0.45);
  AudioEngine.sfx("levelup");
  var n = aliveCastleGuards().length;
  showToast("🛡️ 召喚【" + CASTLE_GUARDS[gk].name + "】！城堡守衛 " + n + "/" + getMaxCastleGuards(p) + (n < getMaxCastleGuards(p) ? "" : "（已滿，再按可集結）"));
  if (typeof renderGuardBar === "function") renderGuardBar();
  syncCastleGuardBtn();
}
function syncCastleGuardBtn() {
  var layer = document.getElementById("hudLayer");
  if (!layer) return;
  var btn = document.getElementById("castleGuardSummonBtn");
  var p = G.player;
  var show = (G.mode === "play" || G.mode === "modal") && p && isCastleLordPlayer(p) && document.getElementById("titleScreen").style.display === "none";
  if (!show) { if (btn) btn.style.display = "none"; return; }
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "castleGuardSummonBtn";
    btn.className = "castle-guard-summon-btn";
    btn.type = "button";
    btn.title = "城主專屬：召喚城堡守衛（魅力決定上限 3～6 位）";
    btn.onclick = function(ev) { ev.preventDefault(); ev.stopPropagation(); castleGuardButtonTap(); };
    layer.appendChild(btn);
  }
  btn.style.display = "flex";
  var n = Math.min(getMaxCastleGuards(p), aliveCastleGuards().length);
  var txt = "🛡️ 召守衛 " + n + "/" + getMaxCastleGuards(p);
  if (btn.textContent !== txt) btn.textContent = txt;
  btn.classList.toggle("full", n >= getMaxCastleGuards(p));
  positionCastleGuardBtn(btn);
}
function _hudRectVisible(el) {
  if (!el) return null;
  var cs = window.getComputedStyle(el);
  if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity || "1") === 0) return null;
  var r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return null;
  return r;
}
function positionCastleGuardBtn(btn) {
  var layer = document.getElementById("hudLayer");
  var lr = layer.getBoundingClientRect();
  var left = 12, top = 0;
  var tl = _hudRectVisible(document.getElementById("hudTopLeft"));
  if (tl) { top = tl.bottom - lr.top; left = Math.max(10, tl.left - lr.left); }
  var strip = document.getElementById("v18StatusStrip");
  if (strip) {
    for (var c = 0; c < strip.children.length; c++) {
      var cr = _hudRectVisible(strip.children[c]);
      if (cr) top = Math.max(top, cr.bottom - lr.top);
    }
  }
  var badge = _hudRectVisible(document.getElementById("expBuffBadge"));
  if (badge) top = Math.max(top, badge.bottom - lr.top);
  var t = Math.round(top + 8);
  btn.style.left = Math.round(left) + "px";
  btn.style.top = t + "px";
  // Avoid overlap with bottom controls (mage summon bar, joystick, skill bar, chat) on short screens
  var obstacles = ["mageSummonBar", "lwChatBox", "joystickZone", "touchControls", "skillBar", "contextPrompt"];
  var br = btn.getBoundingClientRect();
  for (var k = 0; k < 2; k++) {
    br = btn.getBoundingClientRect();
    for (var o = 0; o < obstacles.length; o++) {
      var orr = _hudRectVisible(document.getElementById(obstacles[o]));
      if (!orr) continue;
      var overlap = !(br.right < orr.left || br.left > orr.right || br.bottom < orr.top || br.top > orr.bottom);
      if (overlap && orr.top - lr.top - br.height - 6 > 0) {
        btn.style.top = Math.round(orr.top - lr.top - br.height - 6) + "px";
      }
    }
  }
}
if (!window.__castleGuardTicker) {
  window.__castleGuardTicker = setInterval(function() { try { syncCastleGuardBtn(); } catch (e) {} }, 300);
}

function summonMoveSpeed(s, p) {
  var pSpd = (p && p.derived && p.derived.spd) ? p.derived.spd : 212;
  if (s.typeId === "summon_dk") return Math.max(350, pSpd * 1.40);
  if (s.typeId === "panther") return Math.max(340, pSpd * 1.38);
  if (s.typeId === "gaze_eye") return Math.max(290, pSpd * 1.20);
  if (s.typeId === "firebeast") return Math.max(275, pSpd * 1.16);
  if (s.typeId === "cyclops") return Math.max(265, pSpd * 1.12);
  return Math.max(250, pSpd * 1.08);
}

function blinkSummonToMage(s, p) {
  var spot = findWalkableNear(p.x, p.y, 30, 62);
  s.x = spot.x; s.y = spot.y;
  s.stuckTimer = 0;
  s._lastX = s.x; s._lastY = s.y;
  G.effects.push({ type: "summon_circle", x: s.x, y: s.y, color: "#7dd3fc", life: 0.7, maxLife: 0.7 });
  spawnParticles(s.x, s.y - 12, "#7dd3fc", 14, 90, 0.4);
}

/* ========== v18: ALL-CLASS CASTLE LORD ESCORT GUARDS ========== */
function selectCastleGuard(guardKey) {
  var p = G.player;
  if (!p || !CASTLE_GUARDS[guardKey]) return;
  p.activeGuardType = guardKey;
  summonCastleGuards(guardKey);
  if (typeof renderGuardBar === "function") renderGuardBar();
  saveGame();
}

function summonCastleGuards(guardKey, quiet) {
  var p = G.player;
  var gd = CASTLE_GUARDS[guardKey];
  if (!p || !gd) return;
  G.guards = [];
  var chaMult = (p.derived && p.derived.chaMult) ? p.derived.chaMult : 1.0;
  var royalAllyBonus = (p.classId === "royal") ? 1.18 : 1.0;
  var maxHp = Math.round(p.maxHp * gd.hpMult * chaMult * royalAllyBonus);
  var atk = Math.max(24, Math.round(p.derived.atk * gd.atkMult * chaMult * royalAllyBonus));
  var count = guardKey === "royal_guard" ? ((p.attrs && p.attrs.cha >= 18) ? 2 : 1) : ((p.attrs && p.attrs.cha >= 18) ? 3 : 2);
  for (var i = 0; i < count; i++) {
    var _fo = guardFormationOffset(i);
    var gx = p.x + _fo.x, gy = p.y + _fo.y;
    G.guards.push({
      id: uid(), guardKey: guardKey, name: gd.name, sprite: gd.sprite, color: gd.color,
      x: gx, y: gy, vx: 0, vy: 0, hp: maxHp, maxHp: maxHp, atk: atk,
      range: gd.range, atkCd: 0.25 + i * 0.18, cdBase: gd.cd,
      radius: 17, facing: 0, faceLeft: false, walkAnim: i * 1.5, flash: 0, lunge: 0, stuckTimer: 0
    });
    G.effects.push({ type: "ring", x: gx, y: gy, r: 10, maxR: 48, color: gd.color, life: 0.35, maxLife: 0.35 });
  }
  if (!quiet) showToast("🛡️ 已召集【" + gd.name + "】×2 隨行出戰！（" + gd.skillName + "）");
}

function drawGuardFallbackWarrior(c, g, gd) {
  // v1.82c: rich vector warrior fallback — guards are never invisible even if the sprite is missing
  var key = g.guardKey || "orc";
  var armor = key === "giran" ? "#2563eb" : (key === "heine" ? "#e2e8f0" : (key === "royal_guard" ? "#d4a017" : "#c2622a"));
  var trim = key === "heine" ? "#94a3b8" : "#fde047";
  var h = 78, fy = g.y + 16;
  c.save();
  c.translate(g.x, fy);
  if (g.faceLeft) c.scale(-1, 1);
  c.lineWidth = 2; c.strokeStyle = "#120c08";
  c.fillStyle = "#3b2a1a";
  c.fillRect(-h * 0.17, -h * 0.30, h * 0.13, h * 0.30);
  c.fillRect(h * 0.04, -h * 0.30, h * 0.13, h * 0.30);
  c.fillStyle = armor;
  c.beginPath(); c.moveTo(-h * 0.24, -h * 0.26); c.lineTo(-h * 0.19, -h * 0.66); c.lineTo(h * 0.19, -h * 0.66); c.lineTo(h * 0.24, -h * 0.26); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = trim; c.fillRect(-h * 0.2, -h * 0.40, h * 0.4, h * 0.05);
  c.fillStyle = armor;
  c.beginPath(); c.arc(-h * 0.22, -h * 0.62, h * 0.09, 0, Math.PI * 2); c.arc(h * 0.22, -h * 0.62, h * 0.09, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = "#f1d2b0";
  c.beginPath(); c.arc(0, -h * 0.76, h * 0.11, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = armor;
  c.beginPath(); c.arc(0, -h * 0.79, h * 0.13, Math.PI, 0); c.lineTo(h * 0.13, -h * 0.74); c.lineTo(-h * 0.13, -h * 0.74); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = trim; c.fillRect(-h * 0.02, -h * 1.0, h * 0.04, h * 0.12);
  // spear / sword
  c.strokeStyle = "#d6d3d1"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(h * 0.30, -h * 0.05); c.lineTo(h * 0.30, -h * 0.95); c.stroke();
  c.fillStyle = "#f8fafc"; c.beginPath(); c.moveTo(h * 0.30, -h * 1.08); c.lineTo(h * 0.25, -h * 0.94); c.lineTo(h * 0.35, -h * 0.94); c.closePath(); c.fill();
  // shield
  c.fillStyle = armor; c.strokeStyle = trim; c.lineWidth = 2;
  c.beginPath(); c.ellipse(-h * 0.30, -h * 0.46, h * 0.11, h * 0.16, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
}
function drawGuard(c, g) {
  if (!g || !isFinite(g.x) || !isFinite(g.y)) return;
  var gd = CASTLE_GUARDS[g.guardKey] || CASTLE_GUARDS.orc;
  var spriteKey = g.sprite || gd.sprite;
  var img = SpriteImgs[spriteKey];
  // glowing royal guard ring under feet
  c.save();
  var pulse = 0.75 + Math.sin((G.time || 0) * 4 + (g.walkAnim || 0)) * 0.2;
  var rg = c.createRadialGradient(g.x, g.y + 16, 2, g.x, g.y + 16, 34);
  rg.addColorStop(0, "rgba(253, 224, 71, 0.35)"); rg.addColorStop(1, "rgba(253, 224, 71, 0)");
  c.fillStyle = rg; c.beginPath(); c.ellipse(g.x, g.y + 16, 34, 14, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = gd.color || "#fde047"; c.lineWidth = 2.6; c.globalAlpha = pulse;
  c.shadowColor = gd.color || "#fde047"; c.shadowBlur = 10;
  c.beginPath(); c.ellipse(g.x, g.y + 16, 27, 11, 0, 0, Math.PI * 2); c.stroke();
  c.restore();
  if (spriteReady(img)) {
    drawSpriteEntity(c, spriteKey, g.x, g.y, 82, g.faceLeft, {
      moving: Math.hypot(g.vx || 0, g.vy || 0) > 10,
      walkAnim: g.walkAnim,
      lunge: g.lunge || 0,
      facing: g.facing || 0,
      flash: g.flash > 0,
      auraColor: gd.color,
      glowColor: gd.color,
      glowBlur: 12,
      friendly: true
    });
  } else {
    drawGuardFallbackWarrior(c, g, gd);
  }
  c.save();
  c.font = "900 11.5px sans-serif"; c.textAlign = "center";
  c.strokeStyle = "#000"; c.lineWidth = 3.2;
  var tag = g.guardKey === "royal_guard" ? ("👑 " + g.name) : ("🛡️ " + (g.name || gd.name));
  c.strokeText(tag, g.x, g.y - 76);
  c.fillStyle = "#fde047";
  c.fillText(tag, g.x, g.y - 76);
  var bw = 46, bh = 5, bx = g.x - bw / 2, by = g.y - 70;
  c.fillStyle = "rgba(0,0,0,0.78)"; c.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
  c.strokeStyle = "#fde047"; c.lineWidth = 1; c.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
  c.fillStyle = "#4ade80"; c.fillRect(bx, by, bw * clamp((g.hp || 0) / (g.maxHp || 1), 0, 1), bh);
  c.restore();
  g._drawnFrame = G.time;
}

function moveGuardStep(g, dx, dy) {
  if (G.inVillage || !G.floor) { g.x += dx; g.y += dy; }
  else moveWithCollision(g, dx, dy);
}

function ensureGuardsNearPlayer(quiet) {
  var p = G.player;
  if (!p) return;
  if ((!G.guards || !G.guards.length) && p.activeGuardType && CASTLE_GUARDS[p.activeGuardType]) {
    if (isCastleLordPlayer(p)) return; // v1.82c: castle lord guards are summoned manually via 🛡️ 召守衛 button
    summonCastleGuards(p.activeGuardType, !!quiet);
    return;
  }
  if ((!G.guards || !G.guards.length) && p.classId === "royal" && CASTLE_GUARDS.royal_guard) {
    summonCastleGuards("royal_guard", true);
    return;
  }
  if (G.guards && G.guards.length) {
    for (var gi = 0; gi < G.guards.length; gi++) {
      var _fo0 = guardFormationOffset(gi);
      var gx = p.x + _fo0.x, gy = p.y + _fo0.y;
      if (!G.inVillage && G.floor && typeof findWalkableNear === "function") {
        var sp = findWalkableNear(p.x, p.y, 28, 64);
        gx = sp.x; gy = sp.y;
      }
      G.guards[gi].x = gx; G.guards[gi].y = gy;
      G.guards[gi].vx = 0; G.guards[gi].vy = 0;
      G.guards[gi].stuckTimer = 0;
    }
  }
}

function updateGuards(dt) {
  var p = G.player;
  if (!p) return;
  if ((!G.guards || !G.guards.length) && p.activeGuardType && CASTLE_GUARDS[p.activeGuardType]) {
    if (!isCastleLordPlayer(p)) summonCastleGuards(p.activeGuardType, true);
  } else if ((!G.guards || !G.guards.length) && p.classId === "royal" && CASTLE_GUARDS.royal_guard) {
    summonCastleGuards("royal_guard", true);
  }
  if (!G.guards || !G.guards.length) return;
  var pSpd = Math.max(160, (p.derived && p.derived.spd) || 215);
  var gSpd = Math.max(270, pSpd * 1.15);

  for (var i = 0; i < G.guards.length; i++) {
    var g = G.guards[i];
    if (g.hp <= 0) { G.guards.splice(i, 1); i--; if (typeof syncCastleGuardBtn === "function") syncCastleGuardBtn(); continue; }
    if (g.flash > 0) g.flash = Math.max(0, g.flash - dt);
    if (g.lunge > 0) g.lunge = Math.max(0, g.lunge - dt * 4);
    if (g.atkCd > 0) g.atkCd -= dt;

    var dp = dist(g.x, g.y, p.x, p.y);
    if (dp > 440 || g.stuckTimer > 1.4) {
      var _fo1 = guardFormationOffset(i);
      g.x = p.x + _fo1.x;
      g.y = p.y + _fo1.y;
      g.stuckTimer = 0;
      G.effects.push({ type: "ring", x: g.x, y: g.y, r: 8, maxR: 40, color: g.color, life: 0.28, maxLife: 0.28 });
    }

    var best = null, bestD = 420, bestIsVp = false;
    if (!G.inVillage && G.floor && G.floor.enemies) {
    for (var ei = 0; ei < G.floor.enemies.length; ei++) {
      var e = G.floor.enemies[ei];
      if (e.hp <= 0) continue;
      if (e.siegeKind === "tower" && G.siege && G.siege.phase < 2) continue;
      var de = dist(g.x, g.y, e.x, e.y);
      if (de < bestD) { bestD = de; best = e; bestIsVp = false; }
    }
    }
    if (!G.inVillage && G.floor && G.floor.vplayers) {
      for (var vi = 0; vi < G.floor.vplayers.length; vi++) {
        var vp = G.floor.vplayers[vi];
        if (vp.hp <= 0 || !canHitVirtualPlayer(vp)) continue;
        var dv = dist(g.x, g.y, vp.x, vp.y);
        if (dv < bestD) { bestD = dv; best = vp; bestIsVp = true; }
      }
    }

    var ox = g.x, oy = g.y;
    if (best && !G.inVillage) {
      var ang = Math.atan2(best.y - g.y, best.x - g.x);
      g.facing = ang;
      if (Math.abs(Math.cos(ang)) > 0.1) g.faceLeft = Math.cos(ang) < 0;
      if (bestD > g.range * 0.85) {
        g.vx = Math.cos(ang) * gSpd; g.vy = Math.sin(ang) * gSpd;
        moveGuardStep(g, g.vx * dt, g.vy * dt);
        g.walkAnim += dt * 11;
      } else {
        g.vx = 0; g.vy = 0;
        if (g.atkCd <= 0) {
          g.atkCd = g.cdBase;
          g.lunge = 1.0;
          var dmg = Math.max(20, Math.round(p.derived.atk * CASTLE_GUARDS[g.guardKey].atkMult));
          if (g.guardKey === "orc") {
            AudioEngine.sfx("arrow");
            G.projectiles.push({
              friendly: true, crossbow: true, x: g.x + Math.cos(ang) * 18, y: g.y - 26,
              vx: Math.cos(ang) * 820, vy: Math.sin(ang) * 820,
              r: 6, dmg: dmg, color: "#fb923c", pierce: 1, hitIds: {}, life: 0.75, arrow: true, homingId: best.id
            });
          } else if (g.guardKey === "giran") {
            AudioEngine.sfx("slash_heavy");
            var sx0 = g.x, sy0 = g.y;
            for (var sbi = 1; sbi <= 3; sbi++) {
              G.afterimages.push({ x: sx0 + Math.cos(ang) * (sbi * 22), y: sy0 + Math.sin(ang) * (sbi * 14), life: 0.24 - sbi * 0.04, maxLife: 0.24, color: "#38bdf8" });
            }
            moveGuardStep(g, Math.cos(ang) * Math.min(72, bestD * 0.55), Math.sin(ang) * Math.min(72, bestD * 0.55));
            G.effects.push({ type: "spear_beam", x1: sx0, y1: sy0 - 22, x2: best.x + Math.cos(ang) * 28, y2: best.y - 22 + Math.sin(ang) * 16, color: "#38bdf8", life: 0.26, maxLife: 0.26 });
            if (bestIsVp) damageVPlayer(best, dmg * 1.18);
            else damageEnemy(best, dmg * 1.18, false, ang);
            spawnParticles(best.x, best.y - 20, "#38bdf8", 12, 180, 0.35);
          } else {
            AudioEngine.sfx("slash_heavy");
            G.projectiles.push({
              friendly: true, swordWave: true, x: g.x + Math.cos(ang) * 20, y: g.y - 26,
              vx: Math.cos(ang) * 560, vy: Math.sin(ang) * 560,
              r: 24, dmg: dmg * 1.15, color: "#f0f9ff", pierce: 4, hitIds: {}, life: 0.65
            });
            spawnParticles(g.x + Math.cos(ang) * 24, g.y - 24, "#e0f2fe", 10, 150, 0.32);
          }
        }
      }
    } else {
      var _fo2 = guardFormationOffset(i);
      var fx = p.x + _fo2.x, fy = p.y + _fo2.y;
      var df = dist(g.x, g.y, fx, fy);
      if (df > 20) {
        var fa = Math.atan2(fy - g.y, fx - g.x);
        g.facing = fa;
        if (Math.abs(Math.cos(fa)) > 0.1) g.faceLeft = Math.cos(fa) < 0;
        g.vx = Math.cos(fa) * gSpd; g.vy = Math.sin(fa) * gSpd;
        moveGuardStep(g, g.vx * dt, g.vy * dt);
        g.walkAnim += dt * 10;
      } else { g.vx = 0; g.vy = 0; }
    }
    if (Math.hypot(g.vx, g.vy) > 40 && dist(ox, oy, g.x, g.y) < 1.5) g.stuckTimer += dt;
    else g.stuckTimer = 0;
  }
}

/* ========== v18: 15-MINUTE RENTAL EXPIRY & CHEEKY PUBLIC ROAST ========== */
var _rentalCheckAcc = 0;
function checkRentalExpiry() {
  var p = G.player;
  if (!p) return { expiredCount: 0, minRemainingMs: null };
  var now = Date.now();
  var expired = [];
  var minRem = Infinity;

  for (var i = 0; i < SLOT_KEYS.length; i++) {
    var sk = SLOT_KEYS[i];
    var it = p.equip[sk];
    if (it && it.isRental && it.expiresAt) {
      if (now >= it.expiresAt) { expired.push(it.name); p.equip[sk] = null; }
      else minRem = Math.min(minRem, it.expiresAt - now);
    }
  }
  for (var bi = p.bag.length - 1; bi >= 0; bi--) {
    var bit = p.bag[bi];
    if (bit && bit.isRental && bit.expiresAt) {
      if (now >= bit.expiresAt) { expired.push(bit.name); p.bag.splice(bi, 1); }
      else minRem = Math.min(minRem, bit.expiresAt - now);
    }
  }

  var pill = document.getElementById("rentalTimerPill");
  if (pill) {
    if (minRem < Infinity) {
      var secs = Math.max(0, Math.ceil(minRem / 1000));
      var mm = Math.floor(secs / 60), ss = secs % 60;
      pill.textContent = "⏱ 課金神裝剩餘 " + String(mm).padStart(2, "0") + ":" + String(ss).padStart(2, "0");
      pill.classList.add("show");
    } else {
      pill.classList.remove("show");
    }
  }

  if (expired.length > 0) {
    if (!p.equip.weapon) {
      p.equip.weapon = { id: uid(), name: (p.classId === "elf" ? "新手長弓" : (p.classId === "mage" ? "新手魔杖" : "新手騎士長劍")), baseName: "新手武器", slot: "weapon", rarity: "white", enhance: 0, allowedClasses: [p.classId], stats: { atk: 14 }, score: 42 };
    }
    recalcPlayerStats(p, false);
    AudioEngine.sfx("roast_trombone");
    var rb = document.getElementById("roastBanner");
    if (rb) rb.classList.add("show");
    showToast("💸 沒錢我收走嚕！小朋友不要偷爸爸的錢 😝");
    broadcastMarquee("💸【租賃神裝回收】沒錢我收走嚕！小朋友不要偷爸爸的錢 😝", "hero");
    pushLwChat("system", "[系統公告] 💸 玩家的租賃神裝已到期回收！「沒錢我收走嚕，小朋友不要偷爸爸的錢」想繼續當台幣戰士請快點再模擬儲值！");
    syncHudNow();
    saveGame();
  }
  return { expiredCount: expired.length, minRemainingMs: minRem < Infinity ? minRem : null };
}

/* ========== v1.82c: REAL-TIME COUNTDOWN TICKER (defense / whale rental / EXP boost) ========== */
if (!window.__lwCountdownTicker) {
  window.__lwCountdownTicker = setInterval(function() {
    try {
      if (!G.player || G.mode === "title") return;
      if (typeof checkRentalExpiry === "function") checkRentalExpiry();
      if (G.siege && typeof syncSiegeHud === "function") syncSiegeHud();
      if (typeof updateExpBuffBadge === "function") updateExpBuffBadge();
    } catch (err) {}
  }, 250);
}

function updateSummons(dt) {
  var p = G.player;
  if (!p || p.classId !== "mage") { G.summons = []; syncSummonHud(); return; }
  if (!G.summons) G.summons = [];
  if (p.summonCd > 0) p.summonCd = Math.max(0, p.summonCd - dt);

  // Trim if ring unequipped and over cap
  var maxS = getMaxSummons(p);
  while (G.summons.length > maxS) G.summons.shift();

  // AUTO-HUNT integration: auto-summon when below cap & enough MP!
  if (G.autoHunt && !G.inVillage && G.summons.length < maxS && p.mp >= 18 && p.summonCd <= 0) {
    castSummon();
  }

  for (var i = G.summons.length - 1; i >= 0; i--) {
    var s = G.summons[i];
    if (s.hp <= 0) {
      spawnParticles(s.x, s.y - 16, "#7af8ff", 12, 110, 0.45);
      addFloat(s.x, s.y - 54, "召喚獸消散", "#7af8ff", 12);
      G.summons.splice(i, 1);
      syncSummonHud();
      continue;
    }
    if (s.flash > 0) s.flash = Math.max(0, s.flash - dt);
    if (s.lunge > 0) s.lunge = Math.max(0, s.lunge - dt * 5);
    if (s.atkCd > 0) s.atkCd -= dt;

    s.spd = summonMoveSpeed(s, p);
    s.moveSpd = s.spd;
    var bx0 = s.x, by0 = s.y;
    var tryingMove = false;
    if (dist(s.x, s.y, p.x, p.y) > 440) blinkSummonToMage(s, p);

    // Village safe zone: peaceful flank formation around Mage
    if (G.inVillage || !G.floor) {
      var faV = (i - (G.summons.length - 1) / 2) * 1.1 + (p.facing || 0) + Math.PI;
      var txV = p.x + Math.cos(faV) * 52, tyV = p.y + Math.sin(faV) * 40;
      var dV = dist(s.x, s.y, txV, tyV);
      if (dV > 10) {
        var aV = Math.atan2(tyV - s.y, txV - s.x);
        s.facing = aV; tryingMove = true; s.x += Math.cos(aV) * s.spd * dt; s.y += Math.sin(aV) * s.spd * dt;
        s.walkAnim += dt * 9;
      }
      continue;
    }

    // Combat AI:
    // 1. If PK is ON and Mage locked a Virtual Player -> gang up on that Virtual Player!
    var target = null;
    var lt = getLockedTarget();
    if (lt && lt.hp > 0) {
      if (lt.isVPlayer && (G.pkMode || isBountyTarget(lt))) target = lt;
      else if (!lt.isVPlayer) target = lt;
    }
    // 2. Otherwise pick nearest hostile Virtual Player (if PK ON) or nearest monster within 420px
    if (!target && G.floor.vplayers) {
      var bestVd = 360;
      for (var vi = 0; vi < G.floor.vplayers.length; vi++) {
        var vp = G.floor.vplayers[vi];
        if (vp.hp > 0 && vp.hostile && (G.pkMode || vp.isBountyHunter)) {
          var dv = dist(s.x, s.y, vp.x, vp.y);
          if (dv < bestVd) { bestVd = dv; target = vp; }
        }
      }
    }
    if (!target) {
      var bestD = 420;
      for (var ei = 0; ei < G.floor.enemies.length; ei++) {
        var en = G.floor.enemies[ei];
        if (en.hp <= 0) continue;
        var de = dist(p.x, p.y, en.x, en.y);
        if (de < bestD) { bestD = de; target = en; }
      }
    }

    if (target) {
      var dtgt = dist(s.x, s.y, target.x, target.y);
      var atgt = Math.atan2(target.y - s.y, target.x - s.x);
      s.facing = atgt;
      if (dtgt > s.range + (target.radius || 18) * 0.5) {
        tryingMove = true;
        moveWithCollision(s, Math.cos(atgt) * s.spd * dt, Math.sin(atgt) * s.spd * dt);
        s.walkAnim += dt * (s.typeId === "panther" ? 13 : 9);
      } else if (s.atkCd <= 0) {
        s.atkCd = s.baseAtkCd;
        s.lunge = s.ranged ? 0.35 : 1.0;
        var isCrit = Math.random() < (s.crit / 100);
        var critMult = s.typeId === "summon_dk" ? 1.85 : 1.7;
        var dmg = Math.round(s.atk * rand(0.92, 1.16) * (isCrit ? critMult : 1));
        if (s.typeId === "gaze_eye") {
          AudioEngine.sfx("magic");
          G.effects.push({ type: "gaze_beam", x1: s.x, y1: s.y - 34, x2: target.x, y2: target.y - 22, life: 0.34, maxLife: 0.34 });
          G.effects.push({ type: "ring", x: target.x, y: target.y - 12, r: 6, maxR: 50, color: "#60d8ff", life: 0.28, maxLife: 0.28 });
          spawnParticles(target.x, target.y - 20, "#a855f7", 10, 145, 0.36);
          if (!target.isVPlayer) target.slow = Math.max(target.slow || 0, 2.4);
        } else if (s.typeId === "cyclops") {
          AudioEngine.sfx("slash_heavy");
          G.effects.push({ type: "ring", x: target.x, y: target.y + 8, r: 12, maxR: 102, color: "#ff9b38", life: 0.38, maxLife: 0.38 });
          G.effects.push({ type: "ring", x: target.x, y: target.y + 8, r: 6, maxR: 66, color: "#ffe066", life: 0.28, maxLife: 0.28 });
          spawnParticles(target.x, target.y - 4, "#ff9b38", 14, 175, 0.42);
        } else if (s.typeId === "summon_dk") {
          AudioEngine.sfx("slash_heavy");
          G.effects.push({ type: "dark_slash", x: s.x, y: s.y - 20, angle: atgt, radius: 98, flip: Math.random() < 0.5, life: 0.30, maxLife: 0.30 });
          G.effects.push({ type: "ring", x: target.x, y: target.y + 4, r: 10, maxR: 62, color: "#581c87", life: 0.26, maxLife: 0.26 });
          spawnParticles(target.x, target.y - 18, "#140424", 12, 165, 0.38);
          spawnParticles(target.x, target.y - 18, "#c026d3", 8, 150, 0.34);
        }

        if (target.isVPlayer) {
          damageVPlayer(target, dmg, false, atgt);
        } else {
          target.hp -= dmg; target.flash = 0.12;
          vpComplainSteal(target, "steal");
          var fCol = s.typeId === "summon_dk" ? (isCrit ? "#f0abfc" : "#c084fc")
            : (s.typeId === "gaze_eye" ? "#60d8ff"
            : (s.typeId === "cyclops" ? "#fbbf24"
            : (s.typeId === "firebeast" ? "#ff8833" : (isCrit ? "#ffe866" : "#7af8ff"))));
          addFloat(target.x + rand(-10, 10), target.y - 44, (isCrit ? "★" : "") + dmg, fCol, isCrit ? 17 : 13, isCrit);
          if (s.typeId === "firebeast") {
            G.effects.push({ type: "ring", x: target.x, y: target.y, r: 8, maxR: 54, color: "#ff5a1f", life: 0.28, maxLife: 0.28 });
            spawnParticles(target.x, target.y - 16, "#ff7a22", 10, 130, 0.36);
          } else if (s.typeId === "panther") {
            G.effects.push({ type: "hit_spark", x: target.x, y: target.y - 20, angle: atgt, color: "#d68cff", isCrit: isCrit, size: 22, life: 0.18, maxLife: 0.18 });
          } else if (s.typeId === "ogre") {
            G.effects.push({ type: "ring", x: target.x, y: target.y + 8, r: 6, maxR: 42, color: "#7af8ff", life: 0.24, maxLife: 0.24 });
          }
          if (target.hp <= 0) {
            target.hp = 1;
            damageEnemy(target, 999, false, atgt);
          }
        }

        if (s.typeId === "cyclops" && G.floor) {
          var aoeR = s.aoeRadius || 96;
          var aoeDmg = Math.round(dmg * 0.65);
          if (!target.isVPlayer && target.hp > 0) {
            moveWithCollision(target, Math.cos(atgt) * 18, Math.sin(atgt) * 18);
          }
          for (var ai2 = 0; ai2 < G.floor.enemies.length; ai2++) {
            var en2 = G.floor.enemies[ai2];
            if (en2.hp <= 0 || en2.id === target.id) continue;
            if (dist(target.x, target.y, en2.x, en2.y) <= aoeR) {
              var ka = Math.atan2(en2.y - target.y, en2.x - target.x);
              en2.hp -= aoeDmg; en2.flash = 0.1;
              moveWithCollision(en2, Math.cos(ka) * 16, Math.sin(ka) * 16);
              addFloat(en2.x, en2.y - 40, String(aoeDmg), "#fbbf24", 12);
              if (en2.hp <= 0) { en2.hp = 1; damageEnemy(en2, 999, false, ka); }
            }
          }
          if (G.floor.vplayers) {
            for (var av = 0; av < G.floor.vplayers.length; av++) {
              var vp2 = G.floor.vplayers[av];
              if (vp2.hp <= 0 || vp2.id === target.id || vp2.isAlly) continue;
              if ((G.pkMode || vp2.isBountyHunter || vp2.isSiegeDefender) && dist(target.x, target.y, vp2.x, vp2.y) <= aoeR) {
                damageVPlayer(vp2, aoeDmg, false, atgt);
              }
            }
          }
        }
      }
    } else {
      // Flank follow around Mage
      var fa = (i - (G.summons.length - 1) / 2) * 1.15 + (p.facing || 0) + Math.PI;
      var fx = p.x + Math.cos(fa) * 56, fy = p.y + Math.sin(fa) * 44;
      if (dist(s.x, s.y, fx, fy) > 14) {
        var af = Math.atan2(fy - s.y, fx - s.x);
        s.facing = af;
        tryingMove = true;
        moveWithCollision(s, Math.cos(af) * s.spd * dt, Math.sin(af) * s.spd * dt);
        s.walkAnim += dt * 9;
      }
    }
    if (tryingMove) {
      var moved = dist(bx0, by0, s.x, s.y);
      if (moved < 1.2) s.stuckTimer = (s.stuckTimer || 0) + dt;
      else s.stuckTimer = 0;
      if ((s.stuckTimer || 0) >= 1.5 && dist(s.x, s.y, p.x, p.y) > 90) blinkSummonToMage(s, p);
    } else {
      s.stuckTimer = 0;
    }
  }
  syncSummonHud();
}

function getLockedTarget() {
  if (!G.targetId || !G.floor) return null;
  for (var i = 0; i < G.floor.enemies.length; i++) {
    var en = G.floor.enemies[i];
    if (en.id === G.targetId && en.hp > 0) return en;
  }
  if (G.floor.vplayers) {
    for (var vi = 0; vi < G.floor.vplayers.length; vi++) {
      var vp = G.floor.vplayers[vi];
      if (vp.id === G.targetId && vp.hp > 0 && !vp.isAlly && (G.pkMode || vp.isBountyHunter || vp.isSiegeDefender)) return vp;
    }
  }
  G.targetId = null;
  return null;
}


/* ========== v14.2: 5-HIT PROVOCATION FORCED RED PK ========== */
function findProvokeCandidate() {
  var p = G.player;
  if (!p || !G.floor || !G.floor.vplayers) return null;
  if (G.peaceVpId && G.time - (G.peaceVpAt || -99) < 6) {
    for (var i = 0; i < G.floor.vplayers.length; i++) {
      var v = G.floor.vplayers[i];
      if (v.id === G.peaceVpId && v.hp > 0 && !v.isBountyHunter) return v;
    }
  }
  var cls = CLASSES[p.classId];
  var reach = (cls.melee ? cls.range + 40 : cls.range) + 20;
  var best = null, bestD = reach;
  for (var j = 0; j < G.floor.vplayers.length; j++) {
    var vp = G.floor.vplayers[j];
    if (vp.hp <= 0 || vp.isBountyHunter) continue;
    var d = dist(p.x, p.y, vp.x, vp.y);
    if (d > bestD) continue;
    var a = Math.atan2(vp.y - p.y, vp.x - p.x);
    var diff = Math.abs(Math.atan2(Math.sin(a - (p.facing || 0)), Math.cos(a - (p.facing || 0))));
    if (diff <= 1.25 || d < 60) { bestD = d; best = vp; }
  }
  return best;
}

function provokeVirtualPlayer(vp) {
  var p = G.player;
  if (!vp || vp.hp <= 0 || !p || G.pkMode) return;
  if (!vp.provokeAt || G.time - vp.provokeAt > 6) vp.provokeHits = 0;
  vp.provokeAt = G.time;
  vp.provokeHits = (vp.provokeHits || 0) + 1;
  G.peaceVpId = vp.id; G.peaceVpAt = G.time;
  var ang = Math.atan2(vp.y - p.y, vp.x - p.x);
  if (vp.provokeHits < 5) {
    var n = vp.provokeHits;
    AudioEngine.sfx("hit");
    G.effects.push({ type: "hit_spark", x: vp.x, y: vp.y - 26, angle: ang, color: "#ff9a3c", size: 24, life: 0.22, maxLife: 0.22 });
    addFloat(vp.x, vp.y - 52, "挑釁 " + n + "/5", "#ffae55", 16, true);
    showToast("⚠️ 挑釁" + vp.name + " (" + n + "/5)：再攻擊 " + (5 - n) + " 下將強制開紅 PK！");
    vp.chatCd = 0;
    vpSay(vp, pick(["看屁阿 閃開", "不要貼怪啦 欠殺", "再打我就砍死你！", "搶屁喔 嫩B"]));
  } else {
    vp.provokeHits = 0;
    G.pkMode = true;
    syncPkButtons();
    p.forcedRed = true;
    p.pkCount = Math.max(p.pkCount || 0, 1);
    if ((p.alignment || 0) >= 0) changeAlignment(-1000 - (p.alignment || 0), "force");
    vp.hostile = true;
    G.targetId = vp.id;
    G.peaceVpId = null;
    damageVPlayer(vp, p.derived.atk, false, ang);
    broadcastMarquee("⚔️ 連續攻擊 5 下，已強制開紅進入 PK 殺人模式！目標：" + vp.name, "hero");
    showToast("⚔️ 連續攻擊 5 下，已強制開紅進入 PK 殺人模式！");
    addFloat(p.x, p.y - 90, "☠ 強制開紅！", "#ff3344", 18, true);
  }
  syncHudNow();
}

function lockTargetAtScreen(sx, sy) {
  if (!G.floor || !G.player) return null;
  var wx = G.camX - saW() / 2 + sx;
  var wy = G.camY - saH() / 2 + sy;
  var best = null, bestD = 76;
  if (!G.pkMode && G.floor.vplayers && !G.inVillage) {
    var pvp = null, pvd = 64;
    for (var pvi = 0; pvi < G.floor.vplayers.length; pvi++) {
      var pv0 = G.floor.vplayers[pvi];
      if (pv0.hp <= 0) continue;
      var pd0 = Math.min(dist(wx, wy, pv0.x, pv0.y - 20), dist(wx, wy, pv0.x, pv0.y));
      if (pd0 <= pvd + pv0.radius) { pvd = pd0; pvp = pv0; }
    }
    if (pvp && pvp.isBountyHunter && pvp.hostile) {
      G.targetId = pvp.id;
      G.effects.push({ type: "ring", x: pvp.x, y: pvp.y + 14, r: 52, maxR: 26, color: "#ff2244", life: 0.36, maxLife: 0.36 });
      syncHudNow();
      return pvp;
    }
    if (pvp) { provokeVirtualPlayer(pvp); return pvp; }
  }
  if (G.floor.vplayers) {
    var bestVp = null, bestVd = 64;
    for (var vi0 = 0; vi0 < G.floor.vplayers.length; vi0++) {
      var vp0 = G.floor.vplayers[vi0];
      if (vp0.hp <= 0) continue;
      var dv0 = Math.min(dist(wx, wy, vp0.x, vp0.y - 20), dist(wx, wy, vp0.x, vp0.y));
      if (dv0 <= bestVd + vp0.radius) { bestVd = dv0; bestVp = vp0; }
    }
    if (bestVp) {
      G.targetId = bestVp.id;
      AudioEngine.sfx("coin");
      G.effects.push({ type: "ring", x: bestVp.x, y: bestVp.y + 14, r: 52, maxR: 26, color: "#ff2244", life: 0.36, maxLife: 0.36 });
      syncHudNow();
      return bestVp;
    }
  }
  for (var i = 0; i < G.floor.enemies.length; i++) {
    var en = G.floor.enemies[i];
    if (en.hp <= 0) continue;
    var d = dist(wx, wy, en.x, en.y - 24);
    if (d < bestD + en.radius) { bestD = d; best = en; }
  }
  if (G.floor.vplayers) {
    for (var vi2 = 0; vi2 < G.floor.vplayers.length; vi2++) {
      var vp2 = G.floor.vplayers[vi2];
      if (vp2.hp <= 0) continue;
      var dv = dist(wx, wy, vp2.x, vp2.y - 20);
      if (dv < bestD + vp2.radius) { bestD = dv; best = vp2; }
    }
  }
  if (best) {
    G.targetId = best.id;
    AudioEngine.sfx("coin");
    G.effects.push({ type: "ring", x: best.x, y: best.y + 14, r: 44, maxR: 22, color: "#ff4444", life: 0.24, maxLife: 0.24 });
    syncHudNow();
  }
  return best;
}

function findNearestEnemy(x, y, maxRange) {
  var best = null, bestD = maxRange || 99999;
  if (!G.pkMode && G.floor && G.floor.vplayers) {
    var bb = null, bd = maxRange || 99999;
    for (var bi = 0; bi < G.floor.vplayers.length; bi++) {
      var bv = G.floor.vplayers[bi];
      if (!isBountyTarget(bv)) continue;
      var bdd = dist(x, y, bv.x, bv.y);
      if (bdd < bd) { bd = bdd; bb = bv; }
    }
    if (bb) return bb;
  }
  if (G.pkMode && G.floor && G.floor.vplayers) {
    var bestVp = null, bestVd = maxRange || 99999, bestHostile = null, bestHd = maxRange || 99999;
    for (var vi = 0; vi < G.floor.vplayers.length; vi++) {
      var vp = G.floor.vplayers[vi];
      if (vp.hp <= 0) continue;
      var dv = dist(x, y, vp.x, vp.y);
      if (dv < bestVd) { bestVd = dv; bestVp = vp; }
      if (vp.hostile && dv < bestHd) { bestHd = dv; bestHostile = vp; }
    }
    if (bestHostile) return bestHostile;
    if (bestVp) return bestVp;
  }
  for (var i = 0; i < G.floor.enemies.length; i++) {
    var e = G.floor.enemies[i];
    if (e.hp <= 0) continue;
    var d = dist(x, y, e.x, e.y);
    if (d < bestD) { bestD = d; best = e; }
  }
  return best;
}

function damageEnemy(e, rawDmg, isSkill, knockAngle) {
  if (!e || e.hp <= 0) return;
  if (e.isSiegeObj && e.siegeKind === "tower" && G.siege && G.siege.phase < 2) {
    addFloat(e.x, e.y - 60, "先攻破大城門！", "#fde047", 13);
    return;
  }
  if (e.isVPlayer) { damageVPlayer(e, rawDmg, isSkill, knockAngle); return; }
  vpComplainSteal(e, "steal");
  var p = G.player;
  var braveBonus = p.braveTimer > 0 ? 1.3 : 1;
  var isCrit = Math.random() * 100 < p.derived.crit;
  var dmg = Math.max(1, Math.round(rawDmg * braveBonus * (isCrit ? 1.85 : 1) * rand(0.92, 1.08)));
  e.hp -= dmg; e.flash = 0.20; e.recoil = 1.0; e.hitFrozen = 0.14;
  var isMeleeHit = !isSkill && CLASSES[p.classId].melee;
  var hsDur = isCrit ? 0.082 : (isSkill ? 0.068 : (isMeleeHit ? 0.052 : 0.026));
  G.hitstop = Math.max(G.hitstop, hsDur);
  G.shake = Math.max(G.shake, isCrit ? 8.0 : (isMeleeHit ? 4.2 : 2.5));
  var kAng = knockAngle !== undefined ? knockAngle : Math.atan2(e.y - p.y, e.x - p.x);
  // Queue directional knockback + squash-and-stretch + blood mist to fire the exact millisecond Hitstop ends!
  e.pendingKb = { ang: kAng, dist: e.isBoss ? 6 : (isCrit ? 26 : 18), isCrit: isCrit };
  G.effects.push({ type: "hit_spark", x: e.x, y: e.y - 32, angle: kAng, color: isCrit ? "#ffe87a" : "#ffffff", size: isCrit ? 38 : 26, life: 0.22, maxLife: 0.22 });
  triggerGodWeaponFx(e, isCrit);
  if (p.derived.lifeSteal > 0) {
    var ls = Math.round(dmg * (p.derived.lifeSteal / 100));
    if (ls > 0) p.hp = Math.min(p.maxHp, p.hp + ls);
  }
  if (isCrit && p.derived.legs.vampFang) p.hp = Math.min(p.maxHp, p.hp + 14);
  AudioEngine.sfx(isCrit ? "crit_heavy" : "hit_heavy");
  addFloat(e.x, e.y - 54, isCrit ? "💥 " + dmg + "!" : String(dmg), isCrit ? "#ffe65c" : (isSkill ? "#8fd9ff" : "#ffffff"), isCrit ? 20 : 15, isCrit);
  spawnParticles(e.x, e.y - 12, isCrit ? "#ffbe42" : "#d92b2b", isCrit ? 10 : 5, 130, 0.35);

  if (!isSkill && p.derived.legs.flameNova && Math.random() < 0.24) {
    G.effects.push({ type: "ring", x: e.x, y: e.y, r: 12, maxR: 110, color: "#ff7226", life: 0.35, maxLife: 0.35 });
    for (var i = 0; i < G.floor.enemies.length; i++) {
      var o = G.floor.enemies[i];
      if (o !== e && o.hp > 0 && dist(e.x, e.y, o.x, o.y) <= 110) damageEnemy(o, p.derived.atk * 0.85, true);
    }
  }
  if (!isSkill && p.derived.legs.thunderFury && Math.random() < 0.28) {
    G.effects.push({ type: "bolt", pts: [{ x: e.x, y: e.y - 180 }, { x: e.x, y: e.y }], color: "#78e0ff", life: 0.26, maxLife: 0.26 });
    damageEnemy(e, p.derived.atk * 0.72, true);
  }
  if (e.hp <= 0) onEnemyKilled(e);
}

/* ---------- AUTO-EQUIP LOGIC ---------- */
function receiveEquipment(item, silentToast) {
  var p = G.player;
  normalizeItemClass(item);
  var cur = p.equip[item.slot];
  var canWear = canClassEquip(p.classId, item);
  // v1.82c: 召喚控制戒指 放在背包即生效 — 自動穿裝不把它換上戒指欄（避免蓋掉更好的戒指）
  var isSumRing = isSummonControlRingItem(item);
  if (!isSumRing && canWear && G.autoEquip && (!cur || calcItemPower(item) > calcItemPower(cur))) {
    if (cur) {
      if (p.bag.length < MAX_BAG_SLOTS || isSummonControlRingItem(cur)) p.bag.push(cur); // v1.82c: never auto-sell a displaced 召喚控制戒指
      else p.gold += cur.value;
    }
    p.equip[item.slot] = item;
    recalcPlayerStats(p, false);
    AudioEngine.sfx(item.rarity === "purple" || item.rarity === "red" ? "legendary" : "equip");
    addFloat(p.x + 18, p.y - 108, "▲ 自動換裝：" + item.name, rarityHex(item.rarity), 14);
    if (!silentToast) showToast("▲ 自動換裝：" + item.name + (cur ? "（舊裝已入包）" : ""));
    if (item.rarity === "purple" || item.rarity === "red") {
      broadcastMarquee("★【全服公告】獲得並裝備 " + item.name + "！", item.rarity === "purple" ? "epic" : "hero");
    }
    saveGame();
    return "equipped";
  }
  if (p.bag.length >= MAX_BAG_SLOTS && !isSumRing) { // v1.82c: 召喚控制戒指 背包滿也不自動售出
    p.gold += item.value;
    addFloat(p.x + 18, p.y - 108, "背包滿 自動售出 +" + item.value + " 天幣", "#f6cb5c", 12);
    return "sold";
  }
  p.bag.push(item);
  if (isSumRing) {
    addFloat(p.x + 18, p.y - 108, "💍 召喚控制戒指入包（放在道具內即生效）", "#fbbf24", 13, true);
    if (!silentToast) showToast("💍 獲得【召喚控制戒指】！放在道具內即生效（免裝備），法師可直接召喚獨眼巨人／幻象眼球／死亡騎士");
  }
  AudioEngine.sfx(item.rarity === "purple" || item.rarity === "red" ? "legendary" : "coin");
  addFloat(p.x + 18, p.y - 108, canWear ? ("拾取 " + item.name) : ("拾取 [他職] " + item.name + "（可賣商人）"), rarityHex(item.rarity), 13);
  if (!canWear && !silentToast) showToast("拾取 [他職] " + item.name + "（" + classTagLabel(item) + "，可賣給村莊商人）");
  saveGame();
  return "bag";
}

function onEnemyKilled(e) {
  advanceQuest(0, 1);
  if (e.isBoss) advanceQuest(3, 1);
  AudioEngine.sfx("kill");
  spawnParticles(e.x, e.y - 24, e.isBoss ? "#ff6830" : "#d93434", e.isBoss ? 42 : 20, e.isBoss ? 240 : 165, 0.65);
  G.effects.push({ type: "ring", x: e.x, y: e.y - 12, r: 8, maxR: e.isBoss ? 96 : 46, color: "#ff4848", life: 0.32, maxLife: 0.32 });
  G.corpses.push({ x: e.x, y: e.y, life: 16 });
  if (G.corpses.length > 26) G.corpses.shift();

  var p = G.player;
  changeAlignment(e.isBoss ? 2500 : 450, "mob");
  if (p.derived.legs.swiftHunter) { p.hasteTimer = 2.5; p.mp = Math.min(p.maxMp, p.mp + 14); }
  var xpGain = e.xp;
  if (G.floor && G.floor.cfg && G.floor.cfg.biome === "dragon_valley") xpGain = Math.round(xpGain * 1.35);
  // v1.82c: LV 50–70 / LV 71–99 maps — EXP tracks the level curve (xpNext grows 1.14x per level) so leveling stays rewarding up to 70 / 99
  if (G.floor && G.floor.cfg && G.floor.cfg.xpRefLv && xpGain > 0) {
    var _refXp = 100 * Math.pow(1.14, G.floor.cfg.xpRefLv - 1);
    var _curXp = (p.level >= (typeof MAX_LEVEL === "number" ? MAX_LEVEL : 99)) ? p.xpNext : Math.max(p.xpNext || 0, 100 * Math.pow(1.14, p.level - 1));
    xpGain = Math.round(xpGain * Math.max(1, _curXp / _refXp));
    if (!e.isBoss && G.floor.cfg.xpPerKillFrac) xpGain = Math.max(xpGain, Math.round(_curXp * G.floor.cfg.xpPerKillFrac * ((e.tier === "rare" || e.tier === "magic") ? 1.8 : 1)));
  }
  if (e.isBoss) xpGain = Math.max(xpGain, Math.ceil(p.xpNext * 1.1));
  gainXp(xpGain, e.x, e.y - 62);
  if (e.isSiegeObj || e.isSiegeBoss) {
    onSiegeObjectiveKilled(e);
    if (e.isSiegeObj) return;
  }

  // Drop Adena
  spawnLoot(e.x + rand(-18, 18), e.y + rand(-18, 18), "gold", e.gold);

  // Drop Red Potion
  if (Math.random() < (e.isBoss ? 1.0 : 0.22)) spawnLoot(e.x + rand(-22, 22), e.y + rand(-22, 22), "potion", 1);

  // Drop Mall Gacha Ticket! (Monsters ~18%, Elites ~50%, Bosses 100% 2-3 tickets!)
  var tChance = e.isBoss ? 1.0 : (e.tier === "rare" ? 0.55 : (e.tier === "magic" ? 0.35 : 0.18));
  if (Math.random() < tChance) {
    var tCnt = e.isBoss ? randInt(2, 3) : 1;
    spawnLoot(e.x + rand(-26, 26), e.y + rand(-26, 26), "ticket", tCnt);
  }

  // v1.71c: Drop 瞬間移動卷軸
  if (Math.random() < (e.isBoss ? 1.0 : 0.12)) spawnLoot(e.x + rand(-24, 24), e.y + rand(-24, 24), "teleportScroll", e.isBoss ? randInt(3, 5) : randInt(1, 2));

  // Drop Enchant Scroll (武卷 / 防卷)
  var sChance = e.isBoss ? 1.0 : (e.tier === "rare" ? 0.45 : (e.tier === "magic" ? 0.22 : 0.10));
  if (Math.random() < sChance) {
    var sk = Math.random() < 0.5 ? "wepScroll" : "armScroll";
    if (e.isBoss && Math.random() < 0.45) sk = Math.random() < 0.5 ? "blessWep" : "blessArm";
    spawnLoot(e.x + rand(-28, 28), e.y + rand(-28, 28), "scroll", sk);
  }

  // Drop Equipment (White / Green / Blue / Red / Purple)
  var dropChance = e.isBoss ? 1.0 : (e.tier === "rare" ? 0.95 : (e.tier === "magic" ? 0.6 : 0.28));
  if (Math.random() < dropChance) {
    var forceR = null;
    if (e.isBoss) forceR = (Math.random() < 0.35 ? "purple" : (Math.random() < 0.72 ? "red" : "blue"));
    else if (e.tier === "rare") forceR = (Math.random() < 0.12 ? "purple" : (Math.random() < 0.42 ? "red" : "blue"));
    spawnLoot(e.x + rand(-24, 24), e.y + rand(-24, 24), "item", generateItem(p.floorNum, forceR, null, null, p.classId));
    if (e.isBoss) spawnLoot(e.x + rand(-34, 34), e.y + rand(-34, 34), "item", generateItem(p.floorNum, "red", null, null, p.classId));
  }

  // v1.82c: mini-bosses (卡司特王 / 不死鳥) drop rich bonus loot
  if (e.miniBoss && !e.isBoss) {
    spawnLoot(e.x - 26, e.y + 14, "item", generateItem(Math.max(p.floorNum, 4), Math.random() < 0.4 ? "purple" : "red", null, null, p.classId));
    spawnLoot(e.x + 26, e.y + 14, "scroll", Math.random() < 0.5 ? "blessWep" : "wepScroll");
    spawnLoot(e.x, e.y + 28, "potion", 3);
    spawnLoot(e.x + 12, e.y - 10, "gold", Math.round((e.gold || 100) * 1.5));
    broadcastMarquee("👑【小BOSS討伐】擊敗「" + (e.baseName || e.name) + "」！豐厚寶物掉落！", "epic");
  }

  if (e.isBoss && !e.isSiegeBoss) {
    G.shake = 12;
    if (G.floor && G.floor.cfg && G.floor.cfg.biome === "gludio") {
      spawnLoot(e.x - 28, e.y + 12, "item", generateItem(Math.max(p.floorNum, 4), "red", null, null, p.classId));
      spawnLoot(e.x + 28, e.y + 12, "scroll", "blessWep");
      spawnLoot(e.x, e.y + 24, "scroll", "blessArm");
    } else if (G.floor && G.floor.cfg && G.floor.cfg.biome === "dragon_valley") {
      spawnLoot(e.x - 30, e.y + 12, "item", generateItem(Math.max(p.floorNum, 5), Math.random() < 0.55 ? "purple" : "red", null, null, p.classId));
      spawnLoot(e.x + 30, e.y + 12, "ticket", 3);
    } else if (G.floor && G.floor.cfg && (G.floor.cfg.biome === "ivory_tower_8f" || G.floor.cfg.biome === "toi_10f")) {
      // v1.82c: high-level map bosses — blessed scrolls + red/purple gear
      var _hlTop = G.floor.cfg.biome === "toi_10f";
      spawnLoot(e.x - 34, e.y + 10, "item", generateItem(Math.max(p.floorNum, 8), "purple", null, null, p.classId));
      spawnLoot(e.x + 34, e.y + 10, "item", generateItem(Math.max(p.floorNum, 8), _hlTop ? "purple" : "red", null, null, p.classId));
      spawnLoot(e.x - 16, e.y + 26, "scroll", "blessWep");
      spawnLoot(e.x + 16, e.y + 26, "scroll", "blessArm");
      spawnLoot(e.x, e.y - 16, "gold", _hlTop ? 60000 : 18000);
      spawnLoot(e.x + 40, e.y - 8, "ticket", _hlTop ? 6 : 4);
    } else if (G.floor && G.floor.cfg && (G.floor.cfg.biome === "fire_dragon_lair" || G.floor.cfg.biome === "ice_crystal_cave" || G.floor.cfg.biome === "magic_tower")) {
      spawnLoot(e.x - 34, e.y + 10, "item", generateItem(Math.max(p.floorNum, 8), "purple", null, null, p.classId));
      spawnLoot(e.x + 34, e.y + 10, "item", generateItem(Math.max(p.floorNum, 8), "red", null, null, p.classId));
      spawnLoot(e.x - 16, e.y + 26, "scroll", "blessWep");
      spawnLoot(e.x + 16, e.y + 26, "scroll", "blessArm");
      spawnLoot(e.x, e.y - 16, "ticket", 5);
    } else if (G.floor && G.floor.isTemple) {
      var tflB = G.floor.templeFloor || 10;
      var bonusGold = tflB === 100 ? 200000 : (15000 + tflB * 600);
      var bonusTickets = tflB === 100 ? 30 : (5 + Math.floor(tflB / 10) * 2);
      p.gold += bonusGold;
      p.tickets += bonusTickets;
      spawnLoot(e.x - 36, e.y + 12, "item", generateItem(Math.max(10, tflB), "purple", null, null, p.classId));
      spawnLoot(e.x + 36, e.y + 12, "item", generateItem(Math.max(10, tflB), "purple", null, null, p.classId));
      spawnLoot(e.x - 18, e.y + 28, "scroll", "blessWep");
      spawnLoot(e.x + 18, e.y + 28, "scroll", "blessArm");
      spawnLoot(e.x, e.y - 18, "ticket", Math.min(10, bonusTickets));
      var bMsg = tflB === 100
        ? ("★【天梯神殿 100 樓破關榮耀】" + peerlessPrefix() + "玩家成功斬殺終極大魔王【" + e.name + "】，制霸天梯神殿 100 層！獲頒 +" + bonusGold.toLocaleString() + " 天幣、+" + bonusTickets + " 抽獎券與雙神話紫裝！")
        : ("★【天梯神殿 " + tflB + "F 首領斬殺】" + peerlessPrefix() + "玩家擊敗史詩BOSS【" + e.name + "】！獲得 +" + bonusGold.toLocaleString() + " 天幣、+" + bonusTickets + " 抽獎券與神話紫裝光柱！");
      broadcastMarquee(bMsg, "epic");
      pushLwChat("system", "[天梯賀報] " + bMsg);
      pushLwChat("world", "[公頻] 系統：" + bMsg);
    }
    if (!G.floor.cfg.biome) G.floor.portal = { x: e.x, y: e.y, r: 30 };
    if (!G.floor.isTemple) {
      broadcastMarquee("★【首領討伐】成功擊敗「" + e.name + "」！" + (G.floor.cfg.biome ? "滿地神裝與寶物掉落！" : "下層傳送門已開啟！"), "hero");
    }
    if (!G.floor.cfg.biome && p.floorNum === 5) setTimeout(function() { openEndModal("victory"); }, 1400);
  }

  // v1.74c: Check Heavenly Temple floor clear -> open Next-Floor Heavenly Portal!
  if (G.floor && G.floor.isTemple && !G.floor.templeCleared) {
    var remTemple = 0;
    for (var tiChk = 0; tiChk < G.floor.enemies.length; tiChk++) {
      var teChk = G.floor.enemies[tiChk];
      if (teChk !== e && teChk.hp > 0) remTemple++;
    }
    if (remTemple === 0) {
      G.floor.templeCleared = true;
      var curTf = G.floor.templeFloor || 1;
      if (curTf < (typeof MAX_TEMPLE_FLOOR === "number" ? MAX_TEMPLE_FLOOR : 100)) {
        var nextTf = curTf + 1;
        p.maxTempleFloor = Math.max(p.maxTempleFloor || 1, nextTf);
        G.floor.portal = {
          x: e.x, y: e.y, r: 34,
          isTempleNext: true,
          nextTempleFloor: nextTf,
          label: "⬆️ 前往第 " + nextTf + " 樓"
        };
        AudioEngine.sfx("levelup");
        showToast("✨ 天梯神殿第 " + curTf + " 樓通關！天梯光門已開啟，前往第 " + nextTf + " 樓！");
      } else {
        p.maxTempleFloor = 100;
        AudioEngine.sfx("legendary");
        showToast("👑 恭喜制霸【天梯神殿 100 樓】！您已是亞丁創世神王！");
      }
      if (typeof syncHudNow === "function") syncHudNow();
      saveGame();
    }
  }
}

function gainXp(amount, fx, fy) {
  var p = G.player;
  var maxLv = typeof MAX_LEVEL === "number" ? MAX_LEVEL : 99;
  amount = Math.max(0, Math.round(amount || 0));
  var _expBoostPct = expBoostActivePct(p);
  if (_expBoostPct > 0 && amount > 0) amount = Math.max(amount, Math.round(amount * (1 + _expBoostPct / 100)));
  if (p.level >= maxLv) {
    p.level = maxLv;
    p.xp = p.xpNext;
    return;
  }
  p.xp += amount;
  if (amount > 0) addFloat((fx != null ? fx : p.x) + 10, (fy != null ? fy : p.y - 70), "+" + amount + " EXP" + (_expBoostPct > 0 ? " (+" + _expBoostPct + "%)" : ""), _expBoostPct > 0 ? "#ffe066" : "#9dffb0", _expBoostPct > 0 ? 18 : 16, true);
  while (p.xp >= p.xpNext && p.level < maxLv) {
    p.xp -= p.xpNext; p.level++; p.attrPts += 3;
    p.xpNext = Math.round(100 * Math.pow(1.14, p.level - 1));
    recalcPlayerStats(p, true);
    AudioEngine.sfx("levelup");
    G.effects.push({ type: "pillar", x: p.x, y: p.y, color: "#ffd859", life: 1.2, maxLife: 1.2 });
    if (p.level >= maxLv) {
      p.level = maxLv;
      p.xp = p.xpNext;
      addFloat(p.x + 18, p.y - 108, "★ Lv.99 MAX！", "#fde047", 22, true);
      spawnParticles(p.x, p.y - 20, "#fde047", 30, 180, 0.85);
      if ((p.rebirth || 0) < MAX_REBIRTH) {
        var nextStage = (p.rebirth || 0) === 0 ? "🌟 1轉覺醒" : ((p.rebirth || 0) === 1 ? "👑 2轉神話覺醒" : "🌌 3轉神界覺醒");
        showToast("🌟 已達 Lv.99 滿級！點擊左上角【" + nextStage + "】完成轉生突破！");
      } else {
        showToast("🌌 已達最高 3 轉創世圓滿境界！");
      }
    } else {
      addFloat(p.x + 18, p.y - 108, "LEVEL UP! Lv." + p.level, "#ffe066", 20);
      showToast("升級至 Lv." + p.level + "！獲得 3 點屬性配點！");
    }
    saveGame();
  }
}

/* ========== v1.74c: EXECUTE 1ST / 2ND / 3RD REBIRTH ========== */
function executeRebirth() {
  var p = G.player;
  if (!canPlayerRebirth(p)) {
    showToast("⚠️ 需練至 Lv.99（且未達 3 轉上限）才能進行轉生覺醒！");
    return false;
  }
  var nextRb = (p.rebirth || 0) + 1;
  var rbB = getRebirthBonus(nextRb);
  var rbInfo = getRebirthInfo(p.classId, nextRb);

  p.rebirth = nextRb;
  p.level = 1;
  p.xp = 0;
  p.xpNext = 100;
  p.attrPts = (p.attrPts || 0) + rbB.attrReward;
  p.useRebirthAppearance = true;
  recalcPlayerStats(p, true);

  var fxCol1 = nextRb === 3 ? "#fde047" : (nextRb === 2 ? "#e879f9" : "#fde047");
  var fxCol2 = nextRb === 3 ? "#38bdf8" : (nextRb === 2 ? "#fde047" : "#38bdf8");
  G.rebirthFx = { timer: 3.0, max: 3.0, tier: nextRb, x: p.x, y: p.y };
  G.effects.push({ type: "holy_pillar", x: p.x, y: p.y, life: 1.8, maxLife: 1.8 });
  G.effects.push({ type: "ring", x: p.x, y: p.y, r: 18, maxR: nextRb === 3 ? 280 : 220, color: fxCol1, life: 0.95, maxLife: 0.95 });
  spawnParticles(p.x, p.y - 28, fxCol1, nextRb === 3 ? 64 : 48, 240, 1.15);
  spawnParticles(p.x, p.y - 28, fxCol2, nextRb === 3 ? 48 : 34, 200, 1.0);
  G.shake = nextRb === 3 ? 15 : 12;
  AudioEngine.sfx("legendary");
  AudioEngine.sfx("levelup");

  var floatTitle = nextRb === 3 ? "🌌 3轉神界覺醒！" : (nextRb === 2 ? "👑 2轉神話覺醒！" : "🌟 1轉覺醒！");
  addFloat(p.x, p.y - 122, floatTitle, fxCol1, 25, true);
  addFloat(p.x, p.y - 92, rbInfo.title + " • +" + rbB.attrReward + " 屬性點", "#ffffff", 15, true);

  var pctTxt = nextRb === 3 ? "+200%" : (nextRb === 2 ? "+110%" : "+45%");
  var msg = nextRb === 3
    ? ("★【全服創世降臨】" + peerlessPrefix() + "玩家超凡入聖完成【3轉神界覺醒】，登峰【" + rbInfo.title + "】！攻防血魔 " + pctTxt + "、正式解鎖【🏛️ 天梯神殿 1–100 樓】！")
    : (nextRb === 2
      ? ("★【全服神話震撼】" + peerlessPrefix() + "玩家突破極限完成【2轉神話覺醒】，登頂【" + rbInfo.title + "】！攻防血魔 " + pctTxt + "、解鎖 2 轉高階地圖！")
      : ("★【全服轉生賀報】" + peerlessPrefix() + "玩家完成【1轉覺醒】，晉升為【" + rbInfo.title + "】！攻防血魔 " + pctTxt + "！"));
  broadcastMarquee(msg, nextRb >= 2 ? "epic" : "hero");
  pushLwChat("system", "[全服賀報] " + msg);
  pushLwChat("world", "[公頻] 系統：" + msg);
  showToast("✨ 轉生成功！晉升【" + rbInfo.title + "】（攻防血魔 " + pctTxt + "，獲得 +" + rbB.attrReward + " 屬性配點）！");
  if (typeof syncHudNow === "function") syncHudNow();
  saveGame();
  return true;
}
window.executeRebirth = executeRebirth;

function damagePlayer(rawDmg, attacker) {
  var p = G.player;
  if (p.invuln > 0 || G.mode !== "play") return;
  var red = p.derived.armor / (p.derived.armor + 90);
  var mult = p.warcryTimer > 0 ? 0.62 : 1;
  var dmg = Math.max(2, Math.round(rawDmg * (1 - red) * mult));
  p.hp -= dmg; p.flash = 0.16; G.shake = Math.max(G.shake, 4);
  AudioEngine.sfx("hurt");
  addFloat(p.x + 18, p.y - 108, "-" + dmg, "#ff5555", 15);
  if (p.derived.legs.frostShield && attacker) attacker.slow = 2.5;
  // Counter Barrier reflection!
  if (p.whirlTimer > 0 && attacker && attacker.hp > 0) damageEnemy(attacker, p.derived.atk * 0.6, true);
  if (p.hp <= 0) {
    p.hp = 0; G.mode = "dead"; G.autoHunt = false;
    openEndModal("dead");
  }
}

function spawnLoot(x, y, kind, data) {
  G.loots.push({ id: uid(), x: x, y: y, kind: kind, data: data, bob: rand(0, 6.28) });
  if (kind === "item" && data && (data.rarity === "purple" || data.rarity === "red")) {
    AudioEngine.sfx("legendary");
    broadcastMarquee("★【掉寶公告】掉落 " + data.name + "！", data.rarity === "purple" ? "epic" : "hero");
  }
}

function pickupLootIndex(idx) {
  var lt = G.loots[idx];
  if (!lt) return false;
  var p = G.player;
  G.loots.splice(idx, 1);
  if (lt.kind === "gold") {
    p.gold += lt.data; AudioEngine.sfx("coin");
    addFloat(p.x + 18, p.y - 108, "+" + lt.data + " 天幣", "#ffd24d", 12);
  } else if (lt.kind === "potion") {
    p.potions += lt.data; AudioEngine.sfx("coin");
    addFloat(p.x + 18, p.y - 108, "+紅水", "#ff6b78", 12);
  } else if (lt.kind === "ticket") {
    p.tickets += lt.data; AudioEngine.sfx("legendary");
    addFloat(p.x + 18, p.y - 108, "+🎫 商城抽獎券 x" + lt.data, "#e596ff", 15);
    showToast("獲得 🎫 商城抽獎券 x" + lt.data + "！（點擊右上「商城」抽變身／神裝）");
  } else if (lt.kind === "scroll") {
    var nm = "";
    if (lt.data === "wepScroll") { p.wepScrolls++; nm = "對武器施法的卷軸"; }
    else if (lt.data === "armScroll") { p.armScrolls++; nm = "對盔甲施法的卷軸"; }
    else if (lt.data === "blessWep") { p.blessWepScrolls++; nm = "祝福的武卷"; }
    else { p.blessArmScrolls++; nm = "祝福的防卷"; }
    AudioEngine.sfx("coin");
    addFloat(p.x + 18, p.y - 108, "+📜 " + nm, "#7de0ff", 14);
  } else if (lt.kind === "teleportScroll") {
    if (p.teleportScrolls === undefined) p.teleportScrolls = 50;
    p.teleportScrolls += (lt.data || 1); AudioEngine.sfx("coin");
    addFloat(p.x + 18, p.y - 108, "+⚡ 瞬間移動卷軸 x" + (lt.data || 1), "#8ce4ff", 13);
  } else if (lt.kind === "crown") {
    claimCastleCrown(lt.data);
  } else if (lt.kind === "item") {
    receiveEquipment(lt.data, false);
  }
  return true;
}

function pickupNearestLoot() {
  var p = G.player, bestIdx = -1, bestD = 105;
  for (var i = 0; i < G.loots.length; i++) {
    var d = dist(p.x, p.y, G.loots[i].x, G.loots[i].y);
    if (d < bestD) { bestD = d; bestIdx = i; }
  }
  if (bestIdx === -1) return false;
  return pickupLootIndex(bestIdx);
}

/* ---------- COMBAT & LINEAGE W SKILLS ---------- */
function getAimAngle(autoTarget) {
  var p = G.player;
  var lt = getLockedTarget();
  if (lt) return Math.atan2(lt.y - p.y, lt.x - p.x);
  if (autoTarget || G.touchMode || G.autoHunt) {
    var ne = findNearestEnemy(p.x, p.y, 480);
    if (ne) { G.targetId = ne.id; return Math.atan2(ne.y - p.y, ne.x - p.x); }
    return p.facing;
  }
  var wx = G.camX - saW() / 2 + mouse.x;
  var wy = G.camY - saH() / 2 + mouse.y;
  return Math.atan2(wy - p.y, wx - p.x);
}

function performBasicAttack(autoTarget) {
  var p = G.player;
  if (p.atkCd > 0 || G.mode !== "play" || G.inVillage) return;
  var cls = CLASSES[p.classId];
  var ang = getAimAngle(autoTarget);
  p.facing = ang;
  p.atkCd = Math.max(0.16, cls.atkCd / (p.derived.atkSpdMult || 1));
  p.atkDur = Math.min(0.42, Math.max(0.24, p.atkCd * 0.94));
  p.swingAnim = p.atkDur;
  p._slashFlip = !p._slashFlip;
  p._comboIdx = ((p._comboIdx || 0) + 1) % 3;

  // Frame 0 (Wind-up): play air-whoosh ONLY; lock damage & impact VFX/SFX to Frame 2 keyframe!
  AudioEngine.sfx("whoosh");
  var lt = getLockedTarget();
  p.pendingAttack = {
    ang: ang,
    clsId: cls.id,
    melee: cls.melee,
    range: cls.range,
    dmg: p.derived.atk,
    ltId: lt ? lt.id : null,
    triggerAt: 0.44,
    fired: false
  };
}

function executePendingAttack(p) {
  var pa = p.pendingAttack;
  if (!pa || pa.fired) return;
  pa.fired = true;
  var morph = p.morphId ? getMorphById(p.morphId) : null;
  var wvis = getWeaponVisual(p, morph);
  var ang = pa.ang;
  var lt = getLockedTarget();

  var atkAura = getEnchantAuraTier(wvis.enh);
  var isRainbow = !!(atkAura && atkAura.rainbow);
  var atkTint = isRainbow ? ("hsl(" + Math.floor((G.time * 160) % 360) + ", 100%, 62%)") : (atkAura ? atkAura.primary : wvis.edge);
  var afSheet = (morph && morph.sprite === "morph_purple") ? "morph_purple_sheet" : ((morph && morph.sprite === "morph_red") ? "morph_red_sheet" : (p.classId + "_sheet"));
  for (var afs = 1; afs <= 3; afs++) {
    G.afterimages.push({
      x: p.x - Math.cos(ang) * (afs * 11),
      y: p.y - Math.sin(ang) * (afs * 6),
      life: 0.24 - afs * 0.045, maxLife: 0.24,
      color: isRainbow ? ("hsl(" + Math.floor((G.time * 160 + afs * 70) % 360) + ", 100%, 64%)") : atkTint,
      sheetKey: afSheet, row: 1, col: Math.max(0, 2 - afs),
      faceLeft: !!p._faceLeft, targetH: (morph && (morph.grade === "purple" || morph.grade === "red")) ? 98 : 90
    });
  }
  G.effects.push({
    type: "floor_flash",
    x: p.x + Math.cos(ang) * 32, y: p.y + 8 + Math.sin(ang) * 18,
    radius: isRainbow ? 150 : (atkAura ? 125 : 95),
    color: atkTint, rainbow: isRainbow, life: 0.24, maxLife: 0.24
  });

  if (pa.melee) {
    var isHighMorph = morph && (morph.grade === "purple" || morph.grade === "red");
    AudioEngine.sfx(isHighMorph ? "slash_heavy" : "slash");
    var sFx = (p.equip && p.equip.weapon) ? p.equip.weapon.specialFx : null;
    var sCol = atkAura ? atkTint : (sFx === "inferno_flame" ? "#ff5a1f" : (sFx === "holy_blessed" ? "#ffe666" : wvis.edge));
    G.effects.push({ type: "blade_sweep", x: p.x + Math.cos(ang) * 16, y: p.y - 24 + Math.sin(ang) * 8, angle: ang, radius: pa.range + (isRainbow ? 46 : (isHighMorph ? 38 : 30)), color: sCol, rainbow: isRainbow, flip: !!p._slashFlip, life: 0.30, maxLife: 0.30 });
    if (wvis.enchGlow || atkAura || (morph && morph.grade === "purple")) {
      G.effects.push({ type: "blade_sweep", x: p.x + Math.cos(ang) * 20, y: p.y - 24 + Math.sin(ang) * 8, angle: ang + 0.16, radius: pa.range + (isRainbow ? 34 : 24), color: atkAura ? atkAura.secondary : wvis.core, rainbow: isRainbow, flip: !p._slashFlip, life: 0.24, maxLife: 0.24 });
    }
    hitInArc(p.x, p.y, ang, pa.range + 26, 1.28, pa.dmg);
    hitPropsInRadius(p.x + Math.cos(ang) * 46, p.y + Math.sin(ang) * 46, 50);
  } else if (pa.clsId === "elf") {
    AudioEngine.sfx("arrow");
    var aCol = atkAura ? atkTint : (wvis.rar === "white" ? "#80ffbe" : wvis.edge);
    var bx = p.x + Math.cos(ang) * 24, by = p.y - 34 + Math.sin(ang) * 12;
    G.effects.push({ type: "muzzle_ring", x: bx, y: by, angle: ang, color: aCol, rainbow: isRainbow, life: 0.26, maxLife: 0.26 });
    G.projectiles.push({
      friendly: true, x: bx, y: by,
      vx: Math.cos(ang) * 720, vy: Math.sin(ang) * 720,
      r: isRainbow ? 9 : 7, dmg: pa.dmg, color: aCol, rainbow: isRainbow, pierce: 1, hitIds: {}, life: 0.85, arrow: true,
      homingId: lt ? lt.id : pa.ltId
    });
  } else {
    AudioEngine.sfx("cast");
    var mCol = atkAura ? atkTint : (wvis.rar === "white" ? "#80d8ff" : wvis.edge);
    var mx = p.x + Math.cos(ang) * 24, my = p.y - 36 + Math.sin(ang) * 12;
    G.effects.push({ type: "muzzle_ring", x: mx, y: my, angle: ang, color: mCol, rainbow: isRainbow, life: 0.26, maxLife: 0.26 });
    G.projectiles.push({
      friendly: true, x: mx, y: my,
      vx: Math.cos(ang) * 580, vy: Math.sin(ang) * 580,
      r: isRainbow ? 11 : 9, dmg: pa.dmg * 1.08, color: mCol, rainbow: isRainbow, pierce: 1, hitIds: {}, life: 0.95, arcane: true,
      homingId: lt ? lt.id : pa.ltId
    });
  }
}

function hitInArc(ox, oy, ang, rad, halfSpread, dmg) {
  for (var i = 0; i < G.floor.enemies.length; i++) {
    var e = G.floor.enemies[i];
    if (e.hp <= 0) continue;
    var d = dist(ox, oy, e.x, e.y);
    if (d <= rad + e.radius) {
      var a = Math.atan2(e.y - oy, e.x - ox);
      var diff = Math.abs(Math.atan2(Math.sin(a - ang), Math.cos(a - ang)));
      if (diff <= halfSpread || d < 36) damageEnemy(e, dmg, false, a);
    }
  }
  if (G.floor.vplayers) {
    for (var vi = 0; vi < G.floor.vplayers.length; vi++) {
      var vp = G.floor.vplayers[vi];
      if (vp.hp <= 0) continue;
      var dv = dist(ox, oy, vp.x, vp.y);
      if (dv <= rad + vp.radius) {
        var av = Math.atan2(vp.y - oy, vp.x - ox);
        var diffv = Math.abs(Math.atan2(Math.sin(av - ang), Math.cos(av - ang)));
        if (diffv <= halfSpread || dv < 38) damageVPlayer(vp, dmg, false, av);
      }
    }
  }
}

function hitPropsInRadius(x, y, rad) {
  for (var i = G.floor.props.length - 1; i >= 0; i--) {
    var pr = G.floor.props[i];
    if (pr.opened) continue;
    if (dist(x, y, pr.x, pr.y) <= rad + 18) {
      pr.opened = true; AudioEngine.sfx("hit");
      spawnParticles(pr.x, pr.y, pr.type === "chest" ? "#ffd25c" : "#a87038", 14, 130, 0.45);
      if (pr.type === "barrel") {
        if (Math.random() < 0.7) spawnLoot(pr.x, pr.y, "gold", randInt(20, 48) * G.player.floorNum);
        if (Math.random() < 0.25) spawnLoot(pr.x, pr.y, "potion", 1);
        G.floor.props.splice(i, 1);
      } else {
        spawnLoot(pr.x - 14, pr.y, "gold", randInt(80, 160) * G.player.floorNum);
        spawnLoot(pr.x + 14, pr.y, "item", generateItem(G.player.floorNum, Math.random() < 0.35 ? "red" : "blue", null, null, G.player.classId));
        if (Math.random() < 0.55) spawnLoot(pr.x, pr.y + 14, "ticket", 1);
        if (Math.random() < 0.45) spawnLoot(pr.x, pr.y - 16, "teleportScroll", randInt(2, 4));
        addFloat(pr.x, pr.y - 24, "開啟寶箱！", "#ffe066", 14);
      }
    }
  }
}

function castSkill(idx) {
  var p = G.player;
  if (G.mode !== "play" || !p) return;
  var cls = CLASSES[p.classId];
  var pSkills = (typeof getPlayerSkills === "function") ? getPlayerSkills(p) : cls.skills;
  var sk = pSkills[idx] || cls.skills[idx];
  if (!sk) return;
  if (p.skillCds[idx] > 0) return;
  if (p.mp < sk.mp) { if (!G.autoHunt) addFloat(p.x + 18, p.y - 108, "魔力不足", "#68b5ff", 13); return; }
  p.mp -= sk.mp; p.skillCds[idx] = sk.cd;
  var rb = p.rebirth || 0;
  var rbSkMult = (typeof getRebirthBonus === "function" && getRebirthBonus(rb).skillDmgMult) || 1.0;
  var ang = getAimAngle(true);
  p.facing = ang; p.swingAnim = 0.22;

  // Helper: find nearest hostile target (enemy OR hostile vplayer) for spells
  function findAnyHostile(cx, cy, maxR, skipMap) {
    var best = null, bd = maxR;
    for (var i0 = 0; i0 < G.floor.enemies.length; i0++) {
      var e0 = G.floor.enemies[i0];
      if (e0.hp > 0 && (!skipMap || !skipMap[e0.id])) {
        var d0 = dist(cx, cy, e0.x, e0.y);
        if (d0 < bd) { bd = d0; best = e0; }
      }
    }
    if (G.floor.vplayers) {
      for (var v0 = 0; v0 < G.floor.vplayers.length; v0++) {
        var vp0 = G.floor.vplayers[v0];
        if (vp0.hp > 0 && canHitVirtualPlayer(vp0) && (!skipMap || !skipMap[vp0.id])) {
          var dv0 = dist(cx, cy, vp0.x, vp0.y);
          if (dv0 < bd) { bd = dv0; best = vp0; }
        }
      }
    }
    return best;
  }

  function hitAnyTarget(tgt, dmg, stunDur, slowDur, hitAng) {
    if (!tgt || tgt.hp <= 0) return;
    dmg = dmg * rbSkMult;
    if (tgt.isVPlayer) {
      damageVPlayer(tgt, dmg, true, hitAng);
    } else {
      if (stunDur) tgt.stun = Math.max(tgt.stun || 0, tgt.isBoss ? stunDur * 0.45 : stunDur);
      if (slowDur) tgt.slow = Math.max(tgt.slow || 0, slowDur);
      damageEnemy(tgt, dmg, true, hitAng);
    }
  }

  if (sk.id === "shockstun") {
    var stRad = rb >= 2 ? 215 : (rb === 1 ? 165 : 118);
    var stMult = rb >= 2 ? 4.6 : (rb === 1 ? 3.2 : 2.25);
    var stCol = rb >= 2 ? "#e879f9" : (rb === 1 ? "#38bdf8" : "#ffda66");
    var stRing = rb >= 2 ? "#fde047" : (rb === 1 ? "#fde047" : "#ffbb44");
    AudioEngine.sfx("boom"); G.shake = rb >= 2 ? 12 : (rb === 1 ? 9 : 7);
    G.effects.push({ type: "slash", x: p.x, y: p.y - 12, angle: ang, radius: stRad + 16, color: stCol, life: 0.34, maxLife: 0.34 });
    G.effects.push({ type: "ring", x: p.x + Math.cos(ang) * 55, y: p.y + Math.sin(ang) * 55, r: 16, maxR: stRad, color: stRing, life: 0.44, maxLife: 0.44 });
    if (rb >= 1) {
      G.effects.push({ type: "ring", x: p.x + Math.cos(ang) * 55, y: p.y + Math.sin(ang) * 55, r: 10, maxR: stRad * 0.72, color: stCol, life: 0.36, maxLife: 0.36 });
      spawnParticles(p.x + Math.cos(ang) * 55, p.y + Math.sin(ang) * 55, stCol, rb >= 2 ? 42 : 26, 260, 0.55);
    }
    var cxS = p.x + Math.cos(ang) * 45, cyS = p.y + Math.sin(ang) * 45;
    for (var i = 0; i < G.floor.enemies.length; i++) {
      var e = G.floor.enemies[i];
      if (e.hp > 0 && dist(cxS, cyS, e.x, e.y) <= stRad + e.radius) {
        e.stun = e.isBoss ? 1.1 : (rb >= 1 ? 2.8 : 2.2);
        damageEnemy(e, p.derived.atk * stMult, true, ang);
      }
    }
    if (G.floor.vplayers) {
      for (var svi = 0; svi < G.floor.vplayers.length; svi++) {
        var svp = G.floor.vplayers[svi];
        if (svp.hp > 0 && dist(cxS, cyS, svp.x, svp.y) <= stRad + svp.radius) damageVPlayer(svp, p.derived.atk * stMult, true, ang);
      }
    }
    addFloat(p.x + 18, p.y - 108, sk.icon + " " + sk.name + "！", stCol, rb >= 1 ? 17 : 15, rb >= 1);
  } else if (sk.id === "solidcarriage") {
    AudioEngine.sfx("warcry");
    p.warcryTimer = rb >= 2 ? 8.5 : (rb === 1 ? 7.2 : 6.0);
    if (rb >= 2) p.hasteTimer = Math.max(p.hasteTimer || 0, 7.5);
    var healPct = rb >= 2 ? 0.55 : (rb === 1 ? 0.42 : 0.30);
    var heal = Math.round(p.maxHp * healPct);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    recalcPlayerStats(p, false);
    var shCol = rb >= 2 ? "#e879f9" : (rb === 1 ? "#38bdf8" : "#ffd25c");
    G.effects.push({ type: "ring", x: p.x, y: p.y, r: 15, maxR: rb >= 2 ? 170 : 135, color: shCol, life: 0.5, maxLife: 0.5 });
    if (rb >= 1) G.effects.push({ type: "ring", x: p.x, y: p.y, r: 10, maxR: 110, color: "#fde047", life: 0.42, maxLife: 0.42 });
    addFloat(p.x + 18, p.y - 108, sk.icon + " " + sk.name + " +" + heal, shCol, rb >= 1 ? 17 : 15, rb >= 1);
  } else if (sk.id === "counterbarrier") {
    AudioEngine.sfx(rb >= 2 ? "boom" : "slash");
    p.whirlTimer = rb >= 2 ? 4.4 : (rb === 1 ? 3.8 : 3.2); p.whirlTick = 0;
    if (rb === 1) {
      G.shake = Math.max(G.shake, 7);
      detonateAoE(p.x, p.y, 175, p.derived.atk * 2.6, "#38bdf8");
      G.effects.push({ type: "ring", x: p.x, y: p.y, r: 16, maxR: 180, color: "#fde047", life: 0.46, maxLife: 0.46 });
    } else if (rb >= 2) {
      G.shake = Math.max(G.shake, 13);
      detonateAoE(p.x, p.y, 240, p.derived.atk * 4.2, "#c026d3");
      G.effects.push({ type: "ring", x: p.x, y: p.y, r: 18, maxR: 245, color: "#fde047", life: 0.52, maxLife: 0.52 });
      spawnParticles(p.x, p.y - 16, "#e879f9", 48, 290, 0.7);
      var drainHeal = Math.round(p.maxHp * 0.22);
      p.hp = Math.min(p.maxHp, p.hp + drainHeal);
    }
    addFloat(p.x + 18, p.y - 108, sk.icon + " " + sk.name + "！", rb >= 2 ? "#e879f9" : (rb === 1 ? "#7dd3fc" : "#ff8444"), rb >= 1 ? 17 : 15, rb >= 1);
  } else if (sk.id === "triplearrow") {
    AudioEngine.sfx("triple_arrow");
    var tLock = getLockedTarget() || findAnyHostile(p.x, p.y, 440, null);
    var arrowCnt = rb >= 2 ? 7 : (rb === 1 ? 5 : 3);
    var aMult = (rb >= 2 ? 1.85 : (rb === 1 ? 1.62 : 1.42)) * rbSkMult;
    for (var ta = 0; ta < arrowCnt; ta++) {
      var mid = (arrowCnt - 1) / 2;
      G.delayedShots.push({
        delay: ta * (rb >= 2 ? 0.052 : 0.065),
        ang: ang + (ta - mid) * (rb >= 2 ? 0.045 : 0.055),
        dmg: p.derived.atk * aMult,
        color: rb >= 2 ? (ta % 2 === 0 ? "#f8fafc" : "#e879f9") : (rb === 1 ? (ta % 2 === 0 ? "#4ade80" : "#fde047") : (ta === 1 ? "#fff29c" : "#6bffb8")),
        homingId: tLock ? tLock.id : null
      });
    }
    addFloat(p.x, p.y - 108, sk.icon + " " + sk.name + "！", rb >= 2 ? "#e879f9" : "#8effc4", rb >= 1 ? 17 : 15, rb >= 1);
  } else if (sk.id === "windwalk") {
    AudioEngine.sfx("warcry");
    p.hasteTimer = rb >= 2 ? 8.5 : (rb === 1 ? 7.2 : 6.0);
    if (rb >= 1) p.warcryTimer = Math.max(p.warcryTimer || 0, rb >= 2 ? 7.0 : 5.5);
    var eh = Math.round(p.maxHp * (rb >= 2 ? 0.45 : (rb === 1 ? 0.35 : 0.25)));
    p.hp = Math.min(p.maxHp, p.hp + eh);
    recalcPlayerStats(p, false);
    var wwCol = rb >= 2 ? "#e879f9" : "#4ade80";
    G.effects.push({ type: "ring", x: p.x, y: p.y, r: 14, maxR: rb >= 2 ? 165 : 130, color: wwCol, life: 0.45, maxLife: 0.45 });
    if (rb >= 1) spawnParticles(p.x, p.y - 16, wwCol, 28, 220, 0.55);
    addFloat(p.x + 18, p.y - 108, sk.icon + " " + sk.name + " +" + eh, wwCol, rb >= 1 ? 17 : 15, rb >= 1);
  } else if (sk.id === "stormshot") {
    AudioEngine.sfx("boom"); G.shake = rb >= 2 ? 10 : 6;
    if (rb >= 1) {
      var rainTgt = getLockedTarget() || findAnyHostile(p.x, p.y, 460, null);
      var rxA = rainTgt ? rainTgt.x : p.x + Math.cos(ang) * 190;
      var ryA = rainTgt ? rainTgt.y : p.y + Math.sin(ang) * 190;
      G.effects.push({
        type: "arrow_rain", x: rxA, y: ryA,
        r: rb >= 2 ? 235 : 175,
        tickDmg: p.derived.atk * (rb >= 2 ? 1.85 : 1.35) * rbSkMult,
        color: rb >= 2 ? "#e879f9" : "#4ade80",
        isMoon: rb >= 2,
        life: rb >= 2 ? 1.8 : 1.4, tick: 0.02
      });
    } else {
      for (var ss = -3; ss <= 3; ss++) {
        var sa = ang + ss * 0.16;
        G.projectiles.push({
          friendly: true, x: p.x + Math.cos(sa) * 18, y: p.y - 16 + Math.sin(sa) * 14,
          vx: Math.cos(sa) * 640, vy: Math.sin(sa) * 640,
          r: 10, dmg: p.derived.atk * 1.85, color: "#ffae44", pierce: 8, hitIds: {}, life: 0.95, arrow: true
        });
      }
    }
    addFloat(p.x + 18, p.y - 108, sk.icon + " " + sk.name + "！", rb >= 2 ? "#f0abfc" : (rb === 1 ? "#4ade80" : "#ffcc66"), rb >= 1 ? 17 : 15, rb >= 1);
  } else if (sk.id === "calllightning") {
    AudioEngine.sfx("bolt"); G.shake = Math.max(G.shake, rb >= 2 ? 10 : (rb === 1 ? 6 : 4));
    var lCol = rb >= 2 ? "#e879f9" : (rb === 1 ? "#38bdf8" : "#78e0ff");
    var maxHops = rb >= 2 ? 8 : (rb === 1 ? 5 : 5);
    var lMult = rb >= 2 ? 3.2 : (rb === 1 ? 2.45 : 1.9);
    var cur = getLockedTarget() || findAnyHostile(p.x, p.y, 480, null);
    if (!cur) {
      var tx0 = p.x + Math.cos(ang) * 210, ty0 = p.y + Math.sin(ang) * 210;
      G.effects.push({ type: "bolt", pts: [{ x: tx0, y: ty0 - 280 }, { x: tx0, y: ty0 }], color: lCol, life: 0.36, maxLife: 0.36 });
    } else {
      var hitMap = {}, pts = [{ x: cur.x, y: cur.y - 24 }];
      for (var hop = 0; hop < maxHops && cur; hop++) {
        hitMap[cur.id] = true; pts.push({ x: cur.x, y: cur.y - 16 });
        if (rb >= 1 || hop === 0) {
          G.effects.push({ type: "bolt", pts: [{ x: cur.x, y: cur.y - 300 }, { x: cur.x, y: cur.y - 10 }], color: rb >= 2 ? "#fde047" : "#d4f6ff", life: 0.38, maxLife: 0.38 });
          G.effects.push({ type: "ring", x: cur.x, y: cur.y + 8, r: 10, maxR: rb >= 2 ? 88 : 66, color: lCol, life: 0.34, maxLife: 0.34 });
        }
        hitAnyTarget(cur, p.derived.atk * Math.max(1.2, lMult - hop * 0.1), rb >= 2 ? 1.0 : 0, 0, ang);
        cur = findAnyHostile(cur.x, cur.y, rb >= 2 ? 340 : 280, hitMap);
      }
      G.effects.push({ type: "bolt", pts: pts, color: lCol, life: 0.36, maxLife: 0.36 });
    }
    if (rb >= 1) addFloat(p.x + 18, p.y - 108, sk.icon + " " + sk.name + "！", lCol, 17, true);
  } else if (sk.id === "blizzard") {
    if (rb >= 2) {
      // 2nd Rebirth: Void Abyss Black Hole!
      AudioEngine.sfx("cast"); G.shake = Math.max(G.shake, 9);
      var bhTgt = getLockedTarget() || findAnyHostile(p.x, p.y, 440, null);
      var bhX = bhTgt ? bhTgt.x : p.x + Math.cos(ang) * 180;
      var bhY = bhTgt ? bhTgt.y : p.y + Math.sin(ang) * 180;
      G.effects.push({ type: "blackhole", x: bhX, y: bhY, r: 230, tickDmg: p.derived.atk * 1.45, life: 2.3, tick: 0.05 });
      addFloat(p.x + 18, p.y - 108, sk.icon + " " + sk.name + "！", "#e879f9", 17, true);
    } else {
      AudioEngine.sfx("frost");
      var bzR = rb === 1 ? 265 : 185;
      var bzMult = rb === 1 ? 2.45 : 1.55;
      G.effects.push({ type: "ring", x: p.x, y: p.y, r: 16, maxR: bzR, color: rb === 1 ? "#38bdf8" : "#8ee3ff", life: 0.5, maxLife: 0.5 });
      if (rb === 1) {
        G.effects.push({ type: "ring", x: p.x, y: p.y, r: 24, maxR: bzR * 0.65, color: "#e0f2fe", life: 0.42, maxLife: 0.42 });
        spawnParticles(p.x, p.y - 16, "#7dd3fc", 36, 250, 0.65);
      }
      for (var fni = 0; fni < G.floor.enemies.length; fni++) {
        var fe = G.floor.enemies[fni];
        if (fe.hp > 0 && dist(p.x, p.y, fe.x, fe.y) <= bzR) {
          fe.stun = fe.isBoss ? 1.0 : (rb === 1 ? 2.8 : 2.3); fe.slow = rb === 1 ? 5.5 : 4.5;
          damageEnemy(fe, p.derived.atk * bzMult, true);
        }
      }
      if (G.floor.vplayers) {
        for (var bvi = 0; bvi < G.floor.vplayers.length; bvi++) {
          var bvp = G.floor.vplayers[bvi];
          if (bvp.hp > 0 && dist(p.x, p.y, bvp.x, bvp.y) <= bzR) damageVPlayer(bvp, p.derived.atk * bzMult, true);
        }
      }
      if (rb === 1) addFloat(p.x + 18, p.y - 108, sk.icon + " " + sk.name + "！", "#7dd3fc", 17, true);
    }
  } else if (sk.id === "meteorstrike") {
    AudioEngine.sfx("cast");
    var mt = getLockedTarget() || findAnyHostile(p.x, p.y, 440, null);
    var mx = mt ? mt.x : p.x + Math.cos(ang) * 180;
    var my = mt ? mt.y : p.y + Math.sin(ang) * 180;
    if (rb >= 2) {
      // 2nd Rebirth: Doomsday Crimson-Lotus Apocalypse (5 giant staggered meteors!)
      for (var lm = 0; lm < 5; lm++) {
        var lAng = (lm / 5) * Math.PI * 2;
        var lDist = lm === 0 ? 0 : 95;
        G.effects.push({
          type: "meteor", x: mx + Math.cos(lAng) * lDist, y: my + Math.sin(lAng) * lDist,
          r: 185, dmg: p.derived.atk * 3.1, timer: 0.35 + lm * 0.14, maxTimer: 0.35 + lm * 0.14,
          color: "#e879f9", coreColor: "#fb7185", isLotus: true
        });
      }
      addFloat(p.x + 18, p.y - 108, sk.icon + " " + sk.name + "！", "#f43f5e", 18, true);
    } else if (rb === 1) {
      // 1st Rebirth: Dual Blue + Crimson Arcane Meteors (4 meteors!)
      for (var dm = 0; dm < 4; dm++) {
        var dAng = (dm / 4) * Math.PI * 2 + 0.4;
        var isB = (dm % 2 === 0);
        G.effects.push({
          type: "meteor", x: mx + Math.cos(dAng) * 78, y: my + Math.sin(dAng) * 78,
          r: 155, dmg: p.derived.atk * 2.55, timer: 0.4 + dm * 0.13, maxTimer: 0.4 + dm * 0.13,
          color: isB ? "#38bdf8" : "#ff5a28", coreColor: isB ? "#e0f2fe" : "#fef08a", isBlue: isB
        });
      }
      addFloat(p.x + 18, p.y - 108, sk.icon + " " + sk.name + "！", "#38bdf8", 17, true);
    } else {
      G.effects.push({ type: "meteor", x: mx, y: my, r: 140, dmg: p.derived.atk * 3.25, timer: 0.6, maxTimer: 0.6 });
    }
  } else if (sk.id === "truetarget") {
    // Royal Skill 1: True Target (0轉 精準目標 / 1轉 絕對精準審判 / 2轉 真・天命鎖定破)
    AudioEngine.sfx("cast"); G.shake = Math.max(G.shake, rb >= 2 ? 10 : (rb === 1 ? 7 : 5));
    var tt = getLockedTarget() || findAnyHostile(p.x, p.y, 440, null);
    var tx = tt ? tt.x : p.x + Math.cos(ang) * 160;
    var ty = tt ? tt.y : p.y + Math.sin(ang) * 160;
    var ttRad = rb >= 2 ? 210 : (rb === 1 ? 160 : 120);
    var ttMult = (rb >= 2 ? 4.7 : (rb === 1 ? 3.3 : 2.35)) * rbSkMult;
    var ttCol = rb >= 2 ? "#e879f9" : (rb === 1 ? "#fbbf24" : "#fde047");
    G.effects.push({ type: "ring", x: tx, y: ty, r: 14, maxR: ttRad, color: ttCol, life: 0.45, maxLife: 0.45 });
    G.effects.push({ type: "ring", x: tx, y: ty, r: 8, maxR: ttRad * 0.55, color: "#ffffff", life: 0.36, maxLife: 0.36 });
    G.effects.push({ type: "bolt", pts: [{ x: tx, y: ty - 260 }, { x: tx, y: ty }], color: ttCol, life: 0.38, maxLife: 0.38 });
    spawnParticles(tx, ty - 16, ttCol, rb >= 2 ? 40 : 24, 240, 0.55);
    for (var ti = 0; ti < G.floor.enemies.length; ti++) {
      var te = G.floor.enemies[ti];
      if (te.hp > 0 && dist(tx, ty, te.x, te.y) <= ttRad + te.radius) {
        te.slow = Math.max(te.slow || 0, rb >= 1 ? 4.5 : 3.0);
        te.stun = Math.max(te.stun || 0, te.isBoss ? 0.9 : (rb >= 2 ? 2.4 : 1.5));
        damageEnemy(te, p.derived.atk * ttMult, true, Math.atan2(te.y - p.y, te.x - p.x));
      }
    }
    if (G.floor.vplayers) {
      for (var tvi = 0; tvi < G.floor.vplayers.length; tvi++) {
        var tvp = G.floor.vplayers[tvi];
        if (tvp.hp > 0 && dist(tx, ty, tvp.x, tvp.y) <= ttRad + tvp.radius) {
          damageVPlayer(tvp, p.derived.atk * ttMult, true, Math.atan2(tvp.y - p.y, tvp.x - p.x));
        }
      }
    }
    addFloat(tx, ty - 76, sk.icon + " " + sk.name + "！破甲重創", ttCol, rb >= 1 ? 17 : 15, true);
  } else if (sk.id === "glowingaura") {
    // Royal Skill 2: Glowing Aura (0轉 激勵士氣 / 1轉 帝王聖光祝福 / 2轉 血盟不滅神諭)
    AudioEngine.sfx("potion");
    var healPct = rb >= 2 ? 0.55 : (rb === 1 ? 0.42 : 0.28);
    var healAmt = Math.round(p.maxHp * healPct);
    p.hp = Math.min(p.maxHp, p.hp + healAmt);
    p.royalAuraTimer = rb >= 2 ? 12.0 : (rb === 1 ? 9.0 : 7.0);
    p.warcryTimer = Math.max(p.warcryTimer || 0, p.royalAuraTimer);
    recalcPlayerStats(p, false);
    var gaCol = rb >= 2 ? "#f472b6" : "#fde047";
    G.effects.push({ type: "ring", x: p.x, y: p.y, r: 16, maxR: rb >= 2 ? 220 : 165, color: gaCol, life: 0.5, maxLife: 0.5 });
    spawnParticles(p.x, p.y - 18, gaCol, 32, 200, 0.6);
    if (G.guards && G.guards.length) {
      for (var gi = 0; gi < G.guards.length; gi++) {
        G.guards[gi].hp = G.guards[gi].maxHp;
        G.guards[gi].atk = Math.max(G.guards[gi].atk, Math.round(p.derived.atk * 1.15));
        G.effects.push({ type: "ring", x: G.guards[gi].x, y: G.guards[gi].y, r: 10, maxR: 60, color: gaCol, life: 0.4, maxLife: 0.4 });
      }
    }
    addFloat(p.x, p.y - 98, sk.icon + " " + sk.name + "！+" + healAmt + " HP • 全軍激勵", gaCol, 16, true);
  } else if (sk.id === "royaldomination") {
    // Royal Skill 3: Royal Domination (0轉 王者霸氣 / 1轉 皇權裂空斬 / 2轉 君臨天下神斬)
    AudioEngine.sfx("boom"); G.shake = Math.max(G.shake, rb >= 2 ? 13 : (rb === 1 ? 9 : 7));
    var rdRad = rb >= 2 ? 265 : (rb === 1 ? 210 : 160);
    var rdMult = (rb >= 2 ? 5.1 : (rb === 1 ? 3.4 : 2.55)) * rbSkMult;
    var rdCol = rb >= 2 ? "#f43f5e" : (rb === 1 ? "#fb923c" : "#fbbf24");
    G.effects.push({ type: "slash", x: p.x, y: p.y - 12, angle: ang, radius: rdRad, color: rdCol, life: 0.38, maxLife: 0.38 });
    G.effects.push({ type: "ring", x: p.x, y: p.y, r: 18, maxR: rdRad, color: "#fde047", life: 0.48, maxLife: 0.48 });
    G.effects.push({ type: "ring", x: p.x, y: p.y, r: 12, maxR: rdRad * 0.72, color: rdCol, life: 0.4, maxLife: 0.4 });
    spawnParticles(p.x, p.y - 12, rdCol, rb >= 2 ? 48 : 30, 290, 0.6);
    hitPropsInRadius(p.x, p.y, rdRad);
    for (var ri = 0; ri < G.floor.enemies.length; ri++) {
      var re = G.floor.enemies[ri];
      if (re.hp > 0 && dist(p.x, p.y, re.x, re.y) <= rdRad + re.radius) {
        var pushAng = Math.atan2(re.y - p.y, re.x - p.x);
        if (!re.isBoss) { re.x += Math.cos(pushAng) * 28; re.y += Math.sin(pushAng) * 28; }
        re.stun = Math.max(re.stun || 0, re.isBoss ? 0.8 : 1.6);
        damageEnemy(re, p.derived.atk * rdMult, true, pushAng);
      }
    }
    if (G.floor.vplayers) {
      for (var rvi = 0; rvi < G.floor.vplayers.length; rvi++) {
        var rvp = G.floor.vplayers[rvi];
        if (rvp.hp > 0 && dist(p.x, p.y, rvp.x, rvp.y) <= rdRad + rvp.radius) {
          damageVPlayer(rvp, p.derived.atk * rdMult, true, Math.atan2(rvp.y - p.y, rvp.x - p.x));
        }
      }
    }
    addFloat(p.x + 12, p.y - 110, sk.icon + " " + sk.name + "！", rdCol, rb >= 1 ? 18 : 16, true);
  }
}

function detonateAoE(x, y, rad, dmg, color) {
  G.effects.push({ type: "ring", x: x, y: y, r: 12, maxR: rad, color: color, life: 0.42, maxLife: 0.42 });
  spawnParticles(x, y, color, 24, 195, 0.5);
  hitPropsInRadius(x, y, rad);
  for (var i = 0; i < G.floor.enemies.length; i++) {
    var e = G.floor.enemies[i];
    if (e.hp > 0 && dist(x, y, e.x, e.y) <= rad + e.radius) damageEnemy(e, dmg, true, Math.atan2(e.y - y, e.x - x));
  }
  if (G.floor.vplayers) {
    for (var vi = 0; vi < G.floor.vplayers.length; vi++) {
      var vp = G.floor.vplayers[vi];
      if (vp.hp > 0 && dist(x, y, vp.x, vp.y) <= rad + vp.radius) damageVPlayer(vp, dmg, true, Math.atan2(vp.y - y, vp.x - x));
    }
  }
}

function performDodge() {
  var p = G.player;
  if (!p || p.dodgeCd > 0) return;
  p.dodgeCd = 1.8; p.invuln = 0.36;
  AudioEngine.sfx("dodge");
  var mx = 0, my = 0;
  if (joy.active) { mx = joy.dx; my = joy.dy; }
  else {
    if (keys.KeyW || keys.ArrowUp) my -= 1;
    if (keys.KeyS || keys.ArrowDown) my += 1;
    if (keys.KeyA || keys.ArrowLeft) mx -= 1;
    if (keys.KeyD || keys.ArrowRight) mx += 1;
  }
  var ang = (mx !== 0 || my !== 0) ? Math.atan2(my, mx) : p.facing;
  for (var s = 0; s < 5; s++) {
    G.afterimages.push({ x: p.x, y: p.y, life: 0.25 - s * 0.03, color: CLASSES[p.classId].accent });
    moveWithCollision(p, Math.cos(ang) * 24, Math.sin(ang) * 24);
  }
}

function usePotion() {
  var p = G.player;
  if (!p || p.potCd > 0 || p.potions <= 0 || p.hp >= p.maxHp) return;
  p.potions--; p.potCd = 1.3;
  var heal = Math.round(p.maxHp * 0.5);
  p.hp = Math.min(p.maxHp, p.hp + heal);
  p.mp = Math.min(p.maxMp, p.mp + Math.round(p.maxMp * 0.22));
  AudioEngine.sfx("pot");
  addFloat(p.x + 18, p.y - 108, "紅水 +" + heal, "#5ce67e", 15);
  spawnParticles(p.x, p.y - 10, "#ff5566", 12, 90, 0.45);
}

function useGreenPot() {
  var p = G.player;
  if (!p || p.greenPots <= 0) { showToast("沒有加速綠水了，請到商店購買！"); return; }
  p.greenPots--; p.greenTimer = 35;
  recalcPlayerStats(p, false);
  AudioEngine.sfx("pot");
  addFloat(p.x + 18, p.y - 108, "綠水加速 35s！", "#6eff9c", 14);
}

function useBravePot() {
  var p = G.player;
  if (!p || p.bravePots <= 0) { showToast("沒有勇氣藥水了，請到商店購買！"); return; }
  p.bravePots--; p.braveTimer = 35;
  recalcPlayerStats(p, false);
  AudioEngine.sfx("warcry");
  addFloat(p.x + 18, p.y - 108, "勇氣藥水 35s！", "#ffae4d", 14);
}


/* ========== v1.71c: 瞬間移動卷軸（瞬卷）＋ AUTO 自動瞬移防卡練功 ========== */
var TP_AUTO_CD = 1.8;
var TP_PRICE_EACH = 10; // 商店 100 天幣 10 張

function tpIsSiege() {
  var b = G.floor && G.floor.cfg && G.floor.cfg.biome;
  return !!(G.siege || b === "orc_siege" || b === "giran_siege" || b === "heine_siege");
}

function tpStandable(x, y, r) {
  r = r || 15;
  if (!G.floor || !G.floor.grid) return false;
  return !isWallAt(x, y) && !isWallAt(x - r, y - r) && !isWallAt(x + r, y - r) && !isWallAt(x - r, y + r) && !isWallAt(x + r, y + r) &&
    !isWallAt(x, y - r) && !isWallAt(x, y + r) && !isWallAt(x - r, y) && !isWallAt(x + r, y);
}

function tpLineBlocked(x1, y1, x2, y2) {
  var d = dist(x1, y1, x2, y2);
  var steps = Math.max(1, Math.ceil(d / 14));
  for (var i = 1; i < steps; i++) {
    var t = i / steps;
    if (isWallAt(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return true;
  }
  return false;
}

function tpAliveTargets() {
  var list = [];
  if (!G.floor) return list;
  var en = G.floor.enemies || [];
  for (var i = 0; i < en.length; i++) if (en[i].hp > 0) list.push(en[i]);
  if (G.floor.vplayers) {
    for (var v = 0; v < G.floor.vplayers.length; v++) {
      var vp = G.floor.vplayers[v];
      if (vp.hp > 0 && !vp.isAlly && (G.pkMode || vp.hostile || isBountyTarget(vp))) list.push(vp);
    }
  }
  return list;
}

function tpFindSpotAround(tx, ty, minR, maxR, avoidX, avoidY, avoidR) {
  var best = null, bestScore = -1e9;
  for (var t = 0; t < 72; t++) {
    var a = (t / 72) * Math.PI * 2 + rand(-0.04, 0.04);
    var rr = minR + ((t % 6) / 5) * (maxR - minR);
    var x = tx + Math.cos(a) * rr, y = ty + Math.sin(a) * rr;
    if (!tpStandable(x, y)) continue;
    if (avoidR && dist(x, y, avoidX, avoidY) < avoidR) continue;
    // Prefer open surroundings (not a wall corner) and a spot not hugging the old stuck corner
    var open = 0;
    for (var k = 0; k < 8; k++) {
      var ka = k * Math.PI / 4;
      if (!isWallAt(x + Math.cos(ka) * 34, y + Math.sin(ka) * 34)) open++;
    }
    var score = open * 40 + Math.min(600, dist(x, y, avoidX, avoidY)) * 0.5 - Math.abs(rr - 140) * 0.3;
    if (score > bestScore) { bestScore = score; best = { x: x, y: y }; }
  }
  if (best) return best;
  if (tpStandable(tx, ty)) return { x: tx, y: ty };
  for (var s = 0; s < 40; s++) {
    var sa = rand(0, Math.PI * 2), sr = rand(20, minR);
    var sx = tx + Math.cos(sa) * sr, sy = ty + Math.sin(sa) * sr;
    if (tpStandable(sx, sy)) return { x: sx, y: sy };
  }
  return null;
}

function tpRespawnMonstersInRoom() {
  var p = G.player;
  var rooms = (G.floor && G.floor.rooms) || [];
  var order = rooms.slice();
  for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
  var chosen = null;
  for (var r = 0; r < order.length; r++) {
    var cx = order[r].cx * TILE, cy = order[r].cy * TILE;
    if (tpStandable(cx, cy) && dist(cx, cy, p.x, p.y) > 260) { chosen = { x: cx, y: cy }; break; }
  }
  if (!chosen) {
    for (var r2 = 0; r2 < order.length; r2++) {
      var cx2 = order[r2].cx * TILE, cy2 = order[r2].cy * TILE;
      if (tpStandable(cx2, cy2)) { chosen = { x: cx2, y: cy2 }; break; }
    }
  }
  if (!chosen) {
    // Scan grid for any open floor tile
    for (var tries = 0; tries < 400 && !chosen; tries++) {
      var gx = rand(2, MAP_W - 2) * TILE, gy = rand(2, MAP_H - 2) * TILE;
      if (tpStandable(gx, gy)) chosen = { x: gx, y: gy };
    }
  }
  if (!chosen) return null;
  if (!tpIsSiege()) {
    var fm = (G.floor.cfg && G.floor.cfg.floorMult) || (1 + ((p.floorNum || 1) - 1) * 0.42);
    var pool = (G.floor.cfg && G.floor.cfg.monsters && G.floor.cfg.monsters.length) ? G.floor.cfg.monsters : MONSTER_TYPES;
    var n = randInt(3, 5), spawned = 0;
    for (var m = 0; m < 24 && spawned < n; m++) {
      var ma = rand(0, Math.PI * 2), mr = rand(40, 130);
      var mxp = chosen.x + Math.cos(ma) * mr, myp = chosen.y + Math.sin(ma) * mr;
      if (!tpStandable(mxp, myp, 12)) continue;
      G.floor.enemies.push(makeEnemy(pick(pool), mxp, myp, fm, Math.random() < 0.15 ? "magic" : "normal"));
      spawned++;
    }
    if (spawned > 0) showToast("⚡ 地圖怪物已重新聚集，瞬移前往狩獵！");
  }
  return chosen;
}

function tpBringCompanions() {
  var p = G.player;
  if (G.summons && G.summons.length) {
    for (var i = 0; i < G.summons.length; i++) blinkSummonToMage(G.summons[i], p);
  }
  if (G.guards && G.guards.length) {
    for (var g = 0; g < G.guards.length; g++) {
      var gd = G.guards[g];
      var _fo3 = guardFormationOffset(g);
      var spot = tpFindSpotAround(p.x + _fo3.x * 0.6, p.y + _fo3.y * 0.6, 22, 60, -9999, -9999, 0) || { x: p.x + _fo3.x, y: p.y + _fo3.y };
      gd.x = spot.x; gd.y = spot.y; gd.vx = 0; gd.vy = 0; gd.stuckTimer = 0;
      G.effects.push({ type: "summon_circle", x: gd.x, y: gd.y, color: "#7dd3fc", life: 0.6, maxLife: 0.6 });
    }
  } else if (p.activeGuardType && typeof ensureGuardsNearPlayer === "function") {
    ensureGuardsNearPlayer(true);
  }
}

function tpFx(x, y) {
  G.effects.push({ type: "pillar", x: x, y: y, color: "#5cc8ff", life: 0.85, maxLife: 0.85 });
  G.effects.push({ type: "tp_circle", x: x, y: y, life: 0.9, maxLife: 0.9 });
  spawnParticles(x, y - 10, "#7dd3fc", 22, 150, 0.55);
  spawnParticles(x, y - 30, "#e0f7ff", 12, 90, 0.5);
}

function useTeleportScroll(isAuto) {
  var p = G.player;
  if (!p || G.mode !== "play" || !G.floor) return false;
  if (G.inVillage) {
    if (!isAuto) showToast("🏰 村莊安全區內無法使用瞬間移動卷軸！");
    return false;
  }
  if (p.teleportScrolls === undefined) p.teleportScrolls = 50;
  isAuto = !!isAuto;
  if (isAuto && (G.tpCd || 0) > 0) return false;

  var siege = tpIsSiege();
  var dest = null, targetMob = null;
  if (siege && isAuto) {
    // 攻城戰：只做小幅脫困，不亂飛
    dest = tpFindSpotAround(p.x, p.y, 70, 150, -9999, -9999, 0);
  } else {
    var mobs = tpAliveTargets();
    if (mobs.length) {
      // Prefer targets away from the current (stuck) spot; nearest-first among those
      var far = [], near = [];
      for (var i = 0; i < mobs.length; i++) {
        (dist(p.x, p.y, mobs[i].x, mobs[i].y) > 220 ? far : near).push(mobs[i]);
      }
      var byDist = function(a, b) { return dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y); };
      far.sort(byDist); near.sort(byDist);
      var cand = far.concat(near);
      for (var c = 0; c < cand.length && !dest; c++) {
        var spot = tpFindSpotAround(cand[c].x, cand[c].y, 110, 180, p.x, p.y, 200);
        if (!spot) spot = tpFindSpotAround(cand[c].x, cand[c].y, 60, 180, p.x, p.y, 0);
        if (spot) { dest = spot; targetMob = cand[c]; }
      }
    }
    if (!dest) {
      var room = tpRespawnMonstersInRoom();
      if (room) dest = tpFindSpotAround(room.x, room.y, 0, 60, -9999, -9999, 0) || (tpStandable(room.x, room.y) ? room : null);
    }
  }
  if (!dest) { if (!isAuto) showToast("附近找不到可以瞬移的空地！"); return false; }

  // Consume / resupply
  var freeRescue = false;
  if (p.teleportScrolls > 0) {
    p.teleportScrolls--;
  } else if (isAuto) {
    if (p.gold >= TP_PRICE_EACH) {
      p.gold -= TP_PRICE_EACH;
      addFloat(p.x + 18, p.y - 128, "自動補買瞬卷 -" + TP_PRICE_EACH + " 天幣", "#ffd24d", 12);
    } else {
      freeRescue = true; // 安全備援：免費防卡瞬移
    }
  } else {
    showToast("沒有瞬間移動卷軸了！可到村莊商店購買（100 天幣 10 張）");
    return false;
  }

  var ox = p.x, oy = p.y;
  tpFx(ox, oy);
  p.x = dest.x; p.y = dest.y;
  p.invuln = Math.max(p.invuln || 0, 0.6);
  p.pendingAttack = null;
  tpFx(p.x, p.y);
  try { AudioEngine.sfx("teleport"); } catch (e) {}
  addFloat(p.x + 18, p.y - 108, freeRescue ? "✨ 瞬間移動！（免費防卡）" : "✨ 瞬間移動！", "#8ce4ff", 16);
  if (targetMob && targetMob.id) G.targetId = targetMob.id;
  tpBringCompanions();
  revealFog(p.x, p.y);
  G.tpCd = TP_AUTO_CD;
  G.tpStuckT = 0; G.tpAnchorX = p.x; G.tpAnchorY = p.y;
  G.tpLootWait = 0; G.tpNoMobT = 0;
  G.autoStuckTimer = 0; G.autoSteerAngle = 0; G.autoLastX = p.x; G.autoLastY = p.y;
  G.tpCount = (G.tpCount || 0) + 1;
  G.tpLastAuto = isAuto;
  if (typeof syncHudNow === "function") syncHudNow();
  return true;
}

function tpLootNear(p, rad) {
  for (var i = 0; i < G.loots.length; i++) {
    if (G.loots[i].kind === "crown") continue;
    if (dist(p.x, p.y, G.loots[i].x, G.loots[i].y) <= rad) return true;
  }
  return false;
}

function updateAutoTeleport(dt, p, tryingToMove) {
  if (G.tpCd > 0) G.tpCd = Math.max(0, G.tpCd - dt);
  if (!G.autoHunt || G.inVillage || (G.floor && G.floor.isTemple && G.floor.portal)) { G.tpStuckT = 0; G.tpLootWait = 0; return; }
  var siege = tpIsSiege();
  var want = false, reason = "";

  // Stuck detection: AUTO wants to move but barely displaced
  if (tryingToMove) {
    if (G.tpAnchorX === undefined) { G.tpAnchorX = p.x; G.tpAnchorY = p.y; G.tpStuckT = 0; }
    G.tpStuckT = (G.tpStuckT || 0) + dt;
    var moved = dist(p.x, p.y, G.tpAnchorX, G.tpAnchorY);
    var win = siege ? 2.0 : 1.2;
    if (G.tpStuckT >= win) {
      if (moved < 18) { want = true; reason = "stuck"; }
      G.tpAnchorX = p.x; G.tpAnchorY = p.y; G.tpStuckT = 0;
    } else if (moved >= 18) {
      G.tpAnchorX = p.x; G.tpAnchorY = p.y; G.tpStuckT = 0;
    }
  } else {
    G.tpStuckT = 0; G.tpAnchorX = p.x; G.tpAnchorY = p.y;
  }

  if (!siege) {
    var mobs = tpAliveTargets();
    var nearest = null, nd = 1e9;
    for (var i = 0; i < mobs.length; i++) {
      var d = dist(p.x, p.y, mobs[i].x, mobs[i].y);
      if (d < nd) { nd = d; nearest = mobs[i]; }
    }
    var noMob = !nearest || nd > 430 || (nd > 480 && tpLineBlocked(p.x, p.y, nearest.x, nearest.y));
    if (noMob) {
      G.tpNoMobT = (G.tpNoMobT || 0) + dt;
      if (G.tpNoMobT >= 0.35) { want = true; reason = reason || "nomob"; }
    } else G.tpNoMobT = 0;
  }

  if (!want) { G.tpLootWait = 0; return; }
  // Loot first: give up to 0.6s to pick up nearby drops
  if (tpLootNear(p, 260)) {
    G.tpLootWait = (G.tpLootWait || 0) + dt;
    if (G.tpLootWait < 0.6) return;
  }
  if ((G.tpCd || 0) > 0) return;
  G.tpLastReason = reason;
  useTeleportScroll(true);
}
/* ========== end v1.71c teleport ========== */

function useReturnScroll() {
  var p = G.player;
  if (!p || p.returnScrolls <= 0) { showToast("沒有回城卷軸了！"); return; }
  p.returnScrolls--;
  p.x = G.floor.spawn.x; p.y = G.floor.spawn.y;
  p.hp = p.maxHp; p.mp = p.maxMp; p.invuln = 1.5;
  AudioEngine.sfx("levelup");
  G.effects.push({ type: "pillar", x: p.x, y: p.y, color: "#66d8ff", life: 0.9, maxLife: 0.9 });
  addFloat(p.x + 18, p.y - 108, "回城卷軸！血魔全滿", "#8ce4ff", 15);
}

function toggleAutoHunt() {
  G.autoHunt = !G.autoHunt;
  AudioEngine.sfx("coin");
  /* v10/v11: bottom AUTO button glow indicates state without blocking viewport */
  syncHudNow();
}

/* ---------- UPDATE LOOP ---------- */
function updateGame(dt) {
  if (G.mode !== "play" || !G.player || !G.floor) return;
  var p = G.player;
  if (!G.bloodDecals) G.bloodDecals = [];
  if (G.hitstop > 0) {
    G.hitstop = Math.max(0, G.hitstop - dt);
    if (G.hitstop <= 0 && G.floor) {
      // Exact millisecond Hitstop ends: fire directional knockback + squash-and-stretch + sparks/blood mist + floor decal!
      for (var hki = 0; hki < G.floor.enemies.length; hki++) {
        var he = G.floor.enemies[hki];
        if (he.pendingKb) {
          var kb = he.pendingKb; he.pendingKb = null;
          moveWithCollision(he, Math.cos(kb.ang) * kb.dist, Math.sin(kb.ang) * kb.dist);
          he.squash = 1.0;
          // Directional metal sparks + dark crimson blood mist along slash vector!
          for (var spk = 0; spk < (kb.isCrit ? 12 : 7); spk++) {
            var sa = kb.ang + rand(-0.65, 0.65), ssp = rand(95, kb.isCrit ? 240 : 175);
            G.particles.push({ x: he.x, y: he.y - 22, vx: Math.cos(sa) * ssp, vy: Math.sin(sa) * ssp, r: rand(2, 4.5), color: spk % 2 ? "#ffcf5c" : "#b81d24", life: 0.36, maxLife: 0.36 });
          }
          G.bloodDecals.push({ x: he.x + Math.cos(kb.ang) * 10, y: he.y + 12 + Math.sin(kb.ang) * 6, r: kb.isCrit ? rand(14, 20) : rand(9, 14), life: 6.0, maxLife: 6.0 });
          if (G.bloodDecals.length > 36) G.bloodDecals.shift();
        }
      }
      if (G.floor.vplayers) {
        for (var hvi = 0; hvi < G.floor.vplayers.length; hvi++) {
          var hv = G.floor.vplayers[hvi];
          if (hv.pendingKb) {
            var vkb = hv.pendingKb; hv.pendingKb = null;
            moveWithCollision(hv, Math.cos(vkb.ang) * vkb.dist, Math.sin(vkb.ang) * vkb.dist);
            hv.squash = 1.0;
          }
        }
      }
    }
    return;
  }
  // Trigger pending attack at the exact Frame 2 Impact/Fire Keyframe!
  if (G.player && G.player.pendingAttack && !G.player.pendingAttack.fired) {
    var _ap = G.player.swingAnim > 0 ? (1 - G.player.swingAnim / (G.player.atkDur || 0.34)) : 1;
    if (_ap >= G.player.pendingAttack.triggerAt) executePendingAttack(G.player);
  }
  for (var bdi = G.bloodDecals.length - 1; bdi >= 0; bdi--) {
    G.bloodDecals[bdi].life -= dt;
    if (G.bloodDecals[bdi].life <= 0) G.bloodDecals.splice(bdi, 1);
  }
  if (G.inVillage) {
    G.time += dt;
    var pV = G.player;
    var spdV = Math.max(225, (pV.derived && pV.derived.spd) ? pV.derived.spd : 225);
    var mvx = (keys.KeyD || keys.ArrowRight || keys.d || keys.arrowright ? 1 : 0) - (keys.KeyA || keys.ArrowLeft || keys.a || keys.arrowleft ? 1 : 0) + (joy.active ? joy.dx : 0);
    var mvy = (keys.KeyS || keys.ArrowDown || keys.s || keys.arrowdown ? 1 : 0) - (keys.KeyW || keys.ArrowUp || keys.w || keys.arrowup ? 1 : 0) + (joy.active ? joy.dy : 0);
    var ml = Math.hypot(mvx, mvy);
    if (ml > 0.05) {
      var nScale = ml > 1 ? (1 / ml) : 1;
      pV.vx = mvx * nScale * spdV;
      pV.vy = mvy * nScale * spdV;
      pV.facing = Math.atan2(pV.vy, pV.vx);
      pV.x += pV.vx * dt;
      pV.y += pV.vy * dt;
      pV.walkAnim = (pV.walkAnim || 0) + dt * 11;
    } else {
      pV.vx = 0; pV.vy = 0;
    }
    // Keep hero in spacious Silver Knight Town square & smooth slide around central Silver Knight Statue Fountain
    pV.x = clamp(pV.x, 220, 1020);
    pV.y = clamp(pV.y, 175, 705);
    var fdx = pV.x - 620, fdy = pV.y - 430;
    var fd = G.inInnerHall ? 999 : Math.hypot(fdx, fdy);
    if (fd > 0.01 && fd < 44) {
      pV.x = 620 + (fdx / fd) * 44;
      pV.y = 430 + (fdy / fd) * 44;
    }
    G.camX += (pV.x - G.camX) * Math.min(1, dt * 8.5);
    G.camY += (pV.y - G.camY) * Math.min(1, dt * 8.5);
    updateLwChat(dt);
    updateSummons(dt);
    updateGuards(dt);
    _rentalCheckAcc += dt;
    if (_rentalCheckAcc >= 0.5) { _rentalCheckAcc = 0; checkRentalExpiry(); }
    return;
  }
  G.time += dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 22);
  if (G.toastTimer > 0) { G.toastTimer -= dt; if (G.toastTimer <= 0) document.getElementById("toastBanner").classList.remove("show"); }
  if (G.marqueeTimer > 0) { G.marqueeTimer -= dt; if (G.marqueeTimer <= 0) document.getElementById("worldMarquee").className = ""; }

  p.atkCd = Math.max(0, p.atkCd - dt);
  p.dodgeCd = Math.max(0, p.dodgeCd - dt);
  p.potCd = Math.max(0, p.potCd - dt);
  p.invuln = Math.max(0, p.invuln - dt);
  p.flash = Math.max(0, p.flash - dt);
  p.swingAnim = Math.max(0, p.swingAnim - dt);

  var hadBuff = (p.warcryTimer > 0 || p.hasteTimer > 0 || p.greenTimer > 0 || p.braveTimer > 0 || p.royalAuraTimer > 0);
  p.warcryTimer = Math.max(0, p.warcryTimer - dt);
  p.hasteTimer = Math.max(0, p.hasteTimer - dt);
  p.greenTimer = Math.max(0, p.greenTimer - dt);
  p.braveTimer = Math.max(0, p.braveTimer - dt);
  p.royalAuraTimer = Math.max(0, (p.royalAuraTimer || 0) - dt);
  if (hadBuff && (p.warcryTimer === 0 || p.hasteTimer === 0 || p.greenTimer === 0 || p.braveTimer === 0 || p.royalAuraTimer === 0)) recalcPlayerStats(p, false);

  for (var si = 0; si < 3; si++) p.skillCds[si] = Math.max(0, p.skillCds[si] - dt);
  p.mp = Math.min(p.maxMp, p.mp + (9.5 + (p.attrs.wis || 10) * 0.55 + (p.attrs.int || 10) * 0.15) * dt);
  // v1.82c: 體質 CON natural HP regeneration (HP per second)
  if (p.hp > 0 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + hpRegenPerSec(p) * dt);

  // Auto-Potion (works both in manual & AUTO mode when enabled!)
  if (G.autoPot && p.hp / p.maxHp < 0.65 && p.potCd <= 0 && p.potions > 0) usePotion();

  // Counter Barrier / Whirlwind spin ticks
  if (p.whirlTimer > 0) {
    p.whirlTimer -= dt; p.whirlTick -= dt;
    if (p.whirlTick <= 0) {
      p.whirlTick = 0.24;
      G.effects.push({ type: "ring", x: p.x, y: p.y - 10, r: 22, maxR: 88, color: "#ff8c42", life: 0.2, maxLife: 0.2 });
      hitPropsInRadius(p.x, p.y, 88);
      for (var wi = 0; wi < G.floor.enemies.length; wi++) {
        var we = G.floor.enemies[wi];
        if (we.hp > 0 && dist(p.x, p.y, we.x, we.y) <= 88 + we.radius) damageEnemy(we, p.derived.atk * 0.72, true);
      }
    }
  }

  // Movement (Manual input overrides AUTO seamlessly)
  var mx = 0, my = 0, manualMove = false;
  if (joy.active) { mx = joy.dx; my = joy.dy; manualMove = true; }
  else {
    if (keys.KeyW || keys.ArrowUp) my -= 1;
    if (keys.KeyS || keys.ArrowDown) my += 1;
    if (keys.KeyA || keys.ArrowLeft) mx -= 1;
    if (keys.KeyD || keys.ArrowRight) mx += 1;
    var mag = Math.hypot(mx, my);
    if (mag > 0) { mx /= mag; my /= mag; manualMove = true; }
  }

  // Staggered Triple Arrow shots ("咻-咻-咻!")
  for (var dsi = G.delayedShots.length - 1; dsi >= 0; dsi--) {
    var ds = G.delayedShots[dsi];
    ds.delay -= dt;
    if (ds.delay <= 0) {
      G.delayedShots.splice(dsi, 1);
      var aNow = ds.ang;
      if (ds.homingId) {
        for (var hi = 0; hi < G.floor.enemies.length; hi++) {
          if (G.floor.enemies[hi].id === ds.homingId && G.floor.enemies[hi].hp > 0) {
            aNow = Math.atan2(G.floor.enemies[hi].y - p.y, G.floor.enemies[hi].x - p.x);
            break;
          }
        }
      }
      p.atkDur = 0.24; p.swingAnim = 0.16; p.facing = aNow;
      var tbx = p.x + Math.cos(aNow) * 34, tby = p.y - 36 + Math.sin(aNow) * 14;
      G.effects.push({ type: "muzzle_ring", x: tbx, y: tby, angle: aNow, color: ds.color, life: 0.18, maxLife: 0.18 });
      G.projectiles.push({
        friendly: true, x: tbx, y: tby,
        vx: Math.cos(aNow) * 760, vy: Math.sin(aNow) * 760,
        r: 9, dmg: ds.dmg, color: ds.color, pierce: 3, hitIds: {}, life: 0.9, arrow: true, homingId: ds.homingId
      });
    }
  }

  // TARGET LOCK AUTO-CHASE & CONTINUOUS LINEAGE W ATTACK (works even outside full AUTO mode!)
  var lockedTarget = getLockedTarget();
  if (!G.autoHunt && lockedTarget && !manualMove) {
    var clsL = CLASSES[p.classId];
    var dLock = dist(p.x, p.y, lockedTarget.x, lockedTarget.y);
    var stopR = clsL.melee ? (clsL.range * 0.78) : (clsL.range * 0.80);
    if (dLock > stopR + lockedTarget.radius) {
      var aL = Math.atan2(lockedTarget.y - p.y, lockedTarget.x - p.x);
      mx = Math.cos(aL); my = Math.sin(aL);
    } else {
      // Auto-cast enabled skills on cooldown + continuous basic attack
      if (G.autoSkills[0] && p.skillCds[0] <= 0 && p.mp >= clsL.skills[0].mp) castSkill(0);
      else if (G.autoSkills[2] && p.skillCds[2] <= 0 && p.mp >= clsL.skills[2].mp) castSkill(2);
      else if (G.autoSkills[1] && p.skillCds[1] <= 0 && p.mp >= clsL.skills[1].mp && p.hp / p.maxHp < 0.88) castSkill(1);
      else performBasicAttack(true);
    }
  } else if (!G.autoHunt && lockedTarget && manualMove) {
    // Allow kiting: if in range while moving, still attack if attack button held
    var clsK = CLASSES[p.classId];
    if (dist(p.x, p.y, lockedTarget.x, lockedTarget.y) <= clsK.range + lockedTarget.radius + 18 && (mouse.down || touchAtkHeld)) {
      performBasicAttack(true);
    }
  }

  // AUTO HUNT AI
  if (G.autoHunt && !manualMove) {
    if (p.greenTimer <= 0 && p.greenPots > 0) useGreenPot();
    if (p.braveTimer <= 0 && p.bravePots > 0) useBravePot();
    // 1. Check nearby loot
    var nearLoot = null, nearLootD = 260;
    for (var li = 0; li < G.loots.length; li++) {
      var ld = dist(p.x, p.y, G.loots[li].x, G.loots[li].y);
      if (ld < nearLootD) { nearLootD = ld; nearLoot = G.loots[li]; }
    }
    var cls = CLASSES[p.classId];
    var target = findNearestEnemy(p.x, p.y, 9999);
    var goalX = null, goalY = null, stopDist = 0;
    if (nearLoot) {
      goalX = nearLoot.x; goalY = nearLoot.y; stopDist = 28;
      if (nearLootD < 52) pickupNearestLoot();
    } else if (target) {
      G.targetId = target.id;
      goalX = target.x; goalY = target.y;
      stopDist = cls.melee ? (cls.range * 0.72) : (cls.range * 0.70);
      var td = dist(p.x, p.y, target.x, target.y);
      if (td <= cls.range + target.radius + 16) {
        if (G.autoSkills[0] && p.skillCds[0] <= 0 && p.mp >= cls.skills[0].mp) castSkill(0);
        else if (G.autoSkills[2] && p.skillCds[2] <= 0 && p.mp >= cls.skills[2].mp) castSkill(2);
        else if (G.autoSkills[1] && p.skillCds[1] <= 0 && p.mp >= cls.skills[1].mp && p.hp / p.maxHp < 0.86) castSkill(1);
        else performBasicAttack(true);
      }
    } else if (G.floor.portal) {
      goalX = G.floor.portal.x; goalY = G.floor.portal.y; stopDist = 20;
    }
    var autoTryingMove = false;
    if (goalX !== null) {
      var gd = dist(p.x, p.y, goalX, goalY);
      if (gd > stopDist) {
        autoTryingMove = true;
        var ga = Math.atan2(goalY - p.y, goalX - p.x);
        G.autoStuckTimer += dt;
        if (G.autoStuckTimer > 0.35) {
          if (dist(p.x, p.y, G.autoLastX, G.autoLastY) < 8) G.autoSteerAngle = (G.autoSteerAngle === 0 ? 1.1 : -G.autoSteerAngle);
          else G.autoSteerAngle = 0;
          G.autoLastX = p.x; G.autoLastY = p.y; G.autoStuckTimer = 0;
        }
        mx = Math.cos(ga + G.autoSteerAngle);
        my = Math.sin(ga + G.autoSteerAngle);
        // v1.71c: light wall slide — if straight ahead is blocked but one axis is open, slide along it
        var lookX = p.x + mx * 26, lookY = p.y + my * 26;
        if (isWallAt(lookX, lookY) || isWallAt(lookX + mx * 14, lookY + my * 14)) {
          var sgx = mx > 0 ? 1 : -1, sgy = my > 0 ? 1 : -1;
          var xOpen = Math.abs(mx) > 0.05 && !isWallAt(p.x + sgx * 30, p.y) && !isWallAt(p.x + sgx * 30, p.y - 14) && !isWallAt(p.x + sgx * 30, p.y + 14);
          var yOpen = Math.abs(my) > 0.05 && !isWallAt(p.x, p.y + sgy * 30) && !isWallAt(p.x - 14, p.y + sgy * 30) && !isWallAt(p.x + 14, p.y + sgy * 30);
          if (xOpen && !(yOpen && Math.abs(my) > Math.abs(mx))) { my = 0; mx = sgx; }
          else if (yOpen) { mx = 0; my = sgy; }
        }
      }
    }
    updateAutoTeleport(dt, p, autoTryingMove);
  } else if (G.tpCd > 0) {
    G.tpCd = Math.max(0, G.tpCd - dt);
  }

  p._moving = false;
  if (mx !== 0 || my !== 0) {
    moveWithCollision(p, mx * p.derived.spd * dt, my * p.derived.spd * dt);
    p.facing = Math.atan2(my, mx);
    p.walkAnim += dt * 11;
    p._moving = true;
    revealFog(p.x, p.y);
    // Red/Purple morph speed afterimages!
    var mObj = p.morphId ? getMorphById(p.morphId) : null;
    if (Math.random() < 0.22) {
      var dustCol = (mObj && mObj.grade === "purple") ? "#c85cff" : ((mObj && mObj.grade === "red") ? "#ff4e3b" : "rgba(195,180,155,0.45)");
      G.particles.push({ x: p.x + rand(-8, 8), y: p.y + 18, vx: -mx * 24 + rand(-10, 10), vy: rand(-14, -4), r: rand(1.6, 3.0), color: dustCol, life: 0.28, maxLife: 0.28 });
    }
    if (mObj && (mObj.grade === "purple" || mObj.grade === "red") && Math.random() < 0.28) {
      G.afterimages.push({ x: p.x, y: p.y, life: 0.18, color: mObj.grade === "purple" ? "#c85cff" : "#ff4242" });
    }
  }

  if (mouse.down || touchAtkHeld) performBasicAttack(touchAtkHeld);

  G.camX += (p.x - G.camX) * Math.min(1, dt * 8.5);
  G.camY += (p.y - G.camY) * Math.min(1, dt * 8.5);

  // Auto-pickup gold, potions, tickets, scrolls on walk-over (and gear in AUTO or close walk-over!)
  for (var lti = G.loots.length - 1; lti >= 0; lti--) {
    var lt = G.loots[lti];
    lt.bob += dt * 4;
    var ld2 = dist(p.x, p.y, lt.x, lt.y);
    if (lt.kind !== "item" && ld2 < 52) pickupLootIndex(lti);
    else if (lt.kind === "item" && ld2 < (G.autoHunt ? 68 : 42)) pickupLootIndex(lti);
  }

  // Context prompt (Portal or nearby loot)
  var promptEl = document.getElementById("contextPrompt");
  if (G.floor.portal && dist(p.x, p.y, G.floor.portal.x, G.floor.portal.y) < 78) {
    promptEl.style.display = "block";
    if (G.floor.portal.isTempleNext) {
      var ntf = G.floor.portal.nextTempleFloor;
      promptEl.textContent = "⬆️ 前往天梯神殿第 " + ntf + " 樓（點此或按 E）";
      promptEl.onclick = function() { enterTempleFloor(ntf); };
    } else {
      promptEl.textContent = "🌀 進入第 " + (p.floorNum + 1) + " 層（點此或按 E）";
      promptEl.onclick = function() { enterFloor(p.floorNum + 1); };
    }
  } else {
    var nearIt = null;
    for (var ni = 0; ni < G.loots.length; ni++) if (dist(p.x, p.y, G.loots[ni].x, G.loots[ni].y) < 95) { nearIt = G.loots[ni]; break; }
    if (nearIt && nearIt.kind === "item") {
      promptEl.style.display = "block";
      promptEl.textContent = "✨ 拾取：" + nearIt.data.name + "（E）";
      promptEl.onclick = pickupNearestLoot;
    } else {
      promptEl.style.display = "none";
    }
  }

  // Update Enemies & Bosses
  var activeBoss = null;
  for (var ei = G.floor.enemies.length - 1; ei >= 0; ei--) {
    var e = G.floor.enemies[ei];
    if (e.hp <= 0) { G.floor.enemies.splice(ei, 1); continue; }
    e.flash = Math.max(0, e.flash - dt);
    e.recoil = Math.max(0, (e.recoil || 0) - dt * 5.5);
    e.lunge = Math.max(0, (e.lunge || 0) - dt * 4.5);
    e.windup = Math.max(0, (e.windup || 0) - dt);
    e.stun = Math.max(0, e.stun - dt);
    e.slow = Math.max(0, e.slow - dt);
    e.atkCd = Math.max(0, e.atkCd - dt);

    var dToP = dist(e.x, e.y, p.x, p.y);
    if (e.isBoss && dToP < 680) activeBoss = e;
    if (e.isSiegeObj || e.immobile || e.stun > 0) continue;

    if (e.isBoss && e.telegraph) {
      e.telegraph.timer -= dt;
      if (e.telegraph.timer <= 0) {
        var tg = e.telegraph; e.telegraph = null;
        AudioEngine.sfx("boom"); G.shake = Math.max(G.shake, 7);
        if (tg.kind === "fan") {
          G.effects.push({ type: "slash", x: e.x, y: e.y - 12, angle: tg.angle, radius: tg.radius, color: "#ff4433", life: 0.28, maxLife: 0.28 });
          var pa2 = Math.atan2(p.y - e.y, p.x - e.x);
          var df = Math.abs(Math.atan2(Math.sin(pa2 - tg.angle), Math.cos(pa2 - tg.angle)));
          if (dToP <= tg.radius && df <= 0.72) damagePlayer(e.atk * 1.45, e);
        } else if (tg.kind === "nova") {
          for (var k = 0; k < 10; k++) {
            var ba = (Math.PI * 2 / 10) * k;
            G.projectiles.push({ friendly: false, x: e.x, y: e.y - 16, vx: Math.cos(ba) * 260, vy: Math.sin(ba) * 260, r: 8, dmg: e.atk * 1.15, color: e.color, life: 1.8 });
          }
        } else if (tg.kind === "circle") {
          G.effects.push({ type: "ring", x: tg.tx, y: tg.ty, r: 10, maxR: tg.radius, color: "#ff4522", life: 0.4, maxLife: 0.4 });
          if (dist(p.x, p.y, tg.tx, tg.ty) <= tg.radius) damagePlayer(e.atk * 1.55, e);
        }
      }
      continue;
    }

    if (dToP < (e.isBoss ? 560 : 400)) {
      // v14: Monsters prioritize tanking Mage summons (especially 肥肥 taunt!)
      var aggroSum = null;
      if (G.summons && G.summons.length > 0) {
        var bestSd = 175;
        for (var asi = 0; asi < G.summons.length; asi++) {
          var asu = G.summons[asi];
          if (asu.hp <= 0) continue;
          var dsu = dist(e.x, e.y, asu.x, asu.y);
          var lim = asu.tauntRange || 120;
          if (dsu < lim && dsu < bestSd) { bestSd = dsu; aggroSum = asu; }
        }
      }
      if (aggroSum) {
        var aToS = Math.atan2(aggroSum.y - e.y, aggroSum.x - e.x);
        e.facing = aToS;
        if (bestSd > e.radius + aggroSum.radius + 8) {
          moveWithCollision(e, Math.cos(aToS) * e.spd * dt, Math.sin(aToS) * e.spd * dt);
        } else if (e.atkCd <= 0) {
          e.atkCd = 1.15; e.lunge = 1.0;
          var sdmg = Math.max(4, Math.round(e.atk * 0.72));
          aggroSum.hp -= sdmg; aggroSum.flash = 0.14;
          addFloat(aggroSum.x, aggroSum.y - 42, "-" + sdmg, "#ff8899", 11);
        }
        continue;
      }
      var angToP = Math.atan2(p.y - e.y, p.x - e.x);
      e.facing = angToP;
      var esSpd = e.spd * (e.slow > 0 ? 0.5 : 1);
      if (e.isBoss) {
        e.specCd -= dt;
        if (e.specCd <= 0) {
          e.specCd = rand(2.8, 4.2);
          var roll = Math.random();
          if (roll < 0.36) e.telegraph = { kind: "fan", angle: angToP, radius: 150, timer: 0.85, maxTimer: 0.85 };
          else if (roll < 0.7) e.telegraph = { kind: "circle", tx: p.x, ty: p.y, radius: 100, timer: 0.9, maxTimer: 0.9 };
          else e.telegraph = { kind: "nova", timer: 0.8, maxTimer: 0.8 };
          continue;
        }
      }
      if (e.ranged) {
        if (dToP > 240) moveWithCollision(e, Math.cos(angToP) * esSpd * dt, Math.sin(angToP) * esSpd * dt);
        else if (dToP < 120) moveWithCollision(e, -Math.cos(angToP) * esSpd * 0.6 * dt, -Math.sin(angToP) * esSpd * 0.6 * dt);
        if (e.atkCd <= 0 && dToP < 360) {
          e.atkCd = 1.6;
          G.projectiles.push({ friendly: false, x: e.x, y: e.y - 16, vx: Math.cos(angToP) * 280, vy: Math.sin(angToP) * 280, r: e.atkStyle === "beam" ? 8.5 : 6.5, dmg: e.atk, color: e.projColor, life: 1.7 });
          if (e.atkStyle === "beam" || e.atkStyle === "lightning" || e.atkStyle === "shadow") {
            G.effects.push({ type: "bolt", pts: [{ x: e.x, y: e.y - 30 }, { x: p.x, y: p.y - 24 }], color: e.atkStyle === "lightning" ? "#fef08a" : (e.atkStyle === "shadow" ? "#c084fc" : "#e9d5ff"), life: 0.18, maxLife: 0.18 });
          }
        }
      } else {
        if (dToP > e.radius + 20) moveWithCollision(e, Math.cos(angToP) * esSpd * dt, Math.sin(angToP) * esSpd * dt);
        else if (e.atkCd <= 0) { e.atkCd = e.isBoss ? 1.05 : 1.15; e.lunge = 1.0; damagePlayer(e.atk, e); }
      }
    }
  }

  if (AudioEngine.setBossMode) AudioEngine.setBossMode(!!activeBoss);
  var bbWrap = document.getElementById("bossBarWrap");
  if (activeBoss) {
    bbWrap.style.display = "block";
    document.getElementById("bossName").textContent = "☠ " + activeBoss.name + " • " + activeBoss.title;
    document.getElementById("bossHpFill").style.width = Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100) + "%";
  } else bbWrap.style.display = "none";

  updateVirtualPlayers(dt);
  updateClanAllySupport(dt);
  updateManhunt(dt);
  if (G.siege) { if (G.siege.mode === "defense") updateCastleDefense(dt); syncSiegeHud(); }
  if (G.floor && G.floor.cfg && G.floor.cfg.ambient && Math.random() < 0.42) {
    var amb = G.floor.cfg.ambient;
    var ax = G.camX + rand(-560, 560), ay = G.camY + rand(-380, 380);
    if (amb === "fireflies") {
      G.particles.push({ x: ax, y: ay, vx: rand(-18, 18), vy: rand(-24, -6), r: rand(2.2, 4.0), color: Math.random() < 0.5 ? "#7dffb0" : "#fde047", life: 1.4, maxLife: 1.4 });
    } else if (amb === "embers") {
      G.particles.push({ x: ax, y: ay + 60, vx: rand(-14, 14), vy: rand(-58, -22), r: rand(1.8, 3.6), color: Math.random() < 0.5 ? "#ff5a1f" : "#ffb84d", life: 1.2, maxLife: 1.2 });
    } else if (amb === "mist_blue") {
      G.particles.push({ x: ax, y: ay, vx: rand(-12, 12), vy: rand(-10, -2), r: rand(3.5, 6.5), color: "rgba(96, 188, 255, 0.35)", life: 1.6, maxLife: 1.6 });
    } else if (amb === "lava_embers") {
      G.particles.push({ x: ax, y: ay + 70, vx: rand(-18, 18), vy: rand(-74, -28), r: rand(2.2, 4.4), color: Math.random() < 0.5 ? "#ff3b14" : "#fde047", life: 1.35, maxLife: 1.35 });
    } else if (amb === "snowflakes") {
      G.particles.push({ x: ax, y: ay - 60, vx: rand(-16, 16), vy: rand(18, 44), r: rand(2.0, 4.2), color: Math.random() < 0.55 ? "#e0f2fe" : "#7dd3fc", life: 1.8, maxLife: 1.8 });
    } else if (amb === "arcane_dust") {
      G.particles.push({ x: ax, y: ay + 20, vx: rand(-14, 14), vy: rand(-30, -8), r: rand(2.0, 4.2), color: Math.random() < 0.5 ? "#e879f9" : "#fde047", life: 1.6, maxLife: 1.6 });
    } else if (amb === "sea_bubbles") {
      G.particles.push({ x: ax, y: ay + 40, vx: rand(-8, 8), vy: rand(-40, -16), r: rand(1.6, 4.0), color: Math.random() < 0.5 ? "rgba(165, 243, 252, 0.7)" : "rgba(94, 234, 212, 0.6)", life: 1.9, maxLife: 1.9 });
    } else if (amb === "arcane_embers") {
      // v1.82c: floating arcane embers (ivory tower)
      G.particles.push({ x: ax, y: ay + 30, vx: rand(-12, 12), vy: rand(-34, -10), r: rand(1.8, 3.8), color: Math.random() < 0.55 ? "#c084fc" : (Math.random() < 0.5 ? "#e9d5ff" : "#fde047"), life: 1.7, maxLife: 1.7 });
    } else if (amb === "golden_ash") {
      // v1.82c: floating golden-ash sparks (tower of insolence)
      G.particles.push({ x: ax, y: ay - 40, vx: rand(-14, 14), vy: rand(10, 34), r: rand(1.4, 3.2), color: Math.random() < 0.6 ? "#fcd34d" : (Math.random() < 0.5 ? "#fca5a5" : "#a8a29e"), life: 2.0, maxLife: 2.0 });
    } else if (amb === "temple_stars") {
      var isTBF = !!(G.floor && G.floor.cfg && G.floor.cfg.isTempleBossFloor);
      G.particles.push({ x: ax, y: ay + 30, vx: rand(-12, 12), vy: rand(-36, -12), r: rand(2.2, 4.6), color: isTBF ? (Math.random() < 0.5 ? "#e879f9" : "#fde047") : (Math.random() < 0.6 ? "#fef08a" : "#ffffff"), life: 1.6, maxLife: 1.6 });
    }
  }
  updateLwChat(dt);
  updateSummons(dt);
  updateGuards(dt);
  var tbWrap = document.getElementById("targetBarWrap");
  var ltHud = getLockedTarget();
  if (tbWrap) {
    if (ltHud && !ltHud.isBoss) {
      tbWrap.style.display = "block";
      var dispTgtName = ltHud.hideNameCrestOnly ? (ltHud.isDefenseBoss ? "👑 [敵盟盟主]" : "🛡️ [敵盟戰士]") : ((ltHud.isVPlayer ? "⚔ [玩家] " : "🎯 ") + ltHud.name);
      document.getElementById("targetName").textContent = dispTgtName + " (" + Math.ceil(ltHud.hp) + "/" + ltHud.maxHp + ")";
      document.getElementById("targetHpFill").style.width = Math.max(0, (ltHud.hp / ltHud.maxHp) * 100) + "%";
    } else tbWrap.style.display = "none";
  }

  // Projectiles
  for (var pri = G.projectiles.length - 1; pri >= 0; pri--) {
    var pr = G.projectiles[pri];
    if (pr.friendly && pr.homingId) {
      for (var hti = 0; hti < G.floor.enemies.length; hti++) {
        var hte = G.floor.enemies[hti];
        if (hte.id === pr.homingId && hte.hp > 0) {
          var spdP = Math.hypot(pr.vx, pr.vy) || 560;
          var wantA = Math.atan2((hte.y - 26) - pr.y, hte.x - pr.x);
          var curA = Math.atan2(pr.vy, pr.vx);
          var daH = Math.atan2(Math.sin(wantA - curA), Math.cos(wantA - curA));
          var newA = curA + clamp(daH, -8 * dt, 8 * dt);
          pr.vx = Math.cos(newA) * spdP; pr.vy = Math.sin(newA) * spdP;
          break;
        }
      }
    }
    pr.life -= dt; pr.x += pr.vx * dt; pr.y += pr.vy * dt;
    if (pr.life <= 0 || isWallAt(pr.x, pr.y)) { G.projectiles.splice(pri, 1); continue; }
    if (pr.friendly) {
      hitPropsInRadius(pr.x, pr.y, pr.r + 12);
      var hitDone = false;
      for (var pei = 0; pei < G.floor.enemies.length; pei++) {
        var pe = G.floor.enemies[pei];
        if (pe.hp <= 0 || pr.hitIds[pe.id]) continue;
        if (dist(pr.x, pr.y, pe.x, pe.y - 14) <= pr.r + pe.radius + 10) {
          pr.hitIds[pe.id] = true;
          damageEnemy(pe, pr.dmg, false, Math.atan2(pr.vy, pr.vx));
          pr.pierce--;
          if (pr.pierce <= 0) { hitDone = true; break; }
        }
      }
      if (!hitDone && G.floor.vplayers) {
        for (var pvi = 0; pvi < G.floor.vplayers.length; pvi++) {
          var pvp = G.floor.vplayers[pvi];
          if (pvp.hp <= 0 || pr.hitIds[pvp.id]) continue;
          if (dist(pr.x, pr.y, pvp.x, pvp.y - 16) <= pr.r + pvp.radius + 10) {
            pr.hitIds[pvp.id] = true;
            damageVPlayer(pvp, pr.dmg, false, Math.atan2(pr.vy, pr.vx));
            pr.pierce--;
            if (pr.pierce <= 0) { hitDone = true; break; }
          }
        }
      }
      if (hitDone) G.projectiles.splice(pri, 1);
    } else {
      if (dist(pr.x, pr.y, p.x, p.y - 12) <= pr.r + 18) { damagePlayer(pr.dmg, null); G.projectiles.splice(pri, 1); }
    }
  }

  // Effects, Particles, Floats, Corpses, Afterimages
  for (var efi = G.effects.length - 1; efi >= 0; efi--) {
    var ef = G.effects[efi];
    if (ef.type === "meteor") {
      ef.timer -= dt;
      if (ef.timer <= 0) {
        AudioEngine.sfx("boom");
        G.shake = Math.max(G.shake, ef.isLotus ? 13 : 9);
        detonateAoE(ef.x, ef.y, ef.r, ef.dmg, ef.color || "#ff7828");
        G.effects.splice(efi, 1);
      }
    } else if (ef.type === "blackhole") {
      ef.life -= dt;
      ef.tick = (ef.tick || 0) - dt;
      // Pull nearby enemies & hostile vplayers inward!
      for (var bhi = 0; bhi < G.floor.enemies.length; bhi++) {
        var bhe = G.floor.enemies[bhi];
        if (bhe.hp > 0 && !bhe.immobile && !bhe.isSiegeObj) {
          var bhd = dist(ef.x, ef.y, bhe.x, bhe.y);
          if (bhd < ef.r && bhd > 18) {
            var bha = Math.atan2(ef.y - bhe.y, ef.x - bhe.x);
            moveWithCollision(bhe, Math.cos(bha) * 145 * dt, Math.sin(bha) * 145 * dt);
          }
        }
      }
      if (G.floor.vplayers) {
        for (var bhv = 0; bhv < G.floor.vplayers.length; bhv++) {
          var bvp = G.floor.vplayers[bhv];
          if (bvp.hp > 0 && canHitVirtualPlayer(bvp)) {
            var bvd = dist(ef.x, ef.y, bvp.x, bvp.y);
            if (bvd < ef.r && bvd > 18) {
              var bva = Math.atan2(ef.y - bvp.y, ef.x - bvp.x);
              moveWithCollision(bvp, Math.cos(bva) * 155 * dt, Math.sin(bva) * 155 * dt);
            }
          }
        }
      }
      if (ef.tick <= 0) {
        ef.tick = 0.35;
        detonateAoE(ef.x, ef.y, ef.r * 0.92, ef.tickDmg, "#a855f7");
      }
      if (ef.life <= 0) G.effects.splice(efi, 1);
    } else if (ef.type === "arrow_rain") {
      ef.life -= dt;
      ef.tick = (ef.tick || 0) - dt;
      if (ef.tick <= 0) {
        ef.tick = 0.28;
        AudioEngine.sfx("arrow");
        detonateAoE(ef.x, ef.y, ef.r, ef.tickDmg, ef.color || "#4ade80");
      }
      if (ef.life <= 0) G.effects.splice(efi, 1);
    } else { ef.life -= dt; if (ef.life <= 0) G.effects.splice(efi, 1); }
  }
  for (var pai = G.particles.length - 1; pai >= 0; pai--) {
    var pt = G.particles[pai]; pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.94; pt.vy *= 0.94;
    if (pt.life <= 0) G.particles.splice(pai, 1);
  }
  for (var fli = G.floats.length - 1; fli >= 0; fli--) {
    var fl = G.floats[fli]; fl.life -= dt;
    fl.x += (fl.vx || 0) * dt;
    fl.y += fl.vy * dt;
    fl.vy += 260 * dt;
    fl.vx = (fl.vx || 0) * 0.96;
    if (fl.life <= 0) G.floats.splice(fli, 1);
  }
  for (var cpi = G.corpses.length - 1; cpi >= 0; cpi--) { G.corpses[cpi].life -= dt; if (G.corpses[cpi].life <= 0) G.corpses.splice(cpi, 1); }
  for (var afi = G.afterimages.length - 1; afi >= 0; afi--) { G.afterimages[afi].life -= dt; if (G.afterimages[afi].life <= 0) G.afterimages.splice(afi, 1); }

  if (G.rebirthFx && G.rebirthFx.timer > 0) G.rebirthFx.timer = Math.max(0, G.rebirthFx.timer - dt);
  G.hudSyncTimer += dt;
  if (G.hudSyncTimer > 0.08) { G.hudSyncTimer = 0; syncHudNow(); }
  G.saveTimer += dt;
  if (G.saveTimer > 12) { G.saveTimer = 0; saveGame(); }
}

/* ========== RENDERING ========== */

/* ========== v10: TALKING ISLAND VILLAGE SAFE ZONE & 4-STEP MAIN QUEST ========== */
var QUEST_STEPS = [
  { id: 0, title: "【主線 1/4】", desc: "擊殺 3 隻地監怪物", goal: 3, rewText: "獎勵：🎫 商城抽獎券 ×3", action: "hunt" },
  { id: 1, title: "【主線 2/4】", desc: "商城抽 1 次變身卡並變身", goal: 1, rewText: "獎勵：📜 武防卷各 ×3", action: "gacha" },
  { id: 2, title: "【主線 3/4】", desc: "鐵砧強化任一裝備至 +6", goal: 1, rewText: "獎勵：🎫 商城抽獎券 ×5", action: "enchant" },
  { id: 3, title: "【主線 4/4】", desc: "擊敗本層地監首領", goal: 1, rewText: "獎勵：👑 傳說紫裝寶箱 ×1", action: "boss" }
];

function ensureQuestState() {
  if (!G.quest) G.quest = { step: 0, prog: 0, done: false };
}

function advanceQuest(stepIdx, delta) {
  ensureQuestState();
  if (G.quest.done || G.quest.step !== stepIdx) return;
  var q = QUEST_STEPS[stepIdx];
  G.quest.prog = Math.min(q.goal, G.quest.prog + (delta || 1));
  syncQuestHud();
  if (G.quest.prog >= q.goal) {
    AudioEngine.sfx("levelup");
    showToast("✨ 主線達成！點擊右上任務欄領取 " + q.rewText.replace("獎勵：", ""));
  }
}

function syncQuestHud() {
  ensureQuestState();
  var box = document.getElementById("questTracker");
  if (!box) return;
  if (G.quest.done) {
    document.getElementById("qtStep").textContent = "【主線全破】👑";
    document.getElementById("qtProg").textContent = "完成";
    document.getElementById("qtDesc").textContent = "挑戰更深層暗黑地監！";
    document.getElementById("qtRew").textContent = "隨時可點「回城」補給衝裝";
    box.classList.remove("ready");
    return;
  }
  var q = QUEST_STEPS[G.quest.step];
  var ready = G.quest.prog >= q.goal;
  document.getElementById("qtStep").textContent = q.title;
  document.getElementById("qtProg").textContent = ready ? "🎁 點擊領獎" : (G.quest.prog + "/" + q.goal);
  document.getElementById("qtDesc").textContent = q.desc;
  document.getElementById("qtRew").textContent = q.rewText;
  if (ready) box.classList.add("ready"); else box.classList.remove("ready");
}

function claimOrActQuest() {
  ensureQuestState();
  if (G.quest.done || !G.player) return;
  var q = QUEST_STEPS[G.quest.step];
  var p = G.player;
  if (G.quest.prog >= q.goal) {
    AudioEngine.sfx("legendary");
    if (q.id === 0) { p.tickets += 3; showToast("🎁 領取主線獎勵：🎫 商城抽獎券 ×3！"); }
    else if (q.id === 1) { p.wScrolls += 3; p.aScrolls += 3; showToast("🎁 領取主線獎勵：📜 武防卷各 ×3！"); }
    else if (q.id === 2) { p.tickets += 5; showToast("🎁 領取主線獎勵：🎫 商城抽獎券 ×5！"); }
    else if (q.id === 3) {
      var leg = generateItem(Math.max(3, p.floorNum + 1), "purple", null, p.classId);
      receiveEquipment(leg);
      showToast("👑 開啟傳說紫裝寶箱！獲得 " + leg.name + "！");
    }
    G.quest.step++;
    G.quest.prog = 0;
    if (G.quest.step >= QUEST_STEPS.length) G.quest.done = true;
    syncQuestHud(); syncHudNow(); saveGame();
  } else {
    if (q.action === "gacha" && typeof openGachaModal === "function") openGachaModal();
    else if (q.action === "enchant" && typeof openEnchantModal === "function") openEnchantModal();
    else if (G.inVillage && typeof openPortalModal === "function") openPortalModal();
    else showToast("🎯 目標：" + q.desc);
  }
}

function enterVillage() {
  if (typeof closeModalsForTransition === "function") closeModalsForTransition(); // v1.82c
  if (!G.player) return;
  var p = G.player;
  G.hitstop = 0;
  if (typeof resetInputState === "function") resetInputState();
  if (typeof closeAllModals === "function") closeAllModals();
  G.mode = "play";
  G.inVillage = true;
  G.inInnerHall = false;
  G.autoHunt = false;
  G.targetId = null;
  p.pendingAttack = null;
  G.projectiles = []; G.effects = []; G.particles = []; G.loots = []; G.delayedShots = [];
  p.hp = p.maxHp; p.mp = p.maxMp;
  var cx = 620, cy = 430;
  // Open cross-avenue spawn right below Silver Knight Statue Fountain (completely obstacle-free 3x3+!)
  p.x = cx; p.y = cy + 108; p.vx = 0; p.vy = 0;
  G.camX = p.x; G.camY = p.y;
  G.villageNpcs = [
    { id: "shop",    x: cx - 250, y: cy - 120, icon: "🧙", name: "藥水裝備商店", sub: "紅水 / 綠水 / 召喚控制戒指", col: "#ffd25a", roof: "#8c2d23" },
    { id: "enchant", x: cx + 250, y: cy - 120, icon: "⚒️", name: "銀騎士鐵匠鋪", sub: "安定 +6 / 衝裝至 +12", col: "#ff8c42", roof: "#6e3422" },
    { id: "gacha",   x: cx - 250, y: cy + 140, icon: "💎", name: "變身與抽卡祭壇", sub: "紅變 / 紫變 / 神武保底", col: "#d578ff", roof: "#4c2875" },
    { id: "portal",  x: cx + 250, y: cy + 140, icon: "🌀", name: "亞丁世界傳送陣", sub: "古魯丁 / 妖精森林 / 龍之谷", col: "#5ce1ff", roof: "#1e4b6e" }
  ];
  G.villageTownGuards = [
    { name: "銀騎士村莊衛兵", x: cx - 104, y: cy + 62, homeX: cx - 104, homeY: cy + 62, patrolR: 38, phase: 0.4, faceLeft: false },
    { name: "銀騎士村莊衛兵", x: cx + 104, y: cy + 62, homeX: cx + 104, homeY: cy + 62, patrolR: 38, phase: 3.1, faceLeft: true }
  ];
  if (G.summons) {
    for (var si = 0; si < G.summons.length; si++) {
      G.summons[si].x = p.x + (si - 1) * 38;
      G.summons[si].y = p.y + 34;
    }
  }
  ensureGuardsNearPlayer(true);
  var flLbl = document.getElementById("floorLabel");
  if (flLbl) flLbl.textContent = "🏰 銀騎士村莊（安全區）";
  AudioEngine.sfx("levelup");
  if (AudioEngine.setBossMode) AudioEngine.setBossMode(false);
  var _tb = document.getElementById("targetBarWrap"); if (_tb) _tb.style.display = "none";
  var _bb = document.getElementById("bossBarWrap"); if (_bb) _bb.style.display = "none";
  G.siege = null; G.currentMapId = "village";
  if (AudioEngine.setBgmMode) AudioEngine.setBgmMode("normal");
  var _sb2 = document.getElementById("siegeBarWrap"); if (_sb2) _sb2.style.display = "none";
  showToast("🏰 已返回【銀騎士村莊（安全區）】HP / MP 全滿！自由移動或點擊設施互動");
  syncHudNow();
}

function interactVillageNpc(vn) {
  if (!vn) return;
  if (vn.id === "shop" && typeof openShopModal === "function") openShopModal();
  else if (vn.id === "enchant" && typeof openEnchantModal === "function") openEnchantModal();
  else if (vn.id === "gacha" && typeof openGachaModal === "function") openGachaModal();
  else if (vn.id === "portal" && typeof openPortalModal === "function") openPortalModal();
}

function drawMedievalHouse(c, x, y, w, h, roofCol, label, isForge) {
  c.save();
  // 2.5D Cast Shadow
  c.fillStyle = "rgba(0,0,0,0.44)";
  c.beginPath();
  c.moveTo(x + 12, y + h); c.lineTo(x + w + 24, y + h);
  c.lineTo(x + w + 24, y + 18); c.lineTo(x + w, y);
  c.closePath(); c.fill();

  // 2.5D Stone & Half-Timber Wall
  c.fillStyle = "#5c4d3e";
  c.fillRect(x, y + h * 0.45, w, h * 0.55);
  c.strokeStyle = "#2b2017"; c.lineWidth = 2.5;
  c.strokeRect(x, y + h * 0.45, w, h * 0.55);
  // Timber beams & warm glowing windows
  c.fillStyle = "#3a291d";
  c.fillRect(x + w * 0.48, y + h * 0.45, 5, h * 0.55);
  c.fillStyle = "#ffd166"; c.shadowColor = "#ff9f1c"; c.shadowBlur = 10;
  c.fillRect(x + 16, y + h * 0.60, 18, 16);
  c.fillRect(x + w - 34, y + h * 0.60, 18, 16);
  c.shadowBlur = 0;
  // Wooden arched door
  c.fillStyle = "#3d2314";
  c.fillRect(x + w * 0.40, y + h * 0.65, w * 0.20, h * 0.35);

  // Pitched Medieval Red-Tile / Dark-Timber Roof
  c.fillStyle = roofCol || "#8c2d23";
  c.beginPath();
  c.moveTo(x - 10, y + h * 0.48);
  c.lineTo(x + w * 0.5, y - 14);
  c.lineTo(x + w + 10, y + h * 0.48);
  c.closePath(); c.fill();
  c.strokeStyle = "#241510"; c.lineWidth = 2.5; c.stroke();
  // Roof shingle highlight lines
  c.strokeStyle = "rgba(255,220,180,0.18)"; c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(x + 4, y + h * 0.34); c.lineTo(x + w - 4, y + h * 0.34);
  c.moveTo(x + 20, y + h * 0.16); c.lineTo(x + w - 20, y + h * 0.16);
  c.stroke();

  // Blacksmith forge glowing chimney & smoke!
  if (isForge) {
    c.fillStyle = "#48423e";
    c.fillRect(x + w - 26, y - 22, 16, 30);
    c.strokeStyle = "#1c1816"; c.lineWidth = 2; c.strokeRect(x + w - 26, y - 22, 16, 30);
    var smT = (G.time || 0) * 1.8;
    for (var si = 0; si < 3; si++) {
      var sp = (smT + si * 0.33) % 1;
      c.fillStyle = "rgba(210, 200, 195, " + (0.45 * (1 - sp)).toFixed(2) + ")";
      c.beginPath(); c.arc(x + w - 18 + Math.sin(smT * 2 + si) * 6, y - 26 - sp * 34, 6 + sp * 10, 0, Math.PI * 2); c.fill();
    }
    // Forge glow hearth at front
    var fg = c.createRadialGradient(x + w * 0.5, y + h * 0.88, 2, x + w * 0.5, y + h * 0.88, 26);
    fg.addColorStop(0, "rgba(255,140,40,0.85)"); fg.addColorStop(1, "rgba(255,80,10,0)");
    c.fillStyle = fg; c.beginPath(); c.arc(x + w * 0.5, y + h * 0.88, 26, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}


/* ========== v1.82c: LINEAGE M SUNLIT COBBLESTONE TOWN SQUARE (銀騎士村莊) ========== */
var LM179_COBBLE = null;
function lm179Rand(seed) {
  var s = seed >>> 0;
  return function() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function lm179CobbleTexture() {
  if (LM179_COBBLE) return LM179_COBBLE;
  var S = 512, cv = document.createElement("canvas"); cv.width = S; cv.height = S;
  var g = cv.getContext("2d");
  var rnd = lm179Rand(17979);
  // dark-brown mortar base
  g.fillStyle = "#5e4d3b"; g.fillRect(0, 0, S, S);
  for (var mi = 0; mi < 2600; mi++) {
    g.fillStyle = rnd() < 0.5 ? "rgba(40,30,20,0.35)" : "rgba(150,128,98,0.18)";
    g.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1 + rnd() * 1.5);
  }
  var tones = ["#b8a487", "#a69072", "#c8b699", "#b09a7c", "#c2ad8e", "#ad9678", "#bda98a", "#a28c6c"];
  function stonePoly(cx, cy, rx, ry, tone, rot) {
    var n = 6 + Math.floor(rnd() * 3), pts = [];
    for (var i = 0; i < n; i++) {
      var a = rot + (i / n) * Math.PI * 2;
      var k = 0.97 + rnd() * 0.12;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    for (var ox = -1; ox <= 1; ox++) for (var oy = -1; oy <= 1; oy++) {
      var dx = ox * S, dy = oy * S;
      if (cx + dx < -rx * 2 || cx + dx > S + rx * 2 || cy + dy < -ry * 2 || cy + dy > S + ry * 2) continue;
      g.save(); g.translate(dx, dy);
      g.beginPath();
      // rounded irregular polygon via quadratic midpoints
      var m0x = (pts[n - 1][0] + pts[0][0]) / 2, m0y = (pts[n - 1][1] + pts[0][1]) / 2;
      g.moveTo(pts[0][0], pts[0][1]);
      for (var j = 1; j < n; j++) g.lineTo(pts[j][0], pts[j][1]);
      g.closePath();
      // drop shadow into mortar (bottom-right)
      g.save(); g.translate(1.2, 1.6); g.fillStyle = "rgba(48,34,20,0.6)"; g.fill(); g.restore();
      var lg = g.createLinearGradient(cx - rx, cy - ry, cx + rx * 0.6, cy + ry);
      lg.addColorStop(0, lm179Shade(tone, 0.13));
      lg.addColorStop(0.5, tone);
      lg.addColorStop(1, lm179Shade(tone, -0.14));
      g.fillStyle = lg; g.fill();
      g.clip();
      // top-left bevel highlight + bottom-right shade
      g.strokeStyle = "rgba(255,240,210,0.42)"; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(m0x, m0y);
      for (var j2 = 0; j2 < n; j2++) { var q1 = pts[j2], q2 = pts[(j2 + 1) % n]; g.quadraticCurveTo(q1[0], q1[1], (q1[0] + q2[0]) / 2, (q1[1] + q2[1]) / 2); }
      g.closePath(); g.stroke();
      // weathered speckles & pits
      var sp = Math.floor(rx * ry / 7);
      for (var k2 = 0; k2 < sp; k2++) {
        var sx = cx + (rnd() - 0.5) * rx * 1.8, sy = cy + (rnd() - 0.5) * ry * 1.8;
        var t = rnd();
        g.fillStyle = t < 0.45 ? "rgba(80,62,42,0.28)" : (t < 0.8 ? "rgba(240,226,196,0.30)" : "rgba(120,96,64,0.30)");
        g.fillRect(sx, sy, 1 + rnd() * 2.2, 1 + rnd() * 1.6);
      }
      if (rnd() < 0.35) { // hairline crack
        g.strokeStyle = "rgba(70,52,34,0.35)"; g.lineWidth = 0.8;
        g.beginPath(); g.moveTo(cx - rx * 0.5, cy - ry * 0.2); g.lineTo(cx - rx * 0.1, cy + ry * 0.1); g.lineTo(cx + rx * 0.35, cy + ry * 0.05); g.stroke();
      }
      if (rnd() < 0.22) { // moss fleck in a corner
        g.fillStyle = "rgba(96,122,58,0.28)";
        g.beginPath(); g.ellipse(cx + rx * 0.55, cy + ry * 0.45, 3 + rnd() * 3, 2 + rnd() * 2, 0.4, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
  }
  // hand-laid rows of irregular flagstones (brick offset), jittered
  var rows = 9, rowH = S / rows;
  for (var r = 0; r < rows; r++) {
    var cols = 6 + (r % 3 === 1 ? 1 : 0), colW = S / cols;
    var off = (r % 2) * colW * 0.5;
    for (var cI = 0; cI < cols; cI++) {
      var cx = off + cI * colW + colW / 2 + (rnd() - 0.5) * 5;
      var cy = r * rowH + rowH / 2 + (rnd() - 0.5) * 4;
      var rx = colW * (0.53 + rnd() * 0.05), ry = rowH * (0.52 + rnd() * 0.05);
      stonePoly(cx, cy, rx, ry, tones[Math.floor(rnd() * tones.length)], rnd() * 0.6);
    }
  }
  // soft warm sunlight variation across the tile (kept subtle & seamless-ish)
  var sun = g.createRadialGradient(S * 0.3, S * 0.25, 20, S * 0.5, S * 0.5, S * 0.75);
  sun.addColorStop(0, "rgba(255,236,190,0.13)");
  sun.addColorStop(0.6, "rgba(255,220,160,0.03)");
  sun.addColorStop(1, "rgba(90,64,36,0.10)");
  g.fillStyle = sun; g.fillRect(0, 0, S, S);
  LM179_COBBLE = cv;
  return cv;
}
function lm179Shade(hex, amt) {
  var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
  function f(v) { return Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt)))); }
  return "rgb(" + f(r) + "," + f(gg) + "," + f(b) + ")";
}
function lm179GrassTexture() {
  if (LM179_GRASS) return LM179_GRASS;
  var S = 256, cv = document.createElement("canvas"); cv.width = S; cv.height = S;
  var g = cv.getContext("2d"), rnd = lm179Rand(4242);
  g.fillStyle = "#4f7334"; g.fillRect(0, 0, S, S);
  for (var i = 0; i < 900; i++) {
    var x = rnd() * S, y = rnd() * S, t = rnd();
    g.strokeStyle = t < 0.4 ? "rgba(40,70,26,0.45)" : (t < 0.8 ? "rgba(120,160,70,0.40)" : "rgba(160,190,90,0.35)");
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 3 - rnd() * 4); g.stroke();
  }
  for (var p = 0; p < 40; p++) {
    g.fillStyle = rnd() < 0.5 ? "rgba(60,92,34,0.35)" : "rgba(140,170,80,0.22)";
    g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 8 + rnd() * 14, 5 + rnd() * 9, rnd() * 3, 0, Math.PI * 2); g.fill();
  }
  LM179_GRASS = cv;
  return cv;
}
var LM179_GRASS = null;

// diamond (isometric rhombus) flowerbed with raised bevelled carved-stone curb
function lm179FlowerBed(c, cx, cy, hw, hh, seed) {
  var rnd = lm179Rand(seed);
  function diamond(ox, oy, sx, sy) {
    c.beginPath();
    c.moveTo(cx + ox, cy - hh * sy + oy);
    c.lineTo(cx + hw * sx + ox, cy + oy);
    c.lineTo(cx + ox, cy + hh * sy + oy);
    c.lineTo(cx - hw * sx + ox, cy + oy);
    c.closePath();
  }
  c.save();
  // soft drop shadow on cobblestones (down-right)
  c.fillStyle = "rgba(40,28,16,0.34)"; diamond(7, 8, 1.04, 1.06); c.fill();
  c.fillStyle = "rgba(40,28,16,0.22)"; diamond(12, 13, 1.06, 1.1); c.fill();
  // curb outer side (thickness) — darker bevel
  c.fillStyle = "#8e8678"; diamond(0, 6, 1, 1); c.fill();
  c.fillStyle = "#7d7568"; diamond(0, 8, 1, 1); c.fill();
  // curb top
  var cg = c.createLinearGradient(cx - hw, cy - hh, cx + hw, cy + hh);
  cg.addColorStop(0, "#ddd6c8"); cg.addColorStop(0.5, "#cfc8ba"); cg.addColorStop(1, "#b3ab9c");
  c.fillStyle = cg; diamond(0, 0, 1, 1); c.fill();
  c.strokeStyle = "rgba(90,82,70,0.7)"; c.lineWidth = 1.2; diamond(0, 0, 1, 1); c.stroke();
  // curb block joints
  c.strokeStyle = "rgba(110,100,86,0.55)"; c.lineWidth = 1;
  var segs = 5;
  var corners = [[0, -hh], [hw, 0], [0, hh], [-hw, 0]];
  for (var e = 0; e < 4; e++) {
    var a = corners[e], b = corners[(e + 1) % 4];
    for (var s = 1; s < segs; s++) {
      var t = s / segs, jx = a[0] + (b[0] - a[0]) * t, jy = a[1] + (b[1] - a[1]) * t;
      var nx = cx / Math.max(1, hw), inx = -jx * 0.13, iny = -jy * 0.13;
      c.beginPath(); c.moveTo(cx + jx, cy + jy); c.lineTo(cx + jx + inx, cy + jy + iny); c.stroke();
    }
  }
  // inner grass
  var inset = 0.80;
  c.save(); diamond(0, 1, inset, inset); c.clip();
  var pat = c.createPattern(lm179GrassTexture(), "repeat");
  c.fillStyle = pat || "#4b6e30"; c.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
  c.fillStyle = "rgba(98,138,58,0.35)"; c.fillRect(cx - hw, cy - hh, hw * 2, hh * 2);
  // inner shadow from curb
  c.strokeStyle = "rgba(20,30,12,0.45)"; c.lineWidth = 5; diamond(0, 1, inset, inset); c.stroke();
  // grass tufts
  for (var gi = 0; gi < 70; gi++) {
    var gx = cx + (rnd() - 0.5) * hw * 1.5, gy = cy + (rnd() - 0.5) * hh * 1.5;
    if (Math.abs(gx - cx) / hw + Math.abs(gy - cy) / hh > inset * 0.95) continue;
    c.strokeStyle = rnd() < 0.5 ? "rgba(150,190,84,0.7)" : "rgba(52,86,32,0.6)"; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + (rnd() - 0.5) * 3, gy - 4 - rnd() * 3); c.stroke();
  }
  // wildflowers: yellow, white, red
  var fcols = ["#f6d64a", "#fbf7ea", "#e0483e", "#f6d64a", "#fbf7ea"];
  for (var fi = 0; fi < 46; fi++) {
    var fx = cx + (rnd() - 0.5) * hw * 1.5, fy = cy + (rnd() - 0.5) * hh * 1.5;
    if (Math.abs(fx - cx) / hw + Math.abs(fy - cy) / hh > inset * 0.92) continue;
    var col = fcols[Math.floor(rnd() * fcols.length)];
    c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.arc(fx + 0.8, fy + 1, 2.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = col;
    for (var pp = 0; pp < 4; pp++) { var pa = pp * Math.PI / 2 + 0.4; c.beginPath(); c.arc(fx + Math.cos(pa) * 1.6, fy + Math.sin(pa) * 1.4, 1.5, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = col === "#f6d64a" ? "#fff3b0" : "#f2b632";
    c.beginPath(); c.arc(fx, fy, 1.1, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  // curb top inner lip highlight
  c.strokeStyle = "rgba(255,250,235,0.55)"; c.lineWidth = 1.4; diamond(0, 0, inset + 0.02, inset + 0.02); c.stroke();
  c.restore();
}

function lm179NoticeBoard(c, x, y) {
  c.save();
  // shadow
  c.fillStyle = "rgba(40,28,16,0.38)";
  c.beginPath(); c.moveTo(x - 30, y + 4); c.lineTo(x + 34, y + 4); c.lineTo(x + 70, y + 22); c.lineTo(x + 6, y + 22); c.closePath(); c.fill();
  // legs
  c.fillStyle = "#5a3b22"; c.fillRect(x - 26, y - 34, 6, 38); c.fillRect(x + 20, y - 34, 6, 38);
  c.fillStyle = "#3b2514"; c.fillRect(x - 22, y - 34, 2, 38); c.fillRect(x + 24, y - 34, 2, 38);
  // board
  var bg = c.createLinearGradient(x - 36, y - 84, x + 36, y - 30);
  bg.addColorStop(0, "#9a6a3c"); bg.addColorStop(1, "#6e4726");
  c.fillStyle = bg; c.fillRect(x - 36, y - 82, 72, 52);
  c.strokeStyle = "#3a2412"; c.lineWidth = 3; c.strokeRect(x - 36, y - 82, 72, 52);
  c.strokeStyle = "rgba(255,220,170,0.25)"; c.lineWidth = 1;
  for (var pl = 1; pl < 4; pl++) { c.beginPath(); c.moveTo(x - 34, y - 82 + pl * 13); c.lineTo(x + 34, y - 82 + pl * 13); c.stroke(); }
  // little roof
  c.fillStyle = "#5b3a20"; c.beginPath(); c.moveTo(x - 42, y - 82); c.lineTo(x, y - 96); c.lineTo(x + 42, y - 82); c.closePath(); c.fill();
  c.strokeStyle = "#2c1a0c"; c.lineWidth = 1.5; c.stroke();
  // pinned papers
  c.fillStyle = "#efe3c4"; c.fillRect(x - 28, y - 76, 22, 28); c.fillRect(x + 2, y - 74, 24, 20);
  c.fillStyle = "#e2d2aa"; c.fillRect(x - 4, y - 50, 26, 16);
  c.strokeStyle = "rgba(90,70,40,0.6)"; c.lineWidth = 0.8;
  for (var ln = 0; ln < 4; ln++) { c.beginPath(); c.moveTo(x - 25, y - 71 + ln * 5); c.lineTo(x - 9, y - 71 + ln * 5); c.stroke(); }
  c.fillStyle = "#b3261e"; c.beginPath(); c.arc(x - 17, y - 76, 1.6, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(x + 14, y - 74, 1.6, 0, Math.PI * 2); c.fill();
  c.restore();
}

function lm179Chest(c, x, y, s) {
  s = s || 1;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "rgba(40,28,16,0.38)";
  c.beginPath(); c.ellipse(8, 4, 26, 9, 0, 0, Math.PI * 2); c.fill();
  // body
  var bg = c.createLinearGradient(0, -16, 0, 2);
  bg.addColorStop(0, "#8a5a2e"); bg.addColorStop(1, "#5a371a");
  c.fillStyle = bg; c.fillRect(-20, -16, 40, 18);
  // lid
  c.fillStyle = "#9c6836"; c.beginPath(); c.moveTo(-21, -16); c.quadraticCurveTo(0, -34, 21, -16); c.closePath(); c.fill();
  c.strokeStyle = "#2e1c0e"; c.lineWidth = 1.6;
  c.strokeRect(-20, -16, 40, 18);
  c.beginPath(); c.moveTo(-21, -16); c.quadraticCurveTo(0, -34, 21, -16); c.stroke();
  // iron bands
  c.fillStyle = "#3c3a3a"; c.fillRect(-14, -27, 4, 29); c.fillRect(10, -27, 4, 29);
  c.fillStyle = "#6a6662"; c.fillRect(-14, -27, 1.4, 29); c.fillRect(10, -27, 1.4, 29);
  c.fillStyle = "#2a2828"; c.fillRect(-21, -17.5, 42, 3);
  // lock
  c.fillStyle = "#d8b25a"; c.fillRect(-3.5, -18, 7, 8); c.strokeStyle = "#5a3e10"; c.lineWidth = 1; c.strokeRect(-3.5, -18, 7, 8);
  c.restore();
}

function lm179Crate(c, x, y, s) {
  s = s || 1;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "rgba(40,28,16,0.36)"; c.beginPath(); c.ellipse(7, 3, 20, 7, 0, 0, Math.PI * 2); c.fill();
  // front face
  c.fillStyle = "#a9773f"; c.fillRect(-16, -24, 32, 24);
  // top face
  c.fillStyle = "#c6935a"; c.beginPath(); c.moveTo(-16, -24); c.lineTo(-8, -32); c.lineTo(24, -32); c.lineTo(16, -24); c.closePath(); c.fill();
  // right face
  c.fillStyle = "#7d5529"; c.beginPath(); c.moveTo(16, -24); c.lineTo(24, -32); c.lineTo(24, -8); c.lineTo(16, 0); c.closePath(); c.fill();
  c.strokeStyle = "#4a2e14"; c.lineWidth = 1.6;
  c.strokeRect(-16, -24, 32, 24);
  c.beginPath(); c.moveTo(-16, -24); c.lineTo(16, 0); c.moveTo(16, -24); c.lineTo(-16, 0); c.stroke();
  c.strokeStyle = "#5a3a1a"; c.strokeRect(-13, -21, 26, 18);
  c.restore();
}

function lm179Barrel(c, x, y) {
  c.save();
  c.fillStyle = "rgba(40,28,16,0.36)"; c.beginPath(); c.ellipse(6, 3, 14, 5, 0, 0, Math.PI * 2); c.fill();
  var bg = c.createLinearGradient(x - 11, 0, x + 11, 0);
  bg.addColorStop(0, "#6e4724"); bg.addColorStop(0.4, "#a26e3a"); bg.addColorStop(1, "#5a381a");
  c.fillStyle = bg; c.beginPath();
  c.moveTo(x - 10, y - 26); c.quadraticCurveTo(x - 13, y - 13, x - 10, y); c.lineTo(x + 10, y); c.quadraticCurveTo(x + 13, y - 13, x + 10, y - 26); c.closePath(); c.fill();
  c.fillStyle = "#b98a52"; c.beginPath(); c.ellipse(x, y - 26, 10, 4, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#3a3a3c"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x - 11.5, y - 20); c.lineTo(x + 11.5, y - 20); c.moveTo(x - 11.5, y - 6); c.lineTo(x + 11.5, y - 6); c.stroke();
  c.restore();
}

function lm179Rug(c, x, y, w, h, col) {
  c.save();
  c.fillStyle = "rgba(40,28,16,0.25)"; c.fillRect(x + 4, y + 4, w, h);
  c.fillStyle = col; c.fillRect(x, y, w, h);
  c.strokeStyle = "#d8b46a"; c.lineWidth = 2; c.strokeRect(x + 3, y + 3, w - 6, h - 6);
  c.strokeStyle = "rgba(240,220,170,0.45)"; c.lineWidth = 1; c.strokeRect(x + 7, y + 7, w - 14, h - 14);
  c.restore();
}

// Grand central rune-inscribed stone cross obelisk fountain
function lm179CrossFountain(c, cx, cy, t) {
  c.save();
  // outer paved ring shadow
  c.fillStyle = "rgba(40,28,16,0.30)"; c.beginPath(); c.ellipse(cx + 8, cy + 10, 112, 60, 0, 0, Math.PI * 2); c.fill();
  // outer circular stone plaza ring
  var og = c.createRadialGradient(cx - 30, cy - 20, 20, cx, cy, 112);
  og.addColorStop(0, "#d3c6ad"); og.addColorStop(1, "#a8987c");
  c.fillStyle = og; c.beginPath(); c.ellipse(cx, cy + 2, 108, 58, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#6e5f4a"; c.lineWidth = 2; c.stroke();
  // radial paving joints
  c.strokeStyle = "rgba(94,77,59,0.55)"; c.lineWidth = 1.2;
  for (var rj = 0; rj < 24; rj++) {
    var a = rj / 24 * Math.PI * 2;
    c.beginPath(); c.moveTo(cx + Math.cos(a) * 84, cy + 2 + Math.sin(a) * 45); c.lineTo(cx + Math.cos(a) * 108, cy + 2 + Math.sin(a) * 58); c.stroke();
  }
  // rune ring band
  c.fillStyle = "#8d8170"; c.beginPath(); c.ellipse(cx, cy, 84, 45, 0, 0, Math.PI * 2); c.fill();
  var rg = c.createLinearGradient(cx - 80, cy - 40, cx + 80, cy + 40);
  rg.addColorStop(0, "#c9bea9"); rg.addColorStop(0.5, "#b3a894"); rg.addColorStop(1, "#8f8472");
  c.fillStyle = rg; c.beginPath(); c.ellipse(cx, cy - 2, 82, 43, 0, 0, Math.PI * 2); c.fill();
  // golden-bronze glyphs
  c.save();
  c.strokeStyle = "#b8863a"; c.fillStyle = "#c99846"; c.lineWidth = 1.6;
  for (var gi = 0; gi < 20; gi++) {
    var ga = gi / 20 * Math.PI * 2 + 0.08;
    var gx = cx + Math.cos(ga) * 72, gy = cy - 1 + Math.sin(ga) * 37.5;
    c.save(); c.translate(gx, gy); c.rotate(ga + Math.PI / 2); c.scale(1, 0.62);
    c.beginPath();
    var kind = gi % 4;
    if (kind === 0) { c.moveTo(0, -4); c.lineTo(0, 4); c.moveTo(-3, -1); c.lineTo(3, -1); }
    else if (kind === 1) { c.moveTo(-3, 4); c.lineTo(0, -4); c.lineTo(3, 4); c.moveTo(-2, 1); c.lineTo(2, 1); }
    else if (kind === 2) { c.arc(0, 0, 3, 0.3, Math.PI * 1.7); c.moveTo(0, 0); c.lineTo(3, -3); }
    else { c.moveTo(-3, -3); c.lineTo(3, -3); c.lineTo(0, 4); c.closePath(); }
    c.stroke();
    c.restore();
  }
  c.restore();
  // basin outer wall (front thickness)
  c.fillStyle = "#7f7566"; c.beginPath(); c.ellipse(cx, cy + 4, 62, 33, 0, 0, Math.PI * 2); c.fill();
  var bgw = c.createLinearGradient(cx, cy - 30, cx, cy + 34);
  bgw.addColorStop(0, "#cfc6b6"); bgw.addColorStop(1, "#9a9080");
  c.fillStyle = bgw; c.beginPath(); c.ellipse(cx, cy - 2, 62, 33, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#5e554a"; c.lineWidth = 1.6; c.stroke();
  // turquoise water
  var wg = c.createRadialGradient(cx - 10, cy - 8, 4, cx, cy - 3, 54);
  wg.addColorStop(0, "#7fe6da"); wg.addColorStop(0.45, "#55d1c4"); wg.addColorStop(1, "#2ea79c");
  c.fillStyle = wg; c.beginPath(); c.ellipse(cx, cy - 3, 52, 26, 0, 0, Math.PI * 2); c.fill();
  c.save(); c.beginPath(); c.ellipse(cx, cy - 3, 52, 26, 0, 0, Math.PI * 2); c.clip();
  c.strokeStyle = "rgba(230,255,250,0.45)"; c.lineWidth = 1.2;
  for (var wv = 0; wv < 5; wv++) {
    var wy = cy - 18 + wv * 7;
    c.beginPath();
    for (var wx = cx - 54; wx <= cx + 54; wx += 6) c.lineTo(wx, wy + Math.sin(wx * 0.12 + t * 2.2 + wv) * 1.6);
    c.stroke();
  }
  c.restore();
  // ripples
  var rip = (t * 0.6) % 1;
  c.strokeStyle = "rgba(235,255,252," + (0.7 * (1 - rip)).toFixed(2) + ")"; c.lineWidth = 1.5;
  c.beginPath(); c.ellipse(cx, cy - 3, 14 + rip * 34, 7 + rip * 17, 0, 0, Math.PI * 2); c.stroke();

  // diagonal sunlight shadow of the obelisk across the plaza (down-right)
  c.save();
  c.fillStyle = "rgba(46,32,18,0.30)";
  c.beginPath();
  c.moveTo(cx - 9, cy + 2); c.lineTo(cx + 9, cy + 2);
  c.lineTo(cx + 118, cy + 52); c.lineTo(cx + 150, cy + 44);
  c.lineTo(cx + 142, cy + 36); c.lineTo(cx + 112, cy + 44);
  c.lineTo(cx + 104, cy + 30); c.lineTo(cx + 76, cy + 38);
  c.lineTo(cx + 12, cy - 4);
  c.closePath(); c.fill();
  c.restore();

  // pedestal
  c.fillStyle = "#8a8072"; c.fillRect(cx - 17, cy - 16, 34, 16);
  c.fillStyle = "#bdb3a2"; c.fillRect(cx - 17, cy - 20, 34, 8);
  c.strokeStyle = "#5a5248"; c.lineWidth = 1.2; c.strokeRect(cx - 17, cy - 20, 34, 20);
  c.fillStyle = "#a89e8e"; c.fillRect(cx - 13, cy - 30, 26, 11);
  c.fillStyle = "#cfc6b6"; c.fillRect(cx - 13, cy - 32, 26, 4);

  // tall weathered stone cross obelisk
  var top = cy - 150, shaftW = 15;
  // shaft right (shaded) & left (lit) faces
  var sg = c.createLinearGradient(cx - shaftW / 2, 0, cx + shaftW / 2, 0);
  sg.addColorStop(0, "#d8d0c2"); sg.addColorStop(0.45, "#bdb4a4"); sg.addColorStop(1, "#8d8476");
  c.fillStyle = sg;
  c.beginPath();
  c.moveTo(cx - shaftW / 2, cy - 30); c.lineTo(cx - shaftW / 2 + 1.5, top + 16); c.lineTo(cx, top + 8); c.lineTo(cx + shaftW / 2 - 1.5, top + 16); c.lineTo(cx + shaftW / 2, cy - 30);
  c.closePath(); c.fill();
  c.strokeStyle = "#5e564b"; c.lineWidth = 1.3; c.stroke();
  // cross arm
  var armY = top + 42, armHW = 46, armH = 17;
  var ag = c.createLinearGradient(0, armY - armH / 2, 0, armY + armH / 2);
  ag.addColorStop(0, "#d6cec0"); ag.addColorStop(1, "#968d7e");
  c.fillStyle = ag; c.fillRect(cx - armHW, armY - armH / 2, armHW * 2, armH);
  c.strokeStyle = "#5e564b"; c.lineWidth = 1.3; c.strokeRect(cx - armHW, armY - armH / 2, armHW * 2, armH);
  c.fillStyle = "#7d7468"; c.fillRect(cx - armHW, armY + armH / 2, armHW * 2, 3);
  // carved line details & weathering
  c.strokeStyle = "rgba(80,72,62,0.55)"; c.lineWidth = 1;
  c.beginPath(); c.moveTo(cx, top + 14); c.lineTo(cx, cy - 32); c.stroke();
  c.strokeStyle = "rgba(255,250,235,0.45)";
  c.beginPath(); c.moveTo(cx - shaftW / 2 + 2, top + 20); c.lineTo(cx - shaftW / 2 + 2, cy - 32); c.stroke();
  c.fillStyle = "rgba(96,120,60,0.30)"; c.beginPath(); c.ellipse(cx + 4, cy - 44, 3, 6, 0.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = "rgba(90,80,66,0.35)"; c.fillRect(cx - 4, top + 70, 5, 1.2); c.fillRect(cx + 1, top + 96, 4, 1.2);
  // small carved emblem at crossing
  c.strokeStyle = "#8a6a2e"; c.lineWidth = 1.4; c.beginPath(); c.arc(cx, armY, 4.5, 0, Math.PI * 2); c.stroke();

  // water spout sparkle at pedestal base
  c.fillStyle = "rgba(220,255,250,0.75)";
  for (var sp = 0; sp < 6; sp++) {
    var sa = t * 3 + sp * 1.05;
    c.beginPath(); c.arc(cx + Math.cos(sa) * (18 + sp * 2), cy - 6 + Math.sin(sa) * 6 + Math.abs(Math.sin(t * 4 + sp)) * -4, 1.5, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

// Isometric 2.5D village NPC figure (procedural, role-coloured)
function lm179NpcFigure(c, vn, t) {
  var x = vn.x, y = vn.y + 14;
  var role = vn.id;
  var robe = { shop: "#7a4a2a", enchant: "#4a3a34", gacha: "#4c2f78", portal: "#234a78" }[role] || "#6a4a30";
  var robeHi = { shop: "#a8703e", enchant: "#6e5a50", gacha: "#7450a8", portal: "#3a6aa8" }[role] || "#8a6a40";
  var bob = Math.sin(t * 2.2 + x * 0.01) * 0.8;
  c.save();
  // contact shadow + angled sunlight shadow
  lm179ContactShadow(c, x, y, 20, 1.0);
  c.translate(0, bob);
  // legs / boots
  c.fillStyle = "#2e2218"; c.fillRect(x - 8, y - 12, 6, 12); c.fillRect(x + 2, y - 12, 6, 12);
  // body robe / apron
  var bg = c.createLinearGradient(x - 14, 0, x + 14, 0);
  bg.addColorStop(0, robeHi); bg.addColorStop(0.55, robe); bg.addColorStop(1, lm179Shade(robe, -0.3));
  c.fillStyle = bg;
  c.beginPath();
  c.moveTo(x - 10, y - 40); c.lineTo(x + 10, y - 40); c.lineTo(x + 14, y - 10); c.lineTo(x - 14, y - 10); c.closePath(); c.fill();
  c.strokeStyle = "rgba(20,12,8,0.7)"; c.lineWidth = 1.2; c.stroke();
  if (role === "shop") { c.fillStyle = "#e8dcc0"; c.fillRect(x - 7, y - 36, 14, 25); c.fillStyle = "#c9b894"; c.fillRect(x - 7, y - 24, 14, 1.5); }
  if (role === "enchant") { c.fillStyle = "#5a3a22"; c.fillRect(x - 9, y - 38, 18, 27); c.fillStyle = "#8a6a3a"; c.fillRect(x - 9, y - 30, 18, 2); }
  // belt
  c.fillStyle = "#3a2614"; c.fillRect(x - 12, y - 24, 24, 3.5);
  c.fillStyle = "#d8b25a"; c.fillRect(x - 2, y - 24.5, 4, 4.5);
  // arms
  c.fillStyle = robe; c.fillRect(x - 16, y - 39, 5.5, 18); c.fillRect(x + 10.5, y - 39, 5.5, 18);
  c.fillStyle = "#e2b890"; c.beginPath(); c.arc(x - 13, y - 20, 3, 0, Math.PI * 2); c.arc(x + 13, y - 20, 3, 0, Math.PI * 2); c.fill();
  // shoulders highlight
  c.fillStyle = "rgba(255,236,200,0.35)"; c.fillRect(x - 10, y - 40, 8, 2);
  // neck + head
  c.fillStyle = "#d8a880"; c.fillRect(x - 3, y - 44, 6, 5);
  c.fillStyle = "#ecc098"; c.beginPath(); c.ellipse(x, y - 50, 7.5, 8.5, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "rgba(60,36,20,0.6)"; c.lineWidth = 1; c.stroke();
  c.fillStyle = "#2a1a10"; c.fillRect(x - 4, y - 51, 1.8, 2.2); c.fillRect(x + 2.2, y - 51, 1.8, 2.2);
  // hair / headwear by role
  if (role === "gacha") {
    c.fillStyle = "#3a2460"; c.beginPath(); c.moveTo(x - 11, y - 54); c.lineTo(x, y - 74); c.lineTo(x + 11, y - 54); c.closePath(); c.fill();
    c.fillStyle = "#5a3a88"; c.beginPath(); c.ellipse(x, y - 54, 12, 3.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#d8c8e8"; c.fillRect(x - 5, y - 47, 10, 6);
  } else if (role === "portal") {
    c.fillStyle = "#d8d2c8"; c.beginPath(); c.arc(x, y - 54, 7.8, Math.PI, 0); c.fill();
    c.fillStyle = "#c8c0b4"; c.fillRect(x - 6, y - 48, 12, 8);
    c.fillStyle = "#1e3c66"; c.fillRect(x - 9, y - 56, 18, 3);
  } else if (role === "enchant") {
    c.fillStyle = "#4a3020"; c.beginPath(); c.arc(x, y - 54, 7.6, Math.PI, 0); c.fill();
    c.fillStyle = "#6a4a30"; c.fillRect(x - 5, y - 47, 10, 5);
  } else {
    c.fillStyle = "#8a8a90"; c.beginPath(); c.arc(x, y - 54, 7.8, Math.PI, 0); c.fill();
    c.fillStyle = "#9a9aa0"; c.fillRect(x - 5.5, y - 47, 11, 6);
  }
  // held prop
  if (role === "enchant") {
    c.strokeStyle = "#6a4422"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + 13, y - 20); c.lineTo(x + 20, y - 40); c.stroke();
    c.fillStyle = "#8a8e96"; c.fillRect(x + 14, y - 46, 13, 7); c.fillStyle = "#c0c4cc"; c.fillRect(x + 14, y - 46, 13, 2);
  } else if (role === "portal") {
    c.strokeStyle = "#7a5a30"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x + 14, y - 4); c.lineTo(x + 17, y - 58); c.stroke();
    var gl = 0.6 + Math.sin(t * 3) * 0.3;
    c.fillStyle = "rgba(120,220,255," + gl.toFixed(2) + ")"; c.beginPath(); c.arc(x + 17, y - 61, 4.5, 0, Math.PI * 2); c.fill();
  } else if (role === "gacha") {
    var gl2 = 0.5 + Math.sin(t * 2.6) * 0.3;
    c.fillStyle = "rgba(210,140,255," + gl2.toFixed(2) + ")"; c.beginPath(); c.arc(x + 13, y - 24, 4, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

function lm179ContactShadow(c, x, y, r, strength) {
  c.save();
  // angled sunlight drop shadow (down-right)
  c.translate(x + r * 0.55, y + r * 0.18);
  c.rotate(0.38);
  var dg = c.createRadialGradient(0, 0, 1, 0, 0, r * 1.5);
  dg.addColorStop(0, "rgba(40,28,16," + (0.34 * strength).toFixed(2) + ")");
  dg.addColorStop(1, "rgba(40,28,16,0)");
  c.fillStyle = dg; c.beginPath(); c.ellipse(0, 0, r * 1.5, r * 0.42, 0, 0, Math.PI * 2); c.fill();
  c.restore();
  c.save();
  var sg = c.createRadialGradient(x, y, 1, x, y, r);
  sg.addColorStop(0, "rgba(20,14,8," + (0.62 * strength).toFixed(2) + ")");
  sg.addColorStop(0.6, "rgba(20,14,8," + (0.30 * strength).toFixed(2) + ")");
  sg.addColorStop(1, "rgba(20,14,8,0)");
  c.fillStyle = sg; c.beginPath(); c.ellipse(x, y, r, r * 0.38, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}

// Lineage M reddish-brown rounded-square NPC function badge
function lm179NpcBadge(c, x, y, kind) {
  var s = 28, r = 6;
  c.save();
  c.shadowColor = "rgba(0,0,0,0.55)"; c.shadowBlur = 5; c.shadowOffsetY = 2;
  var bg = c.createLinearGradient(x, y - s / 2, x, y + s / 2);
  bg.addColorStop(0, "#a2483a"); bg.addColorStop(1, "#7a3026");
  c.fillStyle = bg;
  c.beginPath();
  if (c.roundRect) c.roundRect(x - s / 2, y - s / 2, s, s, r); else c.rect(x - s / 2, y - s / 2, s, s);
  c.fill();
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = "#e0b973"; c.lineWidth = 1.6; c.stroke();
  c.strokeStyle = "rgba(40,16,10,0.8)"; c.lineWidth = 1;
  c.beginPath();
  if (c.roundRect) c.roundRect(x - s / 2 - 1, y - s / 2 - 1, s + 2, s + 2, r + 1); else c.rect(x - s / 2 - 1, y - s / 2 - 1, s + 2, s + 2);
  c.stroke();
  c.fillStyle = "#ffffff"; c.strokeStyle = "#ffffff"; c.lineWidth = 1.6; c.lineCap = "round"; c.lineJoin = "round";
  if (kind === "bag") {
    c.beginPath(); if (c.roundRect) c.roundRect(x - 6, y - 3, 12, 9, 2); else c.rect(x - 6, y - 3, 12, 9); c.fill();
    c.beginPath(); c.arc(x, y - 3, 3.6, Math.PI, 0); c.stroke();
    c.fillStyle = "#8b3a2e"; c.fillRect(x - 1.2, y, 2.4, 3);
  } else if (kind === "chest") {
    c.fillRect(x - 6.5, y - 1, 13, 7);
    c.beginPath(); c.moveTo(x - 6.5, y - 1.5); c.quadraticCurveTo(x, y - 9, x + 6.5, y - 1.5); c.closePath(); c.fill();
    c.fillStyle = "#8b3a2e"; c.fillRect(x - 1.2, y - 2, 2.4, 4);
  } else if (kind === "sword") {
    c.save(); c.translate(x, y); c.rotate(Math.PI / 4);
    c.fillRect(-1.3, -9, 2.6, 13);
    c.fillRect(-4.5, 3.5, 9, 2);
    c.fillRect(-1, 5.5, 2, 3.5);
    c.restore();
  } else if (kind === "scroll") {
    c.fillRect(x - 5, y - 6, 10, 12);
    c.fillStyle = "#8b3a2e"; c.fillRect(x - 3, y - 3.5, 6, 1.2); c.fillRect(x - 3, y - 0.5, 6, 1.2); c.fillRect(x - 3, y + 2.5, 4, 1.2);
    c.fillStyle = "#ffffff"; c.fillRect(x - 6.5, y - 7.5, 13, 2.4); c.fillRect(x - 6.5, y + 5, 13, 2.4);
  } else if (kind === "portal") {
    c.lineWidth = 2; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(x, y, 2.2, 0, Math.PI * 2); c.fill();
  } else { // Q
    c.font = "900 16px serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("Q", x, y + 1);
    c.textBaseline = "alphabetic";
  }
  c.restore();
}

function renderVillage(vw, vh) {
  var p = G.player;
  p.x = clamp(p.x, 220, 1020); p.y = clamp(p.y, 175, 705);
  p.hp = Math.min(p.maxHp, p.hp + 2); p.mp = Math.min(p.maxMp, p.mp + 2);
  var ox = Math.floor(G.camX - vw / 2), oy = Math.floor(G.camY - vh / 2);
  var cx = 620, cy = 430;
  var t = G.time || 0;

  // v1.82c: warm sunlit meadow surround
  ctx.fillStyle = "#5d7f3a"; ctx.fillRect(0, 0, vw, vh);
  ctx.save(); ctx.translate(-ox, -oy);

  var grassPat = ctx.createPattern(lm179GrassTexture(), "repeat");
  ctx.fillStyle = grassPat || "#5d7f3a";
  ctx.fillRect(-600, -600, 2500, 2100);
  ctx.fillStyle = "rgba(40,70,24,0.18)"; ctx.fillRect(-600, -600, 2500, 2100);

  // Outer low stone wall around Silver Knight Town
  var wx0 = 175, wy0 = 125, ww = 890, wh = 620;
  ctx.fillStyle = "rgba(40,28,16,0.35)";
  ctx.fillRect(wx0 + 10, wy0 + wh, ww + 8, 16);
  ctx.fillStyle = "#9a9080"; ctx.fillRect(wx0 - 8, wy0 - 8, ww + 16, wh + 16);
  ctx.strokeStyle = "#5e564a"; ctx.lineWidth = 3;
  ctx.strokeRect(wx0 - 8, wy0 - 8, ww + 16, wh + 16);
  var pillars = [[wx0, wy0], [wx0 + ww, wy0], [wx0, wy0 + wh], [wx0 + ww, wy0 + wh]];
  for (var pi = 0; pi < pillars.length; pi++) {
    ctx.fillStyle = "rgba(40,28,16,0.35)"; ctx.fillRect(pillars[pi][0] - 8, pillars[pi][1] - 10, 30, 34);
    var pg2 = ctx.createLinearGradient(pillars[pi][0] - 16, 0, pillars[pi][0] + 16, 0);
    pg2.addColorStop(0, "#d2cabd"); pg2.addColorStop(1, "#8e8678");
    ctx.fillStyle = pg2; ctx.fillRect(pillars[pi][0] - 16, pillars[pi][1] - 20, 32, 36);
    ctx.strokeStyle = "#4e463c"; ctx.lineWidth = 2; ctx.strokeRect(pillars[pi][0] - 16, pillars[pi][1] - 20, 32, 36);
  }

  // Warm sandy-beige weathered cobblestone plaza (pre-rendered seamless texture)
  var px0 = 205, py0 = 155, pw = 830, ph = 560;
  ctx.save();
  ctx.beginPath(); ctx.rect(px0 - 6, py0 - 6, pw + 12, ph + 12); ctx.clip();
  var cobPat = ctx.createPattern(lm179CobbleTexture(), "repeat");
  ctx.fillStyle = cobPat || "#b8a487";
  ctx.fillRect(px0 - 6, py0 - 6, pw + 12, ph + 12);
  // warm sunlight pooling from upper-left
  var sunG = ctx.createRadialGradient(px0 + 180, py0 + 80, 40, cx, cy, 620);
  sunG.addColorStop(0, "rgba(255,240,200,0.20)");
  sunG.addColorStop(0.55, "rgba(255,226,170,0.05)");
  sunG.addColorStop(1, "rgba(80,56,30,0.16)");
  ctx.fillStyle = sunG; ctx.fillRect(px0 - 6, py0 - 6, pw + 12, ph + 12);
  ctx.restore();

  // Lighter paved cross avenues (subtle, same stone family)
  ctx.save();
  ctx.globalAlpha = 0.16; ctx.fillStyle = "#f1e2c2";
  ctx.fillRect(cx - 58, py0, 116, ph);
  ctx.fillRect(px0, cy - 54, pw, 108);
  ctx.globalAlpha = 0.35; ctx.strokeStyle = "#6e5c44"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 58, py0); ctx.lineTo(cx - 58, cy - 54); ctx.moveTo(cx - 58, cy + 54); ctx.lineTo(cx - 58, py0 + ph);
  ctx.moveTo(cx + 58, py0); ctx.lineTo(cx + 58, cy - 54); ctx.moveTo(cx + 58, cy + 54); ctx.lineTo(cx + 58, py0 + ph);
  ctx.moveTo(px0, cy - 54); ctx.lineTo(cx - 58, cy - 54); ctx.moveTo(cx + 58, cy - 54); ctx.lineTo(px0 + pw, cy - 54);
  ctx.moveTo(px0, cy + 54); ctx.lineTo(cx - 58, cy + 54); ctx.moveTo(cx + 58, cy + 54); ctx.lineTo(px0 + pw, cy + 54);
  ctx.stroke();
  ctx.restore();

  // Isometric carved-stone flowerbeds with wildflowers (four quadrants)
  lm179FlowerBed(ctx, 470, 318, 62, 40, 11);
  lm179FlowerBed(ctx, 772, 318, 62, 40, 23);
  lm179FlowerBed(ctx, 470, 548, 62, 40, 37);
  lm179FlowerBed(ctx, 772, 548, 62, 40, 41);

  // Town houses behind the facilities
  drawMedievalHouse(ctx, cx - 315, cy - 240, 130, 82, "#8f2d24", "商店", false);
  drawMedievalHouse(ctx, cx + 185, cy - 240, 130, 82, "#6e3422", "鐵匠鋪", true);
  drawMedievalHouse(ctx, cx - 315, cy + 205, 130, 76, "#4d2b78", "祭壇", false);
  drawMedievalHouse(ctx, cx + 185, cy + 205, 130, 76, "#1f4e73", "傳送塔", false);

  // Props: notice board, merchant rugs/crates, warehouse chests
  lm179NoticeBoard(ctx, 262, 262);
  lm179Rug(ctx, 318, 330, 104, 44, "#7a2e2a");
  lm179Crate(ctx, 330, 350, 0.9);
  lm179Crate(ctx, 404, 346, 0.75);
  lm179Barrel(ctx, 300, 352);
  lm179Rug(ctx, 822, 332, 100, 42, "#2e4a6e");
  lm179Chest(ctx, 905, 352, 1.0);
  lm179Chest(ctx, 862, 362, 0.82);
  lm179Crate(ctx, 318, 612, 0.85);
  lm179Barrel(ctx, 350, 616);
  lm179Chest(ctx, 905, 612, 0.9);

  // Central rune cross obelisk fountain
  lm179CrossFountain(ctx, cx, cy, t);

  // 4 Interactive facilities / NPCs (2.5D figures + Lineage M function badges)
  var nearNpc = null;
  var badgeKind = { shop: "bag", enchant: "sword", gacha: "scroll", portal: "portal" };
  for (var i = 0; i < G.villageNpcs.length; i++) {
    var vn = G.villageNpcs[i];
    var d = dist(p.x, p.y, vn.x, vn.y);
    if (d < 98) nearNpc = vn;
    if (d < 98) {
      ctx.save(); ctx.strokeStyle = "rgba(255,226,140,0.9)"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(vn.x, vn.y + 14, 30, 12, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    lm179NpcFigure(ctx, vn, t);
    ctx.textAlign = "center";
    ctx.font = "bold 13px sans-serif"; ctx.lineWidth = 3.5; ctx.strokeStyle = "rgba(0,0,0,0.85)";
    ctx.strokeText(vn.name, vn.x, vn.y - 66); ctx.fillStyle = "#fff4d6"; ctx.fillText(vn.name, vn.x, vn.y - 66);
    ctx.font = "10.5px sans-serif"; ctx.lineWidth = 3;
    ctx.strokeText(vn.sub, vn.x, vn.y - 53); ctx.fillStyle = "#f3e6c4"; ctx.fillText(vn.sub, vn.x, vn.y - 53);
    lm179NpcBadge(ctx, vn.x, vn.y - 94, badgeKind[vn.id] || "Q");
  }

  // Patrolling town guards
  if (G.villageTownGuards) {
    for (var tgi = 0; tgi < G.villageTownGuards.length; tgi++) {
      var tg = G.villageTownGuards[tgi];
      var gxNow = tg.homeX + Math.sin(t * 0.65 + tg.phase) * tg.patrolR;
      var gvx = Math.cos(t * 0.65 + tg.phase);
      tg.x = gxNow;
      tg.faceLeft = gvx < 0;
      drawSpriteEntity(ctx, "guard_giran", tg.x, tg.y, 76, tg.faceLeft, {
        moving: Math.abs(gvx) > 0.15,
        walkAnim: t * 5 + tg.phase,
        friendly: true
      });
      ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "rgba(0,0,0,0.85)"; ctx.lineWidth = 3;
      ctx.strokeText("🛡️ 銀騎士衛兵", tg.x, tg.y - 68);
      ctx.fillStyle = "#eaf4ff";
      ctx.fillText("🛡️ 銀騎士衛兵", tg.x, tg.y - 68);
    }
  }

  // Streetlamp braziers
  var vBraziers = [[255, 225], [985, 225], [255, 635], [985, 635]];
  for (var vbi = 0; vbi < vBraziers.length; vbi++) {
    drawBrazier(ctx, { x: vBraziers[vbi][0], y: vBraziers[vbi][1], phase: vbi * 1.4 });
  }

  if (G.summons) { for (var svi = 0; svi < G.summons.length; svi++) if (G.summons[svi].hp > 0) drawSummon(ctx, G.summons[svi]); }
  if (G.guards)  { for (var gvi = 0; gvi < G.guards.length; gvi++)  if (G.guards[gvi].hp > 0)  drawGuard(ctx, G.guards[gvi]); }
  drawHeroSprite(ctx, p, p.x, p.y);
  ctx.restore();

  // warm sunlit vignette across the plaza (screen space)
  var vg = ctx.createRadialGradient(vw * 0.42, vh * 0.38, Math.min(vw, vh) * 0.35, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.78);
  vg.addColorStop(0, "rgba(255,236,190,0.05)");
  vg.addColorStop(0.7, "rgba(120,84,40,0.04)");
  vg.addColorStop(1, "rgba(62,42,20,0.30)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, vw, vh);

  var cp = document.getElementById("contextPrompt");
  if (cp) {
    if (nearNpc) {
      cp.style.display = "block";
      cp.textContent = nearNpc.icon + " 點擊互動：" + nearNpc.name;
      cp._villageNpc = nearNpc;
    } else {
      cp.style.display = "none";
      cp._villageNpc = null;
    }
  }
}

function renderGame() {
  var vw = saW(), vh = saH();
  if (G.inVillage && G.inInnerHall && G.player) { renderInnerHall(vw, vh); return; }
  if (G.inVillage && G.player) { renderVillage(vw, vh); return; }
  

  ctx.fillStyle = "#060508"; ctx.fillRect(0, 0, vw, vh);
  resizeCanvas();
  if (!G.floor || !G.player) return;

  var sx = G.shake > 0 ? rand(-G.shake, G.shake) : 0;
  var sy = G.shake > 0 ? rand(-G.shake, G.shake) : 0;
  var ox = Math.floor(G.camX - vw / 2 + sx);
  var oy = Math.floor(G.camY - vh / 2 + sy);

  ctx.save(); ctx.translate(-ox, -oy);

  // 1. Visible Dungeon Tiles
  var tex = TexGen.getFloorTiles(G.floor.cfg);
  var minX = Math.max(0, Math.floor(ox / TILE) - 1), maxX = Math.min(MAP_W - 1, Math.ceil((ox + vw) / TILE) + 1);
  var minY = Math.max(0, Math.floor(oy / TILE) - 1), maxY = Math.min(MAP_H - 1, Math.ceil((oy + vh) / TILE) + 1);
  for (var ty = minY; ty <= maxY; ty++) {
    for (var tx = minX; tx <= maxX; tx++) {
      var px = tx * TILE, py = ty * TILE;
      if (G.floor.grid[ty][tx] === 0) ctx.drawImage(tex.floors[G.floor.tileVar[ty][tx]], px, py);
      else if ((ty > 0 && G.floor.grid[ty - 1][tx] === 0) || (ty < MAP_H - 1 && G.floor.grid[ty + 1][tx] === 0) || (tx > 0 && G.floor.grid[ty][tx - 1] === 0) || (tx < MAP_W - 1 && G.floor.grid[ty][tx + 1] === 0)) {
        ctx.drawImage(tex.wall, px, py);
      }
    }
  }

  // 1.5 v17: Deep 2.5D Ambient Occlusion (AO) floor shadows cast onto walkable tiles along wall bases & corners (STRICTLY underlay!)
  for (var aoy = minY; aoy <= maxY; aoy++) {
    for (var aox = minX; aox <= maxX; aox++) {
      if (G.floor.grid[aoy][aox] !== 0) continue;
      var apx = aox * TILE, apy = aoy * TILE;
      if (aoy > 0 && G.floor.grid[aoy - 1][aox] !== 0) {
        var aoS = ctx.createLinearGradient(0, apy, 0, apy + 18);
        aoS.addColorStop(0, "rgba(0, 0, 0, 0.62)");
        aoS.addColorStop(0.55, "rgba(0, 0, 0, 0.22)");
        aoS.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aoS; ctx.fillRect(apx, apy, TILE, 18);
      }
      if (aox > 0 && G.floor.grid[aoy][aox - 1] !== 0) {
        var aoE = ctx.createLinearGradient(apx, 0, apx + 14, 0);
        aoE.addColorStop(0, "rgba(0, 0, 0, 0.45)");
        aoE.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aoE; ctx.fillRect(apx, apy, 14, TILE);
      }
    }
  }
  // 1.6 v17: Dynamic strike floor-light flash pools illuminating stone tiles!
  for (var ffi = 0; ffi < G.effects.length; ffi++) {
    var ffe = G.effects[ffi];
    if (ffe.type !== "floor_flash") continue;
    var ffa = Math.max(0, ffe.life / ffe.maxLife);
    ctx.save();
    ctx.globalAlpha = ffa * 0.52;
    var ffc = ffe.rainbow ? ("hsl(" + Math.floor((G.time * 240) % 360) + ", 100%, 62%)") : ffe.color;
    var ffg = ctx.createRadialGradient(ffe.x, ffe.y, 4, ffe.x, ffe.y, ffe.radius);
    ffg.addColorStop(0, "#ffffff");
    ffg.addColorStop(0.32, ffc);
    ffg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ffg;
    ctx.beginPath(); ctx.ellipse(ffe.x, ffe.y, ffe.radius, ffe.radius * 0.58, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 2. Corpses
  for (var cpi = 0; cpi < G.corpses.length; cpi++) drawCorpse(ctx, G.corpses[cpi]);

  // 2.5 v1.74c: Heavenly Temple Every-10F BOSS Floor Purple-Gold Mythic Aura
  if (G.floor.cfg && G.floor.cfg.isTempleBossFloor) {
    for (var tbi = 0; tbi < G.floor.enemies.length; tbi++) {
      var tbe = G.floor.enemies[tbi];
      if (tbe.isBoss && tbe.hp > 0) {
        ctx.save();
        var tbPulse = 1 + Math.sin(G.time * 3.5) * 0.08;
        var tbg = ctx.createRadialGradient(tbe.x, tbe.y, 16, tbe.x, tbe.y, 210 * tbPulse);
        tbg.addColorStop(0, "rgba(253, 224, 71, 0.34)");
        tbg.addColorStop(0.45, "rgba(232, 121, 249, 0.24)");
        tbg.addColorStop(1, "rgba(126, 34, 206, 0)");
        ctx.fillStyle = tbg;
        ctx.beginPath(); ctx.ellipse(tbe.x, tbe.y, 210 * tbPulse, 130 * tbPulse, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }

  // 3. Portal
  if (G.floor.portal) {
    var pt = G.floor.portal, pulse = 1 + Math.sin(G.time * 5) * 0.1;
    var pg = ctx.createRadialGradient(pt.x, pt.y, 4, pt.x, pt.y, pt.r * 1.9 * pulse);
    if (pt.isTempleNext) {
      pg.addColorStop(0, "#ffffff"); pg.addColorStop(0.32, "#fde047"); pg.addColorStop(0.7, "rgba(232,121,249,0.62)"); pg.addColorStop(1, "rgba(126,34,206,0)");
    } else {
      pg.addColorStop(0, "#ffffff"); pg.addColorStop(0.35, "#5cd4ff"); pg.addColorStop(0.75, "rgba(35,110,255,0.55)"); pg.addColorStop(1, "rgba(20,60,180,0)");
    }
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * 1.9 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pt.isTempleNext ? "#fef08a" : "#daf7ff"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(pt.label || "下一層傳送門", pt.x, pt.y - 40);
  }

  // 4. Braziers & Warm Flickering Light
  for (var ti = 0; ti < G.floor.torches.length; ti++) {
    var tc = G.floor.torches[ti];
    if (tc.x < ox - 190 || tc.x > ox + vw + 190 || tc.y < oy - 190 || tc.y > oy + vh + 190) continue;
    drawBrazier(ctx, tc);
  }

  // 5. Props
  for (var pri2 = 0; pri2 < G.floor.props.length; pri2++) {
    var pr = G.floor.props[pri2];
    if (pr.type === "barrel") drawBarrel(ctx, pr); else drawChest(ctx, pr);
  }

  // 6. Ground Loot with Lineage W Light Pillars (White / Green / Blue / Red / Purple + Gold Ticket!)
  for (var lti2 = 0; lti2 < G.loots.length; lti2++) {
    var lt = G.loots[lti2], by = Math.sin(lt.bob) * 3;
    if (lt.kind === "gold") {
      ctx.fillStyle = "#ffd24d"; ctx.strokeStyle = "#6e480a"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(lt.x, lt.y + by, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (lt.kind === "potion") {
      ctx.fillStyle = "#e62e3d"; ctx.strokeStyle = "#ffd0d5"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(lt.x, lt.y + by, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (lt.kind === "ticket" || lt.kind === "scroll") {
      var isT = lt.kind === "ticket";
      var tcol = isT ? "#e48cff" : "#6ed4ff";
      var tbg = ctx.createLinearGradient(lt.x, lt.y, lt.x, lt.y - (isT ? 130 : 75));
      tbg.addColorStop(0, tcol); tbg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save(); ctx.globalAlpha = isT ? 0.72 : 0.45; ctx.fillStyle = tbg;
      ctx.fillRect(lt.x - 8, lt.y - (isT ? 130 : 75), 16, isT ? 130 : 75); ctx.restore();
      ctx.fillStyle = tcol; ctx.strokeStyle = "#110a16"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(lt.x, lt.y + by, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      var lbl = isT ? ("🎫 商城抽獎券 x" + lt.data) : (lt.data.indexOf("bless") === 0 ? "📜 祝福卷軸" : (lt.data === "wepScroll" ? "📜 武卷" : "📜 防卷"));
      ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
      var tw2 = ctx.measureText(lbl).width + 10;
      ctx.fillStyle = "rgba(12, 8, 18, 0.88)"; ctx.fillRect(lt.x - tw2 / 2, lt.y - 28, tw2, 17);
      ctx.strokeStyle = tcol; ctx.lineWidth = 1; ctx.strokeRect(lt.x - tw2 / 2, lt.y - 28, tw2, 17);
      ctx.fillStyle = tcol; ctx.fillText(lbl, lt.x, lt.y - 16);
    } else if (lt.kind === "crown") {
      var cbg = ctx.createLinearGradient(lt.x, lt.y, lt.x, lt.y - 240);
      cbg.addColorStop(0, "#fde047"); cbg.addColorStop(0.5, "rgba(251, 191, 36, 0.65)"); cbg.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.save(); ctx.fillStyle = cbg; ctx.fillRect(lt.x - 18, lt.y - 240, 36, 240);
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(lt.x, lt.y + 4, 24 + Math.sin(G.time * 6) * 4, 9, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.font = "900 22px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("👑", lt.x, lt.y - 4 + by);
      var clbl = "👑 妖堡王冠（走近或點擊拾取登基城主！）";
      ctx.font = "900 13px sans-serif";
      var cw = ctx.measureText(clbl).width + 16;
      ctx.fillStyle = "rgba(28, 14, 6, 0.92)"; ctx.fillRect(lt.x - cw / 2, lt.y - 46, cw, 22);
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 1.6; ctx.strokeRect(lt.x - cw / 2, lt.y - 46, cw, 22);
      ctx.fillStyle = "#fde047"; ctx.fillText(clbl, lt.x, lt.y - 31);
      ctx.restore();
    } else if (lt.kind === "item") {
      var col = rarityHex(lt.data.rarity);
      var bH = lt.data.rarity === "purple" ? 190 : (lt.data.rarity === "red" ? 155 : (lt.data.rarity === "blue" ? 90 : (lt.data.rarity === "green" ? 55 : 28)));
      var bW = lt.data.rarity === "purple" ? 26 : (lt.data.rarity === "red" ? 20 : 12);
      var bg = ctx.createLinearGradient(lt.x, lt.y, lt.x, lt.y - bH);
      bg.addColorStop(0, col); bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save(); ctx.globalAlpha = (lt.data.rarity === "purple" || lt.data.rarity === "red") ? 0.85 : 0.48;
      ctx.fillStyle = bg; ctx.fillRect(lt.x - bW / 2, lt.y - bH, bW, bH); ctx.restore();
      if (lt.data.rarity === "purple" || lt.data.rarity === "red") {
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(lt.x, lt.y + 2, 18 + Math.sin(G.time * 7) * 3, 7, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = col; ctx.strokeStyle = "#000"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(lt.x, lt.y + by, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
      var lootName = (lt.data.enhance > 0 && typeof pkDropLabel === "function") ? pkDropLabel(lt.data) : lt.data.name;
      var tw = ctx.measureText(lootName).width + 10;
      ctx.fillStyle = "rgba(10, 7, 12, 0.86)"; ctx.fillRect(lt.x - tw / 2, lt.y - 30, tw, 18);
      ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.strokeRect(lt.x - tw / 2, lt.y - 30, tw, 18);
      var offC = G.player && !canClassEquip(G.player.classId, lt.data);
      ctx.fillStyle = col; ctx.fillText(lootName, lt.x, lt.y - 17);
      var tg = "[" + classTagLabel(lt.data) + (offC ? "・非本職" : "") + "]";
      ctx.font = "bold 10px sans-serif";
      ctx.strokeStyle = "#000"; ctx.lineWidth = 3; ctx.strokeText(tg, lt.x, lt.y + 22);
      ctx.fillStyle = offC ? "#b8aeb0" : "#ffe6a8"; ctx.fillText(tg, lt.x, lt.y + 22);
    }
  }

  // 7. Boss Telegraphs & Meteors
  for (var ei2 = 0; ei2 < G.floor.enemies.length; ei2++) {
    var be = G.floor.enemies[ei2];
    if (be.isBoss && be.telegraph) {
      var tg = be.telegraph, prog = 1 - tg.timer / tg.maxTimer;
      ctx.save();
      if (tg.kind === "fan") {
        ctx.fillStyle = "rgba(255, 40, 30, " + (0.18 + prog * 0.25) + ")"; ctx.strokeStyle = "#ff5544"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(be.x, be.y); ctx.arc(be.x, be.y, tg.radius, tg.angle - 0.72, tg.angle + 0.72); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (tg.kind === "circle") {
        ctx.fillStyle = "rgba(255, 45, 25, " + (0.16 + prog * 0.28) + ")"; ctx.strokeStyle = "#ff5533"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(tg.tx, tg.ty, tg.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(tg.tx, tg.ty, tg.radius * prog, 0, Math.PI * 2); ctx.stroke();
      } else if (tg.kind === "nova") {
        ctx.strokeStyle = "#ff6644"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(be.x, be.y, 48 + prog * 45, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
  }
  for (var efi = 0; efi < G.effects.length; efi++) {
    var ef = G.effects[efi];
    if (ef.type === "meteor") {
      var mp = 1 - ef.timer / ef.maxTimer;
      var mCol = ef.color || "#ff8030";
      var mCore = ef.coreColor || "#fff2a8";
      ctx.save();
      ctx.fillStyle = ef.isLotus ? ("rgba(168, 35, 195, " + (0.20 + mp * 0.28) + ")") : (ef.isBlue ? ("rgba(56, 189, 248, " + (0.18 + mp * 0.24) + ")") : ("rgba(255, 70, 20, " + (0.18 + mp * 0.25) + ")"));
      ctx.strokeStyle = mCol; ctx.lineWidth = ef.isLotus ? 3.5 : 2.5;
      ctx.beginPath(); ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      var dropY = ef.y - (1 - mp) * 310;
      var orbR = ef.isLotus ? 34 : 24;
      ctx.shadowColor = mCol; ctx.shadowBlur = 20;
      ctx.fillStyle = mCol; ctx.beginPath(); ctx.arc(ef.x, dropY, orbR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = mCore; ctx.beginPath(); ctx.arc(ef.x, dropY, orbR * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (ef.type === "blackhole") {
      var bhA = clamp(ef.life / 0.4, 0, 1);
      ctx.save();
      ctx.globalAlpha = bhA;
      var bhGrad = ctx.createRadialGradient(ef.x, ef.y, 10, ef.x, ef.y, ef.r);
      bhGrad.addColorStop(0, "rgba(10, 4, 24, 0.95)");
      bhGrad.addColorStop(0.38, "rgba(107, 33, 168, 0.65)");
      bhGrad.addColorStop(0.75, "rgba(168, 85, 247, 0.28)");
      bhGrad.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = bhGrad;
      ctx.beginPath(); ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2); ctx.fill();
      for (var sw = 0; sw < 3; sw++) {
        var swA = G.time * (5.2 + sw * 1.4) + sw * 2.1;
        ctx.strokeStyle = sw === 0 ? "#e879f9" : "#a855f7";
        ctx.lineWidth = 3 - sw * 0.5;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, ef.r * (0.28 + sw * 0.26), swA, swA + Math.PI * 1.25);
        ctx.stroke();
      }
      ctx.fillStyle = "#090414";
      ctx.beginPath(); ctx.arc(ef.x, ef.y, 24, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (ef.type === "arrow_rain") {
      var arA = clamp(ef.life / 0.35, 0, 1);
      ctx.save();
      ctx.globalAlpha = arA;
      ctx.fillStyle = ef.isMoon ? "rgba(216, 180, 254, 0.16)" : "rgba(74, 222, 128, 0.15)";
      ctx.strokeStyle = ef.color || "#4ade80";
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      var cnt = ef.isMoon ? 16 : 12;
      for (var ari = 0; ari < cnt; ari++) {
        var ph = ((G.time * 4.5 + ari * 0.31) % 1);
        var angA = ari * 2.399;
        var radA = ef.r * 0.85 * Math.sqrt((ari + 0.5) / cnt);
        var ax = ef.x + Math.cos(angA) * radA;
        var ay = ef.y + Math.sin(angA) * radA;
        var sy = ay - (1 - ph) * 230;
        ctx.strokeStyle = ef.isMoon ? (ari % 2 === 0 ? "#f8fafc" : "#e879f9") : "#86efac";
        ctx.lineWidth = ef.isMoon ? 3.2 : 2.4;
        ctx.beginPath(); ctx.moveTo(ax + 16, sy - 42); ctx.lineTo(ax, sy); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 8. v17: Tinted Motion Afterimages (動態殘影)
  for (var afi2 = 0; afi2 < G.afterimages.length; afi2++) {
    var af = G.afterimages[afi2];
    var afAlpha = clamp((af.life / (af.maxLife || 0.24)) * 0.55, 0, 0.58);
    ctx.save();
    ctx.globalAlpha = afAlpha;
    var afImg = af.sheetKey ? SpriteImgs[af.sheetKey] : null;
    if (afImg && spriteReady(afImg)) {
      var cw = afImg.naturalWidth / 4, ch = afImg.naturalHeight / 2;
      var sc = (af.targetH || 90) / 152, dw = cw * sc, dh = ch * sc, fOff = (184 / 192) * dh;
      ctx.translate(af.x, af.y + 18);
      ctx.scale(af.faceLeft ? -1 : 1, 1);
      ctx.shadowColor = af.color; ctx.shadowBlur = 16;
      ctx.drawImage(afImg, Math.floor((af.col || 0) * cw), Math.floor((af.row || 0) * ch), cw, ch, -dw * 0.5, -fOff, dw, dh);
    } else {
      ctx.fillStyle = af.color;
      ctx.shadowColor = af.color; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.ellipse(af.x, af.y - 18, 17, 32, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 8.5 Lineage W Spinning Target-Lock Crosshair Ring
  var ltDraw = getLockedTarget();
  if (ltDraw) {
    var lrx = Math.max(30, ltDraw.radius * 1.85), lry = lrx * 0.42, lfy = ltDraw.y + (ltDraw.isBoss ? 24 : 16);
    ctx.save();
    ctx.translate(ltDraw.x, lfy);
    ctx.strokeStyle = "#ff2e2e"; ctx.lineWidth = 3.0; ctx.shadowColor = "#ff3b3b"; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.ellipse(0, 0, lrx, lry, 0, 0, Math.PI * 2); ctx.stroke();
    // 4 rotating gold-red lock chevrons
    for (var ci = 0; ci < 4; ci++) {
      var ca = G.time * 2.8 + ci * (Math.PI / 2);
      var cx1 = Math.cos(ca) * (lrx + 7), cy1 = Math.sin(ca) * (lry + 3);
      var cx2 = Math.cos(ca) * (lrx - 5), cy2 = Math.sin(ca) * (lry - 2);
      ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(cx1, cy1); ctx.lineTo(cx2, cy2); ctx.stroke();
    }
    ctx.restore();
  }

  // 9. Depth-Sorted Entities (Player + All Enemies + Bosses in true Y painter order!)
  var ents = [{ kind: "player", y: G.player.y, obj: G.player }];
  for (var ei3 = 0; ei3 < G.floor.enemies.length; ei3++) {
    var e = G.floor.enemies[ei3];
    if (e.x < ox - 160 || e.x > ox + vw + 160 || e.y < oy - 160 || e.y > oy + vh + 160) continue;
    ents.push({ kind: e.isBoss ? "boss" : "mob", y: e.y, obj: e });
  }
  if (G.floor.vplayers) {
    for (var vi3 = 0; vi3 < G.floor.vplayers.length; vi3++) {
      var vp3 = G.floor.vplayers[vi3];
      if (vp3.hp <= 0 || vp3.x < ox - 160 || vp3.x > ox + vw + 160 || vp3.y < oy - 160 || vp3.y > oy + vh + 160) continue;
      ents.push({ kind: "vplayer", y: vp3.y, obj: vp3 });
    }
  }
  if (G.summons) {
    for (var si3 = 0; si3 < G.summons.length; si3++) {
      var su3 = G.summons[si3];
      if (su3.hp > 0) ents.push({ kind: "summon", y: su3.y, obj: su3 });
    }
  }
  // v1.82c: guards were nested inside the summons loop, so with 0 summons (non-mage) they were never drawn on hunting maps / sieges
  if (G.guards) { for (var gui = 0; gui < G.guards.length; gui++) if (G.guards[gui].hp > 0 && isFinite(G.guards[gui].x) && isFinite(G.guards[gui].y)) ents.push({ kind: "guard", y: G.guards[gui].y, obj: G.guards[gui] }); }
  if (G.siege && G.siege.mode === "defense" && G.siege.defenseTower && G.siege.defenseTower.hp > 0) {
    ents.push({ kind: "defense_tower", y: G.siege.defenseTower.y, obj: G.siege.defenseTower });
  }
  ents.sort(function(a, b) { return a.y - b.y; });

  for (var di2 = 0; di2 < ents.length; di2++) {
    var item = ents[di2];
    if (item.kind === "player") {
      drawHeroSprite(ctx, item.obj, item.obj.x, item.obj.y);
    } else if (item.kind === "vplayer") {
      drawVirtualPlayer(ctx, item.obj);
    } else if (item.kind === "summon") {
      drawSummon(ctx, item.obj);
    } else if (item.kind === "guard") {
      drawGuard(ctx, item.obj);
    } else if (item.kind === "boss") {
      drawBossSprite(ctx, item.obj);
    } else if (item.obj && item.obj.isSiegeObj) {
      drawSiegeStructure(ctx, item.obj);
    } else {
      var mob = item.obj;
      drawMonsterSprite(ctx, mob);
      if (mob.stun > 0) {
        ctx.strokeStyle = "#ffe866"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(mob.x, mob.y - 58, 7, 0, Math.PI * 2); ctx.stroke();
      }
      {
        var bw = 50, barY = mob.y - 76;
        ctx.fillStyle = "rgba(0,0,0,0.82)"; ctx.fillRect(mob.x - bw / 2 - 1, barY - 1, bw + 2, 6);
        ctx.strokeStyle = "#8a6a32"; ctx.lineWidth = 1; ctx.strokeRect(mob.x - bw / 2 - 1, barY - 1, bw + 2, 6);
        ctx.fillStyle = mob.tier === "rare" ? "#ffce42" : (mob.tier === "magic" ? "#5cb2ff" : "#e03a32");
        ctx.fillRect(mob.x - bw / 2, barY, bw * Math.max(0, mob.hp / mob.maxHp), 4);
        ctx.font = "bold 11.5px sans-serif"; ctx.textAlign = "center";
        ctx.fillStyle = mob.tier === "rare" ? "#ffe055" : (mob.tier === "magic" ? "#9ad0ff" : "#ffd9cf");
        ctx.strokeStyle = "#000"; ctx.lineWidth = 3;
        ctx.strokeText(mob.name, mob.x, barY - 4);
        ctx.fillText(mob.name, mob.x, barY - 4);
      }
    }
  }

  // 10. Projectiles (Glowing Elven Arrows & Arcane Bolts!)
  for (var pri3 = 0; pri3 < G.projectiles.length; pri3++) {
    var prj = G.projectiles[pri3];
    ctx.save(); ctx.fillStyle = prj.color; ctx.shadowColor = prj.color; ctx.shadowBlur = 12;
    if (prj.swordWave) {
      var swA = Math.atan2(prj.vy, prj.vx);
      ctx.save();
      ctx.translate(prj.x, prj.y);
      ctx.rotate(swA);
      ctx.shadowColor = "#7dd3fc"; ctx.shadowBlur = 22;
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-10, 0, 28, -1.05, 1.05); ctx.stroke();
      ctx.strokeStyle = "#bae6fd"; ctx.lineWidth = 13; ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.arc(-14, 0, 30, -1.15, 1.15); ctx.stroke();
      ctx.restore();
    } else if (prj.arrow) {
      ctx.translate(prj.x, prj.y); ctx.rotate(Math.atan2(prj.vy, prj.vx));
      var ag = ctx.createLinearGradient(-42, 0, 14, 0);
      ag.addColorStop(0, "rgba(255,255,255,0)"); ag.addColorStop(0.65, prj.color); ag.addColorStop(1, "#ffffff");
      ctx.fillStyle = ag; ctx.fillRect(-42, -2.4, 56, 4.8);
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(6, -5); ctx.lineTo(8, 0); ctx.lineTo(6, 5); ctx.closePath(); ctx.fill();
    } else if (prj.arcane) {
      var og = ctx.createRadialGradient(prj.x, prj.y, 1, prj.x, prj.y, prj.r * 1.8);
      og.addColorStop(0, "#ffffff"); og.addColorStop(0.45, prj.color); og.addColorStop(1, "rgba(90,180,255,0)");
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(prj.x, prj.y, prj.r * 1.8, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(prj.x, prj.y, prj.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 11. Slash Arcs, Rings, Lightning Bolts, Level Pillars
  for (var efi2 = 0; efi2 < G.effects.length; efi2++) {
    var ef2 = G.effects[efi2], alpha = Math.max(0, ef2.life / ef2.maxLife);
    ctx.save(); ctx.globalAlpha = alpha;
    if (ef2.type === "blade_sweep") {
      var pProg = 1 - alpha;
      var dir = ef2.flip ? -1 : 1;
      var sweepSpan = ef2.rainbow ? 2.85 : 2.55;
      var startA = ef2.angle - dir * (sweepSpan * 0.52);
      var headA = startA + dir * sweepSpan * Math.min(1, pProg * 1.48);
      var tailA = startA + dir * sweepSpan * Math.max(0, (pProg - 0.16) * 1.12);
      var a0 = Math.min(tailA, headA), a1 = Math.max(tailA, headA);
      var rOut = ef2.radius, rIn = ef2.radius * 0.38;
      ctx.translate(ef2.x, ef2.y);
      ctx.scale(1, 0.72);
      if (ef2.rainbow) {
        var rBase = (G.time * 240) % 360;
        ctx.shadowColor = "hsl(" + rBase + ", 100%, 62%)"; ctx.shadowBlur = 28;
        var bands = 5;
        for (var bi = 0; bi < bands; bi++) {
          var b0 = rIn + (rOut - rIn) * (bi / bands);
          var b1 = rIn + (rOut - rIn) * ((bi + 1) / bands) + 1.5;
          ctx.fillStyle = "hsl(" + ((rBase + bi * 58) % 360) + ", 100%, " + (58 + bi * 6) + "%)";
          ctx.beginPath();
          ctx.arc(0, 0, b1, a0, a1);
          ctx.arc(0, 0, b0, a1, a0, true);
          ctx.closePath(); ctx.fill();
        }
      } else {
        ctx.shadowColor = ef2.color; ctx.shadowBlur = 24;
        var bg3 = ctx.createRadialGradient(0, 0, rIn, 0, 0, rOut);
        bg3.addColorStop(0, "rgba(255,255,255,0)");
        bg3.addColorStop(0.50, ef2.color);
        bg3.addColorStop(0.86, "#fff4d4");
        bg3.addColorStop(1, "#ffffff");
        ctx.fillStyle = bg3;
        ctx.beginPath();
        ctx.arc(0, 0, rOut, a0, a1);
        ctx.arc(0, 0, rIn, a1, a0, true);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4.6 * alpha; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(Math.cos(headA) * rIn, Math.sin(headA) * rIn);
      ctx.lineTo(Math.cos(headA) * (rOut + 10), Math.sin(headA) * (rOut + 10));
      ctx.stroke();
    } else if (ef2.type === "spear_beam") {
      ctx.save();
      ctx.strokeStyle = ef2.color || "#38bdf8"; ctx.lineWidth = 12 * alpha; ctx.lineCap = "round";
      ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.moveTo(ef2.x1, ef2.y1); ctx.lineTo(ef2.x2, ef2.y2); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4.5 * alpha;
      ctx.beginPath(); ctx.moveTo(ef2.x1, ef2.y1); ctx.lineTo(ef2.x2, ef2.y2); ctx.stroke();
      ctx.restore();
    } else if (ef2.type === "gaze_beam") {
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "#9333ea"; ctx.lineWidth = 16 * alpha;
      ctx.shadowColor = "#a855f7"; ctx.shadowBlur = 26;
      ctx.beginPath(); ctx.moveTo(ef2.x1, ef2.y1); ctx.lineTo(ef2.x2, ef2.y2); ctx.stroke();
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 8.5 * alpha;
      ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.moveTo(ef2.x1, ef2.y1); ctx.lineTo(ef2.x2, ef2.y2); ctx.stroke();
      ctx.strokeStyle = "#f0f9ff"; ctx.lineWidth = 3.2 * alpha;
      ctx.beginPath(); ctx.moveTo(ef2.x1, ef2.y1); ctx.lineTo(ef2.x2, ef2.y2); ctx.stroke();
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath(); ctx.arc(ef2.x1, ef2.y1, 9 * alpha, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c084fc";
      ctx.beginPath(); ctx.arc(ef2.x2, ef2.y2, 13 * alpha, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (ef2.type === "dark_slash") {
      ctx.save();
      var dp = 1 - alpha;
      var dDir = ef2.flip ? -1 : 1;
      var dSpan = 2.65;
      var dStart = ef2.angle - dDir * (dSpan * 0.52);
      var dHead = dStart + dDir * dSpan * Math.min(1, dp * 1.5);
      var dTail = dStart + dDir * dSpan * Math.max(0, (dp - 0.16) * 1.12);
      var da0 = Math.min(dTail, dHead), da1 = Math.max(dTail, dHead);
      var drOut = ef2.radius || 96, drIn = drOut * 0.36;
      ctx.translate(ef2.x, ef2.y);
      ctx.scale(1, 0.72);
      ctx.shadowColor = "#7e22ce"; ctx.shadowBlur = 24;
      var dbg = ctx.createRadialGradient(0, 0, drIn, 0, 0, drOut);
      dbg.addColorStop(0, "rgba(0,0,0,0)");
      dbg.addColorStop(0.45, "rgba(10, 2, 22, 0.94)");
      dbg.addColorStop(0.78, "rgba(88, 28, 135, 0.92)");
      dbg.addColorStop(0.94, "#e11d48");
      dbg.addColorStop(1, "#f0abfc");
      ctx.fillStyle = dbg;
      ctx.beginPath();
      ctx.arc(0, 0, drOut, da0, da1);
      ctx.arc(0, 0, drIn, da1, da0, true);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#f0abfc"; ctx.lineWidth = 3.6 * alpha; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(Math.cos(dHead) * drIn, Math.sin(dHead) * drIn);
      ctx.lineTo(Math.cos(dHead) * (drOut + 8), Math.sin(dHead) * (drOut + 8));
      ctx.stroke();
      ctx.restore();
    } else if (ef2.type === "muzzle_ring") {
      // Directional bowstring / staff release shockwave ellipse + air streaks!
      var mp2 = 1 - alpha;
      ctx.translate(ef2.x, ef2.y); ctx.rotate(ef2.angle);
      ctx.strokeStyle = ef2.color; ctx.lineWidth = 3.2 * alpha; ctx.shadowColor = ef2.color; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.ellipse(mp2 * 14, 0, 5 + mp2 * 10, 14 + mp2 * 22, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2 * alpha;
      ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(18 + mp2 * 18, -14); ctx.moveTo(-4, 8); ctx.lineTo(18 + mp2 * 18, 14); ctx.stroke();
    } else if (ef2.type === "hit_spark") {
      // Crisp X-cross metallic/arrow impact star!
      var hs = ef2.size * (0.7 + (1 - alpha) * 0.6);
      ctx.translate(ef2.x, ef2.y); ctx.rotate(ef2.angle);
      ctx.strokeStyle = ef2.color; ctx.lineWidth = 3.2 * alpha; ctx.shadowColor = ef2.color; ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(-hs, 0); ctx.lineTo(hs, 0);
      ctx.moveTo(0, -hs * 0.72); ctx.lineTo(0, hs * 0.72);
      ctx.moveTo(-hs * 0.6, -hs * 0.6); ctx.lineTo(hs * 0.6, hs * 0.6);
      ctx.moveTo(-hs * 0.6, hs * 0.6); ctx.lineTo(hs * 0.6, -hs * 0.6);
      ctx.stroke();
    } else if (ef2.type === "slash") {
      var sr = ef2.radius * 0.88, sa0 = ef2.angle - 1.15, sa1 = ef2.angle + 1.15;
      ctx.shadowColor = ef2.color; ctx.shadowBlur = 16;
      var slg = ctx.createRadialGradient(ef2.x, ef2.y, sr * 0.52, ef2.x, ef2.y, sr);
      slg.addColorStop(0, "rgba(255,255,255,0)"); slg.addColorStop(0.72, ef2.color); slg.addColorStop(1, "#fff8e6");
      ctx.fillStyle = slg; ctx.beginPath(); ctx.arc(ef2.x, ef2.y, sr, sa0, sa1);
      ctx.quadraticCurveTo(ef2.x + Math.cos(ef2.angle) * sr * 0.45, ef2.y + Math.sin(ef2.angle) * sr * 0.45, ef2.x + Math.cos(sa0) * sr, ef2.y + Math.sin(sa0) * sr);
      ctx.closePath(); ctx.fill();
    } else if (ef2.type === "ring") {
      var curR = ef2.r + (ef2.maxR - ef2.r) * (1 - alpha);
      ctx.strokeStyle = ef2.color; ctx.lineWidth = 6 * alpha;
      ctx.beginPath(); ctx.arc(ef2.x, ef2.y, curR, 0, Math.PI * 2); ctx.stroke();
    } else if (ef2.type === "bolt" && ef2.pts.length >= 2) {
      ctx.strokeStyle = ef2.color; ctx.lineWidth = 3.5; ctx.shadowColor = ef2.color; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(ef2.pts[0].x, ef2.pts[0].y);
      for (var bi = 1; bi < ef2.pts.length; bi++) {
        ctx.lineTo((ef2.pts[bi - 1].x + ef2.pts[bi].x) / 2 + rand(-12, 12), (ef2.pts[bi - 1].y + ef2.pts[bi].y) / 2 + rand(-12, 12));
        ctx.lineTo(ef2.pts[bi].x, ef2.pts[bi].y);
      }
      ctx.stroke();
    } else if (ef2.type === "pillar") {
      var pg2 = ctx.createLinearGradient(ef2.x, ef2.y, ef2.x, ef2.y - 260);
      pg2.addColorStop(0, ef2.color); pg2.addColorStop(1, "rgba(255,220,90,0)");
      ctx.fillStyle = pg2; ctx.fillRect(ef2.x - 24, ef2.y - 260, 48, 260);
    } else if (ef2.type === "flame_pillar") {
      var fh = 175 * (0.65 + 0.35 * alpha), fw = 38 * (0.55 + 0.45 * alpha);
      var fg = ctx.createLinearGradient(ef2.x, ef2.y + 12, ef2.x, ef2.y - fh);
      fg.addColorStop(0, "rgba(255, 248, 190, 0.96)");
      fg.addColorStop(0.28, "rgba(255, 130, 28, 0.92)");
      fg.addColorStop(0.68, "rgba(235, 38, 18, 0.72)");
      fg.addColorStop(1, "rgba(180, 12, 8, 0)");
      ctx.shadowColor = "#ff4e14"; ctx.shadowBlur = 24;
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(ef2.x - fw, ef2.y + 10);
      ctx.quadraticCurveTo(ef2.x - fw * 1.15, ef2.y - fh * 0.45, ef2.x, ef2.y - fh);
      ctx.quadraticCurveTo(ef2.x + fw * 1.15, ef2.y - fh * 0.45, ef2.x + fw, ef2.y + 10);
      ctx.closePath(); ctx.fill();
      var ic = ctx.createLinearGradient(ef2.x, ef2.y + 8, ef2.x, ef2.y - fh * 0.72);
      ic.addColorStop(0, "#ffffff"); ic.addColorStop(0.45, "#ffe666"); ic.addColorStop(1, "rgba(255,120,20,0)");
      ctx.fillStyle = ic;
      ctx.beginPath();
      ctx.moveTo(ef2.x - fw * 0.45, ef2.y + 8);
      ctx.quadraticCurveTo(ef2.x, ef2.y - fh * 0.75, ef2.x + fw * 0.45, ef2.y + 8);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#ff9233"; ctx.lineWidth = 3.5 * alpha;
      ctx.beginPath(); ctx.ellipse(ef2.x, ef2.y + 10, 44 * (1.2 - alpha * 0.35), 17 * (1.2 - alpha * 0.35), 0, 0, Math.PI * 2); ctx.stroke();
    } else if (ef2.type === "tp_circle") {
      var tpP = 1 - alpha;
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha * 1.3);
      ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 22;
      ctx.strokeStyle = "#7dd3fc"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(ef2.x, ef2.y + 8, 30 + tpP * 46, (30 + tpP * 46) * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#e0f7ff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(ef2.x, ef2.y + 8, 18 + tpP * 30, (18 + tpP * 30) * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      for (var tpi = 0; tpi < 8; tpi++) {
        var tpa = -G.time * 5 + tpi * Math.PI / 4;
        var tpr = 30 + tpP * 46;
        ctx.fillStyle = tpi % 2 ? "#bae6fd" : "#38bdf8";
        ctx.beginPath(); ctx.arc(ef2.x + Math.cos(tpa) * tpr, ef2.y + 8 + Math.sin(tpa) * tpr * 0.42, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      var tpg = ctx.createLinearGradient(ef2.x, ef2.y + 8, ef2.x, ef2.y - 230);
      tpg.addColorStop(0, "rgba(186, 230, 253, 0.85)"); tpg.addColorStop(0.5, "rgba(56, 189, 248, 0.45)"); tpg.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = tpg;
      ctx.beginPath();
      ctx.moveTo(ef2.x - 26 * alpha, ef2.y + 8); ctx.lineTo(ef2.x - 14 * alpha, ef2.y - 230);
      ctx.lineTo(ef2.x + 14 * alpha, ef2.y - 230); ctx.lineTo(ef2.x + 26 * alpha, ef2.y + 8);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (ef2.type === "summon_circle") {
      var sr = 42 * (0.7 + 0.35 * (1 - alpha));
      ctx.strokeStyle = "#8ca8ff"; ctx.lineWidth = 3 * alpha;
      ctx.shadowColor = "#9c6bff"; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.ellipse(ef2.x, ef2.y + 10, sr, sr * 0.44, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#6df0ff"; ctx.lineWidth = 1.8 * alpha;
      ctx.beginPath(); ctx.ellipse(ef2.x, ef2.y + 10, sr * 0.65, sr * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
      // Rotating arcane hexagram ticks
      for (var sri = 0; sri < 6; sri++) {
        var sa = G.time * 4 + sri * (Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(ef2.x + Math.cos(sa) * sr * 0.65, ef2.y + 10 + Math.sin(sa) * sr * 0.28);
        ctx.lineTo(ef2.x + Math.cos(sa) * sr, ef2.y + 10 + Math.sin(sa) * sr * 0.44);
        ctx.stroke();
      }
    } else if (ef2.type === "holy_pillar") {
      var hh = 210, hw = 28 * (0.5 + 0.5 * alpha);
      var hg2 = ctx.createLinearGradient(ef2.x, ef2.y + 12, ef2.x, ef2.y - hh);
      hg2.addColorStop(0, "rgba(255, 252, 220, 0.96)");
      hg2.addColorStop(0.45, "rgba(255, 218, 92, 0.78)");
      hg2.addColorStop(1, "rgba(255, 220, 110, 0)");
      ctx.shadowColor = "#ffe26a"; ctx.shadowBlur = 20;
      ctx.fillStyle = hg2;
      ctx.fillRect(ef2.x - hw, ef2.y - hh, hw * 2, hh + 10);
      ctx.strokeStyle = "#fff8cc"; ctx.lineWidth = 3 * alpha;
      ctx.beginPath(); ctx.moveTo(ef2.x - 24, ef2.y - 34); ctx.lineTo(ef2.x + 24, ef2.y - 34); ctx.moveTo(ef2.x, ef2.y - 62); ctx.lineTo(ef2.x, ef2.y - 8); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(ef2.x, ef2.y + 10, 40 * (1.15 - alpha * 0.3), 15 * (1.15 - alpha * 0.3), 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // 12. Combat Particles & Floating Damage
  for (var pai2 = 0; pai2 < G.particles.length; pai2++) {
    var pt2 = G.particles[pai2]; ctx.globalAlpha = Math.max(0, pt2.life / pt2.maxLife);
    ctx.fillStyle = pt2.color; ctx.beginPath(); ctx.arc(pt2.x, pt2.y, pt2.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.textAlign = "center";
  for (var fli2 = 0; fli2 < G.floats.length; fli2++) {
    var fl2 = G.floats[fli2]; ctx.globalAlpha = Math.max(0, fl2.life / fl2.maxLife);
    ctx.font = "900 " + fl2.size + "px sans-serif"; ctx.strokeStyle = "#000"; ctx.lineWidth = 3;
    ctx.strokeText(fl2.text, fl2.x, fl2.y); ctx.fillStyle = fl2.color; ctx.fillText(fl2.text, fl2.x, fl2.y);
  }
  ctx.globalAlpha = 1; ctx.restore();

  // 13. Floating Dungeon Ambient Embers + Gothic Vignette
  for (var ai = 0; ai < G.ambientDust.length; ai++) {
    var d = G.ambientDust[ai];
    var ax = ((d.x * vw + G.time * d.vx) % vw + vw) % vw;
    var ay = ((d.y * vh + G.time * d.vy) % vh + vh) % vh;
    ctx.fillStyle = d.gold ? "rgba(255,175,75," + (0.22 + Math.sin(G.time * 2.5 + d.ph) * 0.14) + ")" : "rgba(180,195,230,0.14)";
    ctx.beginPath(); ctx.arc(ax, ay, d.r, 0, Math.PI * 2); ctx.fill();
  }
  var vig = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.36, vw / 2, vh / 2, Math.max(vw, vh) * 0.76);
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(4,3,6,0.34)");
  ctx.fillStyle = vig; ctx.fillRect(0, 0, vw, vh);

  renderMinimap();
}

function renderMinimap() {
  var w = mmCanvas.width, h = mmCanvas.height;
  mmCtx.fillStyle = "#060509"; mmCtx.fillRect(0, 0, w, h);
  if (!G.floor || !G.player) return;
  var sx = w / MAP_W, sy = h / MAP_H;
  for (var y = 0; y < MAP_H; y++) {
    for (var x = 0; x < MAP_W; x++) {
      if (!G.floor.explored[y][x]) continue;
      mmCtx.fillStyle = G.floor.grid[y][x] === 0 ? "#453c4f" : "#1c1824";
      mmCtx.fillRect(x * sx, y * sy, sx + 0.4, sy + 0.4);
    }
  }
  for (var mei = 0; mei < G.floor.enemies.length; mei++) {
    var me = G.floor.enemies[mei];
    if (me.hp <= 0 || me.isBoss) continue;
    var mtx = Math.floor(me.x / TILE), mty = Math.floor(me.y / TILE);
    if (mty >= 0 && mty < MAP_H && mtx >= 0 && mtx < MAP_W && G.floor.explored[mty][mtx]) {
      mmCtx.fillStyle = "rgba(255, 85, 75, 0.72)";
      mmCtx.fillRect((me.x / TILE) * sx - 1, (me.y / TILE) * sy - 1, 2, 2);
    }
  }
  if (G.floor.vplayers) {
    for (var mvi = 0; mvi < G.floor.vplayers.length; mvi++) {
      var mvp = G.floor.vplayers[mvi];
      if (mvp.hp <= 0) continue;
      mmCtx.fillStyle = mvp.hostile ? "#ff3355" : "#4de2ff";
      mmCtx.beginPath(); mmCtx.arc((mvp.x / TILE) * sx, (mvp.y / TILE) * sy, 2.5, 0, Math.PI * 2); mmCtx.fill();
    }
  }
  if (G.floor.bossRoom) {
    mmCtx.fillStyle = "#ff4444";
    mmCtx.beginPath(); mmCtx.arc(G.floor.bossRoom.cx * sx, G.floor.bossRoom.cy * sy, 3.4, 0, Math.PI * 2); mmCtx.fill();
  }
  if (G.floor.portal) {
    mmCtx.fillStyle = "#5cd8ff";
    mmCtx.beginPath(); mmCtx.arc((G.floor.portal.x / TILE) * sx, (G.floor.portal.y / TILE) * sy, 3.5, 0, Math.PI * 2); mmCtx.fill();
  }
  if (G.summons) {
    for (var msi = 0; msi < G.summons.length; msi++) {
      var msu = G.summons[msi];
      if (msu.hp <= 0) continue;
      mmCtx.fillStyle = "#4dffe8";
      mmCtx.beginPath(); mmCtx.arc((msu.x / TILE) * sx, (msu.y / TILE) * sy, 2.3, 0, Math.PI * 2); mmCtx.fill();
    }
  }
  mmCtx.fillStyle = "#ffe680";
  mmCtx.beginPath(); mmCtx.arc((G.player.x / TILE) * sx, (G.player.y / TILE) * sy, 3.2, 0, Math.PI * 2); mmCtx.fill();
}


/* ========== v1.82c: 🏰 城堡內殿 (CASTLE INNER HALL) — Castle Lord safe-zone throne room ========== */
var INNER_HALL_TAX_CD = 600; // seconds between tax collections
var INNER_HALL_SALUTES = ["「恭迎城主駕臨！」", "「誓死效忠城主！」", "「內殿戒備森嚴！」"];
function ownedCastleGuardKeys(p) {
  var c = (p && p.conqueredCastles) || {};
  var out = [];
  if (c.orc_siege) out.push("orc");
  if (c.giran_siege) out.push("giran");
  if (c.heine_siege) out.push("heine");
  if (!out.length && p && p.castleLordTitle) out.push("orc");
  return out;
}
function innerHallHonorGuardKey(p) {
  var own = ownedCastleGuardKeys(p);
  if (p && p.activeGuardType && own.indexOf(p.activeGuardType) >= 0) return p.activeGuardType;
  return own[0] || "orc";
}
function enterInnerHall() {
  if (typeof closeModalsForTransition === "function") closeModalsForTransition(); // v1.82c
  var p = G.player;
  if (!p) return;
  if (!isCastleLordPlayer(p)) { showToast("🔒 需先攻下城堡成為【城主】才能進入【🏰 城堡內殿】！"); return; }
  G.hitstop = 0;
  if (typeof resetInputState === "function") resetInputState();
  if (typeof closeAllModals === "function") closeAllModals();
  G.mode = "play";
  G.inVillage = true;
  G.inInnerHall = true;
  G.siege = null;
  G.autoHunt = false;
  G.targetId = null;
  p.pendingAttack = null;
  G.projectiles = []; G.effects = []; G.particles = []; G.loots = []; G.delayedShots = [];
  var _sb = document.getElementById("siegeBarWrap"); if (_sb) _sb.style.display = "none";
  var _tb = document.getElementById("targetBarWrap"); if (_tb) _tb.style.display = "none";
  p.x = 620; p.y = 470; p.vx = 0; p.vy = 0;
  G.camX = 620; G.camY = 470;
  G.innerHallNpcs = [
    { id: "butler",  x: 395, y: 262, icon: "🎩", name: "內殿管家", sub: "休憩 / 稅收 / 補給", col: "#fde68a" },
    { id: "steward", x: 845, y: 262, icon: "⚔️", name: "城堡總管", sub: "領取守衛 / 率領出征", col: "#93c5fd" }
  ];
  G.innerHallSaluteT = 0.8;
  G.innerHallSalutes = [];
  spawnInnerHallAllies();
  if (G.summons) {
    for (var si = 0; si < G.summons.length; si++) { G.summons[si].x = p.x + (si - 1) * 38; G.summons[si].y = p.y + 34; }
  }
  ensureGuardsNearPlayer(true);
  var flLbl = document.getElementById("floorLabel");
  if (flLbl) flLbl.textContent = "🏰 城堡內殿（城主安全區）";
  AudioEngine.sfx("levelup");
  if (AudioEngine.setBossMode) AudioEngine.setBossMode(false);
  showToast("🏰 歡迎城主回到【城堡內殿】！管家與總管已在王座前恭候。");
  syncInnerHallBtn();
}

function musterInnerHallGuards(guardKey) {
  var p = G.player;
  if (!p || !isCastleLordPlayer(p)) return 0;
  var own = ownedCastleGuardKeys(p);
  if (!guardKey || own.indexOf(guardKey) < 0) guardKey = innerHallHonorGuardKey(p);
  if (!G.guards) G.guards = [];
  for (var d = G.guards.length - 1; d >= 0; d--) {
    if (G.guards[d].hp <= 0 || G.guards[d].guardKey === "royal_guard" || G.guards[d].guardKey !== guardKey) G.guards.splice(d, 1);
  }
  p.activeGuardType = guardKey;
  var cap = getMaxCastleGuards(p);
  while (aliveCastleGuards().length < cap) {
    var idx = aliveCastleGuards().length;
    var ng = makeCastleGuard(p, guardKey, idx);
    G.guards.push(ng);
    G.effects.push({ type: "ring", x: ng.x, y: ng.y, r: 10, maxR: 52, color: ng.color, life: 0.4, maxLife: 0.4 });
  }
  regroupCastleGuards();
  var n = aliveCastleGuards().length;
  AudioEngine.sfx("levelup");
  showToast("🛡️ 已領取【" + CASTLE_GUARDS[guardKey].name + "】" + n + "/" + cap + " 位（魅力 " + (p.attrs.cha || 0) + " 上限）！");
  if (typeof renderGuardBar === "function") renderGuardBar();
  syncCastleGuardBtn();
  saveGame();
  return n;
}

function innerHallSortie(dest) {
  var p = G.player;
  if (!p) return;
  if (aliveCastleGuards().length === 0) musterInnerHallGuards(p._stewardPick || innerHallHonorGuardKey(p));
  // v1.82c: close the Steward/Butler modal BEFORE teleporting (it used to stay stuck open)
  if (typeof closeModalsForTransition === "function") closeModalsForTransition(); else closeAllModals();
  G.mode = "play";
  G.inInnerHall = false;
  if (typeof resetInputState === "function") resetInputState();
  var _cpS = document.getElementById("contextPrompt");
  if (_cpS) { _cpS.style.display = "none"; _cpS._innerHallNpc = null; }
  if (dest === "village") enterVillage();
  else enterMap(dest || "gludio");
  G.mode = "play";
  if (typeof closeAllModals === "function") closeAllModals();
  ensureGuardsNearPlayer(true);
  var n = aliveCastleGuards().length;
  showToast("⚔️ 城主率領 " + n + " 位城堡守衛出征！");
}

function innerHallTaxRemaining(p) {
  if (!p || !p.castleTaxReadyAt) return 0;
  return Math.max(0, (p.castleTaxReadyAt - Date.now()) / 1000);
}
function claimInnerHallTax() {
  var p = G.player;
  var rem = innerHallTaxRemaining(p);
  if (rem > 0) { showToast("⏳ 城池稅收尚未入庫，請 " + Math.ceil(rem) + " 秒後再領取。"); AudioEngine.sfx("hit"); return; }
  var own = Math.max(1, ownedCastleGuardKeys(p).length);
  var gold = Math.round((15000 + Math.floor(Math.random() * 15001)) * (1 + (own - 1) * 0.25));
  p.gold += gold;
  p.castleTaxReadyAt = Date.now() + INNER_HALL_TAX_CD * 1000;
  AudioEngine.sfx("coin");
  showToast("💰 領取城池稅收：+" + gold.toLocaleString() + " 天幣！（" + Math.round(INNER_HALL_TAX_CD / 60) + " 分鐘後可再領）");
  syncHudNow(); saveGame();
  if (typeof renderInnerHallButlerModal === "function") renderInnerHallButlerModal();
}

function closeInnerHallModal() {
  closeAllModals();
  ["innerHallStewardModal", "innerHallButlerModal", "innerHallModal"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) { el.classList.remove("open"); el.style.display = ""; }
  });
  G.mode = "play";
  if (typeof resetInputState === "function") resetInputState();
}
function _ihModal(id, title) {
  var m = document.getElementById(id);
  if (!m) {
    m = document.createElement("div");
    m.id = id;
    m.className = "lw-modal ih-modal";
    var card = mkEl("div", "lw-modal-card ih-card");
    var hdr = mkEl("div", "modal-hdr");
    hdr.appendChild(mkEl("h2", "ih-title", title));
    var x = mkEl("button", "modal-close", "✕");
    x.type = "button";
    x.onclick = function(ev) { if (ev) { ev.preventDefault(); ev.stopPropagation(); } closeInnerHallModal(); };
    // v1.82c: tapping the dark backdrop also closes the Steward / Butler modal
    m.addEventListener("click", function(ev) { if (ev.target === m) closeInnerHallModal(); });
    hdr.appendChild(x);
    card.appendChild(hdr);
    var body = mkEl("div", "ih-body");
    body.id = id + "Body";
    card.appendChild(body);
    m.appendChild(card);
    var host = document.getElementById("hudLayer") ? document.getElementById("hudLayer").parentNode : document.getElementById("sa-root");
    host.appendChild(m);
  }
  return document.getElementById(id + "Body");
}
function _ihBtn(label, sub, fn, cls) {
  var b = mkEl("button", "ih-btn" + (cls ? " " + cls : ""));
  b.type = "button";
  b.appendChild(mkEl("div", "ih-btn-lbl", label));
  if (sub) b.appendChild(mkEl("div", "ih-btn-sub", sub));
  b.onclick = function(ev) { ev.preventDefault(); ev.stopPropagation(); fn(); };
  return b;
}
function renderInnerHallButlerModal() {
  var p = G.player;
  var body = _ihModal("innerHallButlerModal", "🎩 內殿管家");
  clearEl(body);
  body.appendChild(mkEl("div", "modal-note", "「恭迎城主大人回到內殿，有何吩咐？」"));
  body.appendChild(_ihBtn("🛋️ 免費皇室休憩", "瞬間補滿 HP / MP", function() {
    p.hp = p.maxHp; p.mp = p.maxMp;
    AudioEngine.sfx("levelup");
    showToast("🛋️ 皇室休憩：HP / MP 已完全恢復！");
    syncHudNow();
  }));
  var rem = innerHallTaxRemaining(p);
  var tb = _ihBtn("💰 領取城池稅收", rem > 0 ? ("冷卻中：" + Math.ceil(rem) + " 秒") : "每次 15,000～30,000 天幣（佔領越多城堡越多）", function() { claimInnerHallTax(); });
  tb.id = "btnInnerHallTax";
  if (rem > 0) tb.classList.add("cooling");
  body.appendChild(tb);
  body.appendChild(_ihBtn("🧪 領取城主補給", "紅色藥水 +15、瞬間移動卷軸 +10", function() {
    p.potions = (p.potions || 0) + 15;
    p.teleportScrolls = (p.teleportScrolls || 0) + 10;
    AudioEngine.sfx("coin");
    showToast("🧪 城主補給：紅色藥水 +15、瞬間移動卷軸 +10！");
    syncHudNow(); saveGame();
  }));
}
function openInnerHallButler() { renderInnerHallButlerModal(); openModal("innerHallButlerModal"); }

function renderInnerHallStewardModal() {
  var p = G.player;
  var body = _ihModal("innerHallStewardModal", "⚔️ 城堡總管");
  clearEl(body);
  var own = ownedCastleGuardKeys(p);
  if (!p._stewardPick || own.indexOf(p._stewardPick) < 0) p._stewardPick = innerHallHonorGuardKey(p);
  var cap = getMaxCastleGuards(p);
  body.appendChild(mkEl("div", "modal-note", "「城主大人，請挑選出征的守衛兵種。」目前魅力 " + (p.attrs.cha || 0) + " → 可率領 " + cap + " 位城堡守衛（魅力 16/22/28 可提升至 4/5/6 位）"));
  body.appendChild(mkEl("div", "ih-sec", "🛡️ 選擇守衛兵種"));
  var row = mkEl("div", "ih-guard-row");
  for (var i = 0; i < own.length; i++) {
    (function(gk) {
      var gd = CASTLE_GUARDS[gk];
      var b = mkEl("button", "ih-guard-pick " + gk + (p._stewardPick === gk ? " active" : ""), gd.icon + " " + gd.name);
      b.type = "button";
      b.onclick = function() { p._stewardPick = gk; renderInnerHallStewardModal(); AudioEngine.sfx("coin"); };
      row.appendChild(b);
    })(own[i]);
  }
  body.appendChild(row);
  var cur = aliveCastleGuards().length;
  var mb = _ihBtn("🛡️ 領取城堡守衛出征打怪", "一鍵領滿 " + cap + " 位【" + CASTLE_GUARDS[p._stewardPick].name + "】跟隨（目前 " + cur + " 位）", function() {
    musterInnerHallGuards(p._stewardPick);
    renderInnerHallStewardModal();
  });
  mb.id = "btnStewardMuster";
  body.appendChild(mb);
  body.appendChild(mkEl("div", "ih-sec", "⚔️ 率領守衛出征（快速傳送打怪）"));
  var drow = mkEl("div", "ih-dest-row");
  var dests = [["gludio", "🗺️ 古魯丁地監"], ["elven_forest", "🌲 妖精森林"], ["dragon_valley", "🐉 龍之谷"], ["village", "🏰 銀騎士村莊"]];
  for (var di = 0; di < dests.length; di++) {
    (function(d) {
      var b = mkEl("button", "ih-dest-btn", d[1]);
      b.type = "button";
      b.id = "btnSortie_" + d[0];
      b.onclick = function() { innerHallSortie(d[0]); };
      drow.appendChild(b);
    })(dests[di]);
  }
  body.appendChild(drow);
}
function openInnerHallSteward() { renderInnerHallStewardModal(); openModal("innerHallStewardModal"); }

function interactInnerHallNpc(n) {
  if (!n) return;
  if (n.id === "butler") openInnerHallButler();
  else if (n.id === "steward") openInnerHallSteward();
}

function updateInnerHallAmbient(dt) {
  if (!G.inInnerHall) return;
  G.innerHallSaluteT = (G.innerHallSaluteT || 0) - dt;
  if (!G.innerHallSalutes) G.innerHallSalutes = [];
  for (var i = G.innerHallSalutes.length - 1; i >= 0; i--) {
    G.innerHallSalutes[i].life -= dt;
    if (G.innerHallSalutes[i].life <= 0) G.innerHallSalutes.splice(i, 1);
  }
  if (G.innerHallSaluteT <= 0) {
    G.innerHallSaluteT = 2.2 + Math.random() * 1.6;
    var side = Math.random() < 0.5 ? -1 : 1;
    var row = Math.floor(Math.random() * 5);
    G.innerHallSalutes.push({ side: side, row: row, text: INNER_HALL_SALUTES[Math.floor(Math.random() * INNER_HALL_SALUTES.length)], life: 2.4, maxLife: 2.4 });
  }
}

function _ihBubble(c, x, y, text, alpha) {
  c.save();
  c.globalAlpha = Math.max(0, Math.min(1, alpha));
  c.font = "bold 12px sans-serif";
  var w = c.measureText(text).width + 16;
  c.fillStyle = "rgba(255, 250, 235, 0.95)";
  c.strokeStyle = "#b8860b"; c.lineWidth = 1.5;
  c.beginPath();
  if (c.roundRect) c.roundRect(x - w / 2, y - 22, w, 24, 8); else c.rect(x - w / 2, y - 22, w, 24);
  c.fill(); c.stroke();
  c.fillStyle = "#3b1d05"; c.textAlign = "center";
  c.fillText(text, x, y - 5);
  c.restore();
}

function renderInnerHall(vw, vh) {
  updateInnerHallAllies(0.016);
  var p = G.player;
  p.x = clamp(p.x, 250, 990); p.y = clamp(p.y, 215, 700);
  var ox = Math.floor(G.camX - vw / 2), oy = Math.floor(G.camY - vh / 2);
  var t = G.time || 0;
  updateInnerHallAmbient(0.016);
  ctx.fillStyle = "#120d14"; ctx.fillRect(0, 0, vw, vh);
  ctx.save(); ctx.translate(-ox, -oy);

  // Outer castle walls
  ctx.fillStyle = "#2a2530"; ctx.fillRect(150, 90, 940, 680);
  // Grand stone palace floor tiles
  for (var ty = 120; ty < 740; ty += 56) {
    for (var tx = 190; tx < 1050; tx += 56) {
      var sh = ((tx * 13 + ty * 7) % 11);
      ctx.fillStyle = "rgb(" + (118 + sh) + "," + (112 + sh) + "," + (122 + sh) + ")";
      ctx.fillRect(tx, ty, 54, 54);
      ctx.strokeStyle = "rgba(40, 34, 48, 0.55)"; ctx.lineWidth = 1.5;
      ctx.strokeRect(tx, ty, 54, 54);
    }
  }
  // Wall trim
  ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 6; ctx.strokeRect(190, 120, 860, 620);
  ctx.fillStyle = "#3a3140"; ctx.fillRect(190, 90, 860, 34);

  // Castle banners on the back wall
  var bannerXs = [300, 420, 820, 940];
  for (var bi = 0; bi < bannerXs.length; bi++) {
    var bx = bannerXs[bi];
    ctx.fillStyle = "#7f1d1d";
    ctx.beginPath(); ctx.moveTo(bx - 26, 96); ctx.lineTo(bx + 26, 96); ctx.lineTo(bx + 26, 200); ctx.lineTo(bx, 180); ctx.lineTo(bx - 26, 200); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#f5c542"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#fde047"; ctx.font = "bold 22px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("♛", bx, 150);
  }

  // Crimson royal carpet down the center
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(540, 262, 170, 470);
  var cg = ctx.createLinearGradient(535, 0, 705, 0);
  cg.addColorStop(0, "#6b0f1a"); cg.addColorStop(0.5, "#a4161a"); cg.addColorStop(1, "#6b0f1a");
  ctx.fillStyle = cg; ctx.fillRect(535, 255, 170, 470);
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(543, 255); ctx.lineTo(543, 725); ctx.moveTo(697, 255); ctx.lineTo(697, 725); ctx.stroke();
  ctx.strokeStyle = "rgba(253, 224, 71, 0.35)"; ctx.lineWidth = 1.5;
  for (var ry = 280; ry < 720; ry += 44) { ctx.strokeRect(560, ry, 120, 26); }

  // Dais + Golden Throne
  ctx.fillStyle = "#8a8175"; ctx.fillRect(500, 200, 240, 62);
  ctx.fillStyle = "#a89c88"; ctx.fillRect(520, 184, 200, 22);
  ctx.fillStyle = "#b8860b";
  ctx.beginPath(); ctx.moveTo(575, 236); ctx.lineTo(575, 150); ctx.quadraticCurveTo(620, 118, 665, 150); ctx.lineTo(665, 236); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#dc2626"; ctx.fillRect(586, 196, 68, 36);
  ctx.fillStyle = "#facc15"; ctx.fillRect(580, 228, 80, 12);
  ctx.fillStyle = "#fde047"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center"; ctx.fillText("♛", 620, 176);
  ctx.font = "bold 13px sans-serif"; ctx.strokeStyle = "#000"; ctx.lineWidth = 3;
  ctx.strokeText("👑 黃金王座", 620, 140); ctx.fillStyle = "#fde68a"; ctx.fillText("👑 黃金王座", 620, 140);

  // Braziers
  var brs = [[470, 250], [770, 250], [300, 690], [940, 690], [470, 560], [770, 560]];
  for (var bj = 0; bj < brs.length; bj++) drawBrazier(ctx, { x: brs[bj][0], y: brs[bj][1], phase: bj * 1.1 });

  // Ceremonial honor guard soldiers: 5 left + 5 right along the carpet
  var hk = innerHallHonorGuardKey(p);
  var hgd = CASTLE_GUARDS[hk] || CASTLE_GUARDS.orc;
  for (var s = 0; s < 5; s++) {
    var sy = 330 + s * 82;
    for (var sd = -1; sd <= 1; sd += 2) {
      var sx = 620 + sd * 128;
      drawSpriteEntity(ctx, hgd.sprite, sx, sy, 74, sd > 0, { moving: false, walkAnim: 0, glowColor: hgd.color, glowBlur: 6, friendly: true });
    }
  }

  // v1.82c: virtual clan allies hanging out in the inner hall
  drawInnerHallAllies(ctx);
  // Followers & hero
  if (G.summons) { for (var svi = 0; svi < G.summons.length; svi++) if (G.summons[svi].hp > 0) drawSummon(ctx, G.summons[svi]); }
  if (G.guards) { for (var gvi = 0; gvi < G.guards.length; gvi++) if (G.guards[gvi].hp > 0) drawGuard(ctx, G.guards[gvi]); }
  drawHeroSprite(ctx, p, p.x, p.y);

  // Salute bubbles
  if (G.innerHallSalutes) {
    for (var qi = 0; qi < G.innerHallSalutes.length; qi++) {
      var sb = G.innerHallSalutes[qi];
      var a = sb.life > 1.8 ? (2.4 - sb.life) / 0.6 : Math.min(1, sb.life / 0.5);
      _ihBubble(ctx, 620 + sb.side * 128, 330 + sb.row * 82 - 84, sb.text, a);
    }
  }

  // NPCs
  var nearNpc = null;
  var npcs = G.innerHallNpcs || [];
  for (var ni = 0; ni < npcs.length; ni++) {
    var vn = npcs[ni];
    var d = dist(p.x, p.y, vn.x, vn.y);
    if (d < 105) nearNpc = vn;
    var gRad = ctx.createRadialGradient(vn.x, vn.y, 6, vn.x, vn.y, 58);
    gRad.addColorStop(0, vn.col + "55"); gRad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gRad; ctx.beginPath(); ctx.arc(vn.x, vn.y, 58, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = vn.col; ctx.lineWidth = d < 105 ? 3.5 : 2.2;
    ctx.beginPath(); ctx.ellipse(vn.x, vn.y + 12, 34, 15, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.font = "36px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(vn.icon, vn.x, vn.y + 6);
    ctx.font = "bold 13.5px sans-serif"; ctx.strokeStyle = "#000"; ctx.lineWidth = 3.5;
    ctx.strokeText(vn.icon + " " + vn.name, vn.x, vn.y - 36); ctx.fillStyle = vn.col; ctx.fillText(vn.icon + " " + vn.name, vn.x, vn.y - 36);
    ctx.font = "11px sans-serif"; ctx.strokeText(vn.sub, vn.x, vn.y - 20); ctx.fillStyle = "#f1ece0"; ctx.fillText(vn.sub, vn.x, vn.y - 20);
  }
  // Exit marker at the bottom of the carpet
  ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center"; ctx.strokeStyle = "#000"; ctx.lineWidth = 3;
  ctx.strokeText("🚪 內殿大門（可由傳送陣或回城前往其他地圖）", 620, 722);
  ctx.fillStyle = "#fef3c7"; ctx.fillText("🚪 內殿大門（可由傳送陣或回城前往其他地圖）", 620, 722);
  ctx.restore();

  var cp = document.getElementById("contextPrompt");
  if (cp) {
    if (nearNpc) {
      cp.style.display = "block";
      cp.textContent = nearNpc.icon + " 點擊互動：" + nearNpc.name;
      cp._villageNpc = null;
      cp._innerHallNpc = nearNpc;
    } else {
      cp.style.display = "none";
      cp._innerHallNpc = null;
    }
  }
}

/* HUD shortcut 🏰 進入內殿 (castle lords only) */
function syncInnerHallBtn() {
  var layer = document.getElementById("hudLayer");
  if (!layer) return;
  var btn = document.getElementById("innerHallBtn");
  var p = G.player;
  var show = (G.mode === "play" || G.mode === "modal") && p && isCastleLordPlayer(p) && document.getElementById("titleScreen").style.display === "none";
  if (!show) { if (btn) btn.style.display = "none"; return; }
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "innerHallBtn";
    btn.className = "inner-hall-btn";
    btn.type = "button";
    btn.title = "城主專屬：進入城堡內殿";
    btn.onclick = function(ev) {
      ev.preventDefault(); ev.stopPropagation();
      if (G.inInnerHall) { openInnerHallSteward(); return; }
      enterInnerHall();
    };
    layer.appendChild(btn);
  }
  btn.style.display = "flex";
  var txt = G.inInnerHall ? "⚔️ 內殿總管" : "🏰 進入內殿";
  if (btn.textContent !== txt) btn.textContent = txt;
  var gb = document.getElementById("castleGuardSummonBtn");
  var lr = layer.getBoundingClientRect();
  if (gb && gb.style.display !== "none") {
    var gr = gb.getBoundingClientRect();
    btn.style.left = Math.round(gr.left - lr.left) + "px";
    btn.style.top = Math.round(gr.bottom - lr.top + 6) + "px";
  } else {
    btn.style.left = "12px"; btn.style.top = "120px";
  }
}
if (!window.__innerHallTicker) {
  window.__innerHallTicker = setInterval(function() {
    try { syncInnerHallBtn(); } catch (e) {}
    try {
      var tb = document.getElementById("btnInnerHallTax");
      var bm = document.getElementById("innerHallButlerModal");
      if (tb && bm && bm.classList.contains("open") && G.player) {
        var rem = innerHallTaxRemaining(G.player);
        var sub = tb.querySelector(".ih-btn-sub");
        if (sub) sub.textContent = rem > 0 ? ("冷卻中：" + Math.ceil(rem) + " 秒") : "每次 15,000～30,000 天幣（佔領越多城堡越多）";
      }
    } catch (e) {}
  }, 300);
}

/* ========== v1.82c: CLASSIC LINEAGE MONSTER LOOKS (procedural silhouettes) ========== */
function _lkOutline(c) { c.lineWidth = 2; c.strokeStyle = "rgba(8,6,10,0.85)"; c.stroke(); }
function drawClassicLook(c, e, isBossLook) {
  var look = e.look;
  var cx = Math.cos(e.facing || 0);
  if (Math.abs(cx) > 0.15) e._faceLeft = cx < 0;
  var t = G.time || 0;
  var ph = artHash(e.id);
  var R = (e.radius || 17) * (isBossLook ? 1.55 : 1) * (e.miniBoss ? 1.25 : 1) * (e.tier === "rare" ? 1.12 : 1);
  var fy = e.y + 16;
  // hostile ground ring
  c.save();
  var rx = Math.max(24, R * 1.55);
  var hc = e.miniBoss ? "#fde047" : (e.tier === "rare" ? "#ffd24d" : (e.tier === "magic" ? "#7cc4ff" : "#ff3b3b"));
  c.strokeStyle = hc; c.lineWidth = e.miniBoss ? 3.2 : 2.4; c.globalAlpha = 0.95;
  c.shadowColor = hc; c.shadowBlur = 8;
  c.beginPath(); c.ellipse(e.x, fy, rx, rx * 0.40, 0, 0, Math.PI * 2); c.stroke();
  c.restore();

  var floatY = 0;
  if (look === "multieye" || look === "waterspirit" || look === "angler" || look === "phoenix" || look === "deatheye" || look === "flameshadow") floatY = 8 + Math.sin(t * 3 + ph) * 4;
  var bob = Math.abs(Math.sin(t * 7 + ph)) * 2;

  c.save();
  c.translate(e.x, fy - bob - floatY);
  if (e._faceLeft) c.scale(-1, 1);
  if (e.flash > 0) { c.shadowColor = "#ffffff"; c.shadowBlur = 18; }
  var wob = Math.sin(t * 6 + ph);

  if (look === "crab") {
    // legs
    c.strokeStyle = "#9a3412"; c.lineWidth = 3;
    for (var li = 0; li < 3; li++) {
      var lx = -R * 0.5 + li * R * 0.5;
      c.beginPath(); c.moveTo(lx, -R * 0.2); c.lineTo(lx - R * 0.55, R * 0.15 + wob * 2); c.stroke();
      c.beginPath(); c.moveTo(lx, -R * 0.2); c.lineTo(lx + R * 0.55, R * 0.15 - wob * 2); c.stroke();
    }
    // claws
    c.fillStyle = "#ea580c";
    c.beginPath(); c.ellipse(-R * 1.15, -R * 0.55 + wob * 2, R * 0.42, R * 0.30, -0.5, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.beginPath(); c.ellipse(R * 1.15, -R * 0.55 - wob * 2, R * 0.42, R * 0.30, 0.5, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.strokeStyle = "#c2410c"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-R * 0.7, -R * 0.3); c.lineTo(-R * 1.0, -R * 0.5); c.moveTo(R * 0.7, -R * 0.3); c.lineTo(R * 1.0, -R * 0.5); c.stroke();
    // shell
    var cg = c.createLinearGradient(0, -R * 1.1, 0, R * 0.2);
    cg.addColorStop(0, "#fdba74"); cg.addColorStop(1, "#c2410c");
    c.fillStyle = cg;
    c.beginPath(); c.ellipse(0, -R * 0.45, R * 0.95, R * 0.62, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#7c2d12";
    c.beginPath(); c.arc(-R * 0.3, -R * 0.5, R * 0.08, 0, Math.PI * 2); c.arc(R * 0.25, -R * 0.35, R * 0.07, 0, Math.PI * 2); c.fill();
    // eye stalks
    c.strokeStyle = "#9a3412"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-R * 0.25, -R * 0.95); c.lineTo(-R * 0.3, -R * 1.3); c.moveTo(R * 0.25, -R * 0.95); c.lineTo(R * 0.3, -R * 1.3); c.stroke();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(-R * 0.3, -R * 1.35, R * 0.13, 0, Math.PI * 2); c.arc(R * 0.3, -R * 1.35, R * 0.13, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#111"; c.beginPath(); c.arc(-R * 0.28, -R * 1.35, R * 0.06, 0, Math.PI * 2); c.arc(R * 0.32, -R * 1.35, R * 0.06, 0, Math.PI * 2); c.fill();
  } else if (look === "shrimp") {
    c.strokeStyle = "#fb7185"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(R * 0.7, -R * 1.0); c.lineTo(R * 1.5, -R * 1.9 + wob * 3); c.moveTo(R * 0.6, -R * 1.1); c.lineTo(R * 1.7, -R * 1.4 - wob * 3); c.stroke();
    for (var si = 0; si < 5; si++) {
      var sx = R * 0.75 - si * R * 0.38;
      var sy = -R * 0.9 + Math.sin(si * 0.55) * R * 0.55;
      c.fillStyle = si % 2 ? "#fb7185" : "#fda4af";
      c.beginPath(); c.ellipse(sx, sy, R * 0.30, R * 0.36, 0.4, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    }
    // tail fan
    c.fillStyle = "#f43f5e";
    c.beginPath(); c.moveTo(-R * 0.8, -R * 0.1); c.lineTo(-R * 1.35, -R * 0.45); c.lineTo(-R * 1.2, R * 0.15); c.closePath(); c.fill(); _lkOutline(c);
    // head + legs
    c.fillStyle = "#e11d48";
    c.beginPath(); c.ellipse(R * 0.85, -R * 0.95, R * 0.38, R * 0.32, 0.3, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#111"; c.beginPath(); c.arc(R * 0.98, -R * 1.02, R * 0.08, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#be123c"; c.lineWidth = 2;
    for (var sl = 0; sl < 4; sl++) { c.beginPath(); c.moveTo(R * 0.5 - sl * R * 0.35, -R * 0.3); c.lineTo(R * 0.45 - sl * R * 0.35, R * 0.1 + wob); c.stroke(); }
  } else if (look === "angler") {
    // body
    c.fillStyle = "#1e3a5f";
    c.beginPath(); c.ellipse(0, -R * 0.8, R * 0.95, R * 0.75, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#0f2744";
    c.beginPath(); c.moveTo(-R * 0.85, -R * 0.8); c.lineTo(-R * 1.45, -R * 1.25); c.lineTo(-R * 1.45, -R * 0.35); c.closePath(); c.fill(); _lkOutline(c);
    // mouth with teeth
    c.fillStyle = "#3b0a1a";
    c.beginPath(); c.ellipse(R * 0.45, -R * 0.55, R * 0.5, R * 0.28, 0.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f8fafc";
    for (var ti = 0; ti < 4; ti++) { var tx = R * 0.1 + ti * R * 0.22; c.beginPath(); c.moveTo(tx, -R * 0.78); c.lineTo(tx + R * 0.08, -R * 0.55); c.lineTo(tx + R * 0.16, -R * 0.78); c.fill(); }
    c.fillStyle = "#e0f2fe"; c.beginPath(); c.arc(R * 0.25, -R * 1.05, R * 0.16, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#111"; c.beginPath(); c.arc(R * 0.29, -R * 1.05, R * 0.08, 0, Math.PI * 2); c.fill();
    // lantern stalk with glowing light
    var glow = 0.7 + Math.sin(t * 5 + ph) * 0.3;
    c.strokeStyle = "#1e3a5f"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(R * 0.1, -R * 1.45); c.quadraticCurveTo(R * 0.5, -R * 2.2, R * 1.05, -R * 1.75); c.stroke();
    var lg = c.createRadialGradient(R * 1.1, -R * 1.7, 1, R * 1.1, -R * 1.7, R * 0.9);
    lg.addColorStop(0, "rgba(255, 250, 180, " + glow + ")"); lg.addColorStop(0.35, "rgba(253, 224, 71, " + (glow * 0.6) + ")"); lg.addColorStop(1, "rgba(253, 224, 71, 0)");
    c.fillStyle = lg; c.beginPath(); c.arc(R * 1.1, -R * 1.7, R * 0.9, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fef9c3"; c.beginPath(); c.arc(R * 1.1, -R * 1.7, R * 0.2, 0, Math.PI * 2); c.fill();
  } else if (look === "fishman" || look === "monia") {
    var skin = look === "monia" ? "#be185d" : "#0f766e";
    var skin2 = look === "monia" ? "#f9a8d4" : "#5eead4";
    // tail legs
    c.fillStyle = skin;
    c.fillRect(-R * 0.45, -R * 0.7, R * 0.3, R * 0.7); c.fillRect(R * 0.15, -R * 0.7, R * 0.3, R * 0.7);
    // torso
    c.fillStyle = skin;
    c.beginPath(); c.moveTo(-R * 0.55, -R * 0.6); c.lineTo(-R * 0.45, -R * 1.6); c.lineTo(R * 0.45, -R * 1.6); c.lineTo(R * 0.55, -R * 0.6); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = skin2; c.beginPath(); c.ellipse(0, -R * 1.05, R * 0.28, R * 0.42, 0, 0, Math.PI * 2); c.fill();
    // arms + trident
    c.strokeStyle = skin; c.lineWidth = R * 0.22;
    c.beginPath(); c.moveTo(R * 0.4, -R * 1.45); c.lineTo(R * 0.85, -R * 1.0); c.stroke();
    c.strokeStyle = "#cbd5e1"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(R * 0.9, -R * 0.1); c.lineTo(R * 0.9, -R * 2.3); c.stroke();
    c.beginPath(); c.moveTo(R * 0.7, -R * 2.05); c.lineTo(R * 0.7, -R * 2.45); c.moveTo(R * 0.9, -R * 2.1); c.lineTo(R * 0.9, -R * 2.55); c.moveTo(R * 1.1, -R * 2.05); c.lineTo(R * 1.1, -R * 2.45); c.moveTo(R * 0.7, -R * 2.05); c.lineTo(R * 1.1, -R * 2.05); c.stroke();
    // fish head with dorsal fin
    c.fillStyle = skin2;
    c.beginPath(); c.moveTo(-R * 0.1, -R * 2.05); c.lineTo(-R * 0.55, -R * 2.6); c.lineTo(R * 0.15, -R * 2.15); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = skin;
    c.beginPath(); c.ellipse(R * 0.05, -R * 1.95, R * 0.48, R * 0.40, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.beginPath(); c.moveTo(R * 0.4, -R * 1.95); c.lineTo(R * 0.85, -R * 1.8); c.lineTo(R * 0.4, -R * 1.7); c.closePath(); c.fill();
    c.fillStyle = "#fef08a"; c.beginPath(); c.arc(R * 0.2, -R * 2.05, R * 0.12, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#111"; c.beginPath(); c.arc(R * 0.24, -R * 2.05, R * 0.06, 0, Math.PI * 2); c.fill();
  } else if (look === "mermaid") {
    // tail
    c.fillStyle = "#0e7490";
    c.beginPath(); c.moveTo(-R * 0.2, -R * 1.0); c.quadraticCurveTo(-R * 0.3, -R * 0.2, -R * 1.1, -R * 0.1 + wob * 2); c.quadraticCurveTo(-R * 0.8, -R * 0.35, -R * 1.25, -R * 0.6); c.quadraticCurveTo(-R * 0.5, -R * 0.7, R * 0.25, -R * 1.0); c.closePath(); c.fill(); _lkOutline(c);
    // torso
    c.fillStyle = "#fbcfe8";
    c.beginPath(); c.moveTo(-R * 0.3, -R * 0.95); c.lineTo(-R * 0.35, -R * 1.8); c.lineTo(R * 0.35, -R * 1.8); c.lineTo(R * 0.3, -R * 0.95); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#a855f7"; c.fillRect(-R * 0.34, -R * 1.7, R * 0.68, R * 0.22);
    // head + long hair
    c.fillStyle = "#1d4ed8";
    c.beginPath(); c.ellipse(-R * 0.15, -R * 1.9, R * 0.5, R * 0.75, 0.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fde2cf"; c.beginPath(); c.arc(R * 0.05, -R * 2.1, R * 0.34, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#1e3a8a"; c.beginPath(); c.arc(R * 0.18, -R * 2.12, R * 0.06, 0, Math.PI * 2); c.fill();
    // water orb
    c.fillStyle = "rgba(103, 232, 249, 0.85)"; c.shadowColor = "#67e8f9"; c.shadowBlur = 10;
    c.beginPath(); c.arc(R * 0.75, -R * 1.45 + wob * 2, R * 0.2, 0, Math.PI * 2); c.fill();
  } else if (look === "croc") {
    // tail
    c.fillStyle = "#3f6212";
    c.beginPath(); c.moveTo(-R * 0.8, -R * 0.45); c.lineTo(-R * 1.9, -R * 0.25 + wob * 3); c.lineTo(-R * 0.8, -R * 0.1); c.closePath(); c.fill(); _lkOutline(c);
    // legs
    c.fillStyle = "#365314";
    c.fillRect(-R * 0.6, -R * 0.25, R * 0.28, R * 0.3); c.fillRect(R * 0.45, -R * 0.25, R * 0.28, R * 0.3);
    // body
    c.fillStyle = "#4d7c0f";
    c.beginPath(); c.ellipse(-R * 0.1, -R * 0.5, R * 1.05, R * 0.45, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    // ridges
    c.fillStyle = "#365314";
    for (var ri = 0; ri < 4; ri++) { var rxp = -R * 0.7 + ri * R * 0.35; c.beginPath(); c.moveTo(rxp, -R * 0.9); c.lineTo(rxp + R * 0.12, -R * 1.12); c.lineTo(rxp + R * 0.24, -R * 0.9); c.fill(); }
    // snout
    c.fillStyle = "#65a30d";
    c.beginPath(); c.moveTo(R * 0.6, -R * 0.85); c.lineTo(R * 1.75, -R * 0.62); c.lineTo(R * 1.75, -R * 0.3); c.lineTo(R * 0.6, -R * 0.15); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#f8fafc";
    for (var ct = 0; ct < 4; ct++) { var cxp = R * 0.85 + ct * R * 0.22; c.beginPath(); c.moveTo(cxp, -R * 0.36); c.lineTo(cxp + R * 0.07, -R * 0.2); c.lineTo(cxp + R * 0.14, -R * 0.36); c.fill(); }
    c.fillStyle = "#fde047"; c.beginPath(); c.arc(R * 0.62, -R * 0.92, R * 0.13, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#111"; c.fillRect(R * 0.60, -R * 1.0, R * 0.05, R * 0.16);
  } else if (look === "waterspirit") {
    c.globalAlpha = 0.88;
    var wg = c.createRadialGradient(0, -R * 1.1, 2, 0, -R * 1.1, R * 1.4);
    wg.addColorStop(0, "#e0f2fe"); wg.addColorStop(0.5, "#38bdf8"); wg.addColorStop(1, "rgba(14, 116, 144, 0.2)");
    c.fillStyle = wg;
    c.beginPath(); c.moveTo(0, -R * 2.3); c.quadraticCurveTo(R * 0.8, -R * 1.6, R * 0.55, -R * 0.6); c.quadraticCurveTo(R * 0.2 + wob * 3, -R * 0.1, 0, -R * 0.35); c.quadraticCurveTo(-R * 0.3 - wob * 3, -R * 0.05, -R * 0.55, -R * 0.6); c.quadraticCurveTo(-R * 0.8, -R * 1.6, 0, -R * 2.3); c.fill();
    c.globalAlpha = 1;
    c.fillStyle = "#0c4a6e"; c.beginPath(); c.arc(-R * 0.18, -R * 1.55, R * 0.09, 0, Math.PI * 2); c.arc(R * 0.18, -R * 1.55, R * 0.09, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(186, 230, 253, 0.8)"; c.lineWidth = 2;
    c.beginPath(); c.arc(0, -R * 1.2, R * 1.05, t * 2, t * 2 + 2.2); c.stroke();
  } else if (look === "kapu") {
    // round spiny puffer-like sea creature
    c.fillStyle = "#65a30d";
    for (var kp = 0; kp < 10; kp++) {
      var ka = kp / 10 * Math.PI * 2;
      c.beginPath(); c.moveTo(Math.cos(ka - 0.18) * R * 0.85, -R * 0.9 + Math.sin(ka - 0.18) * R * 0.8); c.lineTo(Math.cos(ka) * R * 1.3, -R * 0.9 + Math.sin(ka) * R * 1.2); c.lineTo(Math.cos(ka + 0.18) * R * 0.85, -R * 0.9 + Math.sin(ka + 0.18) * R * 0.8); c.fill();
    }
    var kg = c.createRadialGradient(-R * 0.2, -R * 1.2, 2, 0, -R * 0.9, R);
    kg.addColorStop(0, "#d9f99d"); kg.addColorStop(1, "#4d7c0f");
    c.fillStyle = kg;
    c.beginPath(); c.ellipse(0, -R * 0.9, R * 0.95, R * 0.85, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#fff"; c.beginPath(); c.arc(R * 0.35, -R * 1.15, R * 0.2, 0, Math.PI * 2); c.arc(-R * 0.15, -R * 1.2, R * 0.18, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#111"; c.beginPath(); c.arc(R * 0.4, -R * 1.15, R * 0.09, 0, Math.PI * 2); c.arc(-R * 0.1, -R * 1.2, R * 0.08, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#365314"; c.lineWidth = 2;
    c.beginPath(); c.arc(R * 0.25, -R * 0.65, R * 0.3, 0.2, Math.PI - 0.2); c.stroke();
  } else if (look === "medusa") {
    // snake tail
    c.strokeStyle = "#4d7c0f"; c.lineWidth = R * 0.45;
    c.beginPath(); c.moveTo(0, -R * 1.0); c.quadraticCurveTo(-R * 0.6, -R * 0.4, -R * 0.1, -R * 0.1); c.quadraticCurveTo(R * 0.5, R * 0.1, R * 0.9 + wob * 2, -R * 0.3); c.stroke();
    c.fillStyle = "#6d8f3a";
    c.beginPath(); c.moveTo(-R * 0.4, -R * 0.9); c.lineTo(-R * 0.35, -R * 1.8); c.lineTo(R * 0.35, -R * 1.8); c.lineTo(R * 0.4, -R * 0.9); c.closePath(); c.fill(); _lkOutline(c);
    // snakes for hair
    c.strokeStyle = "#84cc16"; c.lineWidth = 3;
    for (var sn = 0; sn < 6; sn++) {
      var sa = -Math.PI + sn * 0.42;
      var hx = Math.cos(sa) * R * 0.35, hy = -R * 2.05 + Math.sin(sa) * R * 0.3;
      c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(Math.cos(sa) * R * 0.9, -R * 2.1 + Math.sin(sa) * R * 0.9, Math.cos(sa) * R * 1.15 + wob * 2, -R * 2.05 + Math.sin(sa) * R * 1.15 + Math.sin(t * 5 + sn) * 3); c.stroke();
    }
    c.fillStyle = "#bef264"; c.beginPath(); c.arc(0, -R * 2.05, R * 0.36, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#a3e635"; c.shadowColor = "#a3e635"; c.shadowBlur = 8;
    c.beginPath(); c.arc(-R * 0.13, -R * 2.08, R * 0.07, 0, Math.PI * 2); c.arc(R * 0.13, -R * 2.08, R * 0.07, 0, Math.PI * 2); c.fill();
  } else if (look === "kast" || look === "kastking") {
    var king = look === "kastking";
    var kc = king ? "#b45309" : "#a16207";
    c.fillStyle = "#78350f";
    c.fillRect(-R * 0.4, -R * 0.45, R * 0.28, R * 0.45); c.fillRect(R * 0.12, -R * 0.45, R * 0.28, R * 0.45);
    c.fillStyle = kc;
    c.beginPath(); c.ellipse(0, -R * 0.95, R * 0.62, R * 0.6, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    // ears
    c.beginPath(); c.moveTo(-R * 0.5, -R * 1.6); c.lineTo(-R * 0.95, -R * 1.95); c.lineTo(-R * 0.35, -R * 1.85); c.closePath(); c.fill(); _lkOutline(c);
    c.beginPath(); c.moveTo(R * 0.5, -R * 1.6); c.lineTo(R * 0.95, -R * 1.95); c.lineTo(R * 0.35, -R * 1.85); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = king ? "#d97706" : "#ca8a04";
    c.beginPath(); c.arc(0, -R * 1.7, R * 0.52, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#fef3c7"; c.beginPath(); c.ellipse(R * 0.08, -R * 1.55, R * 0.28, R * 0.18, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ef4444"; c.beginPath(); c.arc(-R * 0.18, -R * 1.78, R * 0.08, 0, Math.PI * 2); c.arc(R * 0.2, -R * 1.78, R * 0.08, 0, Math.PI * 2); c.fill();
    // club
    c.save(); c.translate(R * 0.7, -R * 0.9); c.rotate(-0.5 + wob * 0.1);
    c.fillStyle = "#92400e"; c.fillRect(-R * 0.08, -R * 0.9, R * 0.16, R * 1.1);
    c.fillStyle = "#78716c"; c.beginPath(); c.ellipse(0, -R * 1.0, R * 0.26, R * 0.34, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.restore();
    if (king) {
      // crown + royal cape
      c.fillStyle = "#7f1d1d";
      c.beginPath(); c.moveTo(-R * 0.55, -R * 1.4); c.lineTo(-R * 0.95, -R * 0.2); c.lineTo(-R * 0.3, -R * 0.5); c.closePath(); c.fill();
      c.fillStyle = "#facc15"; c.strokeStyle = "#854d0e"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(-R * 0.42, -R * 2.1); c.lineTo(-R * 0.42, -R * 2.45); c.lineTo(-R * 0.2, -R * 2.25); c.lineTo(0, -R * 2.55); c.lineTo(R * 0.2, -R * 2.25); c.lineTo(R * 0.42, -R * 2.45); c.lineTo(R * 0.42, -R * 2.1); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#ef4444"; c.beginPath(); c.arc(0, -R * 2.22, R * 0.07, 0, Math.PI * 2); c.fill();
    }
  } else if (look === "multieye") {
    // floating cluster of eyes
    c.strokeStyle = "#6b21a8"; c.lineWidth = 3;
    for (var te = 0; te < 3; te++) { c.beginPath(); c.moveTo(-R * 0.3 + te * R * 0.3, -R * 0.6); c.quadraticCurveTo(-R * 0.5 + te * R * 0.45 + wob * 3, -R * 0.2, -R * 0.2 + te * R * 0.35, R * 0.15); c.stroke(); }
    var eyes = [[0, -R * 1.2, R * 0.62], [-R * 0.7, -R * 0.85, R * 0.36], [R * 0.72, -R * 0.9, R * 0.34], [-R * 0.35, -R * 1.85, R * 0.28], [R * 0.4, -R * 1.8, R * 0.26]];
    for (var ei = 0; ei < eyes.length; ei++) {
      var ex = eyes[ei][0], ey = eyes[ei][1], er = eyes[ei][2];
      c.fillStyle = "#f5f3ff"; c.beginPath(); c.arc(ex, ey, er, 0, Math.PI * 2); c.fill(); _lkOutline(c);
      c.fillStyle = "#a855f7"; c.shadowColor = "#c084fc"; c.shadowBlur = 8;
      c.beginPath(); c.arc(ex + er * 0.25, ey, er * 0.5, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
      c.fillStyle = "#1e1b4b"; c.beginPath(); c.arc(ex + er * 0.3, ey, er * 0.24, 0, Math.PI * 2); c.fill();
    }
  } else if (look === "fireegg") {
    var eg = c.createLinearGradient(0, -R * 1.8, 0, 0);
    eg.addColorStop(0, "#fef08a"); eg.addColorStop(0.5, "#fb923c"); eg.addColorStop(1, "#b91c1c");
    c.fillStyle = eg;
    c.beginPath(); c.moveTo(0, -R * 1.9); c.bezierCurveTo(R * 0.9, -R * 1.5, R * 0.85, -R * 0.1, 0, 0); c.bezierCurveTo(-R * 0.85, -R * 0.1, -R * 0.9, -R * 1.5, 0, -R * 1.9); c.fill(); _lkOutline(c);
    c.strokeStyle = "#7f1d1d"; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(-R * 0.4, -R * 1.2); c.lineTo(-R * 0.15, -R * 0.95); c.lineTo(-R * 0.35, -R * 0.7); c.lineTo(-R * 0.05, -R * 0.45); c.stroke();
    c.fillStyle = "#fde047"; c.shadowColor = "#f97316"; c.shadowBlur = 10;
    c.beginPath(); c.arc(R * 0.2, -R * 1.25, R * 0.12, 0, Math.PI * 2); c.fill();
  } else if (look === "bombflower") {
    c.strokeStyle = "#166534"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R * 0.7); c.stroke();
    c.fillStyle = "#15803d";
    c.beginPath(); c.ellipse(-R * 0.45, -R * 0.25, R * 0.4, R * 0.16, -0.4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(R * 0.45, -R * 0.3, R * 0.4, R * 0.16, 0.4, 0, Math.PI * 2); c.fill();
    for (var pt = 0; pt < 7; pt++) {
      var pa = -Math.PI / 2 + (pt - 3) * 0.5;
      c.fillStyle = pt % 2 ? "#f97316" : "#ef4444";
      c.beginPath(); c.ellipse(Math.cos(pa) * R * 0.55, -R * 1.15 + Math.sin(pa) * R * 0.55, R * 0.42, R * 0.22, pa, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    }
    c.fillStyle = "#fde047"; c.shadowColor = "#f97316"; c.shadowBlur = 12;
    c.beginPath(); c.arc(0, -R * 1.15, R * 0.34, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#7c2d12"; c.beginPath(); c.arc(-R * 0.1, -R * 1.2, R * 0.06, 0, Math.PI * 2); c.arc(R * 0.12, -R * 1.2, R * 0.06, 0, Math.PI * 2); c.fill();
  } else if (look === "firelizard") {
    c.fillStyle = "#b91c1c";
    c.beginPath(); c.moveTo(-R * 0.3, -R * 0.6); c.quadraticCurveTo(-R * 1.2, -R * 0.5, -R * 1.6, -R * 1.0 + wob * 3); c.quadraticCurveTo(-R * 1.0, -R * 0.2, -R * 0.2, -R * 0.2); c.fill();
    c.fillStyle = "#dc2626";
    c.fillRect(-R * 0.45, -R * 0.5, R * 0.25, R * 0.5); c.fillRect(R * 0.25, -R * 0.5, R * 0.25, R * 0.5);
    c.beginPath(); c.ellipse(0, -R * 0.95, R * 0.55, R * 0.62, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#fb923c";
    for (var sp2 = 0; sp2 < 3; sp2++) { c.beginPath(); c.moveTo(-R * 0.3 + sp2 * R * 0.05, -R * 1.3 - sp2 * R * 0.2); c.lineTo(-R * 0.75, -R * 1.45 - sp2 * R * 0.25); c.lineTo(-R * 0.25, -R * 1.1 - sp2 * R * 0.2); c.fill(); }
    c.fillStyle = "#ef4444"; c.beginPath(); c.ellipse(R * 0.15, -R * 1.65, R * 0.45, R * 0.34, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.beginPath(); c.moveTo(R * 0.45, -R * 1.75); c.lineTo(R * 0.95, -R * 1.6); c.lineTo(R * 0.45, -R * 1.45); c.fill();
    c.fillStyle = "#fef08a"; c.beginPath(); c.arc(R * 0.25, -R * 1.72, R * 0.09, 0, Math.PI * 2); c.fill();
    // spear
    c.strokeStyle = "#fcd34d"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(R * 0.75, -R * 0.2); c.lineTo(R * 0.75, -R * 2.1); c.stroke();
  } else if (look === "flamebeast") {
    // flame mane
    for (var fl = 0; fl < 6; fl++) {
      var fa = Math.PI + fl * 0.35;
      c.fillStyle = fl % 2 ? "rgba(253, 224, 71, 0.85)" : "rgba(249, 115, 22, 0.85)";
      c.beginPath(); c.moveTo(Math.cos(fa) * R * 0.6 - R * 0.2, -R * 1.1 + Math.sin(fa) * R * 0.5); c.lineTo(Math.cos(fa) * R * 1.35 - R * 0.2, -R * 1.2 + Math.sin(fa) * R * 1.2 - Math.abs(wob) * 4); c.lineTo(Math.cos(fa + 0.3) * R * 0.6 - R * 0.2, -R * 1.1 + Math.sin(fa + 0.3) * R * 0.5); c.fill();
    }
    c.fillStyle = "#7c2d12";
    c.fillRect(-R * 0.7, -R * 0.45, R * 0.3, R * 0.45); c.fillRect(R * 0.35, -R * 0.45, R * 0.3, R * 0.45);
    c.fillStyle = "#9a3412";
    c.beginPath(); c.ellipse(-R * 0.15, -R * 0.85, R * 0.95, R * 0.6, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#c2410c"; c.beginPath(); c.ellipse(R * 0.75, -R * 1.15, R * 0.5, R * 0.42, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#fde047"; c.shadowColor = "#f97316"; c.shadowBlur = 8;
    c.beginPath(); c.arc(R * 0.9, -R * 1.25, R * 0.1, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.moveTo(R * 1.0, -R * 0.95); c.lineTo(R * 1.1, -R * 0.7); c.lineTo(R * 0.85, -R * 0.9); c.fill();
  } else if (look === "arian" || look === "ifrit") {
    var ifr = look === "ifrit";
    // flame lower body
    c.fillStyle = ifr ? "rgba(239, 68, 68, 0.9)" : "rgba(251, 146, 60, 0.9)";
    c.beginPath(); c.moveTo(-R * 0.5, -R * 0.8); c.quadraticCurveTo(-R * 0.2, -R * 0.2, 0, R * 0.1 + wob * 3); c.quadraticCurveTo(R * 0.3, -R * 0.3, R * 0.5, -R * 0.8); c.closePath(); c.fill();
    c.fillStyle = ifr ? "#991b1b" : "#b45309";
    c.beginPath(); c.moveTo(-R * 0.55, -R * 0.75); c.lineTo(-R * 0.6, -R * 1.7); c.lineTo(R * 0.6, -R * 1.7); c.lineTo(R * 0.55, -R * 0.75); c.closePath(); c.fill(); _lkOutline(c);
    c.strokeStyle = ifr ? "#7f1d1d" : "#92400e"; c.lineWidth = R * 0.22;
    c.beginPath(); c.moveTo(R * 0.5, -R * 1.55); c.lineTo(R * 0.95, -R * 1.15 - wob * 2); c.moveTo(-R * 0.5, -R * 1.55); c.lineTo(-R * 0.9, -R * 1.2); c.stroke();
    c.fillStyle = ifr ? "#dc2626" : "#d97706";
    c.beginPath(); c.arc(0, -R * 2.0, R * 0.38, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    // horns
    c.fillStyle = "#fef3c7";
    c.beginPath(); c.moveTo(-R * 0.3, -R * 2.2); c.lineTo(-R * 0.6, -R * 2.75); c.lineTo(-R * 0.1, -R * 2.3); c.fill();
    c.beginPath(); c.moveTo(R * 0.3, -R * 2.2); c.lineTo(R * 0.6, -R * 2.75); c.lineTo(R * 0.1, -R * 2.3); c.fill();
    c.fillStyle = "#fef08a"; c.shadowColor = "#f97316"; c.shadowBlur = 8;
    c.beginPath(); c.arc(-R * 0.13, -R * 2.02, R * 0.07, 0, Math.PI * 2); c.arc(R * 0.13, -R * 2.02, R * 0.07, 0, Math.PI * 2); c.fill();
    if (ifr) {
      c.fillStyle = "rgba(253, 224, 71, " + (0.6 + Math.abs(wob) * 0.4) + ")";
      c.beginPath(); c.arc(R * 1.0, -R * 1.15 - wob * 2, R * 0.26, 0, Math.PI * 2); c.fill();
    } else {
      c.strokeStyle = "#fde68a"; c.lineWidth = 3; c.beginPath(); c.moveTo(R * 0.95, -R * 0.3); c.lineTo(R * 1.05, -R * 2.2); c.stroke();
    }
  } else if (look === "phoenix") {
    var flap = Math.sin(t * 8 + ph) * 0.35;
    c.save(); c.shadowColor = "#fb923c"; c.shadowBlur = 18;
    // tail flames
    c.fillStyle = "#f97316";
    c.beginPath(); c.moveTo(-R * 0.2, -R * 0.8); c.quadraticCurveTo(-R * 0.9, -R * 0.2, -R * 1.3, R * 0.2 + wob * 3); c.quadraticCurveTo(-R * 0.6, -R * 0.1, -R * 0.4, -R * 0.9); c.fill();
    // wings
    c.fillStyle = "#ef4444";
    c.beginPath(); c.moveTo(0, -R * 1.1); c.quadraticCurveTo(-R * 1.2, -R * 2.2 - flap * R, -R * 1.9, -R * 1.3 - flap * R); c.quadraticCurveTo(-R * 1.0, -R * 1.2, -R * 0.2, -R * 0.7); c.fill();
    c.beginPath(); c.moveTo(0, -R * 1.1); c.quadraticCurveTo(R * 1.2, -R * 2.2 - flap * R, R * 1.9, -R * 1.3 - flap * R); c.quadraticCurveTo(R * 1.0, -R * 1.2, R * 0.2, -R * 0.7); c.fill();
    c.fillStyle = "#fbbf24";
    c.beginPath(); c.ellipse(0, -R * 1.05, R * 0.5, R * 0.75, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fde047"; c.beginPath(); c.arc(R * 0.05, -R * 1.85, R * 0.32, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f97316"; c.beginPath(); c.moveTo(R * 0.3, -R * 1.85); c.lineTo(R * 0.7, -R * 1.75); c.lineTo(R * 0.3, -R * 1.68); c.fill();
    c.fillStyle = "#7c2d12"; c.beginPath(); c.arc(R * 0.15, -R * 1.9, R * 0.06, 0, Math.PI * 2); c.fill();
    c.restore();
  } else if (look === "scarab" || look === "scarabqueen") {
    var queen = look === "scarabqueen" || isBossLook;
    c.strokeStyle = "#581c87"; c.lineWidth = 3;
    for (var lg2 = 0; lg2 < 3; lg2++) {
      var lxp = -R * 0.5 + lg2 * R * 0.45;
      c.beginPath(); c.moveTo(lxp, -R * 0.5); c.lineTo(lxp - R * 0.5, -R * 0.05 + wob * 2); c.moveTo(lxp, -R * 0.5); c.lineTo(lxp + R * 0.45, -R * 0.05 - wob * 2); c.stroke();
    }
    var sg = c.createLinearGradient(0, -R * 1.5, 0, 0);
    sg.addColorStop(0, queen ? "#e9d5ff" : "#c084fc"); sg.addColorStop(1, "#581c87");
    c.fillStyle = sg;
    c.beginPath(); c.ellipse(-R * 0.15, -R * 0.8, R * 0.95, R * 0.62, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.strokeStyle = "#3b0764"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-R * 0.15, -R * 1.4); c.lineTo(-R * 0.15, -R * 0.2); c.stroke();
    c.fillStyle = "#6b21a8"; c.beginPath(); c.arc(R * 0.8, -R * 0.85, R * 0.36, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    // mandibles
    c.strokeStyle = "#3b0764"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(R * 1.05, -R * 0.95); c.quadraticCurveTo(R * 1.45, -R * 1.1, R * 1.35, -R * 0.7); c.moveTo(R * 1.05, -R * 0.75); c.quadraticCurveTo(R * 1.45, -R * 0.6, R * 1.3, -R * 0.45); c.stroke();
    c.fillStyle = "#f0abfc"; c.beginPath(); c.arc(R * 0.9, -R * 0.95, R * 0.08, 0, Math.PI * 2); c.fill();
    if (queen) {
      c.fillStyle = "#facc15";
      c.beginPath(); c.moveTo(R * 0.5, -R * 1.15); c.lineTo(R * 0.55, -R * 1.55); c.lineTo(R * 0.75, -R * 1.3); c.lineTo(R * 0.9, -R * 1.6); c.lineTo(R * 1.05, -R * 1.3); c.lineTo(R * 1.15, -R * 1.5); c.lineTo(R * 1.1, -R * 1.1); c.closePath(); c.fill();
      c.fillStyle = "rgba(168, 85, 247, " + (0.5 + Math.abs(wob) * 0.4) + ")"; c.shadowColor = "#a855f7"; c.shadowBlur = 12;
      c.beginPath(); c.arc(-R * 1.2, -R * 1.2 + wob * 3, R * 0.25, 0, Math.PI * 2); c.fill();
    }
  } else if (look === "aruba") {
    c.fillStyle = "#92400e";
    c.fillRect(-R * 0.45, -R * 0.5, R * 0.32, R * 0.5); c.fillRect(R * 0.15, -R * 0.5, R * 0.32, R * 0.5);
    c.fillStyle = "#b45309";
    c.beginPath(); c.moveTo(-R * 0.7, -R * 0.45); c.lineTo(-R * 0.6, -R * 1.55); c.lineTo(R * 0.6, -R * 1.55); c.lineTo(R * 0.7, -R * 0.45); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#f59e0b"; c.fillRect(-R * 0.62, -R * 0.85, R * 1.24, R * 0.16);
    c.strokeStyle = "#b45309"; c.lineWidth = R * 0.24;
    c.beginPath(); c.moveTo(R * 0.55, -R * 1.4); c.lineTo(R * 0.95, -R * 0.9); c.stroke();
    // big round head with tusks
    c.fillStyle = "#d97706"; c.beginPath(); c.arc(0, -R * 1.95, R * 0.5, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#fef3c7";
    c.beginPath(); c.moveTo(-R * 0.25, -R * 1.7); c.lineTo(-R * 0.4, -R * 1.35); c.lineTo(-R * 0.1, -R * 1.65); c.fill();
    c.beginPath(); c.moveTo(R * 0.25, -R * 1.7); c.lineTo(R * 0.4, -R * 1.35); c.lineTo(R * 0.1, -R * 1.65); c.fill();
    c.fillStyle = "#111"; c.beginPath(); c.arc(-R * 0.18, -R * 2.05, R * 0.07, 0, Math.PI * 2); c.arc(R * 0.18, -R * 2.05, R * 0.07, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#78350f"; c.lineWidth = 3; c.beginPath(); c.moveTo(R * 1.0, -R * 0.1); c.lineTo(R * 1.0, -R * 1.9); c.stroke();
  } else if (look === "elder") {
    c.fillStyle = "#111827";
    c.beginPath(); c.moveTo(-R * 0.7, 0); c.lineTo(-R * 0.5, -R * 1.7); c.lineTo(R * 0.5, -R * 1.7); c.lineTo(R * 0.7, 0); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#1f2937";
    c.beginPath(); c.moveTo(-R * 0.55, -R * 1.6); c.lineTo(0, -R * 2.6); c.lineTo(R * 0.55, -R * 1.6); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#9ca3af"; c.beginPath(); c.ellipse(0, -R * 1.75, R * 0.3, R * 0.22, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fde047"; c.shadowColor = "#fde047"; c.shadowBlur = 8;
    c.beginPath(); c.arc(-R * 0.12, -R * 1.9, R * 0.06, 0, Math.PI * 2); c.arc(R * 0.12, -R * 1.9, R * 0.06, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#78350f"; c.lineWidth = 3; c.beginPath(); c.moveTo(R * 0.8, 0); c.lineTo(R * 0.8, -R * 2.3); c.stroke();
    c.fillStyle = "#fef08a"; c.shadowColor = "#facc15"; c.shadowBlur = 14;
    c.beginPath(); c.arc(R * 0.8, -R * 2.4, R * 0.18 + Math.abs(wob) * 0.05, 0, Math.PI * 2); c.fill();
  } else if (look === "yang") {
    c.fillStyle = "#3f6212";
    c.fillRect(-R * 0.6, -R * 0.5, R * 0.4, R * 0.5); c.fillRect(R * 0.2, -R * 0.5, R * 0.4, R * 0.5);
    c.fillStyle = "#4d7c0f";
    c.beginPath(); c.ellipse(0, -R * 1.1, R * 0.9, R * 0.75, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#a3e635"; c.beginPath(); c.ellipse(0, -R * 0.95, R * 0.5, R * 0.45, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#4d7c0f"; c.lineWidth = R * 0.3;
    c.beginPath(); c.moveTo(R * 0.7, -R * 1.4); c.lineTo(R * 1.1, -R * 0.6 + wob * 2); c.stroke();
    c.fillStyle = "#65a30d"; c.beginPath(); c.arc(0, -R * 2.0, R * 0.42, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#fef08a"; c.beginPath(); c.arc(-R * 0.15, -R * 2.05, R * 0.08, 0, Math.PI * 2); c.arc(R * 0.15, -R * 2.05, R * 0.08, 0, Math.PI * 2); c.fill();
  } else if (look === "bonewarrior") {
    c.strokeStyle = "#e7e5e4"; c.lineWidth = R * 0.16;
    c.beginPath(); c.moveTo(-R * 0.25, -R * 0.8); c.lineTo(-R * 0.3, 0); c.moveTo(R * 0.25, -R * 0.8); c.lineTo(R * 0.3, 0); c.stroke();
    c.lineWidth = 2.5;
    for (var rb = 0; rb < 3; rb++) { c.beginPath(); c.moveTo(-R * 0.4, -R * 1.45 + rb * R * 0.2); c.lineTo(R * 0.4, -R * 1.45 + rb * R * 0.2); c.stroke(); }
    c.beginPath(); c.moveTo(0, -R * 1.6); c.lineTo(0, -R * 0.8); c.stroke();
    c.fillStyle = "#f5f5f4"; c.beginPath(); c.ellipse(R * 0.05, -R * 1.95, R * 0.42, R * 0.34, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.beginPath(); c.moveTo(R * 0.35, -R * 1.85); c.lineTo(R * 0.75, -R * 1.75); c.lineTo(R * 0.35, -R * 1.7); c.fill();
    c.fillStyle = "#ef4444"; c.beginPath(); c.arc(R * 0.12, -R * 2.0, R * 0.07, 0, Math.PI * 2); c.fill();
    // bone sword + shield
    c.strokeStyle = "#d6d3d1"; c.lineWidth = 4; c.beginPath(); c.moveTo(R * 0.85, -R * 0.5); c.lineTo(R * 1.05, -R * 2.2); c.stroke();
    c.fillStyle = "#57534e"; c.beginPath(); c.ellipse(-R * 0.75, -R * 1.1, R * 0.3, R * 0.42, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
  } else if (look === "steelgolem") {
    // bulky riveted steel golem
    c.fillStyle = "#475569"; c.fillRect(-R * 0.55, -R * 0.55, R * 0.42, R * 0.55); c.fillRect(R * 0.13, -R * 0.55, R * 0.42, R * 0.55);
    c.fillStyle = "#64748b";
    c.beginPath(); c.moveTo(-R * 0.85, -R * 0.5); c.lineTo(-R * 1.0, -R * 1.75); c.lineTo(R * 1.0, -R * 1.75); c.lineTo(R * 0.85, -R * 0.5); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#94a3b8"; c.fillRect(-R * 0.7, -R * 1.6, R * 1.4, R * 0.18);
    c.fillStyle = "#334155";
    c.beginPath(); c.arc(-R * 1.05, -R * 1.6, R * 0.38, 0, Math.PI * 2); c.arc(R * 1.05, -R * 1.6, R * 0.38, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.strokeStyle = "#475569"; c.lineWidth = R * 0.34;
    c.beginPath(); c.moveTo(-R * 1.05, -R * 1.4); c.lineTo(-R * 1.2, -R * 0.45 + wob * 2); c.moveTo(R * 1.05, -R * 1.4); c.lineTo(R * 1.25, -R * 0.4 - wob * 2); c.stroke();
    c.fillStyle = "#64748b"; c.fillRect(-R * 0.36, -R * 2.25, R * 0.72, R * 0.52); c.strokeStyle = "rgba(8,6,10,0.85)"; c.lineWidth = 2; c.strokeRect(-R * 0.36, -R * 2.25, R * 0.72, R * 0.52);
    c.fillStyle = "#67e8f9"; c.shadowColor = "#22d3ee"; c.shadowBlur = 8;
    c.fillRect(-R * 0.24, -R * 2.08, R * 0.16, R * 0.1); c.fillRect(R * 0.08, -R * 2.08, R * 0.16, R * 0.1);
    c.shadowBlur = 0;
    c.fillStyle = "#cbd5e1";
    for (var rv = 0; rv < 3; rv++) { c.beginPath(); c.arc(-R * 0.6 + rv * R * 0.6, -R * 1.25, R * 0.06, 0, Math.PI * 2); c.fill(); }
  } else if (look === "livingarmor") {
    // empty animated suit of armor, purple glow inside the visor
    c.fillStyle = "#334155"; c.fillRect(-R * 0.42, -R * 0.7, R * 0.3, R * 0.7); c.fillRect(R * 0.12, -R * 0.7, R * 0.3, R * 0.7);
    c.fillStyle = "#94a3b8";
    c.beginPath(); c.moveTo(-R * 0.55, -R * 0.65); c.lineTo(-R * 0.62, -R * 1.7); c.lineTo(R * 0.62, -R * 1.7); c.lineTo(R * 0.55, -R * 0.65); c.closePath(); c.fill(); _lkOutline(c);
    c.strokeStyle = "#475569"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, -R * 1.65); c.lineTo(0, -R * 0.7); c.moveTo(-R * 0.5, -R * 1.2); c.lineTo(R * 0.5, -R * 1.2); c.stroke();
    c.fillStyle = "#cbd5e1"; c.beginPath(); c.arc(-R * 0.72, -R * 1.62, R * 0.26, 0, Math.PI * 2); c.arc(R * 0.72, -R * 1.62, R * 0.26, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#64748b";
    c.beginPath(); c.moveTo(-R * 0.34, -R * 1.78); c.lineTo(-R * 0.3, -R * 2.35); c.quadraticCurveTo(0, -R * 2.6, R * 0.3, -R * 2.35); c.lineTo(R * 0.34, -R * 1.78); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#c084fc"; c.shadowColor = "#a855f7"; c.shadowBlur = 10;
    c.fillRect(-R * 0.24, -R * 2.18, R * 0.48, R * 0.1);
    c.shadowBlur = 0;
    c.strokeStyle = "#e2e8f0"; c.lineWidth = 3.2; c.beginPath(); c.moveTo(R * 0.85, -R * 0.35); c.lineTo(R * 1.0, -R * 2.3); c.stroke();
    c.strokeStyle = "#facc15"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(R * 0.68, -R * 0.72); c.lineTo(R * 1.05, -R * 0.6); c.stroke();
    c.fillStyle = "#7c3aed"; c.beginPath(); c.ellipse(-R * 0.85, -R * 1.05, R * 0.28, R * 0.4, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
  } else if (look === "darkmage") {
    // hooded dark robe with violet orb staff
    c.fillStyle = "#1e1b4b";
    c.beginPath(); c.moveTo(-R * 0.75, 0); c.lineTo(-R * 0.45, -R * 1.7); c.lineTo(R * 0.45, -R * 1.7); c.lineTo(R * 0.75, 0); c.closePath(); c.fill(); _lkOutline(c);
    c.strokeStyle = "#a78bfa"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-R * 0.6, -R * 0.25); c.lineTo(R * 0.6, -R * 0.25); c.stroke();
    c.fillStyle = "#312e81";
    c.beginPath(); c.moveTo(-R * 0.5, -R * 1.6); c.quadraticCurveTo(-R * 0.55, -R * 2.55, 0, -R * 2.65); c.quadraticCurveTo(R * 0.55, -R * 2.55, R * 0.5, -R * 1.6); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#05030a"; c.beginPath(); c.ellipse(R * 0.05, -R * 2.0, R * 0.3, R * 0.34, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e879f9"; c.shadowColor = "#d946ef"; c.shadowBlur = 9;
    c.beginPath(); c.arc(-R * 0.06, -R * 2.02, R * 0.06, 0, Math.PI * 2); c.arc(R * 0.17, -R * 2.02, R * 0.06, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#78350f"; c.lineWidth = 3; c.beginPath(); c.moveTo(R * 0.9, 0); c.lineTo(R * 0.95, -R * 2.3); c.stroke();
    c.fillStyle = "rgba(168, 85, 247, " + (0.7 + Math.abs(wob) * 0.3) + ")"; c.shadowColor = "#a855f7"; c.shadowBlur = 12;
    c.beginPath(); c.arc(R * 0.96, -R * 2.45, R * 0.22, 0, Math.PI * 2); c.fill();
  } else if (look === "flameshadow") {
    // burning wraith: flame-shaped body, ember eyes
    c.fillStyle = "rgba(249, 115, 22, 0.88)"; c.shadowColor = "#fb923c"; c.shadowBlur = 14;
    c.beginPath(); c.moveTo(-R * 0.6, -R * 0.2);
    c.quadraticCurveTo(-R * 0.9, -R * 1.2, -R * 0.35, -R * 1.8);
    c.quadraticCurveTo(-R * 0.2, -R * 2.5 + wob * 3, R * 0.05, -R * 2.75 - wob * 2);
    c.quadraticCurveTo(R * 0.25, -R * 2.2, R * 0.45, -R * 1.75);
    c.quadraticCurveTo(R * 0.9, -R * 1.1, R * 0.6, -R * 0.2);
    c.quadraticCurveTo(R * 0.3, -R * 0.55, 0, -R * 0.1 + wob * 2);
    c.quadraticCurveTo(-R * 0.3, -R * 0.5, -R * 0.6, -R * 0.2);
    c.closePath(); c.fill();
    c.fillStyle = "rgba(253, 224, 71, 0.9)";
    c.beginPath(); c.moveTo(-R * 0.28, -R * 0.5); c.quadraticCurveTo(-R * 0.3, -R * 1.4, 0, -R * 1.9 - wob * 2); c.quadraticCurveTo(R * 0.32, -R * 1.3, R * 0.26, -R * 0.5); c.closePath(); c.fill();
    c.shadowBlur = 0;
    c.fillStyle = "#450a0a";
    c.beginPath(); c.ellipse(-R * 0.14, -R * 1.75, R * 0.09, R * 0.13, 0, 0, Math.PI * 2); c.ellipse(R * 0.16, -R * 1.75, R * 0.09, R * 0.13, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(254, 215, 170, 0.8)"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-R * 0.55, -R * 1.2); c.quadraticCurveTo(-R * 1.0, -R * 1.0 + wob * 3, -R * 1.15, -R * 0.6); c.stroke();
  } else if (look === "ivorydemon") {
    // winged purple demon with ivory horns
    c.fillStyle = "#4c1d95";
    c.beginPath(); c.moveTo(-R * 0.4, -R * 1.6); c.quadraticCurveTo(-R * 1.6, -R * 2.6 + wob * 3, -R * 1.9, -R * 1.3); c.quadraticCurveTo(-R * 1.3, -R * 1.45, -R * 1.2, -R * 0.9); c.quadraticCurveTo(-R * 0.8, -R * 1.1, -R * 0.4, -R * 0.9); c.closePath(); c.fill(); _lkOutline(c);
    c.beginPath(); c.moveTo(R * 0.4, -R * 1.6); c.quadraticCurveTo(R * 1.6, -R * 2.6 - wob * 3, R * 1.9, -R * 1.3); c.quadraticCurveTo(R * 1.3, -R * 1.45, R * 1.2, -R * 0.9); c.quadraticCurveTo(R * 0.8, -R * 1.1, R * 0.4, -R * 0.9); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#5b21b6"; c.fillRect(-R * 0.45, -R * 0.75, R * 0.32, R * 0.75); c.fillRect(R * 0.13, -R * 0.75, R * 0.32, R * 0.75);
    c.fillStyle = "#6d28d9";
    c.beginPath(); c.moveTo(-R * 0.55, -R * 0.65); c.lineTo(-R * 0.7, -R * 1.7); c.lineTo(R * 0.7, -R * 1.7); c.lineTo(R * 0.55, -R * 0.65); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#7c3aed"; c.beginPath(); c.arc(0, -R * 2.0, R * 0.4, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#fef3c7";
    c.beginPath(); c.moveTo(-R * 0.3, -R * 2.25); c.quadraticCurveTo(-R * 0.75, -R * 2.5, -R * 0.6, -R * 3.0); c.quadraticCurveTo(-R * 0.35, -R * 2.6, -R * 0.08, -R * 2.35); c.closePath(); c.fill(); _lkOutline(c);
    c.beginPath(); c.moveTo(R * 0.3, -R * 2.25); c.quadraticCurveTo(R * 0.75, -R * 2.5, R * 0.6, -R * 3.0); c.quadraticCurveTo(R * 0.35, -R * 2.6, R * 0.08, -R * 2.35); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#fde047"; c.shadowColor = "#f59e0b"; c.shadowBlur = 8;
    c.beginPath(); c.arc(-R * 0.14, -R * 2.02, R * 0.07, 0, Math.PI * 2); c.arc(R * 0.14, -R * 2.02, R * 0.07, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = "#a8a29e"; c.lineWidth = 3; c.beginPath(); c.moveTo(R * 0.95, -R * 0.2); c.lineTo(R * 1.05, -R * 2.4); c.stroke();
    c.fillStyle = "#78716c"; c.beginPath(); c.moveTo(R * 0.8, -R * 2.2); c.lineTo(R * 1.05, -R * 2.75); c.lineTo(R * 1.3, -R * 2.2); c.closePath(); c.fill();
  } else if (look === "deatheye") {
    // floating giant eyeball with tentacles
    c.strokeStyle = "#6b21a8"; c.lineWidth = 3.2; c.lineCap = "round";
    for (var dt_ = 0; dt_ < 5; dt_++) {
      var dx0 = -R * 0.6 + dt_ * R * 0.3;
      c.beginPath(); c.moveTo(dx0, -R * 1.0); c.quadraticCurveTo(dx0 + Math.sin(t * 4 + dt_) * R * 0.25, -R * 0.5, dx0 + Math.sin(t * 3 + dt_ * 1.7) * R * 0.4, -R * 0.05); c.stroke();
    }
    c.fillStyle = "#f5f3ff"; c.shadowColor = "#f43f5e"; c.shadowBlur = 10;
    c.beginPath(); c.arc(0, -R * 1.55, R * 0.85, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.shadowBlur = 0;
    c.strokeStyle = "rgba(244, 63, 94, 0.6)"; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-R * 0.7, -R * 1.9); c.lineTo(-R * 0.4, -R * 1.7); c.moveTo(R * 0.65, -R * 1.2); c.lineTo(R * 0.4, -R * 1.4); c.stroke();
    c.fillStyle = "#be123c"; c.beginPath(); c.arc(R * 0.12, -R * 1.55, R * 0.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1c0510"; c.beginPath(); c.ellipse(R * 0.12, -R * 1.55, R * 0.12, R * 0.3, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(R * 0.0, -R * 1.7, R * 0.08, 0, Math.PI * 2); c.fill();
  } else if (look === "barlog") {
    // 炎魔・巴洛克: huge flame demon, horns, wings, flaming whip
    c.fillStyle = "rgba(127, 29, 29, 0.95)";
    c.beginPath(); c.moveTo(-R * 0.45, -R * 1.7); c.quadraticCurveTo(-R * 1.8, -R * 2.9 + wob * 3, -R * 2.1, -R * 1.2); c.lineTo(-R * 1.5, -R * 1.4); c.lineTo(-R * 1.3, -R * 0.8); c.lineTo(-R * 0.5, -R * 0.9); c.closePath(); c.fill(); _lkOutline(c);
    c.beginPath(); c.moveTo(R * 0.45, -R * 1.7); c.quadraticCurveTo(R * 1.8, -R * 2.9 - wob * 3, R * 2.1, -R * 1.2); c.lineTo(R * 1.5, -R * 1.4); c.lineTo(R * 1.3, -R * 0.8); c.lineTo(R * 0.5, -R * 0.9); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "rgba(249, 115, 22, " + (0.75 + Math.abs(wob) * 0.25) + ")"; c.shadowColor = "#f97316"; c.shadowBlur = 16;
    c.beginPath(); c.moveTo(-R * 0.7, -R * 0.6); c.quadraticCurveTo(-R * 0.3, -R * 0.1, 0, R * 0.15 + wob * 3); c.quadraticCurveTo(R * 0.35, -R * 0.15, R * 0.7, -R * 0.6); c.closePath(); c.fill();
    c.shadowBlur = 0;
    c.fillStyle = "#7f1d1d"; c.fillRect(-R * 0.5, -R * 0.95, R * 0.36, R * 0.6); c.fillRect(R * 0.14, -R * 0.95, R * 0.36, R * 0.6);
    c.fillStyle = "#991b1b";
    c.beginPath(); c.moveTo(-R * 0.7, -R * 0.8); c.lineTo(-R * 0.9, -R * 1.9); c.lineTo(R * 0.9, -R * 1.9); c.lineTo(R * 0.7, -R * 0.8); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#f97316"; c.shadowColor = "#fb923c"; c.shadowBlur = 10;
    c.beginPath(); c.moveTo(0, -R * 1.75); c.lineTo(-R * 0.2, -R * 1.35); c.lineTo(0, -R * 1.0); c.lineTo(R * 0.2, -R * 1.35); c.closePath(); c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = "#7f1d1d"; c.lineWidth = R * 0.26;
    c.beginPath(); c.moveTo(-R * 0.85, -R * 1.75); c.lineTo(-R * 1.25, -R * 1.0); c.moveTo(R * 0.85, -R * 1.75); c.lineTo(R * 1.2, -R * 1.2); c.stroke();
    c.fillStyle = "#b91c1c"; c.beginPath(); c.arc(0, -R * 2.2, R * 0.42, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#1c1917";
    c.beginPath(); c.moveTo(-R * 0.3, -R * 2.45); c.quadraticCurveTo(-R * 0.9, -R * 2.7, -R * 0.75, -R * 3.3); c.quadraticCurveTo(-R * 0.45, -R * 2.85, -R * 0.1, -R * 2.55); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(R * 0.3, -R * 2.45); c.quadraticCurveTo(R * 0.9, -R * 2.7, R * 0.75, -R * 3.3); c.quadraticCurveTo(R * 0.45, -R * 2.85, R * 0.1, -R * 2.55); c.closePath(); c.fill();
    c.fillStyle = "#fef08a"; c.shadowColor = "#fde047"; c.shadowBlur = 10;
    c.beginPath(); c.arc(-R * 0.15, -R * 2.22, R * 0.08, 0, Math.PI * 2); c.arc(R * 0.15, -R * 2.22, R * 0.08, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = "#fb923c"; c.lineWidth = 3; c.shadowColor = "#f97316"; c.shadowBlur = 10;
    c.beginPath(); c.moveTo(R * 1.2, -R * 1.2); c.quadraticCurveTo(R * 1.9, -R * 1.6 + wob * 4, R * 1.7, -R * 2.4); c.quadraticCurveTo(R * 1.5, -R * 3.0 - wob * 3, R * 2.2, -R * 3.1); c.stroke();
    c.shadowBlur = 0;
  } else if (look === "vampire") {
    // pale noble vampire, black-crimson cape, fangs
    c.fillStyle = "#450a0a";
    c.beginPath(); c.moveTo(-R * 0.35, -R * 1.8); c.lineTo(-R * 1.05, -R * 0.2 + wob * 2); c.lineTo(-R * 0.3, -R * 0.45); c.lineTo(R * 0.3, -R * 0.45); c.lineTo(R * 0.95, -R * 0.25 - wob * 2); c.lineTo(R * 0.35, -R * 1.8); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#111827"; c.fillRect(-R * 0.36, -R * 0.7, R * 0.26, R * 0.7); c.fillRect(R * 0.1, -R * 0.7, R * 0.26, R * 0.7);
    c.fillStyle = "#1f2937";
    c.beginPath(); c.moveTo(-R * 0.45, -R * 0.6); c.lineTo(-R * 0.5, -R * 1.7); c.lineTo(R * 0.5, -R * 1.7); c.lineTo(R * 0.45, -R * 0.6); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#e5e7eb"; c.beginPath(); c.moveTo(-R * 0.16, -R * 1.7); c.lineTo(0, -R * 1.25); c.lineTo(R * 0.16, -R * 1.7); c.closePath(); c.fill();
    c.fillStyle = "#9f1239"; c.beginPath(); c.arc(0, -R * 1.55, R * 0.07, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#7f1d1d";
    c.beginPath(); c.moveTo(-R * 0.5, -R * 1.7); c.lineTo(-R * 0.62, -R * 2.35); c.lineTo(R * 0.62, -R * 2.35); c.lineTo(R * 0.5, -R * 1.7); c.closePath(); c.fill();
    c.fillStyle = "#f1f5f9"; c.beginPath(); c.arc(R * 0.04, -R * 2.02, R * 0.34, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#0f0a0a";
    c.beginPath(); c.moveTo(-R * 0.32, -R * 2.1); c.quadraticCurveTo(-R * 0.1, -R * 2.55, R * 0.36, -R * 2.25); c.lineTo(R * 0.3, -R * 2.05); c.quadraticCurveTo(0, -R * 2.25, -R * 0.28, -R * 1.95); c.closePath(); c.fill();
    c.fillStyle = "#ef4444"; c.shadowColor = "#ef4444"; c.shadowBlur = 8;
    c.beginPath(); c.arc(-R * 0.08, -R * 2.05, R * 0.055, 0, Math.PI * 2); c.arc(R * 0.17, -R * 2.05, R * 0.055, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
    c.fillStyle = "#ffffff"; c.fillRect(R * 0.0, -R * 1.9, R * 0.04, R * 0.1); c.fillRect(R * 0.1, -R * 1.9, R * 0.04, R * 0.1);
  } else if (look === "zombieking") {
    // hulking crowned zombie king
    c.fillStyle = "#365314"; c.fillRect(-R * 0.55, -R * 0.6, R * 0.4, R * 0.6); c.fillRect(R * 0.15, -R * 0.6, R * 0.4, R * 0.6);
    c.fillStyle = "#4d7c0f";
    c.beginPath(); c.moveTo(-R * 0.8, -R * 0.5); c.lineTo(-R * 0.95, -R * 1.75); c.lineTo(R * 0.95, -R * 1.75); c.lineTo(R * 0.8, -R * 0.5); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#7f1d1d"; c.fillRect(-R * 0.8, -R * 0.85, R * 1.6, R * 0.22);
    c.strokeStyle = "#3f6212"; c.lineWidth = R * 0.3;
    c.beginPath(); c.moveTo(-R * 0.9, -R * 1.6); c.lineTo(-R * 1.35, -R * 0.9 + wob * 2); c.moveTo(R * 0.9, -R * 1.6); c.lineTo(R * 1.35, -R * 0.85 - wob * 2); c.stroke();
    c.fillStyle = "#65a30d"; c.beginPath(); c.arc(R * 0.05, -R * 2.05, R * 0.42, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#facc15";
    c.beginPath(); c.moveTo(-R * 0.4, -R * 2.3); c.lineTo(-R * 0.42, -R * 2.75); c.lineTo(-R * 0.2, -R * 2.5); c.lineTo(0, -R * 2.85); c.lineTo(R * 0.2, -R * 2.5); c.lineTo(R * 0.42, -R * 2.75); c.lineTo(R * 0.4, -R * 2.3); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#dc2626"; c.beginPath(); c.arc(0, -R * 2.42, R * 0.06, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fef08a"; c.shadowColor = "#84cc16"; c.shadowBlur = 8;
    c.beginPath(); c.arc(-R * 0.1, -R * 2.08, R * 0.07, 0, Math.PI * 2); c.arc(R * 0.2, -R * 2.08, R * 0.07, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = "#1a2e05"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-R * 0.1, -R * 1.85); c.lineTo(R * 0.25, -R * 1.82); c.stroke();
  } else if (look === "mummyking") {
    // bandaged mummy king with gold mask and crook
    c.fillStyle = "#a8956a"; c.fillRect(-R * 0.4, -R * 0.65, R * 0.3, R * 0.65); c.fillRect(R * 0.1, -R * 0.65, R * 0.3, R * 0.65);
    c.fillStyle = "#d6c28a";
    c.beginPath(); c.moveTo(-R * 0.55, -R * 0.55); c.lineTo(-R * 0.6, -R * 1.75); c.lineTo(R * 0.6, -R * 1.75); c.lineTo(R * 0.55, -R * 0.55); c.closePath(); c.fill(); _lkOutline(c);
    c.strokeStyle = "rgba(120, 90, 40, 0.55)"; c.lineWidth = 1.4;
    for (var bw = 0; bw < 4; bw++) { c.beginPath(); c.moveTo(-R * 0.55, -R * 0.75 - bw * R * 0.25); c.lineTo(R * 0.55, -R * 0.85 - bw * R * 0.25); c.stroke(); }
    c.fillStyle = "#eab308"; c.fillRect(-R * 0.62, -R * 1.35, R * 1.24, R * 0.16);
    c.strokeStyle = "#d6c28a"; c.lineWidth = R * 0.2;
    c.beginPath(); c.moveTo(-R * 0.55, -R * 1.55); c.lineTo(-R * 1.05, -R * 1.25 + wob * 2); c.moveTo(R * 0.55, -R * 1.55); c.lineTo(R * 0.95, -R * 1.3); c.stroke();
    c.fillStyle = "#e0cc96"; c.beginPath(); c.arc(0, -R * 2.05, R * 0.38, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#facc15";
    c.beginPath(); c.moveTo(-R * 0.46, -R * 2.0); c.lineTo(-R * 0.4, -R * 2.55); c.lineTo(R * 0.4, -R * 2.55); c.lineTo(R * 0.46, -R * 2.0); c.quadraticCurveTo(0, -R * 1.75, -R * 0.46, -R * 2.0); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#1d4ed8"; c.fillRect(-R * 0.3, -R * 2.42, R * 0.6, R * 0.08);
    c.fillStyle = "#0c0a09"; c.fillRect(-R * 0.24, -R * 2.2, R * 0.16, R * 0.07); c.fillRect(R * 0.08, -R * 2.2, R * 0.16, R * 0.07);
    c.fillStyle = "#22d3ee"; c.fillRect(-R * 0.2, -R * 2.19, R * 0.08, R * 0.05); c.fillRect(R * 0.12, -R * 2.19, R * 0.08, R * 0.05);
    c.strokeStyle = "#facc15"; c.lineWidth = 3; c.beginPath(); c.moveTo(R * 1.0, 0); c.lineTo(R * 1.0, -R * 2.2); c.quadraticCurveTo(R * 1.0, -R * 2.55, R * 0.7, -R * 2.45); c.stroke();
  } else if (look === "pantherknight") {
    // black panther-headed knight in dark plate with spear
    c.strokeStyle = "#111118"; c.lineWidth = R * 0.16;
    c.beginPath(); c.moveTo(-R * 0.5, -R * 0.9); c.quadraticCurveTo(-R * 1.2, -R * 0.8, -R * 1.3, -R * 1.6 + wob * 3); c.stroke();
    c.fillStyle = "#18181b"; c.fillRect(-R * 0.42, -R * 0.75, R * 0.3, R * 0.75); c.fillRect(R * 0.12, -R * 0.75, R * 0.3, R * 0.75);
    c.fillStyle = "#27272a";
    c.beginPath(); c.moveTo(-R * 0.55, -R * 0.65); c.lineTo(-R * 0.68, -R * 1.7); c.lineTo(R * 0.68, -R * 1.7); c.lineTo(R * 0.55, -R * 0.65); c.closePath(); c.fill(); _lkOutline(c);
    c.strokeStyle = "#a1a1aa"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-R * 0.5, -R * 1.2); c.lineTo(R * 0.5, -R * 1.2); c.stroke();
    c.fillStyle = "#3f3f46"; c.beginPath(); c.arc(-R * 0.78, -R * 1.62, R * 0.26, 0, Math.PI * 2); c.arc(R * 0.78, -R * 1.62, R * 0.26, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#09090b";
    c.beginPath(); c.ellipse(R * 0.08, -R * 2.02, R * 0.42, R * 0.36, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.beginPath(); c.moveTo(-R * 0.3, -R * 2.25); c.lineTo(-R * 0.4, -R * 2.65); c.lineTo(-R * 0.08, -R * 2.32); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(R * 0.42, -R * 2.25); c.lineTo(R * 0.5, -R * 2.65); c.lineTo(R * 0.18, -R * 2.32); c.closePath(); c.fill();
    c.fillStyle = "#18181b"; c.beginPath(); c.ellipse(R * 0.42, -R * 1.92, R * 0.2, R * 0.14, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fde047"; c.shadowColor = "#facc15"; c.shadowBlur = 8;
    c.beginPath(); c.ellipse(-R * 0.06, -R * 2.08, R * 0.09, R * 0.05, 0, 0, Math.PI * 2); c.ellipse(R * 0.22, -R * 2.08, R * 0.09, R * 0.05, 0, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = "#71717a"; c.lineWidth = 3; c.beginPath(); c.moveTo(R * 1.0, R * 0.05); c.lineTo(R * 1.1, -R * 2.6); c.stroke();
    c.fillStyle = "#e4e4e7"; c.beginPath(); c.moveTo(R * 0.98, -R * 2.55); c.lineTo(R * 1.12, -R * 3.05); c.lineTo(R * 1.24, -R * 2.55); c.closePath(); c.fill();
  } else if (look === "zenith") {
    // 潔尼斯女王分身: spectral queen in flowing magenta gown and crown
    c.fillStyle = "rgba(134, 25, 143, 0.9)";
    c.beginPath(); c.moveTo(-R * 0.95, 0); c.quadraticCurveTo(-R * 0.6, -R * 0.9, -R * 0.4, -R * 1.7); c.lineTo(R * 0.4, -R * 1.7); c.quadraticCurveTo(R * 0.6, -R * 0.9, R * 0.95 + wob * 2, 0); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#c026d3"; c.beginPath(); c.moveTo(-R * 0.3, -R * 1.65); c.lineTo(0, -R * 0.2); c.lineTo(R * 0.3, -R * 1.65); c.closePath(); c.fill();
    c.strokeStyle = "#f0abfc"; c.lineWidth = R * 0.16;
    c.beginPath(); c.moveTo(-R * 0.4, -R * 1.55); c.lineTo(-R * 0.85, -R * 1.1 + wob * 2); c.moveTo(R * 0.4, -R * 1.55); c.lineTo(R * 0.8, -R * 1.8 - wob * 2); c.stroke();
    c.fillStyle = "#3b0764";
    c.beginPath(); c.moveTo(-R * 0.42, -R * 1.8); c.quadraticCurveTo(-R * 0.55, -R * 2.6, 0, -R * 2.5); c.quadraticCurveTo(R * 0.55, -R * 2.6, R * 0.42, -R * 1.55); c.lineTo(R * 0.3, -R * 1.9); c.lineTo(-R * 0.3, -R * 1.9); c.closePath(); c.fill();
    c.fillStyle = "#f5d0fe"; c.beginPath(); c.ellipse(0, -R * 2.05, R * 0.28, R * 0.34, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = "#facc15";
    c.beginPath(); c.moveTo(-R * 0.3, -R * 2.32); c.lineTo(-R * 0.32, -R * 2.7); c.lineTo(-R * 0.12, -R * 2.48); c.lineTo(0, -R * 2.8); c.lineTo(R * 0.12, -R * 2.48); c.lineTo(R * 0.32, -R * 2.7); c.lineTo(R * 0.3, -R * 2.32); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#e879f9"; c.shadowColor = "#f0abfc"; c.shadowBlur = 9;
    c.beginPath(); c.arc(-R * 0.1, -R * 2.06, R * 0.05, 0, Math.PI * 2); c.arc(R * 0.1, -R * 2.06, R * 0.05, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
    c.fillStyle = "rgba(240, 171, 252, " + (0.6 + Math.abs(wob) * 0.4) + ")"; c.shadowColor = "#e879f9"; c.shadowBlur = 12;
    c.beginPath(); c.arc(R * 0.85, -R * 1.9 - wob * 2, R * 0.2, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
  } else if (look === "ugnusguard" || look === "ugnus") {
    // crimson royal guard of 烏格奴斯; boss wears gold crown and greatsword
    var ugBoss = look === "ugnus";
    c.fillStyle = "#450a0a"; c.fillRect(-R * 0.45, -R * 0.75, R * 0.32, R * 0.75); c.fillRect(R * 0.13, -R * 0.75, R * 0.32, R * 0.75);
    c.fillStyle = ugBoss ? "#7f1d1d" : "#991b1b";
    c.beginPath(); c.moveTo(-R * 0.6, -R * 0.65); c.lineTo(-R * 0.75, -R * 1.75); c.lineTo(R * 0.75, -R * 1.75); c.lineTo(R * 0.6, -R * 0.65); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#f5c542"; c.fillRect(-R * 0.12, -R * 1.7, R * 0.24, R * 1.0);
    c.fillStyle = "#b91c1c";
    c.beginPath(); c.moveTo(-R * 0.55, -R * 0.7); c.lineTo(-R * 0.7, -R * 0.05); c.lineTo(R * 0.7, -R * 0.05); c.lineTo(R * 0.55, -R * 0.7); c.closePath(); c.fill();
    c.fillStyle = "#f5c542"; c.beginPath(); c.arc(-R * 0.85, -R * 1.68, R * 0.3, 0, Math.PI * 2); c.arc(R * 0.85, -R * 1.68, R * 0.3, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.fillStyle = ugBoss ? "#f5c542" : "#44403c";
    c.beginPath(); c.moveTo(-R * 0.36, -R * 1.8); c.lineTo(-R * 0.34, -R * 2.35); c.quadraticCurveTo(0, -R * 2.62, R * 0.34, -R * 2.35); c.lineTo(R * 0.36, -R * 1.8); c.closePath(); c.fill(); _lkOutline(c);
    c.fillStyle = "#ef4444"; c.shadowColor = "#ef4444"; c.shadowBlur = 8;
    c.fillRect(-R * 0.24, -R * 2.18, R * 0.48, R * 0.09);
    c.shadowBlur = 0;
    if (ugBoss) {
      c.fillStyle = "#7f1d1d";
      c.beginPath(); c.moveTo(-R * 0.5, -R * 1.8); c.lineTo(-R * 1.0, -R * 0.1 + wob * 2); c.lineTo(R * 1.0, -R * 0.1 - wob * 2); c.lineTo(R * 0.5, -R * 1.8); c.closePath(); c.fill();
      c.fillStyle = "#fde047";
      c.beginPath(); c.moveTo(-R * 0.38, -R * 2.45); c.lineTo(-R * 0.45, -R * 3.0); c.lineTo(-R * 0.18, -R * 2.7); c.lineTo(0, -R * 3.15); c.lineTo(R * 0.18, -R * 2.7); c.lineTo(R * 0.45, -R * 3.0); c.lineTo(R * 0.38, -R * 2.45); c.closePath(); c.fill(); _lkOutline(c);
      c.fillStyle = "#dc2626"; c.beginPath(); c.arc(0, -R * 2.62, R * 0.07, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#e7e5e4"; c.strokeStyle = "rgba(8,6,10,0.85)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(R * 1.05, -R * 0.1); c.lineTo(R * 1.15, -R * 2.7); c.lineTo(R * 1.35, -R * 3.0); c.lineTo(R * 1.45, -R * 2.65); c.lineTo(R * 1.3, -R * 0.1); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = "#f5c542"; c.lineWidth = 4; c.beginPath(); c.moveTo(R * 0.85, -R * 0.55); c.lineTo(R * 1.55, -R * 0.45); c.stroke();
    } else {
      c.fillStyle = "#b91c1c"; c.beginPath(); c.moveTo(-R * 0.08, -R * 2.45); c.quadraticCurveTo(0, -R * 3.0, R * 0.3, -R * 2.8); c.quadraticCurveTo(R * 0.05, -R * 2.7, R * 0.08, -R * 2.45); c.closePath(); c.fill();
      c.strokeStyle = "#d6d3d1"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(R * 1.0, -R * 0.2); c.lineTo(R * 1.15, -R * 2.5); c.stroke();
      c.fillStyle = "#f5c542"; c.beginPath(); c.ellipse(-R * 0.95, -R * 1.05, R * 0.32, R * 0.46, 0, 0, Math.PI * 2); c.fill(); _lkOutline(c);
      c.fillStyle = "#7f1d1d"; c.beginPath(); c.ellipse(-R * 0.95, -R * 1.05, R * 0.18, R * 0.3, 0, 0, Math.PI * 2); c.fill();
    }
  } else if (look === "seadragon") {
    // serpentine water dragon
    c.strokeStyle = "#0e7490"; c.lineWidth = R * 0.55; c.lineCap = "round";
    c.beginPath(); c.moveTo(-R * 1.6, -R * 0.2 + wob * 3); c.quadraticCurveTo(-R * 0.8, -R * 0.9, -R * 0.2, -R * 0.6); c.quadraticCurveTo(R * 0.3, -R * 1.2, R * 0.2, -R * 1.6); c.stroke();
    c.fillStyle = "#06b6d4";
    c.beginPath(); c.ellipse(R * 0.35, -R * 1.85, R * 0.7, R * 0.45, -0.2, 0, Math.PI * 2); c.fill(); _lkOutline(c);
    c.beginPath(); c.moveTo(R * 0.8, -R * 1.95); c.lineTo(R * 1.6, -R * 1.75); c.lineTo(R * 0.85, -R * 1.55); c.closePath(); c.fill(); _lkOutline(c);
    // fins
    c.fillStyle = "#67e8f9";
    c.beginPath(); c.moveTo(R * 0.1, -R * 2.2); c.lineTo(-R * 0.3, -R * 2.9); c.lineTo(R * 0.5, -R * 2.25); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-R * 0.3, -R * 1.0); c.lineTo(-R * 1.0, -R * 1.6); c.lineTo(-R * 0.1, -R * 1.3); c.closePath(); c.fill();
    c.fillStyle = "#fef08a"; c.shadowColor = "#22d3ee"; c.shadowBlur = 10;
    c.beginPath(); c.arc(R * 0.45, -R * 1.95, R * 0.11, 0, Math.PI * 2); c.fill();
  } else {
    c.restore();
    return false;
  }
  c.restore();

  if (e.miniBoss) {
    c.save();
    c.strokeStyle = "#fde047"; c.lineWidth = 2; c.shadowColor = "#facc15"; c.shadowBlur = 12;
    c.beginPath(); c.ellipse(e.x, fy, rx * 1.25, rx * 0.5, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  }
  if (e.windup > 0) {
    c.save(); c.fillStyle = "#ff4433"; c.shadowColor = "#ff2211"; c.shadowBlur = 12;
    c.beginPath(); c.arc(e.x, e.y - 54, 4 + (1 - e.windup / 0.35) * 4, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  return true;
}

/* ========== v1.82c: VIRTUAL CLAN ALLIES (虛擬盟友) — 城堡內殿 & 攻城／守城 ========== */
var CLAN_ALLY_NAMES = ["苗栗小五郎", "軟今天", "烤秋琴", "咖哩涼", "夏夕夏景", "靈刀武西郎", "火雞味鍋巴", "含笑半步癲", "奪命香雞腿", "一賣裝專用", "V掛網機V", "我要打十個", "謝謝你9527", "可是瑞凡", "常威打來福", "老爺我還要"];
var INNER_HALL_ALLY_LINES = ["「城主好！」", "「今天幾點打架？」", "「內殿發水喔～」", "「剛剛在龍6被思克巴圍毆差點飛」", "「海底打蟹怪順便找卡司特王」", "「守城我一定到！」", "「城主裝備太帥了吧」", "「火龍窟的不死鳥掉寶超讚」", "「等等一起去古魯丁找卡司特王！」"];
var SIEGE_ALLY_LINES = ["「保護城主！」", "「敵盟衝過來了，集火！」", "「紅水喝起來別倒！」", "「守住王座！」", "「這座城是我們的！」", "「兄弟們頂住！」"];

function spawnInnerHallAllies() {
  var spots = [
    { x: 330, y: 380 }, { x: 905, y: 372 }, { x: 300, y: 520 }, { x: 940, y: 515 },
    { x: 372, y: 640 }, { x: 872, y: 636 }, { x: 455, y: 440 }, { x: 790, y: 446 }
  ];
  var pool = CLAN_ALLY_NAMES.slice();
  var list = [];
  var n = 7;
  var classes = ["knight", "elf", "mage", "royal"];
  for (var i = 0; i < n; i++) {
    var ni = Math.floor(Math.random() * pool.length);
    var nm = pool.splice(ni, 1)[0] || ("血盟成員" + (i + 1));
    list.push({
      id: uid(), name: nm, classId: classes[i % classes.length],
      x: spots[i].x, y: spots[i].y, hx: spots[i].x, hy: spots[i].y,
      tx: spots[i].x, ty: spots[i].y, wait: rand(0.5, 2.5),
      facing: Math.random() < 0.5 ? -1 : 1, walkAnim: rand(0, 6), moving: false,
      chatText: i < 3 ? INNER_HALL_ALLY_LINES[i] : null, chatTimer: i < 3 ? 3.2 : 0, chatCd: rand(2, 6),
      isVirtualClanAlly: true, friendly: true
    });
  }
  G.innerHallAllies = list;
}

function updateInnerHallAllies(dt) {
  if (!G.inInnerHall) return;
  if (!G.innerHallAllies) spawnInnerHallAllies();
  var list = G.innerHallAllies;
  for (var i = 0; i < list.length; i++) {
    var a = list[i];
    a.wait -= dt;
    if (a.wait <= 0 && dist(a.x, a.y, a.tx, a.ty) < 4) {
      a.tx = clamp(a.hx + rand(-46, 46), 250, 990);
      a.ty = clamp(a.hy + rand(-34, 34), 230, 690);
      // keep off the central carpet lane a bit and away from NPCs
      a.wait = rand(1.2, 3.2);
    }
    var d = dist(a.x, a.y, a.tx, a.ty);
    a.moving = false;
    if (d > 3) {
      var sp = 42 * dt;
      var ang = Math.atan2(a.ty - a.y, a.tx - a.x);
      a.x += Math.cos(ang) * Math.min(sp, d);
      a.y += Math.sin(ang) * Math.min(sp, d);
      if (Math.abs(Math.cos(ang)) > 0.1) a.facing = Math.cos(ang) < 0 ? -1 : 1;
      a.moving = true;
      a.walkAnim += dt * 8;
    }
    if (a.chatTimer > 0) a.chatTimer -= dt;
    a.chatCd -= dt;
    if (a.chatCd <= 0) {
      a.chatCd = rand(4.5, 9);
      a.chatText = pick(INNER_HALL_ALLY_LINES);
      a.chatTimer = 3.0;
    }
  }
}

function drawInnerHallAllies(c) {
  var list = G.innerHallAllies || [];
  for (var i = 0; i < list.length; i++) {
    var a = list[i];
    var sheetKey = a.classId === "elf" ? "elf_sheet" : (a.classId === "mage" ? "mage_sheet" : "knight_sheet");
    var sheetImg = SpriteImgs[sheetKey];
    var targetH = 84;
    c.save();
    c.strokeStyle = "#34d399"; c.lineWidth = 2.2; c.globalAlpha = 0.9;
    c.shadowColor = "#34d399"; c.shadowBlur = 8;
    c.beginPath(); c.ellipse(a.x, a.y + 14, 24, 9, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
    var col = a.moving ? Math.floor(a.walkAnim * 0.95) % 4 : 0;
    if (spriteReady(sheetImg)) {
      drawHeroSheetFrame(c, sheetImg, 0, col, a.x, a.y + 16, targetH, a.facing < 0, { glowColor: "#6ee7b7", glowBlur: 6 });
    } else {
      drawFallbackFigure(c, a.classId, a.x, a.y + 16, targetH, true);
    }
    var barY = a.y - targetH + 6;
    c.save();
    c.textAlign = "center";
    c.font = "900 11.5px sans-serif";
    c.strokeStyle = "#000"; c.lineWidth = 3.2;
    var label = "🛡️[血盟] " + a.name;
    c.strokeText(label, a.x, barY - 4);
    c.fillStyle = "#5eead4";
    c.fillText(label, a.x, barY - 4);
    c.font = "bold 10px sans-serif";
    c.strokeText("虛擬盟友", a.x, barY - 18);
    c.fillStyle = "#a7f3d0";
    c.fillText("虛擬盟友", a.x, barY - 18);
    if (a.chatTimer > 0 && a.chatText) {
      var alpha = Math.min(1, a.chatTimer / 0.5);
      _ihBubble(c, a.x, barY - 26, a.chatText, alpha);
    }
    c.restore();
  }
}

function makeSiegeClanAlly(name, classId, x, y, defense) {
  return {
    id: uid(), isVPlayer: true, name: "🛡️[血盟] " + name, clanName: name, classId: classId,
    isAlly: true, isVirtualClanAlly: true, isSiegeDefender: false, hostile: false,
    x: x, y: y, vx: 0, vy: 0, hp: defense ? 1500 : 1100, maxHp: defense ? 1500 : 1100,
    atk: defense ? 62 : 56, spd: 168, radius: 17, atkCd: 0.4, atkDur: 0.36,
    walkAnim: 0, facing: defense ? Math.PI / 2 : -Math.PI / 2, flash: 0, swingAnim: 0, level: 12,
    potions: 12, potCd: 0, chatText: "", chatTimer: 0, clanChatCd: rand(2, 6)
  };
}

function decorateSiegeClanAllies(floor, defense) {
  if (!floor) return;
  if (!floor.vplayers) floor.vplayers = [];
  var kept = [];
  for (var i = 0; i < floor.vplayers.length; i++) if (!floor.vplayers[i].isAlly) kept.push(floor.vplayers[i]);
  var sx = floor.spawn.x, sy = floor.spawn.y;
  var count = 6;
  var pool = CLAN_ALLY_NAMES.slice();
  var classes = ["knight", "elf", "mage"];
  var offs = [[-110, -10], [110, -10], [-64, 52], [64, 52], [0, -62], [0, 84], [-140, 60]];
  for (var k = 0; k < count; k++) {
    var ni = Math.floor(Math.random() * pool.length);
    var nm = pool.splice(ni, 1)[0];
    var al = makeSiegeClanAlly(nm, classes[k % 3], sx + offs[k][0], sy + offs[k][1], !!defense);
    if (k === 0) { al.chatText = SIEGE_ALLY_LINES[0]; al.chatTimer = 3.2; }
    kept.push(al);
  }
  floor.vplayers = kept;
  floor.clanAllyRespawn = [];
}

function updateClanAllySupport(dt) {
  if (!G.siege || !G.floor || !G.floor.vplayers) return;
  var q = G.floor.clanAllyRespawn;
  if (q && q.length) {
    for (var i = q.length - 1; i >= 0; i--) {
      q[i].t -= dt;
      if (q[i].t <= 0) {
        var src = q[i].vp;
        q.splice(i, 1);
        var p = G.player;
        src.hp = src.maxHp;
        src.x = p.x + rand(-50, 50); src.y = p.y + rand(30, 70);
        src.potions = 12;
        src.chatText = "「重整旗鼓，回來支援！」"; src.chatTimer = 2.6;
        G.floor.vplayers.push(src);
        G.effects.push({ type: "summon_circle", x: src.x, y: src.y, color: "#34d399", life: 0.7, maxLife: 0.7 });
      }
    }
  }
  for (var j = 0; j < G.floor.vplayers.length; j++) {
    var vp = G.floor.vplayers[j];
    if (!vp.isVirtualClanAlly || vp.hp <= 0) continue;
    if (vp.potions == null) vp.potions = 12;
    vp.clanChatCd = (vp.clanChatCd == null ? rand(3, 7) : vp.clanChatCd) - dt;
    if (vp.clanChatCd <= 0) {
      vp.clanChatCd = rand(5, 10);
      if (!(vp.chatTimer > 0.4)) { vp.chatText = pick(SIEGE_ALLY_LINES); vp.chatTimer = 2.6; }
    }
  }
}
