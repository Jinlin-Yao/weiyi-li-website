const viewer = document.querySelector('#image-viewer');
const fullImage = document.querySelector('#viewer-image');
const caption = document.querySelector('#image-caption');
if (viewer && typeof viewer.showModal === 'function') {
  document.querySelectorAll('[data-image]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const description = document.documentElement.lang==='zh-CN' ? link.dataset.zh : link.dataset.caption;
      fullImage.src = link.dataset.image;
      fullImage.alt = description;
      fullImage.classList.toggle('rotated', link.classList.contains('rotated'));
      fullImage.classList.toggle('rotated-counterclockwise', link.dataset.rotation === '-90');
      caption.textContent = description;
      viewer.showModal();
      document.body.classList.add('viewing-image');
    });
  });
  viewer.querySelector('.close-viewer').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => document.body.classList.remove('viewing-image'));
}
