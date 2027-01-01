/* Mejora progresiva del Journal: filtro, selector de Series y descargas SVG/PNG. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  function bindFilter(input) {
    var grid = document.querySelector(input.dataset.filterTarget || "");
    if (!grid) return;
    var items = Array.from(grid.querySelectorAll("[data-filter-item]"));
    var countEl = document.getElementById(input.dataset.filterCount || "");
    var template = input.dataset.template || "{shown} / {total}";
    function update() {
      var q = (input.value || "").toLowerCase().trim();
      var asset = (input.dataset.assetClass || "").trim();
      var shown = 0;
      items.forEach(function (el) {
        var haystack = (el.dataset.search || el.textContent || "").toLowerCase();
        var rowAsset = (el.getAttribute("data-asset-class") || "").trim();
        var assetHit = !asset || rowAsset === asset;
        var hit = assetHit && (!q || haystack.indexOf(q) !== -1);
        el.hidden = !hit;
        if (hit) shown += 1;
      });
      if (countEl) {
        countEl.textContent = template
          .replace("{shown}", String(shown))
          .replace("{total}", String(items.length));
      }
    }
    input.addEventListener("input", update);
    update();
  }

  function escXml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtNum(value, decimals, lang) {
    var num = Number(value);
    if (!isFinite(num)) return "";
    if (Math.abs(num) < 0.5 * Math.pow(10, -decimals)) num = 0;
    try {
      return num.toLocaleString(lang === "es" ? "es-ES" : "en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    } catch (_) {
      return num.toFixed(decimals);
    }
  }

  function buildSeriesSvg(profile, lang, ariaLabel, compact) {
    var points = (profile.points || []).map(function (pt) {
      return [pt[0], Number(pt[1])];
    });
    if (!points.length) return "";
    var xs = points.map(function (pt) { return pt[0]; });
    var ys = points.map(function (pt) { return pt[1]; });
    if (!xs.length) return "";

    var W = compact ? 460 : 900;
    var H = compact ? 300 : 360;
    var ml = compact ? 62 : 68;
    var mr = compact ? 12 : 20;
    var mt = 16;
    var mb = compact ? 36 : 42;
    var yTicks = compact ? 4 : 5;
    var xTicks = compact ? 3 : 5;
    var pw = W - ml - mr, ph = H - mt - mb;
    var xMin = Math.min.apply(null, xs);
    var xMax = Math.max.apply(null, xs);
    if (xMax <= xMin) xMax = xMin + 1;
    var yLo = Math.min(0, Math.min.apply(null, ys));
    var yHi = Math.max(0, Math.max.apply(null, ys));
    var yPad = (yHi - yLo) * 0.06 || 1;
    yLo -= yPad;
    yHi += yPad;

    function px(v) { return ml + (v - xMin) / (xMax - xMin) * pw; }
    function py(v) { return mt + (yHi - v) / (yHi - yLo) * ph; }
    function monthLabel(ord) {
      var d = new Date((ord - 719163) * 86400000);
      var m = String(d.getUTCMonth() + 1).padStart(2, "0");
      return d.getUTCFullYear() + "-" + m;
    }

    var textAttrs = ' fill="var(--color-muted)" font-family="var(--font-mono)" font-size="' + (compact ? "11.5" : "12.5") + '"';
    var out = [
      '<svg xmlns="http://www.w3.org/2000/svg" class="chart-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + escXml(ariaLabel) + '">',
      "<title>" + escXml(ariaLabel) + "</title>"
    ];
    var i;
    for (i = 0; i < yTicks; i++) {
      var val = yLo + (yHi - yLo) * i / (yTicks - 1);
      var y = py(val);
      out.push('<line class="chart-grid" stroke="var(--color-border)" stroke-width="1" x1="' + ml + '" y1="' + y.toFixed(1) +
        '" x2="' + (W - mr) + '" y2="' + y.toFixed(1) + '"/>');
      out.push('<text class="chart-text"' + textAttrs + ' x="' + (ml - 8) + '" y="' + (y + 4).toFixed(1) +
        '" text-anchor="end">' + escXml(fmtNum(val, 1, lang)) + " %</text>");
    }
    for (i = 0; i < xTicks; i++) {
      var xv = xMin + (xMax - xMin) * i / (xTicks - 1);
      var x = px(xv);
      out.push('<line class="chart-grid" stroke="var(--color-border)" stroke-width="1" x1="' + x.toFixed(1) + '" y1="' + mt +
        '" x2="' + x.toFixed(1) + '" y2="' + (H - mb) + '"/>');
      var anchor = x < ml + 12 ? "start" : (x > W - mr - 12 ? "end" : "middle");
      out.push('<text class="chart-text"' + textAttrs + ' x="' + x.toFixed(1) + '" y="' + (H - mb + 24) +
        '" text-anchor="' + anchor + '">' + escXml(monthLabel(xv)) + "</text>");
    }
    var d = "M" + points.map(function (pt) {
      return px(pt[0]).toFixed(1) + "," + py(pt[1]).toFixed(1);
    }).join(" L");
    out.push('<path d="' + d + '" fill="none" stroke="' + profile.color +
      '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>');
    out.push("</svg>");
    return out.join("");
  }

  function initSeriesChart() {
    var dataEl = document.getElementById("series-data");
    var host = document.getElementById("series-chart");
    if (!dataEl || !host) return;
    var payload;
    try {
      payload = JSON.parse(dataEl.textContent);
    } catch (_) {
      return;
    }
    var profileSel = document.getElementById("series-profile");
    var balanceInput = document.getElementById("series-balance");
    var balanceLabel = document.getElementById("series-balance-label");
    var balanceOutput = document.getElementById("series-balance-output");
    var legendEl = document.getElementById("series-legend");
    var statusEl = document.getElementById("series-status");
    var netPnlEl = document.getElementById("series-net-pnl");
    var finalBalanceEl = document.getElementById("series-final-balance");
    var returnEl = document.getElementById("series-return");
    var annualReturnEl = document.getElementById("series-annual-return");
    var tradesEl = document.getElementById("series-trades");
    var enginesEl = document.getElementById("series-engines");
    var timeline = document.getElementById("series-timeline");
    if (!profileSel || !balanceInput || !payload || !payload.profiles) return;
    var lastCompact = null;

    function findProfile(key) {
      for (var i = 0; i < payload.profiles.length; i++) {
        if (payload.profiles[i].key === key) return payload.profiles[i];
      }
      return payload.profiles[0];
    }

    function formatUsd(value) {
      return fmtNum(value, 2, payload.lang) + " USD";
    }

    function render() {
      var profile = findProfile(profileSel.value);
      var selectedStep = null;
      var selectedProfile = profile;
      var balance = Number(profile.base_capital) || Number(payload.fixedCapital) || 100000;
      var tradeCount = profile.trade_count;
      var activeEngineCount = profile.active_engine_count;
      var capitalSteps = profile.capital_steps || [];
      if (capitalSteps.length) {
        var index = Math.max(0, Math.min(
          Number(balanceInput.value) || 0,
          capitalSteps.length - 1
        ));
        balanceInput.min = "0";
        balanceInput.max = String(capitalSteps.length - 1);
        balanceInput.step = "1";
        balanceInput.disabled = false;
        balanceInput.value = String(index);
        selectedStep = capitalSteps[index];
        selectedProfile = Object.assign({}, profile, { points: selectedStep.points });
        balance = Number(selectedStep.capital) || balance;
        tradeCount = selectedStep.trade_count;
        activeEngineCount = selectedStep.active_engine_count;
      } else {
        balanceInput.disabled = true;
      }
      var capitalText = fmtNum(balance, 0, payload.lang);
      if (balanceLabel) {
        balanceLabel.textContent = selectedStep
          ? payload.labels.ownCapital
          : payload.labels.evaluationCapital;
      }
      var aria = payload.labels.aria
        .replace("{profile}", profile.label)
        .replace("{capital}", capitalText)
        .replace("{engines}", fmtNum(activeEngineCount, 0, payload.lang));
      var compact = (host.clientWidth || 900) < 560;
      lastCompact = compact;
      var svg = buildSeriesSvg(selectedProfile, payload.lang, aria, compact);
      if (svg) host.innerHTML = svg;
      host.setAttribute("aria-label", aria);
      if (legendEl) {
        legendEl.innerHTML = '<li><span class="legend-swatch" style="background:' +
          profile.color + '" aria-hidden="true"></span>' + escXml(profile.label) + "</li>";
      }
      var finalReturnPct = Number(profile.points[profile.points.length - 1][1]);
      var activePoints = profile.points;
      if (selectedStep && selectedStep.points.length) {
        finalReturnPct = Number(selectedStep.points[selectedStep.points.length - 1][1]);
        activePoints = selectedStep.points;
      }
      var yearsSpan = 0;
      if (activePoints && activePoints.length >= 2) {
        yearsSpan = Math.max(0.01, (Number(activePoints[activePoints.length - 1][0]) - Number(activePoints[0][0])) / 365.25);
      }
      var annualReturnPct = yearsSpan > 0 ? finalReturnPct / yearsSpan : 0;
      var finalPnl = balance * finalReturnPct / 100;
      if (balanceOutput) balanceOutput.textContent = capitalText + " USD";
      balanceInput.setAttribute("aria-valuetext", capitalText + " USD");
      if (netPnlEl) netPnlEl.textContent = formatUsd(finalPnl);
      if (returnEl) returnEl.textContent = fmtNum(finalReturnPct, 2, payload.lang) + " %";
      if (annualReturnEl) annualReturnEl.textContent = fmtNum(annualReturnPct, 2, payload.lang) + " % / " + (payload.lang === "es" ? "año" : "yr");
      if (finalBalanceEl) finalBalanceEl.textContent = formatUsd(balance + finalPnl);
      if (tradesEl) tradesEl.textContent = fmtNum(tradeCount, 0, payload.lang);
      if (enginesEl) enginesEl.textContent = fmtNum(activeEngineCount, 0, payload.lang);
      if (timeline) {
        Array.from(timeline.querySelectorAll("[data-timeline-profile]")).forEach(function (group) {
          var correctProfile = group.dataset.timelineProfile === profile.key;
          var correctCapital = selectedStep
            ? group.dataset.timelineCapital === String(balance)
            : !group.dataset.timelineCapital;
          group.hidden = !(correctProfile && correctCapital);
        });
      }
      if (statusEl) {
        statusEl.textContent = payload.labels.status
          .replace("{profile}", profile.label)
          .replace("{capital}", capitalText)
          .replace("{engines}", fmtNum(activeEngineCount, 0, payload.lang));
      }
    }

    var profileBtns = document.querySelectorAll
      ? Array.prototype.slice.call(document.querySelectorAll("[data-series-profile-btn]"))
      : [];
    function syncProfileBtns() {
      profileBtns.forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-series-profile-btn") === profileSel.value ? "true" : "false");
      });
    }
    profileBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-series-profile-btn");
        if (!key || profileSel.value === key) return;
        profileSel.value = key;
        try { profileSel.dispatchEvent(new Event("change", { bubbles: true })); } catch (_) { render(); }
      });
    });

    profileSel.addEventListener("change", function () {
      syncProfileBtns();
      render();
    });
    syncProfileBtns();
    balanceInput.addEventListener("input", render);
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (((host.clientWidth || 900) < 560) !== lastCompact) render();
      }, 120);
    });
    render();
  }

  function initSimulator() {
    var dataEl = document.getElementById("sim-data");
    if (!dataEl) return;
    var payload;
    try {
      payload = JSON.parse(dataEl.textContent);
    } catch (_) {
      return;
    }
    var profileSel = document.getElementById("sim-profile");
    var multInput = document.getElementById("sim-mult");
    var riskWrap = document.getElementById("sim-risk-wrap");
    var capitalInput = document.getElementById("sim-capital");
    var capitalWrap = document.getElementById("sim-capital-wrap");
    var capitalOut = document.getElementById("sim-capital-value");
    var multOut = document.getElementById("sim-mult-value");
    var sweetBadge = document.getElementById("sim-sweet");
    var noteEl = document.getElementById("sim-note");
    var toggle = document.getElementById("sim-toggle");
    var statusEl = document.getElementById("sim-status");
    var presetWrap = document.getElementById("sim-presets");
    var presetBtns = document.querySelectorAll ? Array.prototype.slice.call(document.querySelectorAll("[data-sim-preset]")) : [];
    var simBar = document.getElementById("sim-bar");
    var simRoot = simBar ? simBar.closest(".sim-bar") : null;
    var ddItem = document.getElementById("sim-dd-item");
    var out = {
      cagr: document.getElementById("sim-cagr"),
      dd: document.getElementById("sim-dd"),
      mcDd: document.getElementById("sim-mc-dd"),
      breach: document.getElementById("sim-breach")
    };
    var labels = {
      mcDd: document.getElementById("sim-mc-label"),
      breach: document.getElementById("sim-breach-label")
    };
    if (!profileSel || !multInput || !payload || !payload.profiles) return;
    var lang = payload.lang === "es" ? "es" : "en";

    function hasProfile(key) {
      for (var i = 0; i < payload.profiles.length; i++) {
        if (payload.profiles[i].key === key) return true;
      }
      return false;
    }

    function readUrlState() {
      if (typeof window === "undefined" || !window.location || typeof URLSearchParams === "undefined") return;
      var params;
      try {
        params = new URLSearchParams(window.location.search || "");
      } catch (_) {
        return;
      }
      var profileKey = params.get("perfil") || params.get("profile");
      if (profileKey && hasProfile(profileKey)) profileSel.value = profileKey;
      var profile = findProfile(profileSel.value);
      if (profile.kind === "capital" && params.get("capital") && capitalInput) {
        var capital = Number(params.get("capital"));
        var capitalPoints = profile.points || [];
        for (var i = 0; i < capitalPoints.length; i++) {
          if (Number(capitalPoints[i].capital) === capital) {
            capitalInput.value = String(i);
            break;
          }
        }
      } else if (params.get("mult")) {
        var parsed = Number(params.get("mult"));
        var points = profile.points || [];
        if (isFinite(parsed) && points.length > 1) {
          var lo = points[0].mult;
          var hi = points[points.length - 1].mult;
          if (parsed >= lo && parsed <= hi) multInput.value = String(parsed);
        }
      }
    }

    function writeUrlState(profile, value) {
      if (typeof window === "undefined" || !window.history || typeof window.history.replaceState !== "function") return;
      if (typeof URLSearchParams === "undefined" || !window.location) return;
      try {
        var params = new URLSearchParams(window.location.search || "");
        params.set("perfil", profile.key);
        params.delete("mult");
        params.delete("capital");
        if (profile.kind === "capital" && value !== null) params.set("capital", String(value));
        else if (profile.kind !== "capital" && value !== null) params.set("mult", String(value));
        var query = params.toString();
        var next = window.location.pathname + (query ? "?" + query : "") + window.location.hash;
        window.history.replaceState(null, "", next);
      } catch (_) {}
    }

    function fmtNum(value, decimals) {
      var num = Number(value);
      if (!isFinite(num)) return "—";
      try {
        return num.toLocaleString(lang === "es" ? "es-ES" : "en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals
        });
      } catch (_) {
        return num.toFixed(decimals);
      }
    }

    function pct(value) {
      return value === null || value === undefined || !isFinite(Number(value))
        ? "—"
        : fmtNum(value, 2) + " %";
    }

    function findProfile(key) {
      for (var i = 0; i < payload.profiles.length; i++) {
        if (payload.profiles[i].key === key) return payload.profiles[i];
      }
      return payload.profiles[0];
    }

    // Cada perfil es una lista de puntos publicados: la frontera con varios
    // El perfil con un solo punto usa su referencia de riesgo como valor fijo.
    function sweetOf(points) {
      for (var i = 0; i < points.length; i++) {
        if (points[i].sweet) return points[i];
      }
      return null;
    }

    function clamp(value, lo, hi) {
      return Math.min(hi, Math.max(lo, value));
    }

    function interpolate(points, m) {
      if (m <= points[0].mult) return points[0];
      var last = points[points.length - 1];
      if (m >= last.mult) return last;
      for (var i = 1; i < points.length; i++) {
        var a = points[i - 1];
        var b = points[i];
        if (m <= b.mult) {
          var span = b.mult - a.mult;
          var t = span > 0 ? (m - a.mult) / span : 0;
          return {
            mult: m,
            cagr: a.cagr + (b.cagr - a.cagr) * t,
            dd: a.dd + (b.dd - a.dd) * t,
            mcDd: a.mcDd + (b.mcDd - a.mcDd) * t,
            breach: a.breach + (b.breach - a.breach) * t
          };
        }
      }
      return last;
    }

    function setText(el, text) {
      if (el) el.textContent = text;
    }

    function show(el, visible) {
      if (el) el.hidden = !visible;
    }

    function applyRange(profile, resetValue) {
      var points = profile.points || [];
      if (points.length > 1) {
        var lo = points[0].mult;
        var hi = points[points.length - 1].mult;
        multInput.min = String(lo);
        multInput.max = String(hi);
        var current = Number(multInput.value);
        if (resetValue || !isFinite(current) || current < lo || current > hi) {
          var sweet = sweetOf(points);
          multInput.value = String(clamp(sweet ? sweet.mult : 1, lo, hi));
        }
      } else {
        multInput.min = "";
        multInput.max = "";
      }
    }

    function render() {
      var profile = findProfile(profileSel.value);
      var points = profile.points || [];
      var isCapital = profile.kind === "capital";
      var urlValue = null;
      if (isCapital) {
        multInput.min = "";
        multInput.max = "";
        var index = clamp(Number(capitalInput.value) || 0, 0, points.length - 1);
        var point = points[index] || {};
        capitalInput.value = String(index);
        var capitalText = fmtNum(point.capital, 0) + " USD";
        capitalOut.textContent = capitalText;
        capitalInput.setAttribute("aria-valuetext", capitalText);
        setText(out.cagr, pct(point.cagr));
        setText(out.dd, pct(point.dd));
        setText(out.mcDd, fmtNum(point.trades, 0));
        setText(out.breach, fmtNum(point.engines, 0) + " / " + fmtNum(point.nativeTotal, 0));
        setText(labels.mcDd, payload.lang === "es" ? "Operaciones históricas" : "Historical trades");
        setText(labels.breach, payload.lang === "es" ? "Estrategias incluidas" : "Included strategies");
        show(sweetBadge, false);
        urlValue = point.capital !== undefined ? point.capital : null;
      } else if (points.length > 1) {
        applyRange(profile, false);
        var m = Number(multInput.value);
        var active = interpolate(points, m);
        setText(out.cagr, pct(active.cagr));
        setText(out.dd, pct(active.dd));
        setText(out.mcDd, pct(active.mcDd));
        setText(out.breach, pct(active.breach));
        setText(multOut, fmtNum(m, 2) + " ×");
        var sweet = sweetOf(points);
        show(sweetBadge, Boolean(sweet && Math.abs(m - sweet.mult) < 0.03));
        urlValue = m;
      } else {
        var point = points[0] || {};
        setText(out.cagr, pct(point.cagr));
        setText(out.dd, pct(point.dd));
        setText(out.mcDd, pct(point.mcDd));
        setText(out.breach, pct(point.breach));
        show(sweetBadge, false);
      }
      if (!isCapital) {
        setText(labels.mcDd, payload.lang === "es"
          ? "Caída máxima simulada (MC) p95 · frontera"
          : "Simulated maximum drawdown (MC) p95 · frontier");
        setText(labels.breach, payload.lang === "es"
          ? "Prob. de superar algún límite · permutación, no pronóstico"
          : "Any-limit breach probability · permutation, not a forecast");
      }
      if (noteEl) {
        noteEl.textContent = isCapital ? payload.ownNote : payload.noFrontierNote;
      }
      show(riskWrap, !isCapital && points.length > 1);
      show(capitalWrap, isCapital && points.length > 0);
      show(presetWrap, !isCapital && points.length > 1);
      show(ddItem, points.length > 0);
      show(noteEl, isCapital || points.length <= 1);
      presetBtns.forEach(function (btn) {
        var on = !isCapital && points.length > 1 && Math.abs(Number(btn.dataset.simMult) - Number(multInput.value)) < 0.03;
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (statusEl) {
        var parts = [
          (lang === "es" ? "Perfil " : "Profile ") + profile.label,
          urlValue !== null && !isCapital ? fmtNum(Number(multInput.value), 2) + " ×" : "",
          "CAGR " + (out.cagr ? out.cagr.textContent : "—"),
          (lang === "es" ? "Drawdown " : "Drawdown ") + (out.dd ? out.dd.textContent : "—"),
          (lang === "es" ? "Prob. límite " : "Breach prob. ") + (out.breach ? out.breach.textContent : "—"),
          (isCapital ? (lang === "es" ? "Operaciones " : "Trades ") : (lang === "es" ? "DD simulado p95 " : "Simulated DD p95 ")) + (out.mcDd ? out.mcDd.textContent : "—")
        ].filter(Boolean);
        setText(statusEl, parts.join(" · ") + ".");
      }
      writeUrlState(profile, urlValue);
    }

    if (toggle && simRoot) {
      var mobileQuery = window.matchMedia("(max-width: 760px)");
      var mobileMode = mobileQuery.matches;
      function setCollapsed(collapsed) {
        if (collapsed) simRoot.classList.add("is-collapsed");
        else simRoot.classList.remove("is-collapsed");
        toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
        toggle.textContent = collapsed
          ? (payload.lang === "es" ? "Mostrar escenario" : "Show scenario")
          : (payload.lang === "es" ? "Ocultar escenario" : "Hide scenario");
      }
      setCollapsed(mobileMode);
      toggle.addEventListener("click", function () {
        setCollapsed(!simRoot.classList.contains("is-collapsed"));
      });
      window.addEventListener("resize", function () {
        var nextMobileMode = window.matchMedia("(max-width: 760px)").matches;
        if (nextMobileMode !== mobileMode) {
          mobileMode = nextMobileMode;
          setCollapsed(mobileMode);
        }
      });
    }

    profileSel.addEventListener("change", function () {
      var profile = findProfile(profileSel.value);
      if (profile.kind === "capital" && capitalInput) capitalInput.value = "0";
      else applyRange(profile, true);
      render();
    });
    multInput.addEventListener("input", render);
    if (capitalInput) capitalInput.addEventListener("input", render);
    presetBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.dataset.simMult === undefined) return;
        multInput.value = String(btn.dataset.simMult);
        render();
      });
    });
    readUrlState();
    render();
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function serializeSvg(svg) {
    var clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    var rootStyle = window.getComputedStyle(document.documentElement);
    for (var i = 0; i < rootStyle.length; i++) {
      var property = rootStyle[i];
      if (property.indexOf("--color-") === 0) {
        var value = rootStyle.getPropertyValue(property).trim();
        if (value) clone.style.setProperty(property, value);
      }
    }
    var box = svg.viewBox && svg.viewBox.baseVal;
    var width = box && box.width ? box.width : 900;
    var height = box && box.height ? box.height : 360;
    clone.setAttribute("width", String(width));
    clone.setAttribute("height", String(height));
    return {
      text: new XMLSerializer().serializeToString(clone),
      width: width,
      height: height
    };
  }

  function downloadChart(btn) {
    var figure = btn.closest("figure");
    var svg = null;
    if (figure) {
      var svgs = Array.prototype.slice.call(figure.querySelectorAll("svg.chart-svg"));
      for (var i = 0; i < svgs.length; i++) {
        if (window.getComputedStyle(svgs[i]).display !== "none") { svg = svgs[i]; break; }
      }
      if (!svg && svgs.length) svg = svgs[0];
    }
    if (!svg) return;
    var base = btn.dataset.fileBase || "quantstudio-chart";
    var out = serializeSvg(svg);
    if (btn.dataset.downloadChart === "svg") {
      downloadBlob(new Blob([out.text], { type: "image/svg+xml;charset=utf-8" }), base + ".svg");
      return;
    }
    var img = new Image();
    var url = URL.createObjectURL(new Blob([out.text], { type: "image/svg+xml;charset=utf-8" }));
    img.onload = function () {
      var scale = 2;
      var canvas = document.createElement("canvas");
      canvas.width = Math.round(out.width * scale);
      canvas.height = Math.round(out.height * scale);
      var ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        return;
      }
      ctx.fillStyle = window.getComputedStyle(document.documentElement)
        .getPropertyValue("--color-bg").trim() || "#F1EEE6";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (blob) {
        if (blob) downloadBlob(blob, base + ".png");
      }, "image/png");
    };
    img.onerror = function () { URL.revokeObjectURL(url); };
    img.src = url;
  }

  function bindDownloads() {
    document.querySelectorAll("[data-download-chart]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        downloadChart(btn);
        btn.classList.add("is-done");
        window.setTimeout(function () { btn.classList.remove("is-done"); }, 900);
      });
    });
  }

  function initMobileMenu() {
    var toggle = document.getElementById("site-menu-toggle");
    var nav = document.getElementById("site-nav");
    var header = toggle ? toggle.closest(".site-header") : null;
    if (!toggle || !nav || !header) return;
    function setOpen(open) {
      header.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }
    toggle.addEventListener("click", function () {
      setOpen(!header.classList.contains("menu-open"));
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && header.classList.contains("menu-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", function (event) {
      if (header.classList.contains("menu-open") && !header.contains(event.target)) setOpen(false);
    });
    var desktop = window.matchMedia("(min-width: 621px)");
    function closeOnDesktop() { if (desktop.matches) setOpen(false); }
    if (desktop.addEventListener) desktop.addEventListener("change", closeOnDesktop);
    else if (desktop.addListener) desktop.addListener(closeOnDesktop);
  }

  function initLanding() {
    if (typeof document.querySelector !== "function") return;
    var landing = document.querySelector(".landing");
    if (!landing) return;
    var reduce = false;
    try {
      reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (_) {}
    if (reduce) return;
    var supportsView = false;
    try {
      supportsView = !!(window.CSS && CSS.supports && CSS.supports("(animation-timeline: view()) and (animation-range: entry)"));
    } catch (_) {}
    if (!supportsView && "IntersectionObserver" in window) {
      landing.classList.add("landing-fallback");
      var revealObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      Array.prototype.forEach.call(landing.querySelectorAll(".reveal"), function (el) {
        revealObserver.observe(el);
      });
    }
    var hero = landing.querySelector(".landing-hero");
    if (hero && hero.addEventListener && window.matchMedia &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches && window.requestAnimationFrame) {
      var tiltQueued = false;
      var lastPointer = null;
      function applyTilt() {
        tiltQueued = false;
        if (!lastPointer) return;
        var rect = hero.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var nx = Math.max(-1, Math.min(1, ((lastPointer.clientX - rect.left) / rect.width - 0.5) * 2));
        var ny = Math.max(-1, Math.min(1, ((lastPointer.clientY - rect.top) / rect.height - 0.5) * 2));
        hero.style.setProperty("--hero-tilt-x", (nx * 5).toFixed(2) + "px");
        hero.style.setProperty("--hero-tilt-y", (ny * 4).toFixed(2) + "px");
      }
      hero.addEventListener("pointermove", function (event) {
        lastPointer = event;
        if (!tiltQueued) {
          tiltQueued = true;
          window.requestAnimationFrame(applyTilt);
        }
      });
      hero.addEventListener("pointerleave", function () {
        lastPointer = null;
        hero.style.removeProperty("--hero-tilt-x");
        hero.style.removeProperty("--hero-tilt-y");
      });
    }

    var counters = landing.querySelectorAll("[data-count-to]");
    if (!counters.length || !("IntersectionObserver" in window) || !window.requestAnimationFrame) return;
    var lang = (document.documentElement.lang || "es").toLowerCase().indexOf("en") === 0 ? "en" : "es";

    function formatCount(value, decimals, suffix) {
      var num = Number(value);
      if (!isFinite(num)) return "";
      var text;
      try {
        text = num.toLocaleString(lang === "es" ? "es-ES" : "en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals
        });
      } catch (_) {
        text = num.toFixed(decimals);
      }
      return text + suffix;
    }

    function countUp(el) {
      var target = Number(el.getAttribute("data-count-to"));
      var decimals = parseInt(el.getAttribute("data-count-decimals") || "0", 10) || 0;
      var suffix = el.getAttribute("data-count-suffix") || "";
      if (!isFinite(target)) return;
      var duration = 420;
      var startVal = target * 0.8;
      var startTime = null;
      function step(now) {
        if (startTime === null) startTime = now;
        var progress = Math.min(1, (now - startTime) / duration);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = formatCount(startVal + (target - startVal) * eased, decimals, suffix);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = formatCount(target, decimals, suffix);
      }
      el.textContent = formatCount(startVal, decimals, suffix);
      requestAnimationFrame(step);
    }

    var countObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(counters, function (el) {
      countObserver.observe(el);
    });
  }

  function initHeroFusion() {
    var root = document.getElementById("hero-fusion");
    if (!root || !window.requestAnimationFrame || !("IntersectionObserver" in window)) return;
    var hero = root.closest ? root.closest(".landing-hero, .landing-editorial, .portfolio-anatomy-grid") : null;
    var dataEl = root.querySelector("script.hero-fusion-data");
    var svg = root.querySelector(".hero-fusion-svg");
    var stage = root.querySelector(".hero-fusion-stage");
    var sticky = root.querySelector(".hero-fusion-sticky");
    if (!dataEl || !svg || !stage || !sticky) return;
    var data = null;
    try { data = JSON.parse(dataEl.textContent || ""); } catch (_) { data = null; }
    if (!data || !data.total || !data.eval || !data.strategies) return;
    var n = data.total.length;
    var strategies = Array.prototype.filter.call(data.strategies, function (row) {
      return row && row.values && row.values.length === n;
    });
    if (n < 2 || strategies.length < 2 || data.eval.length !== n) return;
    var media = null;
    try {
      media = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    } catch (_) { media = null; }
    if (media && media.matches) return;
    var svgStrategies = Array.prototype.slice.call(svg.querySelectorAll("[data-hero-strategy]"));
    var stratDots = Array.prototype.slice.call(svg.querySelectorAll("[data-hero-strategy-dot]"));
    if (svgStrategies.length !== strategies.length || stratDots.length !== strategies.length) return;

    var W = Number(data.width), H = Number(data.height);
    var ml = Number(data.ml), mr = Number(data.mr), mt = Number(data.mt), mb = Number(data.mb);
    var lo0 = Number(data.lo0), hi0 = Number(data.hi0), lo1 = Number(data.lo1), hi1 = Number(data.hi1);
    if (!isFinite(W) || !isFinite(H) || !isFinite(ml) || !isFinite(mr) || !isFinite(mt) ||
        !isFinite(mb) || !isFinite(lo0) || !isFinite(hi0) || !isFinite(lo1) || !isFinite(hi1) ||
        hi0 <= lo0 || hi1 <= lo1) return;

    var pw = W - ml - mr;
    var ph = H - mt - mb;
    var xs = new Float64Array(n);
    for (var i = 0; i < n; i += 1) xs[i] = ml + (i / (n - 1)) * pw;
    var total = data.total;
    var evalVals = data.eval;
    var strategyLayer = svg.querySelector(".hero-fusion-strategy-layer");
    var totalLayer = svg.querySelector(".hero-fusion-total-layer");
    var ownPath = svg.querySelector("[data-hero-total='own']");
    var evalPath = svg.querySelector("[data-hero-total='eval']");
    var ownArea = svg.querySelector("[data-hero-area='own']");
    var evalArea = svg.querySelector("[data-hero-area='eval']");
    var ownEndDot = svg.querySelector("[data-hero-end-dot='own']");
    var evalEndDot = svg.querySelector("[data-hero-end-dot='eval']");
    var ownEndLabel = svg.querySelector("[data-hero-end-label='own']");
    var evalEndLabel = svg.querySelector("[data-hero-end-label='eval']");
    var zeroLine = svg.querySelector(".hero-fusion-zero");
    var gridLines = Array.prototype.slice.call(svg.querySelectorAll(".hero-fusion-grid-line"));
    var gridLabels = Array.prototype.slice.call(svg.querySelectorAll(".hero-fusion-grid-label"));
    if (!ownPath || !evalPath || !ownArea || !evalArea || gridLines.length !== 3 || gridLabels.length !== 3) return;
    var breakdownLegend = root.querySelector(".hero-fusion-breakdown-legend");
    var totalLegend = root.querySelector(".hero-fusion-total-legend");
    var altValue = root.querySelector(".hero-fusion-alt");
    var phaseBreakdown = root.querySelector(".hero-fusion-phase.is-breakdown");
    var phaseTotal = root.querySelector(".hero-fusion-phase.is-total");
    var hint = root.querySelector(".hero-fusion-hint");

    var isEn = (document.documentElement.lang || "es").toLowerCase().indexOf("en") === 0;
    function formatTick(value) {
      var rounded = Math.round(value);
      var abs = Math.abs(rounded);
      var text = String(abs);
      if (abs >= 1000) {
        try { text = abs.toLocaleString(isEn ? "en-US" : "es-ES"); } catch (_) {}
      }
      return (rounded < 0 ? "\u2212" : "") + text + (isEn ? "%" : " %");
    }
    function yOf(value, lo, hi) { return mt + (hi - value) / (hi - lo) * ph; }
    function pathOf(values, ease, lo, hi, merge) {
      var d = "M";
      for (var j = 0; j < n; j += 1) {
        var v = Number(values[j]);
        if (merge) v = v + (Number(total[j]) - v) * ease;
        if (j) d += " L";
        d += xs[j].toFixed(1) + "," + yOf(v, lo, hi).toFixed(1);
      }
      return d;
    }
    function areaOf(values, lo, hi) {
      var base = (mt + ph).toFixed(1);
      var d = "M" + xs[0].toFixed(1) + "," + base + " L";
      for (var j = 0; j < n; j += 1) {
        if (j) d += " L";
        d += xs[j].toFixed(1) + "," + yOf(Number(values[j]), lo, hi).toFixed(1);
      }
      d += " L" + xs[n - 1].toFixed(1) + "," + base + " Z";
      return d;
    }
    function resetInline() {
      if (breakdownLegend) breakdownLegend.style.opacity = "";
      if (totalLegend) totalLegend.style.opacity = "";
      if (altValue) altValue.style.opacity = "";
      if (phaseBreakdown) phaseBreakdown.style.opacity = "";
      if (phaseTotal) phaseTotal.style.opacity = "";
      if (hint) hint.style.opacity = "";
      if (strategyLayer) strategyLayer.setAttribute("opacity", "1");
      if (totalLayer) totalLayer.setAttribute("opacity", "0");
    }

    var active = false;
    var rafId = 0;
    var currentProgress = 0;
    var lastEase = -1;
    var toggleButtons = Array.prototype.slice.call(root.querySelectorAll("[data-fusion-mode]"));
    var ANIM_MS = 460;

    function applyProgress(progress) {
      var p = Math.max(0, Math.min(1, progress));
      currentProgress = p;
      var ease = 0.5 - 0.5 * Math.cos(Math.PI * p);
      if (lastEase >= 0 && Math.abs(ease - lastEase) < 0.0004) return;
      lastEase = ease;
      var lo = lo0 + (lo1 - lo0) * ease;
      var hi = hi0 + (hi1 - hi0) * ease;
      var ticks = [hi, (hi + lo) / 2, lo];
      var ys = [mt, mt + ph / 2, mt + ph];
      for (var g = 0; g < 3; g += 1) {
        gridLines[g].setAttribute("y1", ys[g].toFixed(1));
        gridLines[g].setAttribute("y2", ys[g].toFixed(1));
        gridLabels[g].setAttribute("y", (ys[g] + 4).toFixed(1));
        gridLabels[g].textContent = formatTick(ticks[g]);
      }
      if (zeroLine) {
        var zy = yOf(0, lo, hi).toFixed(1);
        zeroLine.setAttribute("y1", zy);
        zeroLine.setAttribute("y2", zy);
      }
      for (var k = 0; k < strategies.length; k += 1) {
        svgStrategies[k].setAttribute("d", pathOf(strategies[k].values, ease, lo, hi, true));
        if (stratDots[k]) {
          var from = Number(strategies[k].values[n - 1]);
          var merged = from + (Number(total[n - 1]) - from) * ease;
          stratDots[k].setAttribute("cy", yOf(merged, lo, hi).toFixed(1));
        }
      }
      ownPath.setAttribute("d", pathOf(total, 0, lo, hi, false));
      evalPath.setAttribute("d", pathOf(evalVals, 0, lo, hi, false));
      ownArea.setAttribute("d", areaOf(total, lo, hi));
      evalArea.setAttribute("d", areaOf(evalVals, lo, hi));
      if (ownEndDot) ownEndDot.setAttribute("cy", yOf(Number(total[n - 1]), lo, hi).toFixed(1));
      if (evalEndDot) evalEndDot.setAttribute("cy", yOf(Number(evalVals[n - 1]), lo, hi).toFixed(1));
      if (ownEndLabel) ownEndLabel.setAttribute("y", (yOf(Number(total[n - 1]), lo, hi) - 12).toFixed(1));
      if (evalEndLabel) evalEndLabel.setAttribute("y", (yOf(Number(evalVals[n - 1]), lo, hi) - 10).toFixed(1));
      var sOpacity = ease <= 0.86 ? 1 : Math.max(0, 1 - (ease - 0.86) / 0.11);
      var tOpacity = ease <= 0.86 ? 0 : Math.min(1, (ease - 0.86) / 0.11);
      var breakdownText = ease <= 0.84 ? 1 : Math.max(0, 1 - (ease - 0.84) / 0.06);
      var totalText = ease <= 0.90 ? 0 : Math.min(1, (ease - 0.90) / 0.07);
      strategyLayer.setAttribute("opacity", sOpacity.toFixed(3));
      totalLayer.setAttribute("opacity", tOpacity.toFixed(3));
      if (breakdownLegend) breakdownLegend.style.opacity = breakdownText.toFixed(3);
      if (totalLegend) totalLegend.style.opacity = totalText.toFixed(3);
      if (altValue) altValue.style.opacity = totalText.toFixed(3);
      if (phaseBreakdown) phaseBreakdown.style.opacity = breakdownText.toFixed(3);
      if (phaseTotal) phaseTotal.style.opacity = totalText.toFixed(3);
      if (hint) hint.style.opacity = (breakdownText * Math.max(0, 1 - ease * 2.5)).toFixed(3);
    }

    function setActiveButtons(mode) {
      toggleButtons.forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-fusion-mode") === mode ? "true" : "false");
      });
    }

    function animateTo(target, instant) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      var from = currentProgress;
      var dist = Math.abs(target - from);
      if (instant || dist < 0.001) {
        lastEase = -1;
        applyProgress(target);
        return;
      }
      var duration = Math.max(180, ANIM_MS * dist);
      var startTime = null;
      function frame(now) {
        if (!active) return;
        if (startTime === null) startTime = now;
        var t = Math.min(1, (now - startTime) / duration);
        applyProgress(from + (target - from) * t);
        if (t < 1) {
          rafId = window.requestAnimationFrame(frame);
        } else {
          rafId = 0;
        }
      }
      rafId = window.requestAnimationFrame(frame);
    }

    function onToggleClick(event) {
      var btn = event.currentTarget;
      var mode = btn.getAttribute("data-fusion-mode") === "total" ? "total" : "breakdown";
      setActiveButtons(mode);
      animateTo(mode === "total" ? 1 : 0, false);
    }

    function start() {
      if (active || (media && media.matches)) return;
      active = true;
      root.classList.add("is-fusion-ready");
      if (hero) hero.classList.add("is-fusion-ready");
      lastEase = -1;
      setActiveButtons("breakdown");
      applyProgress(0);
      toggleButtons.forEach(function (btn) {
        btn.addEventListener("click", onToggleClick);
      });
    }

    function stop() {
      if (!active) return;
      active = false;
      root.classList.remove("is-fusion-ready");
      if (hero) hero.classList.remove("is-fusion-ready");
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
      lastEase = -1;
      toggleButtons.forEach(function (btn) {
        btn.removeEventListener("click", onToggleClick);
      });
      resetInline();
    }

    function onMediaChange() {
      if (media && media.matches) stop();
      else start();
    }

    if (media) {
      if (media.addEventListener) media.addEventListener("change", onMediaChange);
      else if (media.addListener) media.addListener(onMediaChange);
    }
    start();
  }

  function initChronologicalTimeline() {
    var figure = document.getElementById("is-oos-timeline-figure");
    if (!figure) return;
    var note = document.getElementById("is-oos-timeline-note");
    var steps = Array.prototype.slice.call(figure.querySelectorAll("[data-timeline-step]"));
    var toggle = document.getElementById("is-oos-timeline-toggle");
    function selectStep(step) {
      figure.setAttribute("data-active-step", step);
      steps.forEach(function (btn) {
        var active = btn.getAttribute("data-timeline-step") === step;
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (note) {
        var text = figure.getAttribute("data-note-" + step);
        if (text) note.textContent = text;
      }
    }
    steps.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectStep(btn.getAttribute("data-timeline-step"));
      });
    });
    if (toggle) {
      toggle.addEventListener("click", function () {
        var paused = figure.classList.toggle("is-paused");
        toggle.setAttribute("aria-pressed", paused ? "true" : "false");
        var label = paused ? toggle.getAttribute("data-play-label") : toggle.getAttribute("data-pause-label");
        if (label) toggle.textContent = label;
      });
    }
  }

  function initChronologicalDumbbell() {
    var figure = document.getElementById("is-oos-dumbbell-figure");
    if (!figure) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      figure.classList.add("is-inview");
      return;
    }
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          figure.classList.add("is-inview");
          obs.unobserve(figure);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });
    observer.observe(figure);
  }

  function initPageIndex() {
    var main = document.getElementById("main");
    if (!main || typeof main.querySelector !== "function" || main.querySelector(".landing, .landing-hero, .hero-stage, .page-index")) return;
    var heads = Array.prototype.slice.call(main.querySelectorAll("h2[id]")).filter(function (h) {
      return !h.closest(".page-index");
    });
    if (heads.length < 2 || !document.createElement) return;
    var details = document.createElement("details");
    details.className = "page-index";
    if (window.matchMedia && window.matchMedia("(min-width: 761px)").matches) {
      details.open = true;
    }
    var summary = document.createElement("summary");
    summary.textContent = document.documentElement.lang === "en" ? "On this page" : "En esta página";
    details.appendChild(summary);
    var list = document.createElement("ol");
    var linksById = {};
    heads.forEach(function (h, idx) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + h.id;
      var num = document.createElement("span");
      num.className = "page-index-num";
      num.setAttribute("aria-hidden", "true");
      num.textContent = (idx + 1 < 10 ? "0" : "") + String(idx + 1);
      var lbl = document.createElement("span");
      lbl.textContent = h.textContent;
      a.appendChild(num);
      a.appendChild(lbl);
      linksById[h.id] = a;
      li.appendChild(a);
      list.appendChild(li);
    });
    details.appendChild(list);
    var hero = main.querySelector(".hero.compact, .hero");
    if (hero && hero.parentNode === main && hero.nextSibling) {
      main.insertBefore(details, hero.nextSibling);
    } else if (hero && hero.parentNode === main) {
      main.appendChild(details);
    } else {
      main.insertBefore(details, main.firstChild);
    }
    if ("IntersectionObserver" in window) {
      var activeId = null;
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          if (!id || !linksById[id] || id === activeId) return;
          if (activeId && linksById[activeId]) linksById[activeId].removeAttribute("aria-current");
          linksById[id].setAttribute("aria-current", "location");
          activeId = id;
        });
      }, { rootMargin: "-18% 0px -68% 0px", threshold: 0 });
      heads.forEach(function (h) { spy.observe(h); });
    }
  }

  function initPortfolioViewToggle() {
    if (typeof document.querySelector !== "function") return;
    var group = document.querySelector(".view-toggle");
    var body = document.getElementById("engine-table-body");
    if (!group || !body) return;
    var buttons = Array.prototype.slice.call(group.querySelectorAll("[data-engine-density]"));
    function applyDensity(mode) {
      var expand = mode === "full";
      buttons.forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-engine-density") === mode ? "true" : "false");
      });
      Array.prototype.forEach.call(body.querySelectorAll("details.metric-disclosure"), function (det) {
        det.open = expand;
      });
    }
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyDensity(btn.getAttribute("data-engine-density") || "compact");
      });
    });
  }

  function initRobustnessLab() {
    if (typeof document.querySelector !== "function") return;
    var isEn = (document.documentElement.lang || "es").toLowerCase().indexOf("en") === 0;
    var reduce = false;
    try { reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (_) {}

    // 1. Rejection funnel
    var funnel = document.querySelector("[data-rob-funnel]");
    if (funnel) {
      var fBtns = Array.prototype.slice.call(funnel.querySelectorAll("[data-funnel-step]"));
      var dots = Array.prototype.slice.call(funnel.querySelectorAll(".rob-dot"));
      var fCount = funnel.querySelector("[data-funnel-readout]");
      var fNote = funnel.querySelector("[data-funnel-note-out]");
      var totalDots = dots.length;
      function applyFunnel(step) {
        fBtns.forEach(function (b) {
          b.setAttribute("aria-pressed", Number(b.getAttribute("data-funnel-step")) === step ? "true" : "false");
        });
        dots.forEach(function (dot) {
          var tier = Number(dot.getAttribute("data-tier"));
          if (tier < step) dot.classList.add("is-out");
          else dot.classList.remove("is-out");
          if (step === 4 && tier === 4) dot.classList.add("is-lit");
          else dot.classList.remove("is-lit");
        });
        var activeBtn = fBtns[step];
        if (activeBtn && fCount) {
          var n = activeBtn.getAttribute("data-funnel-count") || String(totalDots);
          fCount.textContent = n + " / " + totalDots + (isEn ? " strategies" : " estrategias");
        }
        if (activeBtn && fNote) fNote.textContent = activeBtn.getAttribute("data-funnel-note") || "";
      }
      fBtns.forEach(function (b) {
        b.addEventListener("click", function () {
          applyFunnel(Number(b.getAttribute("data-funnel-step")) || 0);
        });
      });
    }

    // 2. Multiple-testing penalty DSR(M)
    var dsr = document.querySelector("[data-rob-dsr]");
    if (dsr) {
      var slider = dsr.querySelector("#rob-dsr-m");
      var line = dsr.querySelector("[data-dsr-line]");
      var lbl = dsr.querySelector("[data-dsr-label]");
      var tail = dsr.querySelector("[data-dsr-tail]");
      var readout = dsr.querySelector("[data-dsr-readout]");
      var chips = Array.prototype.slice.call(dsr.querySelectorAll("[data-dsr-preset]"));
      // Beasley-Springer / Moro rational approximation for inverse standard normal CDF
      function invNorm(p) {
        if (p <= 0) return -3.4;
        if (p >= 1) return 3.4;
        var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239];
        var b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
        var c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
        var d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
        var q, r;
        if (p < 0.02425) {
          q = Math.sqrt(-2 * Math.log(p));
          return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
        }
        if (p <= 0.97575) {
          q = p - 0.5; r = q * q;
          return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
        }
        q = Math.sqrt(-2 * Math.log(1 - p));
        return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
      }
      function expectedMaxZ(m) {
        if (m <= 1) return 0;
        var gamma = 0.5772156649;
        var z1 = invNorm(1 - 1 / m);
        var z2 = invNorm(1 - 1 / (m * Math.E));
        return Math.max(0, (1 - gamma) * z1 + gamma * z2);
      }
      function renderDsr(m) {
        var z = expectedMaxZ(m);
        var xMin = -3.4, xMax = 3.8;
        var px = 24 + (Math.min(xMax, z) - xMin) / (xMax - xMin) * 512;
        if (line) { line.setAttribute("x1", px.toFixed(1)); line.setAttribute("x2", px.toFixed(1)); }
        if (lbl) lbl.setAttribute("x", Math.min(510, Math.max(54, px)).toFixed(1));
        if (tail) {
          tail.setAttribute("x", px.toFixed(1));
          tail.setAttribute("width", Math.max(0, 536 - px).toFixed(1));
        }
        if (readout) {
          var zText = z.toFixed(2);
          if (!isEn) zText = zText.replace(".", ",");
          readout.textContent = "M = " + m + " · " + zText + " σ";
        }
        chips.forEach(function (c) {
          c.classList.toggle("is-active", Number(c.getAttribute("data-dsr-preset")) === m);
        });
      }
      if (slider) {
        slider.addEventListener("input", function () { renderDsr(Number(slider.value) || 1); });
        chips.forEach(function (c) {
          c.addEventListener("click", function () {
            var val = Number(c.getAttribute("data-dsr-preset")) || 1;
            slider.value = String(val);
            renderDsr(val);
          });
        });
        renderDsr(Number(slider.value) || 38);
      }
    }

    // 3. Conceptual slippage stress curves
    var slip = document.querySelector("[data-rob-slippage]");
    if (slip) {
      var sBtns = Array.prototype.slice.call(slip.querySelectorAll("[data-slip-mode]"));
      var rPath = slip.querySelector("[data-slip-robust]");
      var fPath = slip.querySelector("[data-slip-fragile]");
      var sNote = slip.querySelector("[data-slip-note-out]");
      var sets = {
        "1.0": {
          r: [100, 110, 107, 121, 130, 126, 141, 152, 149, 165, 176, 188],
          f: [100, 112, 106, 124, 135, 122, 144, 150, 138, 162, 168, 180]
        },
        "1.5": {
          r: [100, 108, 104, 117, 125, 120, 134, 144, 140, 155, 166, 177],
          f: [100, 104, 96, 110, 116, 101, 119, 121, 108, 126, 129, 136]
        },
        "2.0": {
          r: [100, 106, 101, 113, 120, 115, 128, 137, 133, 147, 157, 168],
          f: [100, 96, 86, 95, 98, 82, 96, 95, 80, 93, 92, 94]
        }
      };
      var curR = sets["1.0"].r.slice();
      var curF = sets["1.0"].f.slice();
      var sRaf = 0;
      function buildPath(vals) {
        var d = "";
        for (var i = 0; i < vals.length; i += 1) {
          var x = 34 + i * (502 / (vals.length - 1));
          var y = 166 - ((vals[i] - 70) / 130) * 140;
          d += (i ? " L" : "M") + x.toFixed(1) + "," + y.toFixed(1);
        }
        return d;
      }
      function animateSlip(mode, noteText) {
        var target = sets[mode] || sets["1.0"];
        sBtns.forEach(function (b) {
          b.setAttribute("aria-pressed", b.getAttribute("data-slip-mode") === mode ? "true" : "false");
        });
        if (sNote) sNote.textContent = noteText || "";
        if (sRaf) { window.cancelAnimationFrame(sRaf); sRaf = 0; }
        if (reduce || !window.requestAnimationFrame) {
          curR = target.r.slice(); curF = target.f.slice();
          if (rPath) rPath.setAttribute("d", buildPath(curR));
          if (fPath) fPath.setAttribute("d", buildPath(curF));
          return;
        }
        var fromR = curR.slice(), fromF = curF.slice(), t0 = null, dur = 360;
        function step(now) {
          if (t0 === null) t0 = now;
          var p = Math.min(1, (now - t0) / dur);
          var e = 0.5 - 0.5 * Math.cos(Math.PI * p);
          for (var i = 0; i < fromR.length; i += 1) {
            curR[i] = fromR[i] + (target.r[i] - fromR[i]) * e;
            curF[i] = fromF[i] + (target.f[i] - fromF[i]) * e;
          }
          if (rPath) rPath.setAttribute("d", buildPath(curR));
          if (fPath) fPath.setAttribute("d", buildPath(curF));
          if (p < 1) sRaf = window.requestAnimationFrame(step);
          else sRaf = 0;
        }
        sRaf = window.requestAnimationFrame(step);
      }
      sBtns.forEach(function (b) {
        b.addEventListener("click", function () {
          animateSlip(b.getAttribute("data-slip-mode") || "1.0", b.getAttribute("data-slip-note") || "");
        });
      });
    }
  }

  function initBrandEmblem() {
    if (typeof document.querySelector !== "function") return;
    var root = document.querySelector("[data-brand-emblem]");
    if (!root) return;
    var isEn = (document.documentElement.lang || "es").toLowerCase().indexOf("en") === 0;
    var reduce = false;
    try { reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (_) {}
    var btns = Array.prototype.slice.call(root.querySelectorAll("[data-emblem-m]"));
    var noiseClip = root.querySelector("[data-emblem-noise-clip]");
    var sigClip = root.querySelector("[data-emblem-signal-clip]");
    var line = root.querySelector("[data-emblem-line]");
    var node = root.querySelector("[data-emblem-node]");
    var lbl = root.querySelector("[data-emblem-lbl]");
    var readout = root.querySelector("[data-emblem-readout]");

    function invNorm(p) {
      if (p <= 0) return -3.4;
      if (p >= 1) return 3.4;
      var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239];
      var b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
      var c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
      var d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
      var q, r;
      if (p < 0.02425) {
        q = Math.sqrt(-2 * Math.log(p));
        return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
      }
      if (p <= 0.97575) {
        q = p - 0.5; r = q * q;
        return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
      }
      q = Math.sqrt(-2 * Math.log(1 - p));
      return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
    }
    function expectedMaxZ(m) {
      if (m <= 1) return 0;
      var gamma = 0.5772156649;
      return Math.max(0, (1 - gamma) * invNorm(1 - 1 / m) + gamma * invNorm(1 - 1 / (m * Math.E)));
    }
    function applyZ(z, m) {
      var nw = 520, xMin = -3.4, xMax = 3.8, yBase = 170;
      var px = 22 + (Math.min(xMax, z) - xMin) / (xMax - xMin) * (nw - 44);
      var pdf = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
      var py = yBase - (pdf / 0.42) * 126;
      if (noiseClip) noiseClip.setAttribute("width", Math.max(0, px).toFixed(1));
      if (sigClip) {
        sigClip.setAttribute("x", px.toFixed(1));
        sigClip.setAttribute("width", Math.max(0, nw - px).toFixed(1));
      }
      if (line) { line.setAttribute("x1", px.toFixed(1)); line.setAttribute("x2", px.toFixed(1)); }
      if (node) { node.setAttribute("cx", px.toFixed(1)); node.setAttribute("cy", py.toFixed(1)); }
      if (lbl) lbl.setAttribute("x", Math.min(472, Math.max(48, px)).toFixed(1));
      if (readout && m !== undefined) {
        var txt = z.toFixed(2);
        if (!isEn) txt = txt.replace(".", ",");
        readout.textContent = "M = " + m + " · " + txt + " σ";
      }
    }
    var curZ = expectedMaxZ(38);
    var raf = 0;
    function setMode(m) {
      btns.forEach(function (b) {
        b.setAttribute("aria-pressed", Number(b.getAttribute("data-emblem-m")) === m ? "true" : "false");
      });
      var targetZ = expectedMaxZ(m);
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      if (reduce || !window.requestAnimationFrame) {
        curZ = targetZ;
        applyZ(targetZ, m);
        return;
      }
      var fromZ = curZ, t0 = null, dur = 340;
      function frame(now) {
        if (t0 === null) t0 = now;
        var p = Math.min(1, (now - t0) / dur);
        var e = 0.5 - 0.5 * Math.cos(Math.PI * p);
        curZ = fromZ + (targetZ - fromZ) * e;
        applyZ(curZ, p >= 1 ? m : undefined);
        if (p < 1) raf = window.requestAnimationFrame(frame);
        else { curZ = targetZ; raf = 0; }
      }
      raf = window.requestAnimationFrame(frame);
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        setMode(Number(b.getAttribute("data-emblem-m")) || 38);
      });
    });
    applyZ(curZ, 38);
  }

  function initScrollbarWidthVar() {
    if (typeof document.documentElement === "undefined" || !document.documentElement.style) return;
    function updateSbw() {
      var sbw = Math.max(0, (window.innerWidth || 0) - (document.documentElement.clientWidth || 0));
      document.documentElement.style.setProperty("--sbw", sbw + "px");
    }
    updateSbw();
    if (typeof window.addEventListener === "function") {
      window.addEventListener("resize", updateSbw, { passive: true });
    }
  }

  function initGalleryScroller() {
    if (typeof document.querySelector !== "function") return;
    var band = document.querySelector(".landing-gallery");
    if (!band) return;
    var scroller = band.querySelector("[data-gallery-scroller]") || band.querySelector(".gallery-scroller");
    var track = scroller ? scroller.querySelector("[data-gallery-track]") : null;
    if (!scroller || !track) return;
    var prevBtn = band.querySelector("[data-gallery-dir='prev']");
    var nextBtn = band.querySelector("[data-gallery-dir='next']");
    var toggleBtn = band.querySelector("[data-gallery-toggle]");
    var reduce = false;
    try {
      reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (_) {}

    // Seamless infinite loop: clone original cards once when motion is allowed.
    // Clones are hidden from assistive tech, Tab order and [data-engine-id] selectors.
    var isLooping = false;
    var loopSpan = 0;
    if (!reduce && track.children && track.children.length > 1) {
      var origChildren = Array.prototype.slice.call(track.children);
      origChildren.forEach(function (node) {
        var clone = node.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        clone.removeAttribute("data-engine-id");
        if (clone.querySelectorAll) {
          Array.prototype.forEach.call(clone.querySelectorAll("a, button"), function (el) {
            el.setAttribute("tabindex", "-1");
          });
        }
        track.appendChild(clone);
      });
      isLooping = true;
    }

    function measureLoop() {
      if (!isLooping) { loopSpan = 0; return; }
      loopSpan = track.scrollWidth / 2;
    }

    function wrapScroll() {
      if (!isLooping || loopSpan <= 0) return;
      if (scroller.scrollLeft >= loopSpan) {
        scroller.scrollLeft -= loopSpan;
      } else if (scroller.scrollLeft < 0) {
        scroller.scrollLeft += loopSpan;
      }
    }

    function updateEdges() {
      measureLoop();
      if (isLooping) {
        scroller.classList.add("is-more-start", "is-more-end");
        if (prevBtn) prevBtn.disabled = false;
        if (nextBtn) nextBtn.disabled = false;
        return;
      }
      var maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
      var sl = scroller.scrollLeft;
      var moreStart = sl > 4;
      var moreEnd = sl < maxScroll - 4;
      scroller.classList.toggle("is-more-start", moreStart);
      scroller.classList.toggle("is-more-end", moreEnd);
      if (prevBtn) prevBtn.disabled = !moreStart;
      if (nextBtn) nextBtn.disabled = !moreEnd;
    }

    var momentumRaf = 0;
    function stopMomentum() {
      if (momentumRaf && window.cancelAnimationFrame) {
        window.cancelAnimationFrame(momentumRaf);
      }
      momentumRaf = 0;
    }

    var pausedByUser = false;
    var isHovered = false;
    var isFocused = false;
    var isDragging = false;
    var cooldownUntil = 0;
    var driftPos = 0;
    var driftRaf = 0;
    var driftLastTs = 0;
    var DRIFT_PX_PER_SEC = 26;

    function syncDriftPos() {
      driftPos = scroller.scrollLeft;
    }

    function stepDrift(ts) {
      if (!isLooping) { driftRaf = 0; return; }
      if (!driftLastTs) driftLastTs = ts;
      var dt = Math.min(50, Math.max(0, ts - driftLastTs));
      driftLastTs = ts;

      var now = Date.now();
      var canDrift = !pausedByUser && !isHovered && !isFocused && !isDragging && !momentumRaf && now >= cooldownUntil;
      if (canDrift && loopSpan > 0 && !document.hidden) {
        driftPos += (DRIFT_PX_PER_SEC * dt) / 1000;
        if (driftPos >= loopSpan) driftPos -= loopSpan;
        scroller.scrollLeft = driftPos;
      } else {
        driftPos = scroller.scrollLeft;
      }
      driftRaf = window.requestAnimationFrame(stepDrift);
    }

    function scrollByStep(dir) {
      stopMomentum();
      measureLoop();
      cooldownUntil = Date.now() + 2600;
      var step = Math.max(240, Math.round(scroller.clientWidth * 0.68));
      if (isLooping && loopSpan > 0 && dir < 0 && scroller.scrollLeft < step) {
        scroller.scrollLeft += loopSpan;
      } else if (isLooping && loopSpan > 0 && dir > 0 && scroller.scrollLeft + step > loopSpan * 1.65) {
        scroller.scrollLeft -= loopSpan;
      }
      scroller.scrollBy({ left: dir * step, behavior: reduce ? "auto" : "smooth" });
      syncDriftPos();
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { scrollByStep(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { scrollByStep(1); });

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        pausedByUser = !pausedByUser;
        toggleBtn.setAttribute("aria-pressed", pausedByUser ? "true" : "false");
        toggleBtn.textContent = pausedByUser
          ? (toggleBtn.getAttribute("data-play-label") || "Resume")
          : (toggleBtn.getAttribute("data-pause-label") || "Pause");
        if (!pausedByUser) syncDriftPos();
      });
    }

    // Pause drift gracefully when hovering or focusing inside the gallery.
    band.addEventListener("mouseenter", function () { isHovered = true; });
    band.addEventListener("mouseleave", function () { isHovered = false; syncDriftPos(); });
    band.addEventListener("focusin", function () { isFocused = true; });
    band.addEventListener("focusout", function () { isFocused = false; syncDriftPos(); });

    // 1:1 Pointer Events mouse drag-to-scroll with exponential momentum projection.
    // Touch pointers stay on native OS inertial scrolling.
    var activePointerId = null;
    var startX = 0;
    var startScroll = 0;
    var wasDragged = false;
    var samples = [];

    scroller.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      stopMomentum();
      cooldownUntil = Date.now() + 2600;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startScroll = scroller.scrollLeft;
      isDragging = false;
      wasDragged = false;
      samples = [{ x: e.clientX, t: e.timeStamp || Date.now() }];
    });

    scroller.addEventListener("pointermove", function (e) {
      if (activePointerId !== e.pointerId) return;
      var dx = e.clientX - startX;
      if (!isDragging && Math.abs(dx) > 8) {
        isDragging = true;
        wasDragged = true;
        scroller.classList.add("is-dragging");
        if (typeof scroller.setPointerCapture === "function") {
          try { scroller.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }
      if (!isDragging) return;
      scroller.scrollLeft = startScroll - dx;
      wrapScroll();
      syncDriftPos();
      var now = e.timeStamp || Date.now();
      samples.push({ x: e.clientX, t: now });
      if (samples.length > 5) samples.shift();
      e.preventDefault();
    });

    function endDrag(e) {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      var dragged = isDragging;
      isDragging = false;
      scroller.classList.remove("is-dragging");
      if (!dragged || reduce || samples.length < 2 || !window.requestAnimationFrame) {
        syncDriftPos();
        return;
      }

      var first = samples[0];
      var last = samples[samples.length - 1];
      var dtTotal = Math.max(1, last.t - first.t);
      var velocity = -((last.x - first.x) / dtTotal) * 1000;
      if (Math.abs(velocity) < 60) {
        syncDriftPos();
        return;
      }

      var lastFrame = 0;
      function step(ts) {
        if (!lastFrame) { lastFrame = ts; momentumRaf = window.requestAnimationFrame(step); return; }
        var dt = Math.min(40, Math.max(1, ts - lastFrame));
        lastFrame = ts;
        var prevLeft = scroller.scrollLeft;
        scroller.scrollLeft = prevLeft + (velocity * dt) / 1000;
        wrapScroll();
        syncDriftPos();
        velocity *= Math.pow(0.996, dt);
        var stuck = !isLooping && Math.abs(scroller.scrollLeft - prevLeft) < 0.2;
        if (stuck || Math.abs(velocity) < 18) {
          momentumRaf = 0;
          updateEdges();
          return;
        }
        momentumRaf = window.requestAnimationFrame(step);
      }
      momentumRaf = window.requestAnimationFrame(step);
    }

    scroller.addEventListener("pointerup", endDrag);
    scroller.addEventListener("pointercancel", endDrag);
    scroller.addEventListener("wheel", function () {
      stopMomentum();
      cooldownUntil = Date.now() + 2600;
    }, { passive: true });
    scroller.addEventListener("click", function (e) {
      if (wasDragged) {
        e.preventDefault();
        e.stopPropagation();
        wasDragged = false;
      }
    }, true);
    scroller.addEventListener("dragstart", function (e) {
      e.preventDefault();
    });

    scroller.addEventListener("scroll", function () {
      wrapScroll();
      updateEdges();
    }, { passive: true });
    if (typeof window.addEventListener === "function") {
      window.addEventListener("resize", updateEdges, { passive: true });
    }
    if (typeof ResizeObserver === "function") {
      var ro = new ResizeObserver(updateEdges);
      ro.observe(scroller);
      ro.observe(track);
    }
    updateEdges();
    syncDriftPos();
    if (isLooping && window.requestAnimationFrame) {
      driftRaf = window.requestAnimationFrame(stepDrift);
    }
  }

  function initScrollAffordances() {
    if (typeof document.querySelectorAll !== "function") return;
    var wraps = Array.prototype.slice.call(
      document.querySelectorAll(".table-wrap, .chart-scroll, .is-oos-scroll")
    );
    if (!wraps.length) return;
    function sync(el) {
      var maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      var canScroll = maxScroll > 2;
      el.classList.toggle("is-scrollable-x", canScroll);
      el.classList.toggle("has-scroll-left", canScroll && el.scrollLeft > 2);
      el.classList.toggle("has-scroll-right", canScroll && el.scrollLeft < maxScroll - 2);
    }
    var ro = typeof ResizeObserver === "function"
      ? new ResizeObserver(function (entries) {
          entries.forEach(function (entry) { sync(entry.target); });
        })
      : null;
    wraps.forEach(function (el) {
      el.addEventListener("scroll", function () { sync(el); }, { passive: true });
      if (ro) ro.observe(el);
      sync(el);
    });
    if (typeof window.addEventListener === "function") {
      window.addEventListener("resize", function () { wraps.forEach(sync); }, { passive: true });
    }
  }

  function initHomeEditorialMotion() {
    if (typeof document.querySelector !== "function") return;
    var isHome = document.body && document.body.classList.contains("page-home");
    var reduce = false;
    try {
      reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (_) {}

    // Track scroll state globally so the translucent Apple header refines on every page.
    var headerScrollRaf = 0;
    function updateHeaderScrolled() {
      headerScrollRaf = 0;
      var sy = window.scrollY || window.pageYOffset || 0;
      document.body.classList.toggle("is-scrolled", sy > 32);
    }
    function requestHeaderScrolled() {
      if (headerScrollRaf) return;
      if (window.requestAnimationFrame) headerScrollRaf = window.requestAnimationFrame(updateHeaderScrolled);
      else updateHeaderScrolled();
    }
    window.addEventListener("scroll", requestHeaderScrolled, { passive: true });
    updateHeaderScrolled();

    if (isHome) {
      var heroStage = document.querySelector(".hero-stage");
      var heroFrame = document.querySelector("[data-hero-frame]");
      var scrubRoot = document.querySelector(".scrub-text");
      var scrubWords = scrubRoot ? Array.prototype.slice.call(scrubRoot.querySelectorAll(".scrub-word")) : [];

      if (!reduce && scrubWords.length && scrubRoot) {
        scrubRoot.classList.add("js-scrub-ready");
      }

      var scrollRaf = 0;
      function updateScrollEffects() {
        scrollRaf = 0;
        var sy = window.scrollY || window.pageYOffset || 0;
        document.body.classList.toggle("is-scrolled", sy > 32);

        if (reduce) return;
        var vh = window.innerHeight || 800;

        if (heroStage && heroFrame) {
          var travel = Math.max(1, heroStage.offsetHeight - vh);
          var p = Math.max(0, Math.min(1, sy / travel));
          var sc = 1 - p * 0.075;
          var ty = p * 18;
          var br = p * 20;
          heroFrame.style.transform = "translate3d(0," + ty.toFixed(1) + "px,0) scale(" + sc.toFixed(4) + ")";
          heroFrame.style.borderRadius = br.toFixed(1) + "px";
        }

        if (scrubRoot && scrubWords.length) {
          var sr = scrubRoot.getBoundingClientRect();
          var startY = vh * 0.9;
          var endY = vh * 0.24;
          var prog = Math.max(0, Math.min(1, (startY - sr.top) / Math.max(1, startY - endY)));
          var count = scrubWords.length;
          for (var i = 0; i < count; i += 1) {
            var wp = Math.max(0, Math.min(1, (prog * count - i + 0.6) / 1.4));
            scrubWords[i].style.opacity = (0.18 + 0.82 * wp).toFixed(2);
          }
        }
      }

      function requestUpdate() {
        if (scrollRaf) return;
        if (window.requestAnimationFrame) {
          scrollRaf = window.requestAnimationFrame(updateScrollEffects);
        } else {
          updateScrollEffects();
        }
      }

      window.addEventListener("scroll", requestUpdate, { passive: true });
      window.addEventListener("resize", requestUpdate, { passive: true });
      updateScrollEffects();
    }

    var carousel = document.querySelector("[data-portal-carousel]");
    if (!carousel) return;
    var track = carousel.querySelector("[data-portal-track]");
    var slides = Array.prototype.slice.call(carousel.querySelectorAll(".portal-slide"));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll("[data-portal-goto]"));
    var statusEl = carousel.querySelector("[data-portal-status]");
    var prevBtn = carousel.querySelector("[data-portal-dir='prev']");
    var nextBtn = carousel.querySelector("[data-portal-dir='next']");
    var statusTpl = carousel.getAttribute("data-status-template") || "{i}/{n}: {name}";
    if (!track || slides.length < 2) return;

    var settledIndex = 0;
    var pendingTarget = null;
    var liveRaf = 0;
    var settleTimer = 0;
    var userNavigated = false;

    function nearestIndex() {
      var w = track.clientWidth || 1;
      var raw = Math.round(track.scrollLeft / w);
      return Math.max(0, Math.min(slides.length - 1, raw));
    }

    function setMarker(index) {
      dots.forEach(function (dot, idx) {
        if (idx === index) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }

    function announce(index) {
      if (!statusEl) return;
      var name = slides[index].getAttribute("data-marker-name") || "";
      statusEl.textContent = statusTpl
        .replace("{i}", String(index + 1))
        .replace("{n}", String(slides.length))
        .replace("{name}", name);
    }

    function scrollToSlide(index) {
      var target = (index + slides.length) % slides.length;
      pendingTarget = target;
      setMarker(target);
      var left = slides[target].offsetLeft - track.offsetLeft;
      track.scrollTo({ left: left, behavior: reduce ? "auto" : "smooth" });
      if (reduce) {
        if (target !== settledIndex) {
          settledIndex = target;
          announce(target);
        }
        pendingTarget = null;
      }
    }

    function onSettled() {
      var idx = pendingTarget !== null ? pendingTarget : nearestIndex();
      pendingTarget = null;
      setMarker(idx);
      if (idx !== settledIndex) {
        settledIndex = idx;
        announce(idx);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        var base = pendingTarget !== null ? pendingTarget : nearestIndex();
        scrollToSlide(base - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        var base = pendingTarget !== null ? pendingTarget : nearestIndex();
        scrollToSlide(base + 1);
      });
    }
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var idx = parseInt(dot.getAttribute("data-portal-goto") || "0", 10);
        if (!isNaN(idx)) scrollToSlide(idx);
      });
    });

    if ("onscrollend" in window) {
      track.addEventListener("scrollend", onSettled, { passive: true });
    }
    track.addEventListener("scroll", function () {
      if (pendingTarget === null && !liveRaf && window.requestAnimationFrame) {
        liveRaf = window.requestAnimationFrame(function () {
          liveRaf = 0;
          setMarker(nearestIndex());
        });
      }
      if (!("onscrollend" in window)) {
        if (settleTimer) window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(onSettled, 120);
      }
    }, { passive: true });

    setMarker(0);
  }

  function initAssetFilterChips() {
    if (typeof document.querySelector !== "function" || typeof document.querySelectorAll !== "function") return;
    var input = document.getElementById("engine-filter");
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-asset-filter]"));
    if (!input || !buttons.length) return;
    var active = "";
    function applyAsset(next) {
      active = next === active && next !== "" ? "" : next;
      input.dataset.assetClass = active;
      buttons.forEach(function (btn) {
        var val = btn.getAttribute("data-asset-filter") || "";
        btn.setAttribute("aria-pressed", val === active ? "true" : "false");
      });
      try {
        input.dispatchEvent(new Event("input", { bubbles: true }));
      } catch (_) {}
    }
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyAsset(btn.getAttribute("data-asset-filter") || "");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initScrollbarWidthVar();
    initMobileMenu();
    initPageIndex();
    document.querySelectorAll("[data-filter-target]").forEach(bindFilter);
    initAssetFilterChips();
    bindDownloads();
    initSeriesChart();
    initSimulator();
    initLanding();
    initHeroFusion();
    initChronologicalTimeline();
    initChronologicalDumbbell();
    initPortfolioViewToggle();
    initRobustnessLab();
    initBrandEmblem();
    initGalleryScroller();
    initScrollAffordances();
    initHomeEditorialMotion();
  });
})();
