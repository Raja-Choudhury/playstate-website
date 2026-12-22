const endpoint = 'https://script.google.com/macros/s/AKfycbz2vKm_dscwHv5vejY75C-PCqusnJHSnCMWsRA5nMOZoXx_1XqyYuMxTlwmMuD3zr3kwQ/exec';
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
      body: new URLSearchParams({email: email.value.trim(), website: document.getElementById('website').value})
    });
    if (!response.ok) throw Error();
    const {status} = await response.json();
    if (status === 'received') {
      form.hidden = true;
      email.value = '';
      message.textContent = 'Request received. If approved, you’ll receive a Google Play invitation by email.';
    } else if (status === 'invalid') {
      message.textContent = 'Check your Google Play email address or contact us below.';
    } else throw Error();
  } catch {
    message.textContent = 'We couldn’t confirm your request. Try again later or email us below.';
  } finally {
    button.disabled = !!form.hidden;
    email.readOnly = false;
    message.focus();
  }
});
