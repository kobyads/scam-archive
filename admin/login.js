'use strict';
const form = document.querySelector('#login-form');
const notice = document.querySelector('#notice');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  notice.textContent = '';
  try {
    const response = await fetch('/admin/session', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'X-Archive-Editor': '1'},
      body: JSON.stringify({username: form.elements.username.value, password: form.elements.password.value})
    });
    if (response.ok) return location.replace('/admin/');
    const result = await response.json();
    notice.textContent = result.error;
    if (response.status === 401) form.elements.password.focus();
  } catch {
    notice.textContent = 'Не удалось связаться с сервером. Попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
