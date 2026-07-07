const CACHE_NAME = 'rick-morty-cache-v1';

const FILES_TO_CACHE = [
    // Páginas HTML
    '/',
    '/index.html',
    '/dashboard.html',
    
    // Archivos CSS
    '/css/styles.css',
    '/css/dashboard.css',
    
    // Archivos JavaScript
    '/js/auth.js',
    '/js/dashboard.js',
    '/js/characters.js',
    '/js/episodes.js',
    
    // Favicon (ícono de la página)
    '/favicon.ico'
];

self.addEventListener('install', function(event) {
    console.log('🔄 Service Worker: Instalando...');
    
    // Esperamos a que termine la instalación
    event.waitUntil(
        // Abrimos la caché
        caches.open(CACHE_NAME)
            .then(function(cache) {
                console.log('📦 Service Worker: Guardando archivos en caché...');
                
                // Guardamos todos los archivos en la caché
                // addAll() guarda todos los archivos de la lista
                return cache.addAll(FILES_TO_CACHE);
            })
            .then(function() {
                console.log('✅ Service Worker: Instalación completada');
                // skipWaiting() hace que el Service Worker tome control inmediatamente
                return self.skipWaiting();
            })
            .catch(function(error) {
                console.error('❌ Service Worker: Error en instalación:', error);
            })
    );
});

self.addEventListener('activate', function(event) {
    console.log('🚀 Service Worker: Activando...');
    
    // Esperamos a que termine la activación
    event.waitUntil(
        // Obtenemos todas las cachés existentes
        caches.keys()
            .then(function(cacheNames) {
                // Filtramos las cachés que no son la actual
                const cachesToDelete = cacheNames.filter(function(cacheName) {
                    return cacheName !== CACHE_NAME;
                });
                
                // Eliminamos las cachés viejas
                return Promise.all(
                    cachesToDelete.map(function(cacheName) {
                        console.log('🗑️ Service Worker: Eliminando caché antigua:', cacheName);
                        return caches.delete(cacheName);
                    })
                );
            })
            .then(function() {
                console.log('✅ Service Worker: Activación completada');
                // clients.claim() hace que el Service Worker tome control de todas las páginas
                return self.clients.claim();
            })
    );
});

self.addEventListener('fetch', function(event) {
    console.log('🌐 Service Worker: Interceptando petición:', event.request.url);
    
    // Estrategia: Cache First (Primero caché, luego red)
    // Primero buscamos en la caché, si no está, vamos a internet
    event.respondWith(
        caches.match(event.request)
            .then(function(response) {
                // Si encontramos el archivo en la caché, lo devolvemos
                if (response) {
                    console.log('✅ Service Worker: Archivo encontrado en caché:', event.request.url);
                    return response;
                }
                
                // Si no está en la caché, vamos a internet
                console.log('🌐 Service Worker: Buscando en internet:', event.request.url);
                
                // Hacemos la petición a internet
                return fetch(event.request)
                    .then(function(networkResponse) {
                        // Verificamos que la respuesta sea válida
                        if (!networkResponse || networkResponse.status !== 200) {
                            return networkResponse;
                        }
                        
                        // Si la petición es a la API de Rick and Morty, la guardamos en caché
                        if (event.request.url.includes('rickandmortyapi.com')) {
                            console.log('💾 Service Worker: Guardando API en caché:', event.request.url);
                            
                            // Clonamos la respuesta para poder guardarla y devolverla
                            const responseToCache = networkResponse.clone();
                            
                            // Abrimos la caché y guardamos la respuesta
                            caches.open(CACHE_NAME)
                                .then(function(cache) {
                                    cache.put(event.request, responseToCache);
                                });
                        }
                        
                        return networkResponse;
                    })
                    .catch(function(error) {
                        console.error('❌ Service Worker: Error en petición:', error);
                        
                        // Si no hay internet y no está en caché, mostramos un mensaje
                        // Esto es especialmente útil para la API
                        if (event.request.url.includes('rickandmortyapi.com')) {
                            return new Response(
                                JSON.stringify({
                                    error: 'Sin conexión a internet',
                                    message: 'Los datos no están disponibles sin conexión'
                                }),
                                {
                                    status: 503,
                                    headers: { 'Content-Type': 'application/json' }
                                }
                            );
                        }
                    });
            })
    );
});

self.addEventListener('message', function(event) {
    console.log('💬 Service Worker: Mensaje recibido:', event.data);
    
    // Si el mensaje es 'skipWaiting', activamos el nuevo Service Worker
    if (event.data === 'skipWaiting') {
        self.skipWaiting();
    }
});

self.addEventListener('sync', function(event) {
    // Si el evento es 'update-cache', actualizamos los archivos
    if (event.tag === 'update-cache') {
        event.waitUntil(
            // Abrimos la caché y actualizamos los archivos
            caches.open(CACHE_NAME)
                .then(function(cache) {
                    console.log('🔄 Service Worker: Actualizando caché...');
                    return cache.addAll(FILES_TO_CACHE);
                })
                .then(function() {
                    console.log('✅ Service Worker: Caché actualizada');
                })
        );
    }
});

function limpiarCacheVieja() {
    caches.keys()
        .then(function(cacheNames) {
            cacheNames.forEach(function(cacheName) {
                if (cacheName !== CACHE_NAME) {
                    caches.delete(cacheName)
                        .then(function() {
                            console.log('🗑️ Service Worker: Caché eliminada:', cacheName);
                        });
                }
            });
        });
}

self.addEventListener('install', function(event) {
    // Limpiar caché vieja cuando se instala una nueva versión
    event.waitUntil(
        caches.keys()
            .then(function(cacheNames) {
                return Promise.all(
                    cacheNames.map(function(cacheName) {
                        if (cacheName !== CACHE_NAME) {
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
    );
});

console.log('✅ Service Worker: Cargado correctamente');