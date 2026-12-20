import { loadFromStorage, saveToStorage } from './storage.js';
import { createElement } from './utils.js';

export function exampleLink(settings, path, embedded = false) {
  const url = new URL(path, window.location.href);
  url.searchParams.set('exemple', JSON.stringify(settings));
  if (embedded) url.searchParams.set('apercu', '1');
  url.hash = 'exemple-personnalise';
  return url.href;
}

export function bootExampleEditor({ form, options, defaults, initial, storageKey, fill, read, syncFields, validate }) {
  const byId = (id) => document.getElementById(id);
  const library = byId('example-library');
  const local = loadFromStorage(storageKey, []);
  const saved = Array.isArray(local) ? local.filter((item) => typeof item?.id === 'string' && item.settings) : [];
  const urlField = byId('example-url');
  const openExample = byId('example-open');
  const iframe = byId('example-preview');
  let previewSize;
  let editingId = '';

  iframe.addEventListener('load', () => {
    previewSize?.disconnect();
    const previewShell = iframe.contentDocument?.querySelector('.page-shell');
    if (!previewShell) return;
    const fit = () => {
      const height = Math.ceil(previewShell.getBoundingClientRect().height) + 4;
      if (height > 4) iframe.style.height = `${height}px`;
    };
    previewSize = new ResizeObserver(fit);
    previewSize.observe(previewShell);
    fit();
  });

  for (const [key, label] of Object.entries(options)) {
    const input = createElement('input', { attrs: { type: 'checkbox', name: 'show', value: key } });
    byId('example-visibility').append(createElement('label', {}, [input, label]));
  }

  function refreshLibrary() {
    library.replaceChildren(new Option('Nouvel exemple', ''), ...saved.map(({ id, settings }) =>
      new Option(settings.title || 'Exemple sans titre', id)));
    library.value = editingId;
  }

  function refreshPreview() {
    const settings = read();
    const feedback = byId('example-feedback');
    try {
      validate(settings);
      feedback.textContent = '';
    } catch (error) {
      feedback.textContent = error.message;
      return null;
    }
    const href = exampleLink(settings, './');
    urlField.value = href;
    openExample.href = href;
    const preview = exampleLink({ ...settings, solo: true }, './', true);
    if (iframe.src !== preview) iframe.src = preview;
    return settings;
  }

  form.addEventListener('change', syncFields);
  openExample.addEventListener('click', (event) => {
    if (!refreshPreview()) {
      event.preventDefault();
      byId('example-feedback').scrollIntoView({ block: 'center' });
    }
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (refreshPreview() && matchMedia('(max-width: 849px)').matches) {
      byId('example-preview-title').scrollIntoView({ block: 'start' });
    }
  });
  library.addEventListener('change', () => {
    editingId = library.value;
    fill(saved.find(({ id }) => id === editingId)?.settings ?? defaults);
    refreshPreview();
  });
  byId('example-copy').addEventListener('click', async () => {
    const settings = refreshPreview();
    if (!settings) return;
    try {
      await navigator.clipboard.writeText(urlField.value);
      byId('library-feedback').textContent = 'Lien copié.';
    } catch {
      urlField.focus();
      urlField.select();
      byId('library-feedback').textContent = 'Le lien est sélectionné.';
    }
  });
  byId('example-save').addEventListener('click', () => {
    const settings = refreshPreview();
    if (!settings) return;
    const id = editingId || (globalThis.crypto?.randomUUID?.() ?? Date.now().toString());
    const next = [...saved.filter((example) => example.id !== id), { id, settings }];
    const committed = saveToStorage(storageKey, next);
    if (committed) {
      saved.splice(0, saved.length, ...next);
      editingId = id;
      refreshLibrary();
    }
    byId('library-feedback').textContent = committed ? 'Exemple enregistré sur cet appareil.' : 'La sauvegarde locale est indisponible.';
  });

  refreshLibrary();
  fill(initial ?? defaults);
  refreshPreview();
}
