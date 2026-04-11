import { sendToContent } from '@/lib/messages';
import type { CaliperMessage } from '@/lib/types';

export default defineBackground({
  main() {
    browser.commands.onCommand.addListener(async (command) => {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return;

      // Cannot inject into privileged pages
      const url = tab.url ?? '';
      if (
        url.startsWith('chrome://') ||
        url.startsWith('chrome-extension://') ||
        url.startsWith('edge://') ||
        url.startsWith('about:') ||
        url === ''
      ) {
        return;
      }

      const messageMap: Record<string, CaliperMessage> = {
        'toggle-grid': { action: 'toggle-grid' },
        'toggle-guides': { action: 'toggle-guides' },
        'toggle-measure': { action: 'toggle-measure' },
      };

      const msg = messageMap[command];
      if (msg) await sendToContent(tab.id, msg);
    });
  },
});
