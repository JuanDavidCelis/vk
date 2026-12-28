(() => {
  const form = document.querySelector('#tryout-form');
  if (!form) return;

  const output = document.querySelector('#tryout-output');
  const messageField = document.querySelector('#tryout-message');
  const status = document.querySelector('#tryout-status');
  const copyButton = document.querySelector('#copy-tryout');
  let applicationText = '';

  const labels = {
    playerName: 'Nombre / alias',
    riotId: 'Riot ID',
    discord: 'Discord',
    role: 'Posición principal',
    rank: 'Rango actual',
    peakRank: 'Mejor rango alcanzado',
    champions: 'Campeones principales',
    availability: 'Disponibilidad semanal',
    experience: 'Experiencia y motivación'
  };

  function buildApplication(data) {
    const lines = [
      'SOLICITUD DE TRYOUT · VOIDKINGS',
      '────────────────────────',
      ...Object.entries(labels).map(([key, label]) => {
        const value = (data.get(key) || '').toString().trim();
        return `${label}: ${value || 'No indicado'}`;
      }),
      '────────────────────────',
      'Enviado desde el formulario de tryouts de VoidKings.'
    ];
    return lines.join('\n');
  }

  async function copyApplication() {
    try {
      await navigator.clipboard.writeText(applicationText);
      status.textContent = 'Postulación copiada. Ahora abre Discord y envíala al equipo.';
      copyButton.textContent = 'Copiada';
    } catch {
      messageField.focus();
      messageField.select();
      status.textContent = 'No fue posible copiar automáticamente. Selecciona el texto y cópialo manualmente; después abre Discord.';
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    applicationText = buildApplication(data);
    messageField.value = applicationText;
    output.hidden = false;
    status.textContent = 'Estamos preparando tu mensaje. Copia la postulación y compártela con el equipo en Discord.';
    await copyApplication();
    output.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  });

  copyButton.addEventListener('click', copyApplication);
})();
