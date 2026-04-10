import type { CaliperMessage, CaliperState } from './types';

export async function sendToActiveTab(message: CaliperMessage): Promise<CaliperState | void> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (tab?.id == null) return;
  return browser.tabs.sendMessage(tab.id, message);
}

export async function sendToContent(tabId: number, message: CaliperMessage): Promise<void> {
  await browser.tabs.sendMessage(tabId, message);
}
