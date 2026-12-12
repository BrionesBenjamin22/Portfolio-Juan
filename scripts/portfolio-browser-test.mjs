import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:net";

const chromePath = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const baseUrl = process.env.PORTFOLIO_URL ?? "http://127.0.0.1:3002";
const widths = [375, 639, 640, 767, 768, 899, 900, 1024, 1440];
const errors = [];
const profilePath = await mkdtemp(join(tmpdir(), "portfolio-chrome-"));
const portServer = createServer();
await new Promise((resolve) => portServer.listen(0, "127.0.0.1", resolve));
const debugPort = portServer.address().port;
await new Promise((resolve) => portServer.close(resolve));
const chrome = spawn(chromePath, [
  "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
  `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profilePath}`,
  "--no-first-run", "--no-default-browser-check", "about:blank",
], { stdio: "ignore", windowsHide: true });

async function waitFor(getValue, description, timeout = 20_000) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeout) {
    try {
      const value = await getValue();
      if (value) return value;
    } catch (error) { lastError = error; }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`Timed out waiting for ${description}${lastError ? `: ${lastError}` : ""}`);
}

class DevTools {
  nextId = 0;
  pending = new Map();
  listeners = new Map();

  constructor(socket) {
    this.socket = socket;
    socket.addEventListener("message", ({ data }) => {
      const message = JSON.parse(data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
      } else {
        for (const listener of this.listeners.get(message.method) ?? []) listener(message.params, message.sessionId);
      }
    });
  }

  send(method, params = {}, sessionId) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }

  on(method, listener) {
    const listeners = this.listeners.get(method) ?? [];
    listeners.push(listener);
    this.listeners.set(method, listeners);
  }
}

async function main() {
  const version = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
    return response.ok ? response.json() : null;
  }, "Chrome DevTools");
  const socket = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  const cdp = new DevTools(socket);
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  cdp.on("Runtime.exceptionThrown", (event) => errors.push(`JavaScript: ${event.exceptionDetails.text}`));
  cdp.on("Log.entryAdded", ({ entry }) => {
    if (entry.level === "error") errors.push(`Console: ${entry.text}`);
  });
  cdp.on("Runtime.consoleAPICalled", ({ type, args }) => {
    if (type === "error") errors.push(`Console: ${args.map((arg) => arg.value ?? arg.description).join(" ")}`);
  });
  cdp.on("Network.responseReceived", ({ response }) => {
    if (response.status >= 400) errors.push(`HTTP ${response.status}: ${response.url}`);
  });
  await cdp.send("Page.enable", {}, sessionId);
  await cdp.send("Runtime.enable", {}, sessionId);
  await cdp.send("Network.enable", {}, sessionId);
  await cdp.send("Page.navigate", { url: baseUrl }, sessionId);
  await waitFor(async () => {
    const { result } = await cdp.send("Runtime.evaluate", {
      expression: "document.readyState === 'complete' && document.querySelector('.portrait')?.complete",
      returnByValue: true,
    }, sessionId);
    return result.value;
  }, "portfolio load", 30_000);
  await waitFor(async () => {
    const { result } = await cdp.send("Runtime.evaluate", {
      expression: "document.querySelectorAll('.skill-card').length === 4",
      returnByValue: true,
    }, sessionId);
    return result.value;
  }, "hydrated skill cards");

  const content = await evaluate(cdp, sessionId, `({
    title: document.title,
    headings: [...document.querySelectorAll('main h2')].map((node) => node.textContent.trim()),
    skills: [...document.querySelectorAll('.skill-card')].map((node) => node.innerText),
    contacts: [...document.querySelectorAll('.contact-card')].map((node) => node.innerText),
  })`);
  assert.deepEqual(content.headings, ["Sobre mí", "Habilidades", "Experiencia laboral", "Formación académica", "Contacto"]);
  assert.equal(content.skills.length, 4);
  assert.match(content.skills[2], /Microsoft Excel/);
  assert.match(content.skills[2], /Google Docs/);
  assert.match(content.skills[2], /ChatGPT/);
  assert.match(content.skills[2], /Automatización de tareas repetitivas/);
  assert.equal(content.contacts.length, 3);

  await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 }, sessionId);
  await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 }, sessionId);
  assert.equal(await evaluate(cdp, sessionId, "document.activeElement.getAttribute('aria-label')"), "Tema claro", "Keyboard focus should reach the first theme control");
  const targetSize = await evaluate(cdp, sessionId, "Math.min(...[...document.querySelectorAll('.theme-button')].map(node=>Math.min(node.getBoundingClientRect().width,node.getBoundingClientRect().height)))");
  assert.ok(targetSize >= 44, `Theme controls should have a 44px touch target, got ${targetSize}px`);
  await evaluate(cdp, sessionId, "document.querySelector('.header-contact').click()");
  await waitFor(async () => (await evaluate(cdp, sessionId, "location.hash === '#contacto'")), "primary Contacto action");
  for (const width of widths) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width, height: 1100, deviceScaleFactor: 1, mobile: width < 768 }, sessionId);
    await new Promise((resolve) => setTimeout(resolve, 90));
    const metrics = await evaluate(cdp, sessionId, `({
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
      cards: getComputedStyle(document.querySelector('.skill-grid')).gridTemplateColumns,
      contact: getComputedStyle(document.querySelector('.contact-grid')).gridTemplateColumns,
      mailOverflow: (() => {
        const card = document.querySelector('.contact-card[href^="mailto:"]');
        const range = document.createRange();
        range.selectNodeContents(card.querySelector('.contact-value'));
        const style = getComputedStyle(card);
        const right = card.getBoundingClientRect().right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
        return Math.max(0, range.getBoundingClientRect().right - right);
      })(),
    })`);
    assert.ok(metrics.document <= metrics.viewport, `Horizontal overflow at ${width}px: ${JSON.stringify(metrics)}`);
    assert.ok(metrics.mailOverflow < 1, `Email exceeds card content by ${metrics.mailOverflow}px at ${width}px`);
    assert.equal(metrics.contact.split(" ").length, width < 768 ? 1 : 3, `Contact columns at ${width}px`);
    if (width === 375) assert.equal(metrics.cards.split(" ").length, 1, "Mobile skills should use one column");
    if (width === 768) assert.equal(metrics.cards.split(" ").length, 2, "Tablet skills should use two columns");
    console.log(`${width}px viewport: no horizontal overflow; skills ${metrics.cards}; contact ${metrics.contact}`);
  }

  await evaluate(cdp, sessionId, `document.querySelector('[aria-label="Tema oscuro"]').click()`);
  assert.equal(await evaluate(cdp, sessionId, "document.documentElement.dataset.theme"), "dark");
  assert.equal(await evaluate(cdp, sessionId, "localStorage.getItem('portfolio-theme')"), "dark");
  await evaluate(cdp, sessionId, "location.reload()");
  await waitFor(async () => await evaluate(cdp, sessionId, "document.readyState === 'complete' && !!document.querySelector('.portrait')"), "dark theme reload");
  assert.equal(await evaluate(cdp, sessionId, "document.documentElement.dataset.theme"), "dark", "Explicit dark theme should persist after reload");
  await evaluate(cdp, sessionId, `document.querySelector('[aria-label="Tema claro"]').click()`);
  assert.equal(await evaluate(cdp, sessionId, "document.documentElement.dataset.theme"), "light");
  await evaluate(cdp, sessionId, `document.querySelector('[aria-label="Tema sistema"]').click()`);
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] }, sessionId);
  assert.equal(await evaluate(cdp, sessionId, "document.documentElement.dataset.theme"), "system");
  const systemDark = await evaluate(cdp, sessionId, "getComputedStyle(document.documentElement).getPropertyValue('--color-background').trim()");
  assert.equal(systemDark, "#121a19", "System theme should follow dark device preference");
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] }, sessionId);
  const systemLight = await evaluate(cdp, sessionId, "getComputedStyle(document.documentElement).getPropertyValue('--color-background').trim()");
  assert.equal(systemLight, "#f4f7f5", "System theme should follow light device preference");

  await evaluate(cdp, sessionId, "location.reload()");
  await waitFor(async () => await evaluate(cdp, sessionId, "document.readyState === 'complete' && !!document.querySelector('.portrait')"), "persisted theme reload");
  await waitFor(async () => await evaluate(cdp, sessionId, "document.documentElement.classList.contains('motion-ready')"), "entrance observer hydration");
  assert.equal(await evaluate(cdp, sessionId, "document.documentElement.dataset.theme"), "system");
  await evaluate(cdp, sessionId, "document.documentElement.style.scrollBehavior='auto';(async()=>{for(const node of document.querySelectorAll('.reveal')){node.scrollIntoView({block:'center',behavior:'instant'});await new Promise(resolve=>setTimeout(resolve,60))}})()");
  await new Promise((resolve) => setTimeout(resolve, 500));
  const unseen = await evaluate(cdp, sessionId, "({scrollY,viewport:innerHeight,items:[...document.querySelectorAll('.reveal:not(.is-visible)')].map(node=>({text:node.innerText.slice(0,50),top:node.getBoundingClientRect().top,height:node.getBoundingClientRect().height}))})");
  assert.deepEqual(unseen.items, [], `Unrevealed content after scrolling: ${JSON.stringify(unseen)}`);
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }, sessionId);
  assert.equal(await evaluate(cdp, sessionId, "getComputedStyle(document.documentElement).scrollBehavior"), "auto");
  if (errors.length) throw new Error(`Browser errors:\n${errors.join("\n")}`);
  console.log("Portfolio content, main action, contact layout, three themes, persistence, entrance animations, and browser console checks passed.");
  console.log(`Page title: ${content.title}`);
  socket.close();
}

async function evaluate(cdp, sessionId, expression) {
  const { result, exceptionDetails } = await cdp.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
  if (exceptionDetails) throw new Error(exceptionDetails.text);
  return result.value;
}

try {
  await main();
} finally {
  if (chrome.exitCode === null) {
    const closed = new Promise((resolve) => chrome.once("close", resolve));
    chrome.kill();
    await Promise.race([closed, new Promise((resolve) => setTimeout(resolve, 3_000))]);
    if (chrome.exitCode === null) {
      chrome.kill("SIGKILL");
      await closed;
    }
  }
  await rm(profilePath, { recursive: true, force: true });
}
