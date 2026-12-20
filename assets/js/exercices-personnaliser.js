import { customChapters, readCustomExercise } from './content/exercices-personnalises.js';
import { bootExampleEditor } from './core/example-editor.js';

const form = document.getElementById('example-form');
const chapter = form.dataset.chapter;
const { defaults, options, types, compile } = customChapters[chapter];
const type = form.elements.type;
const groups = [...form.querySelectorAll('[data-exercise-types]')];
for (const [value, label] of Object.entries(types)) type.add(new Option(label, value));

function syncFields() {
  for (const group of groups) group.hidden = !group.dataset.exerciseTypes.split(' ').includes(type.value);
}

function fill(settings) {
  for (const [key, value] of Object.entries({ ...defaults, ...settings })) {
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
  form, options, defaults, initial: readCustomExercise(chapter),
  storageKey: `${chapter}-mes-exemples-v1`, fill, read, syncFields, validate: compile,
});
