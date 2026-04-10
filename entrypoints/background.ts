export default defineBackground({
  main() {
    // Route keyboard shortcut commands to the active tab's content script
    browser.commands.onCommand.addListener(async (command) => {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return;

      const messageMap: Record<string, { action: string }> = {
        'toggle-grid': { action: 'toggle-grid' },
        'toggle-guides': { action: 'toggle-guides' },
        'toggle-measure': { action: 'toggle-measure' },
      };

      const msg = messageMap[command];
      if (msg) {
        try {
          await browser.tabs.sendMessage(tab.id, msg);
        } catch {
          // Content script not loaded on this tab
        }
      }
    });
  },
});
