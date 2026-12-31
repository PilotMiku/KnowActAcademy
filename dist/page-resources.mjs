import { loadStylesheet } from './resources.mjs';

// Keep one controller per feature. A completed import may be reused after
// navigation, but only the active route is allowed to paint it.
export function createPageResources(context) {
  const pages = Object.create(null);
  const pending = new Map();
  const loaders = new Map([
    ['practice', () => import('./practice-setup.mjs')],
    ['prepare', () => import('./preparation-setup-view.mjs')],
    ['gpa', () => import('./gpa.mjs')],
    ['quality', async () => (await import('./quality-pages.mjs')).createQualityPages(context)],
    ['library', async () => (await import('./library-pages.mjs')).createLibraryPages(context)],
    ['ai', async () => {
      const [module] = await Promise.all([
        import('./tutor.mjs'),
        loadStylesheet('./tutor.css', document.querySelector('#gpa-styles')),
      ]);
      return module;
    }],
    ['exams', async () => (await import('./exam-setup.mjs')).createExamSetup({ ...context, defaultCount:25 })],
    ['cet', async () => {
      const [module] = await Promise.all([
        import('./cet-section.mjs'),
        loadStylesheet('./cet.css', document.querySelector('#gpa-styles')),
      ]);
      return module;
    }],
  ]);

  function loadPage(page) {
    const key = page === 'data' ? 'library' : page;
    if (pages[key] || !loaders.has(key)) return;
    if (!pending.has(key)) {
      pending.set(key, loaders.get(key)()
        .then(module => { pages[key] = module; })
        .finally(() => pending.delete(key)));
    }
    return pending.get(key);
  }
  return { pages, loadPage };
}
