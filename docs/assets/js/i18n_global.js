(function () {
  const NAV_MAP = {
    en: {
      "Overview": "Overview",
      "Resumen": "Overview",
      "Portfolio & Tearsheets": "Portfolio & Tearsheets",
      "Portfolio y Tearsheets": "Portfolio & Tearsheets",
      "Live Portfolio Dashboard": "Live Portfolio Dashboard",
      "Dashboard en Vivo": "Live Portfolio Dashboard",
      "Methodology": "Methodology",
      "Metodología": "Methodology",
      "Market Microstructure": "Market Microstructure",
      "Microestructura": "Market Microstructure",
    },
    es: {
      "Overview": "Resumen",
      "Resumen": "Resumen",
      "Portfolio & Tearsheets": "Portfolio y Tearsheets",
      "Portfolio y Tearsheets": "Portfolio y Tearsheets",
      "Live Portfolio Dashboard": "Dashboard en Vivo",
      "Dashboard en Vivo": "Dashboard en Vivo",
      "Methodology": "Metodología",
      "Metodología": "Metodología",
      "Market Microstructure": "Microestructura",
      "Microestructura": "Microestructura",
    },
  };

  function getLang() {
    return localStorage.getItem("qs_lang") || "en";
  }

  function applyGlobalNav(lang) {
    const map = NAV_MAP[lang] || NAV_MAP.en;
    document.querySelectorAll(".md-tabs__link, .md-nav__link").forEach((el) => {
      const txt = (el.textContent || "").trim();
      if (map[txt]) el.textContent = map[txt];
    });
    const h1 = document.querySelector(".md-typeset h1");
    if (h1) {
      const htxt = (h1.textContent || "").trim();
      if (lang === "es" && htxt === "Live Portfolio Dashboard & Tearsheet") {
        h1.textContent = "Dashboard de Portfolio y Tearsheet en Vivo";
      } else if (lang === "en" && htxt === "Dashboard de Portfolio y Tearsheet en Vivo") {
        h1.textContent = "Live Portfolio Dashboard & Tearsheet";
      }
      const p = h1.nextElementSibling;
      if (p && p.tagName === "P") {
        if (lang === "es" && p.textContent.includes("Interactive institutional telemetry")) {
          p.innerHTML = 'Telemetría institucional interactiva de los <strong>10 motores activos certificados</strong> (retenidos tras auditar 86 hipótesis y purgar 76 candidatos no conformes) bajo ejecución de ticks reales MetaTrader 5 (<code>Model=4</code>). Identificadores, reglas de entrada/salida, tickers y parámetros están estrictamente redactados bajo <strong>Gobernanza Zero-IP</strong>.';
        } else if (lang === "en" && p.textContent.includes("Telemetría institucional interactiva")) {
          p.innerHTML = 'Interactive institutional telemetry across all <strong>10 certified active engines</strong> (retained after auditing 86 research hypotheses and purging 76 non-compliant candidates) under MetaTrader 5 real-tick (<code>Model=4</code>) execution. Engine identifiers, entry/exit mechanics, tickers, and execution parameters are strictly redacted under <strong>Zero-IP Governance</strong>.';
        }
      }
    }
    document.querySelectorAll(".qs-global-lang-btn").forEach((b) => {
      const active = b.getAttribute("data-lang") === lang;
      b.style.background = active ? "#14171C" : "transparent";
      b.style.color = active ? "#00E676" : "#9CA3AF";
      b.style.borderColor = active ? "#00E676" : "transparent";
    });
  }

  function mountHeaderSelector() {
    const headerInner = document.querySelector(".md-header__inner");
    if (!headerInner || document.getElementById("qs-global-lang-switch")) return;

    const wrap = document.createElement("div");
    wrap.id = "qs-global-lang-switch";
    wrap.style.cssText = "display:inline-flex;align-items:center;gap:2px;border:1px solid #262B34;padding:2px;margin-left:10px;background:#000000;flex-shrink:0;";
    wrap.title = "Language / Idioma";

    ["en", "es"].forEach((code) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "qs-global-lang-btn";
      btn.setAttribute("data-lang", code);
      btn.textContent = code.toUpperCase();
      btn.style.cssText = "border:1px solid transparent;padding:4px 8px;font-family:'Azeret Mono',monospace;font-size:11px;font-weight:700;cursor:pointer;background:transparent;color:#9CA3AF;";
      btn.addEventListener("click", () => {
        localStorage.setItem("qs_lang", code);
        applyGlobalNav(code);
        window.dispatchEvent(new CustomEvent("qs-lang-change", { detail: { lang: code } }));
      });
      wrap.appendChild(btn);
    });

    headerInner.appendChild(wrap);
    applyGlobalNav(getLang());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountHeaderSelector);
  } else {
    mountHeaderSelector();
  }
})();
