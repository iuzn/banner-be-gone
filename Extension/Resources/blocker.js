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

  // Every text is folded first (lower case, and the Turkish i letters as one), so the lists are written that way.
  // "Open in the app" on a button: always a push out of the page.
  const OPEN = [
    /^(open|view|see|read|watch|continue|use|switch to|play|listen|shop)\b.{0,24}\b(in|on|with|to|the|our|this)\s+(\S+\s+){0,2}app$/,
    /^(open|use|launch) app$/, /^open (in )?(the )?.{0,18}\bapp\b/, /^get (the )?app$/,
    /^(uygulamada|uygulama ile|uygulamayla|uygulamadan)\b.{0,24}$/, /\buygulama(da|yla|sinda|sini|yi)\s+(aç|gör|oku|izle|devam|kullan)/,
    /^in (der )?app\s.{0,12}(öffnen|ansehen|lesen|fortfahren)/, /^app öffnen/,
    /^(ouvrir|voir|continuer|lire).{0,16}l['’ ]?\s?appli/, /^(abrir|ver|seguir|continuar|usar).{0,16}\b(app|aplicación|aplicativo)\b/,
    /^(apri|continua|usa|vedi).{0,14}\bapp\b/, /^(open|bekijk|verder|ga verder).{0,10}\bde app\b/,
  ];
  // "Get the app": the same push only when it sits in a banner or a sheet, not when it is part of the text.
  const GET = [
    /^(get|download|install|try)\b.{0,24}\bapp\b/, /\buygulama(yi|sini|mizi)?\s*(indir|yükle|edin)/, /^app (laden|herunterladen|installieren)/,
    /^(télécharger|obtenir|installer).{0,16}appli/, /^(descargar|descarga|baixar|baixe|instalar|obtener).{0,16}\b(app|aplicación|aplicativo)\b/,
    /^(scarica|installa).{0,14}\bapp\b/,
  ];
  // One word on a button says nothing by itself; it counts when the banner around it speaks of an app.
  const WORD = /^(open|get|install|download|view|aç|indir|yükle|edin|öffnen|laden|ouvrir|obtenir|installer|abrir|instalar|obtener|apri|installa|openen)$/;
  const APP = /\bapps?\b|uygulama|\bappli|aplicaci|aplicativo/;
  // Signing in and paying are never a push, whatever app they name.
  const ACCOUNT = /\b(sign|log) ?(in|up|on)\b|\blogin\b|\bregister\b|\bcreate (an )?account|\bjoin\b|^continue with|\b(apple|google|facebook|passkey|e-?mail|phone number)$|authenticat|verif|\bcode\b|\bbank|wallet|cash app|\bpay\b|payment|checkout|\bbuy\b|\bcart\b|\bbasket\b|giriş|oturum|üye ol|kaydol|kayit ol|hesap|doğrula|banka|cüzdan|öde|satin al|sepet|anmelden|registrieren|bezahlen|connexion|inscri|payer|iniciar|entrar|pagar|accedi|registrati|inloggen|betalen/;
  const MEMBER = /^((sign|log) ?in|giriş( yap)?|oturum aç)$/;
  // Ways out of a banner; they go with it.
  const AWAY = /^([×✕✖x]|close.*|dismiss.*|hide|cancel|skip|not now|no,? thanks|maybe later|later|(continue|stay|keep reading|continue reading).{0,24}(browser|web|safari|site)|safari|continue|got it|ok|kapat|şimdi değil|vazgeç|daha sonra|hayir.*|tarayici.*|web.{0,4}de devam.*|schließen|nicht jetzt|fermer|pas maintenant|cerrar|ahora no|fechar|agora não|chiudi|non ora|sluiten|niet nu)$/;
  const says = (list, text) => list.some((r) => r.test(text));

  // What is hidden, with what it said and how it was shown, so that a box the page uses again comes back.
  const hidden = new Map();
  let on = true, timer = 0, last = 0, observer;

  const fold = (text) => text.replace(/[İIı]/g, "i").toLowerCase().replace(/\s+/g, " ").trim();
  const words = (el) => fold(el.innerText || el.textContent || "");
  const label = (el) => words(el) || fold(el.getAttribute("aria-label") || el.value || el.title || el.querySelector("img[alt]")?.alt || "");
  const up = (el) => el.parentElement || (el.getRootNode() instanceof ShadowRoot ? el.getRootNode().host : null);

  function hide(el) {
    if (hidden.has(el)) return;
    hidden.set(el, { said: el.textContent, value: el.style.getPropertyValue("display"), priority: el.style.getPropertyPriority("display") });
    el.style.setProperty("display", "none", "important");
  }

  function giveBack() {
    for (const [el, was] of hidden) {
      if (!el.isConnected) hidden.delete(el);
      else if (el.textContent !== was.said) {
        if (was.value) el.style.setProperty("display", was.value, was.priority); else el.style.removeProperty("display");
        hidden.delete(el);
      } else if (el.matches("dialog[open]")) el.close();
    }
  }

  // What kind of push a control is: "open", "get", "word" or nothing.
  function push(el) {
    const text = label(el);
    if (text.length > 60 || ACCOUNT.test(text)) return null;
    const href = el.getAttribute("href") || "";
    if (says(OPEN, text)) return webApp(href) ? null : "open";
    if (STORE.test(href) || LINKER.test(href) || says(GET, text)) return "get";
    return WORD.test(text) ? "word" : null;
  }

  // "Open app" can also mean the site's own web app (app.example.com, example.com/app): that link is left alone.
  function webApp(href) {
    if (!/^(https?:|\/)/i.test(href) || STORE.test(href) || LINKER.test(href)) return false;
    try {
      const url = new URL(href, location.href);
      return /^(app|web|dashboard|my)\./i.test(url.hostname) || /^\/(app|dashboard|home|login|signin)?\/?$/i.test(url.pathname) && !url.search;
    } catch { return false; }
  }

  // Never hide what a person needs: signing in, paying, consent, the article, the site's own bar and menu.
  function needed(el) {
    if (el === document.body || el === root || el.matches('main, article, nav, [role="navigation"], [role="menu"]')) return true;
    if (el.querySelector('main, article, video, nav, iframe, [role="navigation"], [role="menu"], input:not([type="hidden"], [type="button"], [type="submit"]), textarea, select, [contenteditable="true"], [role="textbox"], [role="searchbox"]')) return true;
    const text = words(el);
    if (text.length > 420 || /cookie|consent|gdpr|çerez|kvkk/.test(text)) return true;
    const low = el.getBoundingClientRect().height < innerHeight * 0.25;
    const bar = low && (el.matches('header, [role="banner"]') || el.querySelector('header, [role="banner"]') || el.closest('header, [role="banner"], nav'));
    let others = 0, silent = 0, exits = 0, members = 0;
    for (const control of el.querySelectorAll('a[href], button, [role="button"], summary')) {
      if (push(control)) continue;
      const name = label(control);
      if (AWAY.test(name)) { exits++; continue; }
      if (!low && MEMBER.test(name) && control.matches("a")) { members++; continue; }
      if (ACCOUNT.test(name)) return true;
      if (name || control.matches('a[href]:not([href^="#"], [href^="javascript"])')) others++; else silent++;
    }
    // A strip may have one control without a name, its cross. Any other control makes it the site's own bar.
    // A sheet may carry a link or two of small print.
    // An app sheet may also end with "Already a member? Sign in"; it goes only if it could have been closed anyway.
    if (members > 1 || (members && !exits && !silent)) return true;
    return low ? others > 0 || silent > (bar ? 0 : 1) : others > 2;
  }

  function floating(style) { return style.position === "fixed" || style.position === "sticky"; }

  // The banner or sheet around a control: the outermost box that floats over the page, or a strip lying at its very top.
  function around(control, kind) {
    let found = null;
    for (let el = control, depth = 0; el && el !== document.body && el !== root && depth < 14; el = up(el), depth++) {
      const style = getComputedStyle(el), box = el.getBoundingClientRect();
      const dialog = el.matches('dialog[open], [role="dialog"], [aria-modal="true"]');
      const strip = box.width >= innerWidth * 0.9 && box.height > 24 && box.height <= 150 && box.top + scrollY <= 12;
      if ((floating(style) || dialog || strip) && box.height > 0) {
        if (needed(el)) break;
        if (kind !== "word" || APP.test(words(el))) found = el;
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
    for (const meta of document.querySelectorAll(META)) meta.remove();
  }

  // With the app installed, iOS itself draws "Open in the Instagram app" over the page, from the site's app links; no tag
  // or box in the page can be removed for it. Instagram's own app-link file leaves out addresses that end in #weblink.
  function leaveAppLinks() {
    if (window !== top || host !== "instagram.com" || location.hash) return;
    history.replaceState(history.state, "", location.pathname + location.search + "#weblink");
  }

  function scan() {
    timer = 0; last = performance.now();
    if (!on || !document.body) return;
    giveBack();
    for (const scope of scopes()) {
      for (const control of scope.querySelectorAll('a, button, [role="button"], input[type="button"], input[type="submit"]')) {
        const kind = push(control);
        if (!kind) continue;
        const box = control.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const banner = around(control, kind);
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
    leaveAppLinks();
    dropMeta();
    observer = new MutationObserver(() => { dropMeta(); soon(); });
    observer.observe(root, { childList: true, subtree: true });
    // Many sheets are in the page from the start and only change a class when they open.
    for (const event of ["DOMContentLoaded", "load"]) addEventListener(event, soon);
    for (const event of ["scroll", "transitionend", "animationstart"]) addEventListener(event, soon, { passive: true, capture: true });
    soon();
  }

  api.runtime.onMessage.addListener((message, _sender, answer) => {
    if (message === "state") answer({ host, on, count: [...hidden.keys()].filter((el) => el.isConnected && el.textContent.trim()).length + known() });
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
