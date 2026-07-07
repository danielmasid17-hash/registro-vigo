// Nombre del almacenamiento en caché local para la aplicación de Registro
const CACHE_NAME = 'utsp-vigo-registro-v1';

// Recursos y librerías CDN externas que se guardarán localmente para el modo offline
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
];

// Evento de instalación: descarga y guarda en caché todos los recursos necesarios
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('PWA Registro: Guardando recursos y librerías en la caché local...');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => self.skipWaiting())
  );
});

// Evento de activación: limpia cachés antiguas de versiones anteriores para evitar conflictos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('PWA Registro: Eliminando caché obsoleta antigua:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Evento fetch: intercepta las peticiones de red y sirve los archivos desde la caché local
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        // Si el recurso ya existe en la caché local, lo cargamos inmediatamente sin internet
        if (cachedResponse) {
          return cachedResponse;
        }
        // Si no está guardado, intenta solicitarlo a través de internet de manera normal
        return fetch(event.request);
      }).catch(() => {
        // En caso de que falle todo y no haya red, cargamos la página de inicio por defecto
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      })
  );
});