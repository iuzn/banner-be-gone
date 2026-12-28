const api = globalThis.browser ?? globalThis.chrome;
const $ = (id) => document.getElementById(id);
const say = (key, value) => api.i18n.getMessage(key, value);
for (const el of document.querySelectorAll("[data-text]")) el.textContent = say(el.dataset.text);
document.documentElement.lang = api.i18n.getUILanguage();

function show({ host, on, count }) {
  $("host").textContent = host;
  $("hide").checked = on;
  $("count").textContent = !on ? say("off") : count === 0 ? say("none") : count === 1 ? say("one") : say("many", String(count));
}

(async () => {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  let state;
  try { state = await api.tabs.sendMessage(tab.id, "state"); } catch { /* no page here, or no permission for it */ }
  if (!state) { $("away").hidden = false; return; }
  show(state);
  $("site").hidden = false;
  $("hide").addEventListener("change", async () => {
    const { off = [] } = await api.storage.local.get("off");
    const rest = off.filter((h) => h !== state.host);
    await api.storage.local.set({ off: $("hide").checked ? rest : [...rest, state.host] });
    show({ ...state, on: $("hide").checked, count: 0 });
    await api.tabs.reload(tab.id); // The page starts again with the new choice.
    for (const wait of [1500, 2500]) {
      await new Promise((done) => setTimeout(done, wait));
      try { show(await api.tabs.sendMessage(tab.id, "state")); } catch { /* still loading */ }
    }
  });
})();
