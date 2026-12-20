import { algebraFromSearch, algebraOptions, algebraTypes, compileAlgebra, defaultAlgebraExample } from './content/calcul-litteral-exemples.js';
import { bootExampleEditor } from './core/example-editor.js';

const form = document.getElementById('example-form');
const type = form.elements.type;
const groups = [...form.querySelectorAll('[data-algebra-type]')];
for (const [value, label] of Object.entries(algebraTypes)) type.add(new Option(label, value));

function syncFields() {
  for (const group of groups) group.hidden = group.dataset.algebraType !== type.value;
}

function fill(settings) {
  for (const [key, value] of Object.entries({ ...defaultAlgebraExample, ...settings })) {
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
  form, options: algebraOptions, defaults: defaultAlgebraExample, initial: algebraFromSearch(),
  storageKey: 'calcul-litteral-mes-exemples-v1', fill, read, syncFields, validate: compileAlgebra,
});
