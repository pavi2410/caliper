import type { CaliperMessage, CaliperState } from './types';

async function isContentScriptInjected(tabId: number): Promise<boolean> {
  try {
    await browser.tabs.sendMessage(tabId, { action: 'get-state' });
    return true;
  } catch {
    return false;
  }
}

async function injectContentScript(tabId: number): Promise<boolean> {
  try {
    await browser.scripting.executeScript({
      target: { tabId },
      files: ['/content-scripts/content.js'],
    });
    return true;
  } catch (err) {
    console.error('[Caliper] Injection failed:', err);
    return false;
  }
}

export async function sendToActiveTab(message: CaliperMessage): Promise<CaliperState | void> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (tab?.id == null) return;

  const alreadyInjected = await isContentScriptInjected(tab.id);
  if (!alreadyInjected) {
    const ok = await injectContentScript(tab.id);
    if (!ok) return;
    // Wait for React tree to mount after injection
    await new Promise(r => setTimeout(r, 100));
  }

  try {
    return await browser.tabs.sendMessage(tab.id, message);
  } catch {
    return;
  }
}

export async function sendToContent(tabId: number, message: CaliperMessage): Promise<void> {
  const alreadyInjected = await isContentScriptInjected(tabId);
  if (!alreadyInjected) {
    const ok = await injectContentScript(tabId);
    if (!ok) return;
    await new Promise(r => setTimeout(r, 100));
  }
  try {
    await browser.tabs.sendMessage(tabId, message);
  } catch {
    // Tab may have navigated away
  }
}
