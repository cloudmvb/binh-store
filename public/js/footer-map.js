document.addEventListener('DOMContentLoaded', () => {
  const map = document.querySelector('.footer-map');
  if (!map) return;

  document.querySelectorAll('[data-map-zoom]').forEach(button => {
    button.addEventListener('click', () => {
      const url = new URL(map.src);
      const currentZoom = Number.parseInt(url.searchParams.get('z') || '16', 10);
      const change = button.dataset.mapZoom === 'in' ? 1 : -1;
      url.searchParams.set('z', String(Math.min(20, Math.max(3, currentZoom + change))));
      map.src = url.toString();
    });
  });
});
