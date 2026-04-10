import type { Guide } from './types';

export async function loadGuides(hostname: string): Promise<Guide[]> {
  const key = `guides_${hostname}`;
  const result = await browser.storage.local.get(key);
  return (result[key] as Guide[]) ?? [];
}

export async function saveGuides(hostname: string, guides: Guide[]): Promise<void> {
  const key = `guides_${hostname}`;
  await browser.storage.local.set({ [key]: guides });
}
