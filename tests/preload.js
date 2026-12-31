// Loaded by run.js before each test script.
// - At most 6 test pages are open at once per script, so slow loads don't time out.
// - End Turn asks first when Develop or Recruit is still possible. For scripts written
//   before that reminder, this presses End Turn in it. Scripts built on suites/lib.js
//   set KEEP_PROMPT and answer it themselves (k.press, k.end).
// - A proxy is used only for the live site.
const { chromium } = require("playwright");
const launch = chromium.launch.bind(chromium);
const MAX = process.env.NO_CAP ? Infinity : Number(process.env.MAX_PAGES) || 6;

chromium.launch = async (options = {}) => {
  const live = process.env.LIVE && process.env.HTTPS_PROXY;
  const browser = await launch({ ...options, proxy: live ? { server: process.env.HTTPS_PROXY } : undefined });
  const newContext = browser.newContext.bind(browser);
  const waiting = [];
  let open = 0;
  browser.newContext = async (contextOptions) => {
    if (open >= MAX) await new Promise((resolve) => waiting.push(resolve));
    else open++;
    const context = await newContext(contextOptions);
    if (!process.env.KEEP_PROMPT) {
      await context.addInitScript(() =>
        document.addEventListener("DOMContentLoaded", () => {
          const dialog = document.querySelector("#unused-actions-dialog");
          if (!dialog) return;
          new MutationObserver(() => {
            if (dialog.open) document.querySelector("#unused-actions-end").click();
          }).observe(dialog, { attributes: true, attributeFilter: ["open"] });
        })
      );
    }
    context.once("close", () => {
      const next = waiting.shift();
      if (next) next();
      else open--;
    });
    return context;
  };
  return browser;
};
