/* jdwindle.com motion layer. Vanilla JS, no dependencies, no audio. */
(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const flagAliases = { engineReadout: "engineReadoutEnabled", wallPulse: "wallPulseEnabled", ghostEnter: "ghostEnterEnabled" };
  const flags = (name) => body.dataset[flagAliases[name] || name] === "on";
  let canAnimate = !reduced.matches;
  const typingTimeouts = new Set();
  const typeLater = (fn, ms) => {
    const id = window.setTimeout(() => { typingTimeouts.delete(id); fn(); }, ms);
    typingTimeouts.add(id);
    return id;
  };
  const safeGet = (store, key) => { try { return store.getItem(key); } catch (_) { return null; } };
  const safeSet = (store, key, value) => { try { store.setItem(key, value); } catch (_) {} };

  // No motion class means the CSS/HTML finished state is what renders.
  if (canAnimate) root.classList.add("motion-ready");
  if (canAnimate && flags("rackArrival")) {
    window.setTimeout(() => body.classList.add("is-leds-ready"), 260);
  }

  // Storage is best-effort. A blocked or empty store changes no rendering.
  const storage = (name) => { try { return window[name]; } catch (_) { return null; } };
  const session = storage("sessionStorage");
  const local = storage("localStorage");
  const visitedKey = "jdw-motion-visited-v1";

  function readVisited() {
    try {
      const value = JSON.parse(safeGet(local, visitedKey) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
  }
  function writeVisited(values) {
    try { safeSet(local, visitedKey, JSON.stringify([...new Set(values)].slice(-80))); } catch (_) {}
  }

  const pageKey = document.querySelector("[data-page-key]")?.dataset.pageKey ||
    (body.dataset.motionPage === "home" ? "/" : location.pathname);
  const visited = readVisited();
  if (flags("residue")) {
    document.querySelectorAll(".unit[href], .spine a[href], .entry[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (visited.includes(href) || href === pageKey || (href !== "/" && pageKey.startsWith(href))) {
        link.dataset.visited = "true";
      }
    });
    if (!visited.includes(pageKey)) writeVisited([...visited, pageKey]);
  }

  // The brief's sound switch is a state readout only. No audio ships.
  if (flags("sound")) {
    document.querySelectorAll("[data-sound-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        const on = button.getAttribute("aria-pressed") !== "true";
        button.setAttribute("aria-pressed", String(on));
        button.setAttribute("aria-label", `sound ${on ? "on" : "off"}; toggle sound state`);
        const state = button.querySelector("[data-sound-state]");
        if (state) state.textContent = on ? "on" : "off";
        body.dataset.soundState = on ? "on" : "off";
      });
    });
  }

  // Date is machine output, filled once. Hover/focus writes into the same strip.
  if (flags("engineReadout")) {
    const date = document.querySelector(".engine__meta--date");
    if (date) {
      const now = new Date();
      date.textContent = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join(".");
    }
    const output = document.querySelector(".engine__readout[data-engine-readout]");
    const links = document.querySelectorAll(".unit, .spine a, .cal a");
    const labelFor = (link) => {
      const matchingEntry = [...document.querySelectorAll(".entry")].find((entry) => entry.getAttribute("href") === link.getAttribute("href"));
      const title = link.querySelector(".unit__label")?.textContent ||
        matchingEntry?.querySelector(".entry__title")?.textContent ||
        link.querySelector(".entry__title")?.textContent ||
        link.getAttribute("aria-label") || link.textContent;
      return title.trim().replace(/\s+/g, " ").toLowerCase();
    };
    const show = (link) => { if (output) output.textContent = labelFor(link); };
    links.forEach((link) => {
      link.addEventListener("pointerenter", () => show(link));
      link.addEventListener("focus", () => show(link));
      const clear = () => { if (output) output.textContent = ""; };
      link.addEventListener("pointerleave", clear);
      link.addEventListener("blur", clear);
    });
  }

  // Any key or pointer action skips the short lights-on prelude / ghost key.
  function dismissTransient() {
    const overlay = document.querySelector(".lights-overlay");
    if (overlay) overlay.remove();
    body.classList.remove("lights-running");
    const ghost = document.querySelector("button[data-ghost-enter]");
    if (ghost && !ghost.hidden) {
      ghost.classList.remove("is-visible");
      ghost.hidden = true;
      safeSet(session, "jdw-ghost-dismissed-v1", "1");
    }
  }
  document.addEventListener("keydown", dismissTransient, true);
  document.addEventListener("click", dismissTransient, true);

  // 01. Once per tab session. The scrim is only a few percent and has no hitbox.
  if (canAnimate && flags("lights") && safeGet(session, "jdw-lights-on-v1") !== "1") {
    safeSet(session, "jdw-lights-on-v1", "1");
    const overlay = document.createElement("div");
    overlay.className = "lights-overlay";
    overlay.setAttribute("aria-hidden", "true");
    body.append(overlay);
    body.classList.add("lights-running");
    overlay.addEventListener("animationend", () => {
      overlay.remove();
      body.classList.remove("lights-running");
    }, { once: true });
  }

  // Observe only decorative/live units. Reading prose and code are never observed
  // and never receive an animation class.
  const observer = canAnimate && "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (!entry.isIntersecting) {
          el.dataset.motionPaused = "true";
          if (el.classList.contains("tty")) stopPacketLoop(el);
          if (el.classList.contains("wall-pulse-layer")) stopWallPulse();
          return;
        }
        delete el.dataset.motionPaused;
        if (el.classList.contains("tty")) bootTerminal(el);
        if (el.classList.contains("wall-pulse-layer")) startWallPulse();
        if (el.matches("[data-gauge-value]")) el.classList.add("is-visible");
      });
    }, { threshold: 0.12 })
    : null;

  // Typing wraps existing text, retaining the literal content in the DOM and an
  // accessible label on each line. Only the terminal receives these classes.
  function wrapText(line) {
    if (line.dataset.wrapped === "true") return [];
    const original = line.textContent;
    line.dataset.wrapped = "true";
    line.setAttribute("role", "text");
    line.setAttribute("aria-label", original);
    const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const chars = [];
    nodes.forEach((node) => {
      const text = node.nodeValue;
      if (!text) return;
      const frag = document.createDocumentFragment();
      for (const char of text) {
        const span = document.createElement("span");
        span.className = "boot-char";
        span.setAttribute("aria-hidden", "true");
        span.textContent = char;
        chars.push(span);
        frag.append(span);
      }
      node.replaceWith(frag);
    });
    return chars;
  }

  function typeLines(terminal, done) {
    const lines = [...terminal.querySelectorAll("[data-boot-line]")].slice(0, 3);
    terminal.classList.add("is-typing");
    const groups = lines.map(wrapText);
    let lineIndex = 0;
    let charIndex = 0;
    const tick = () => {
      if (lineIndex >= groups.length) {
        terminal.classList.remove("is-typing");
        if (done) done();
        return;
      }
      const chars = groups[lineIndex];
      if (!chars.length || charIndex >= chars.length) {
        lineIndex++;
        charIndex = 0;
        typeLater(tick, 55);
        return;
      }
      chars[charIndex++].classList.add("is-typed");
      typeLater(tick, 13);
    };
    tick();
  }

  const ghost = document.querySelector("button[data-ghost-enter]");
  function maybeShowGhost() {
    if (!ghost || body.dataset.motionPage !== "home" || !flags("ghostEnter")) return;
    if (safeGet(session, "jdw-ghost-dismissed-v1") === "1" || safeGet(session, "jdw-ghost-shown-v1") === "1") return;
    safeSet(session, "jdw-ghost-shown-v1", "1");
    ghost.hidden = false;
    ghost.classList.add("is-visible");
  }

  function bootTerminal(terminal) {
    if (!canAnimate || !flags("terminalBoot") || terminal.dataset.bootStarted === "true") return;
    terminal.dataset.bootStarted = "true";
    const bootKey = `jdw-terminal-boot-${terminal.dataset.terminalId || "default"}-v1`;
    if (safeGet(session, bootKey) === "1") return;
    terminal.classList.add("is-booting");
    const finishPower = () => {
      terminal.classList.remove("is-booting");
      if (!canAnimate || reduced.matches) return;
      safeSet(session, bootKey, "1");
      typeLines(terminal, maybeShowGhost);
    };
    const screen = terminal.querySelector(".tty__screen");
    if (screen) screen.addEventListener("animationend", finishPower, { once: true });
    window.setTimeout(() => {
      if (terminal.classList.contains("is-booting")) finishPower();
    }, 250);
  }

  const terminals = [...document.querySelectorAll(".tty")];
  if (observer) terminals.forEach((terminal) => observer.observe(terminal));

  const jump = document.querySelector("#jump");
  if (jump) {
    jump.addEventListener("change", () => { if (jump.value) location.href = jump.value; });
    jump.closest(".jump__controls")?.removeAttribute("hidden");
    jump.closest(".jump")?.querySelector(".jump__list")?.setAttribute("hidden", "");
  }

  // 04. Staggered unit arrival is CSS-only once motion-ready is set.
  // Observe each unit as well, so animations pause when they are off-screen.
  if (observer && flags("rackArrival")) document.querySelectorAll(".units > li").forEach((unit) => observer.observe(unit));
  if (observer) document.querySelectorAll(".wireframe").forEach((box) => observer.observe(box));

  // 12. Breakout plug seats, then gives its destination one LED tick.
  if (canAnimate && flags("cableArrival")) {
    document.querySelectorAll(".breakout").forEach((cable) => {
      cable.classList.add("is-arriving");
      const target = body.dataset.motionPage === "home"
        ? document.querySelector(".units > li:nth-child(2) .unit")
        : document.querySelector('.spine a[aria-current="page"]');
      if (target) {
        target.classList.add("is-target-flicker");
        target.addEventListener("animationend", () => target.classList.remove("is-target-flicker"), { once: true });
      }
      window.setTimeout(() => cable.classList.remove("is-arriving"), 220);
    });
  }

  // Hover/click activity, residue writes, and the one-per-page cable draw.
  document.querySelectorAll(".unit, .spine a").forEach((link) => {
    link.addEventListener("pointerenter", () => {
      if (canAnimate && flags("leds")) {
        link.classList.remove("activity-fast", "activity-slow");
        link.classList.add("is-activity", Math.random() < 0.5 ? "activity-fast" : "activity-slow");
      }
    });
    link.addEventListener("animationend", () => link.classList.remove("is-activity", "activity-fast", "activity-slow"));
    link.addEventListener("click", () => {
      const href = link.getAttribute("href");
      if (flags("residue") && href) {
        link.dataset.visited = "true";
        writeVisited([...readVisited(), href]);
      }
      if (canAnimate && flags("leds")) {
        link.classList.remove("activity-fast", "activity-slow");
        link.classList.add("is-activity", Math.random() < 0.5 ? "activity-fast" : "activity-slow");
      }
      if (canAnimate && flags("patchDraw")) body.classList.add("motion-cable-drawing");
    });
  });

  // 14. Data remains in markup. A CSSOM rule maps its numeric value to a scale;
  // this avoids a style attribute and leaves the finished gauge visible without JS.
  const sheet = [...document.styleSheets].find((item) => item.href && item.href.includes("motion.css"));
  const gaugeRules = new Set();
  function prepareGauge(gauge) {
    const value = Number(gauge.dataset.gaugeValue);
    if (!Number.isFinite(value)) return;
    const level = Math.max(0, Math.min(100, Math.round(value)));
    const selector = `.gauge-level-${level} .gauge__fill`;
    if (sheet && !gaugeRules.has(level)) {
      try { sheet.insertRule(`${selector}{--gauge-end:${level / 100};width:${level}%;}`, sheet.cssRules.length); gaugeRules.add(level); } catch (_) {}
    }
    gauge.classList.add(`gauge-level-${level}`);
  }
  document.querySelectorAll("[data-gauge-value]").forEach(prepareGauge);
  if (observer && flags("gauges")) {
    document.querySelectorAll("[data-gauge-value]").forEach((gauge) => observer.observe(gauge));
  }

  // 15. A packet chooses one of three plausible schematic paths each trip.
  const packetTimers = new WeakMap();
  function stopPacketLoop(terminal) {
    const timer = packetTimers.get(terminal);
    if (timer) window.clearTimeout(timer);
    packetTimers.delete(terminal);
    const dot = terminal.querySelector("[data-packet]");
    if (dot) dot.classList.remove("is-moving", "route-a", "route-b", "route-c");
  }
  function startPacketLoop(terminal) {
    if (!canAnimate || !flags("packets") || document.hidden || terminal.dataset.motionPaused === "true") return;
    if (packetTimers.has(terminal)) return;
    const schedule = () => {
      const delay = 3000 + Math.random() * 4000;
      packetTimers.set(terminal, window.setTimeout(() => {
        if (document.hidden || terminal.dataset.motionPaused === "true") { packetTimers.delete(terminal); return; }
        const dot = terminal.querySelector("[data-packet]");
        if (dot) {
          dot.classList.remove("is-moving", "route-a", "route-b", "route-c");
          const routes = ["route-a", "route-b", "route-c"];
          dot.classList.add("is-moving", routes[Math.floor(Math.random() * routes.length)]);
          dot.addEventListener("animationend", () => dot.classList.remove("is-moving", ...routes), { once: true });
        }
        packetTimers.delete(terminal);
        schedule();
      }, delay));
    };
    schedule();
  }
  function startPacketLoopForVisible() {
    terminals.forEach((terminal) => {
      if (terminal.getBoundingClientRect().bottom > 0 && terminal.getBoundingClientRect().top < innerHeight) startPacketLoop(terminal);
    });
  }

  // 16. Wall pulse is home-only, offscreen-paused, and omitted on phones.
  const pulseLayer = document.querySelector(".wall-pulse-layer");
  const pulse = pulseLayer?.querySelector("[data-wall-pulse]");
  let wallTimer = 0;
  function stopWallPulse() {
    if (wallTimer) window.clearTimeout(wallTimer);
    wallTimer = 0;
    if (pulse) pulse.classList.remove("is-pulsing");
  }
  function startWallPulse() {
    if (!canAnimate || !flags("wallPulse") || !pulse || innerWidth <= 700 || document.hidden || pulseLayer?.dataset.motionPaused === "true" || wallTimer) return;
    wallTimer = window.setTimeout(() => {
      wallTimer = 0;
      if (document.hidden || pulseLayer?.dataset.motionPaused === "true") return;
      pulse.classList.remove("is-pulsing");
      // Restart the CSS transform animation without changing layout.
      void pulse.getBoundingClientRect();
      pulse.classList.add("is-pulsing");
      pulse.addEventListener("animationend", () => pulse.classList.remove("is-pulsing"), { once: true });
      startWallPulse();
    }, 20000);
  }
  if (observer && pulseLayer) observer.observe(pulseLayer);

  // Pause every loop on tab hide. Resume visible live surfaces only.
  function visibility() {
    if (document.hidden) {
      root.dataset.documentHidden = "true";
      terminals.forEach(stopPacketLoop);
      stopWallPulse();
    } else {
      delete root.dataset.documentHidden;
      startPacketLoopForVisible();
      if (pulseLayer && pulseLayer.dataset.motionPaused !== "true") startWallPulse();
    }
  }
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("resize", () => {
    if (innerWidth <= 700) stopWallPulse();
    else if (!document.hidden && pulseLayer?.dataset.motionPaused !== "true") startWallPulse();
  }, { passive: true });

  // If the preference changes while the page is open, complete transient text
  // and stop every running loop. State controls (sound/readout) remain usable.
  reduced.addEventListener("change", (event) => {
    if (!event.matches) return;
    canAnimate = false;
    root.classList.remove("motion-ready");
    document.querySelector(".lights-overlay")?.remove();
    body.classList.remove("lights-running");
    document.querySelector("button[data-ghost-enter]")?.remove();
    typingTimeouts.forEach((id) => window.clearTimeout(id));
    typingTimeouts.clear();
    document.querySelectorAll(".tty").forEach((terminal) => {
      terminal.classList.remove("is-booting", "is-typing");
      terminal.querySelectorAll(".boot-char").forEach((char) => char.classList.add("is-typed"));
    });
    terminals.forEach(stopPacketLoop);
    stopWallPulse();
    observer?.disconnect();
  });

  // A second direct read handles terminals already in view before the observer's
  // first delivery. Boot and packet scheduling still remain one-shot/guarded.
  if (canAnimate) {
    requestAnimationFrame(() => {
      terminals.forEach((terminal) => {
        const r = terminal.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) {
          bootTerminal(terminal);
          startPacketLoop(terminal);
        }
      });
      if (pulseLayer) {
        const r = pulseLayer.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) startWallPulse();
      }
    });
  }
})();
