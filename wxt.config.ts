import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react', '@wxt-dev/auto-icons'],
  autoIcons: {
    baseIconPath: 'assets/icon.svg',
  },
  manifest: {
    name: 'Caliper',
    description: 'Grid, guide lines & measurement tools for any webpage',
    permissions: ['storage', 'activeTab', 'scripting'],
    web_accessible_resources: [
      {
        resources: ['content-scripts/content.css'],
        use_dynamic_url: true,
        matches: ['<all_urls>'],
      },
    ],
    commands: {
      'toggle-grid': {
        suggested_key: { default: 'Alt+G' },
        description: 'Toggle column grid overlay',
      },
      'toggle-guides': {
        suggested_key: { default: 'Alt+H' },
        description: 'Toggle guide mode',
      },
      'toggle-measure': {
        suggested_key: { default: 'Alt+M' },
        description: 'Toggle measure mode',
      },
    },
  },
});
