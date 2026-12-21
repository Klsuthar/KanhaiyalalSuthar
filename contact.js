const form = document.getElementById('contact-form');
const statusText = form.querySelector('.status');
const submit = form.querySelector('button');
const label = submit.querySelector('span');

function validate(field) {
  let message = '';
  const value = field.value.trim();
  if (field.required && !value) message = 'Please fill in this field.';
  if (field.type === 'tel' && value && !/^\+?\d{10,15}$/.test(value.replace(/[\s()\-]/g, ''))) {
    message = 'Enter a phone number with 10 to 15 digits, or leave it blank.';
  }
  field.setCustomValidity(message);
}

form.addEventListener('input', event => {
  validate(event.target);
  statusText.textContent = '';
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  for (const field of form.querySelectorAll('input, textarea')) validate(field);
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  submit.disabled = true;
  label.textContent = 'Sending…';
  statusText.textContent = '';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!response.ok) throw new Error('Form submission failed');
    form.reset();
    statusText.textContent = 'Thank you! Your message has been sent.';
  } catch {
    statusText.textContent = 'I couldn’t confirm delivery. Please try again or email klsuthar0987@gmail.com.';
  } finally {
    clearTimeout(timeout);
    submit.disabled = false;
    label.textContent = 'Send message';
  }
});
