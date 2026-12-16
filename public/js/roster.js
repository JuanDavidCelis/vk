/* VoidKings roster photo loader. Keeps the styled placeholder until a real file exists. */
const extensions = ['webp', 'jpg', 'jpeg', 'png'];

document.querySelectorAll('.vk-player-photo-img[data-photo-base]').forEach((image) => {
  const base = image.dataset.photoBase;
  const frame = image.closest('.vk-player-photo');
  let extensionIndex = 0;

  const tryNextFormat = () => {
    if (extensionIndex >= extensions.length) {
      image.hidden = true;
      frame?.classList.remove('has-image');
      return;
    }

    image.src = `${base}.${extensions[extensionIndex++]}`;
  };

  image.addEventListener('load', () => {
    image.hidden = false;
    frame?.classList.add('has-image');
  }, { once: true });

  image.addEventListener('error', tryNextFormat);
  tryNextFormat();
});
