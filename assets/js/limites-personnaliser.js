import { compileExample, customOptions, customStorageKey, defaultExample, exampleFromSearch } from './content/limites-personnalisation.js';
import { bootExampleEditor } from './core/example-editor.js';

const byId = (id) => document.getElementById(id);
const form = byId('example-form');

function syncFields() {
  const piecewise = form.elements.mode.value === 'piecewise';
  byId('single-formula').hidden = piecewise;
  byId('piecewise-formulas').hidden = !piecewise;
  const formulaOption = form.elements.pointMode.options[0];
  if (piecewise && formulaOption.selected) form.elements.pointMode.value = 'undefined';
  formulaOption.disabled = piecewise;
  byId('manual-point').hidden = form.elements.pointMode.value !== 'manual';
}

function fill(settings) {
  const values = { ...defaultExample, ...settings };
  for (const [key, value] of Object.entries(values)) {
    if (key === 'show') {
      Array.from(form.elements.show).forEach((input) => { input.checked = value.includes(input.value); });
    } else if (key === 'solo') {
      form.elements.solo.checked = value;
    } else {
      form.elements[key].value = value;
    }
  }
  syncFields();
}

function read() {
  const data = new FormData(form);
  return { ...Object.fromEntries(data), show: data.getAll('show'), solo: data.has('solo') };
}

bootExampleEditor({
  form, options: customOptions, defaults: defaultExample, initial: exampleFromSearch(),
  storageKey: customStorageKey, fill, read, syncFields, validate: compileExample,
});
