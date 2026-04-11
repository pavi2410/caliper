import './styles.css';
import ReactDOM from 'react-dom/client';
import App from './App';

export default defineContentScript({
  matches: [],
  registration: 'runtime',
  runAt: 'document_idle',
  cssInjectionMode: 'ui',

  async main(ctx) {
    // Guard against double-injection if executeScript is called more than once
    if (document.querySelector('caliper-overlay')) return;

    const ui = await createShadowRootUi(ctx, {
      name: 'caliper-overlay',
      position: 'overlay',
      zIndex: 2147483600,
      onMount(container) {
        const wrapper = document.createElement('div');
        wrapper.id = 'caliper-root';
        wrapper.dataset.caliper = 'true';
        container.append(wrapper);
        const root = ReactDOM.createRoot(wrapper);
        root.render(<App />);
        return { root, wrapper };
      },
      onRemove(elements) {
        elements?.root.unmount();
        elements?.wrapper.remove();
      },
    });

    ui.mount();
  },
});
