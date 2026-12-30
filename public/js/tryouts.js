(() => {
  const form = document.querySelector('#tryout-form');
  if (!form) return;
  const status = document.querySelector('#tryout-status');
  const success = document.querySelector('#tryout-success');
  const submit = form.querySelector('[type="submit"]');
  const keys = ['playerName','riotId','discord','role','rank','peakRank','champions','availability','experience'];
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const payload = Object.fromEntries(keys.map(key => [key, String(data.get(key) || '').trim()]));
    payload.consent = data.get('consent') === 'on';
    payload.website = String(data.get('website') || '');
    submit.disabled = true;
    submit.innerHTML = 'ENVIANDO POSTULACIÓN…';
    status.textContent = 'Estamos enviando tu información al canal de tryouts de VoidKings.';
    success.hidden = true;
    try {
      const response = await fetch('/api/tryouts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || 'No fue posible enviar la postulación.');
      form.reset();
      status.textContent = 'Envío completado.';
      success.hidden = false;
      success.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
    } catch (error) {
      status.textContent = error.message || 'Ocurrió un error. Inténtalo nuevamente.';
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'ENVIAR POSTULACIÓN <span>↗</span>';
    }
  });
})();
