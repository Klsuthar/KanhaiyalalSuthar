const editor = document.querySelector('#editor');
const school = document.querySelector('#school');
const branding = document.querySelector('.school-name');

function updateExample() {
  branding.hidden = !document.querySelector('#branded').checked;
  branding.querySelector('span').textContent = school.value.trim() || school.placeholder;
  branding.style.backgroundColor = editor.querySelector('input[name="colour"]:checked').value;
}

editor.hidden = false;
editor.disabled = false;
editor.addEventListener('input', updateExample);
updateExample();
