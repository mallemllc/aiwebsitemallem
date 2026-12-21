(() => {
  const examples = document.querySelector('[data-handoffs]');
  if (!examples) return;
  const choices = examples.querySelector('.ab-choices');
  const buttons = [...choices.querySelectorAll('button')];
  const notes = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  if (!buttons.length || notes.some(note => !note)) return;
  function select(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      notes[i].hidden = i !== index;
    });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  select(0);
  choices.hidden = false;
})();
