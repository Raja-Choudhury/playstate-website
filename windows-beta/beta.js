const endpoint = 'https://script.google.com/macros/s/AKfycbwgSf8WXZFArgQjxsaCJJ4kJb_S1Gu0BnjXaj2vsS5YB2GgQGq_CAfEq46R5giOJ2PE/exec';
const form = document.getElementById('request');
const button = form.querySelector('button');
const message = document.getElementById('status');
const email = document.getElementById('email');
button.disabled = !endpoint.startsWith('https://script.google.com/macros/s/');
if (button.disabled) message.textContent = 'Preview only. Requests are disabled.';
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  email.readOnly = true;
  message.textContent = 'Sending your request…';
  try {
    const response = await fetch(endpoint, {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(25000),
      body: new URLSearchParams({platform: 'windows', email: email.value.trim(), website: document.getElementById('website').value})
    });
    if (!response.ok) throw Error();
    const {status} = await response.json();
    if (status === 'received') {
      form.hidden = true;
      email.value = '';
      message.textContent = 'Request received. If approved, you’ll receive a Microsoft Store beta link by email.';
    } else if (status === 'invalid') {
      message.textContent = 'Check your Microsoft account email address or contact us below.';
    } else throw Error();
  } catch {
    message.textContent = 'We couldn’t confirm your request. Try again later or email us below.';
  } finally {
    button.disabled = !!form.hidden;
    email.readOnly = false;
    message.focus();
  }
});
