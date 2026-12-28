// Banner Be Gone: hides the banners and sheets that ask you to leave the page for an app.
// Runs in the page's own document, keeps nothing about it and makes no network request.
(() => {
  "use strict";
  const api = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;
  const host = location.hostname.replace(/^www\./, "");

  // Safari draws its own Smart App Banner from this tag.
  const META = 'meta[name="apple-itunes-app" i]';
  const STORE = /^(https?:\/\/(apps|itunes)\.apple\.com\/|itms(-apps|-appss)?:|market:|https?:\/\/play\.google\.com\/store\/apps)/i;
  const LINKER = /^https?:\/\/[^/]*(\.app\.link|\.onelink\.me|\.page\.link|\.smart\.link|\.adj\.st|\.sng\.link|app\.adjust\.com)(\/|$)/i;

  // "Open in the app" on a button: always a push out of the page.
  const OPEN = [
    /^(open|view|see|read|watch|continue|use|switch to|play|listen|shop)\b.{0,24}\b(in|on|with|to|the|our|this)?\s*app$/i,
    /^open (in )?(the )?.{0,18}\bapp\b/i, /^get (the )?app$/i,
    /^(uygulamada|uygulama ile|uygulamayla|uygulamadan)\b.{0,24}$/i, /\buygulama(da|yla|sında|sını|yı)\s+(aç|gör|oku|izle|devam|kullan)/i,
    /^in (der )?app\s.{0,12}(öffnen|ansehen|lesen|fortfahren)/i, /^app öffnen/i,
    /^(ouvrir|voir|continuer|lire).{0,16}l['’ ]?\s?appli/i, /^(abrir|ver|seguir|continuar|usar).{0,16}\b(app|aplicación|aplicativo)\b/i,
    /^(apri|continua|usa|vedi).{0,14}\bapp\b/i, /^(open|bekijk|verder|ga verder).{0,10}\bde app\b/i,
  ];
  // "Get the app": the same push only when it sits in a banner or a sheet, not when it is part of the text.
  const GET = [
    /^(get|download|install|try)\b.{0,24}\bapp\b/i, /\buygulama(yı|sını|mızı)?\s*(indir|yükle|edin)/i, /^app (laden|herunterladen|installieren)/i,
    /^(télécharger|obtenir|installer).{0,16}appli/i, /^(descargar|descarga|baixar|baixe|instalar|obtener).{0,16}\b(app|aplicación|aplicativo)\b/i,
    /^(scarica|installa).{0,14}\bapp\b/i,
  ];
  // Ways out of a banner; they go with it.
  const AWAY = /^([×✕✖x]|close.*|dismiss.*|hide|cancel|skip|not now|no,? thanks|maybe later|later|(continue|stay|keep reading|continue reading).{0,24}(browser|web|safari|site)|safari|continue|got it|ok|kapat|şimdi değil|vazgeç|daha sonra|hayır.*|tarayıcı.*|web.{0,4}de devam.*|schließen|nicht jetzt|fermer|pas maintenant|cerrar|ahora no|fechar|agora não|chiudi|non ora|sluiten|niet nu)$/i;
  const says = (list, text) => list.some((r) => r.test(text));

  const hidden = new Set();
  let on = true, timer = 0, last = 0, observer;

  const words = (el) => (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
  const label = (el) => (words(el) || el.getAttribute("aria-label") || el.value || "").trim();
  const up = (el) => el.parentElement || (el.getRootNode() instanceof ShadowRoot ? el.getRootNode().host : null);

  function hide(el) {
    if (hidden.has(el)) return;
    hidden.add(el);
    el.style.setProperty("display", "none", "important");
  }

  // What kind of push a control is: "open", "get" or nothing.
  function push(el) {
    const text = label(el);
    if (text.length > 60) return null;
    const href = el.getAttribute("href") || "";
    if (says(OPEN, text)) return webApp(href) ? null : "open";
    if (STORE.test(href) || LINKER.test(href) || says(GET, text)) return "get";
    return null;
  }

  // "Open app" can also mean the site's own web app (app.example.com, example.com/app): that link is left alone.
  function webApp(href) {
    if (!/^(https?:|\/)/i.test(href) || STORE.test(href) || LINKER.test(href)) return false;
    try {
      const url = new URL(href, location.href);
      return /^(app|web|dashboard|my)\./i.test(url.hostname) || /^\/(app|dashboard|home|login|signin)?\/?$/i.test(url.pathname) && !url.search;
    } catch { return false; }
  }

  // Never hide what a person needs: forms, consent, the article, the site's own menu.
  function needed(el) {
    if (el === document.body || el === root || el.matches("main, article")) return true;
    if (el.querySelector('main, article, video, form input:not([type="hidden"]), input[type="password"], input[type="email"], input[type="search"], textarea, select')) return true;
    if (/\b(cookies?|consent|çerez|gdpr)\b/i.test(words(el).slice(0, 600))) return true;
    let others = 0;
    for (const control of el.querySelectorAll('a[href], button, [role="button"]')) {
      if (!push(control) && label(control) && !AWAY.test(label(control))) others++;
    }
    // A low strip with any other control in it is the site's own bar. A sheet may carry a few links of small print.
    const low = el.getBoundingClientRect().height < innerHeight * 0.25;
    return others > (low ? 0 : 4) || words(el).length > 420;
  }

  function floating(style) { return style.position === "fixed" || style.position === "sticky"; }

  // The banner or sheet around a control: the outermost box that floats over the page, or a strip lying at its very top.
  function around(control) {
    let found = null;
    for (let el = control, depth = 0; el && el !== document.body && el !== root && depth < 14; el = up(el), depth++) {
      const style = getComputedStyle(el), box = el.getBoundingClientRect();
      const dialog = el.matches('dialog[open], [role="dialog"], [aria-modal="true"]');
      const strip = box.width >= innerWidth * 0.9 && box.height > 24 && box.height <= 150 && box.top + scrollY <= 12;
      if ((floating(style) || dialog || strip) && box.height > 0) {
        if (needed(el)) break;
        found = el;
      }
    }
    return found;
  }

  // After a sheet goes, its dark cover and the locked scroll go with it.
  function unlock() {
    for (const el of document.body.querySelectorAll("body > *, body > * > *, body > * > * > *")) {
      if (hidden.has(el)) continue;
      const style = getComputedStyle(el);
      if (style.position !== "fixed" || style.display === "none") continue;
      const box = el.getBoundingClientRect();
      if (box.width < innerWidth * 0.98 || box.height < innerHeight * 0.9) continue;
      if (words(el).length < 3 && !el.querySelector("img, video, canvas, iframe, input")) hide(el);
    }
    for (const el of [root, document.body]) {
      const style = getComputedStyle(el);
      if (style.overflowY === "hidden" || style.overflowY === "clip") el.style.setProperty("overflow", "auto", "important");
      if (style.position === "fixed") el.style.setProperty("position", "static", "important");
    }
  }

  function* scopes(node = document) {
    yield node;
    for (const el of node.querySelectorAll("*")) if (el.shadowRoot) yield* scopes(el.shadowRoot);
  }

  function dropMeta() {
    for (const meta of document.querySelectorAll(META)) { meta.remove(); hidden.add(meta); }
  }

  function scan() {
    timer = 0; last = performance.now();
    if (!on || !document.body) return;
    for (const scope of scopes()) {
      for (const control of scope.querySelectorAll('a, button, [role="button"], input[type="button"], input[type="submit"]')) {
        const kind = push(control);
        if (!kind) continue;
        const box = control.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const banner = around(control);
        if (banner) {
          const tall = banner.getBoundingClientRect().height > innerHeight * 0.3;
          const modal = tall || banner.matches('dialog, [role="dialog"], [aria-modal="true"]');
          if (banner.matches("dialog[open]") && banner.close) banner.close();
          hide(banner);
          if (modal) unlock();
        } else if (kind === "open" && (inBar(control) || getComputedStyle(control).display !== "inline")) {
          hide(control); // The site's own bar or page stays, only its "Open in app" button goes. A link inside a sentence stays.
        }
      }
    }
  }

  function inBar(control) {
    for (let el = control, depth = 0; el && el !== document.body && depth < 14; el = up(el), depth++) {
      if (el.matches("header, nav") || floating(getComputedStyle(el))) return true;
    }
    return false;
  }

  function soon() {
    if (timer) return;
    timer = setTimeout(scan, Math.max(60, 400 - (performance.now() - last)));
  }

  function start() {
    dropMeta();
    observer = new MutationObserver(() => { dropMeta(); soon(); });
    observer.observe(root, { childList: true, subtree: true });
    // Many sheets are in the page from the start and only change a class when they open.
    for (const event of ["DOMContentLoaded", "load"]) addEventListener(event, soon);
    for (const event of ["scroll", "transitionend", "animationstart"]) addEventListener(event, soon, { passive: true, capture: true });
    soon();
  }

  api.runtime.onMessage.addListener((message, _sender, answer) => {
    if (message === "state") answer({ host, on, count: [...hidden].filter((el) => el.nodeName === "META" || el.isConnected).length + known() });
  });

  // Banners hidden by blocker.css.
  function known() {
    if (!on) return 0;
    let n = 0;
    for (const el of document.querySelectorAll("#smartbanner, .smartbanner, .smart-banner, #smart-banner, .smart-app-banner, #smart-app-banner, smart-app-banner, #branch-banner-iframe, #branch-banner")) if (!hidden.has(el)) n++;
    return n;
  }

  api.storage.local.get("off").then(({ off = [] }) => {
    on = !off.includes(host);
    if (on) start(); else root.setAttribute("data-banner-be-gone", "off");
  }, start);
})();
