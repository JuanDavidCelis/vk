/* VoidKings roster photo loader.
   Probe candidate extensions independently of the hidden <img> so lazy loading
   cannot prevent the browser from discovering a local photo. */
const extensions = ['webp', 'jpg', 'jpeg', 'png'];

function probeImage(url) {
  return new Promise((resolve) => {
    const probe = new Image();
    probe.decoding = 'async';
    probe.onload = () => resolve(probe.naturalWidth > 0 ? url : null);
    probe.onerror = () => resolve(null);
    probe.src = url;
    // A cached image can already be complete before event listeners are observed.
    if (probe.complete) resolve(probe.naturalWidth > 0 ? url : null);
  });
}

async function loadRosterPhoto(image) {
  const base = image.dataset.photoBase;
  const frame = image.closest('.vk-player-photo');
  if (!base || !frame) return;

  image.loading = 'eager';
  image.hidden = true;
  frame.classList.remove('has-image');

  for (const extension of extensions) {
    const candidate = new URL(`${base}.${extension}`, document.baseURI).href;
    const available = await probeImage(candidate);
    if (!available) continue;

    image.src = available;
    image.hidden = false;
    frame.classList.add('has-image');
    return;
  }

  // Keep the designed monogram placeholder if no supported file exists.
  image.removeAttribute('src');
  image.hidden = true;
  frame.classList.remove('has-image');
}

document.querySelectorAll('.vk-player-photo-img[data-photo-base]').forEach((image) => {
  loadRosterPhoto(image).catch((error) => {
    console.warn(`No se pudo cargar la fotografía de ${image.dataset.photoBase}.`, error);
    image.hidden = true;
    image.closest('.vk-player-photo')?.classList.remove('has-image');
  });
});
