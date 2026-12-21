(() => {
  const field = document.getElementById('hm-field');
  const output = document.getElementById('hm-definitions');
  if (!field || !output || field.options.length !== output.children.length) return;
  function showDefinition() {
    for (const [i, note] of Array.from(output.children).entries()) {
      note.hidden = i !== field.selectedIndex;
    }
  }
  field.addEventListener('change', showDefinition);
  window.addEventListener('pageshow', showDefinition);
  field.disabled = false;
  showDefinition();
})();
