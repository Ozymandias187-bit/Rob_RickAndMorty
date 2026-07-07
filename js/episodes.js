document.addEventListener('DOMContentLoaded', function() {

    // Array donde guardaremos todos los episodios
    let todosLosEpisodios = [];
    
    // Array donde guardaremos los episodios filtrados (para búsqueda)
    let episodiosFiltrados = [];
    
    // Estado actual del ordenamiento
    let ordenActualEpisodios = {
        columna: 'id',
        direccion: 'asc' // 'asc' o 'desc'
    };

    const tbodyEpisodios = document.getElementById('episodes-tbody');
    const searchInputEpisodios = document.getElementById('episode-search');
    const refreshBtnEpisodios = document.getElementById('refresh-episodes');
    
    // Botones de ordenamiento de episodios
    const sortButtonsEpisodios = document.querySelectorAll('#episodes-table .sort-btn');

    function guardarEpisodiosEnCache(episodios) {
        try {
            localStorage.setItem('episodiosCache', JSON.stringify(episodios));
            localStorage.setItem('episodiosTimestamp', Date.now().toString());
            console.log('✅ Episodios guardados en caché');
        } catch (error) {
            console.error('❌ Error al guardar en caché:', error);
        }
    }

    // Función para obtener episodios del localStorage
    function obtenerEpisodiosDelCache() {
        try {
            const episodios = localStorage.getItem('episodiosCache');
            const timestamp = localStorage.getItem('episodiosTimestamp');
            
            if (episodios && timestamp) {
                // Verificar si los datos tienen menos de 1 hora (3600000 ms)
                const tiempoActual = Date.now();
                const tiempoCache = parseInt(timestamp);
                const diferencia = tiempoActual - tiempoCache;
                
                if (diferencia < 3600000) {
                    console.log('✅ Usando episodios del caché');
                    return JSON.parse(episodios);
                }
            }
            return null;
        } catch (error) {
            console.error('❌ Error al leer caché:', error);
            return null;
        }
    }

    async function cargarEpisodios() {
        try {
            // Mostrar mensaje de carga
            tbodyEpisodios.innerHTML = `
                <tr>
                    <td colspan="5" class="loading-message">⏳ Cargando episodios...</td>
                </tr>
            `;

            // Intentar obtener del caché primero
            const episodiosCache = obtenerEpisodiosDelCache();
            
            if (episodiosCache) {
                // Usar datos del caché
                todosLosEpisodios = episodiosCache;
                episodiosFiltrados = [...todosLosEpisodios];
                mostrarEpisodios(episodiosFiltrados);
                return;
            }

            // Si no hay caché válido, cargar de la API
            console.log('🔄 Cargando episodios desde la API...');
            
            // La API de Rick and Morty tiene varias páginas
            let todosLosEpisodiosAPI = [];
            let pagina = 1;
            let totalPaginas = 1;

            // Primera petición para obtener el total de páginas
            const primeraRespuesta = await fetch(`https://rickandmortyapi.com/api/episode?page=${pagina}`);
            
            if (!primeraRespuesta.ok) {
                throw new Error('Error al cargar episodios');
            }
            
            const primeraData = await primeraRespuesta.json();
            totalPaginas = primeraData.info.pages;
            
            // Agregar los episodios de la primera página
            todosLosEpisodiosAPI = [...primeraData.results];

            // Cargar las páginas restantes
            for (let i = 2; i <= totalPaginas; i++) {
                console.log(`🔄 Cargando página ${i} de ${totalPaginas}...`);
                
                const respuesta = await fetch(`https://rickandmortyapi.com/api/episode?page=${i}`);
                const data = await respuesta.json();
                todosLosEpisodiosAPI = [...todosLosEpisodiosAPI, ...data.results];
            }

            // Guardar en las variables globales
            todosLosEpisodios = todosLosEpisodiosAPI;
            episodiosFiltrados = [...todosLosEpisodios];

            // Guardar en caché
            guardarEpisodiosEnCache(todosLosEpisodios);

            // Mostrar los episodios
            mostrarEpisodios(episodiosFiltrados);
            
            // Mostrar mensaje de éxito
            window.mostrarMensajeDashboard(
                `✅ ${todosLosEpisodios.length} episodios cargados correctamente`,
                'exito'
            );

        } catch (error) {
            console.error('❌ Error al cargar episodios:', error);
            
            // Intentar usar caché aunque esté expirado
            const episodiosCache = localStorage.getItem('episodiosCache');
            if (episodiosCache) {
                console.log('🔄 Usando caché expirado por error de conexión');
                todosLosEpisodios = JSON.parse(episodiosCache);
                episodiosFiltrados = [...todosLosEpisodios];
                mostrarEpisodios(episodiosFiltrados);
                window.mostrarMensajeDashboard(
                    '⚠️ Usando datos en caché (conexión fallida)',
                    'error'
                );
            } else {
                tbodyEpisodios.innerHTML = `
                    <tr>
                        <td colspan="5" class="loading-message" style="color: #e74c3c;">
                            ❌ Error al cargar episodios. Intenta de nuevo.
                        </td>
                    </tr>
                `;
                window.mostrarMensajeDashboard('❌ Error al cargar episodios', 'error');
            }
        }
    }


    function mostrarEpisodios(episodios) {
        // Si no hay episodios, mostrar mensaje
        if (!episodios || episodios.length === 0) {
            tbodyEpisodios.innerHTML = `
                <tr>
                    <td colspan="5" class="loading-message">🔍 No se encontraron episodios</td>
                </tr>
            `;
            return;
        }

        // Crear el HTML de las filas
        let html = '';
        
        episodios.forEach(function(episodio) {
            // Formatear la fecha
            const fechaFormateada = window.formatearFecha(episodio.air_date);
            
            html += `
                <tr>
                    <td>${episodio.id}</td>
                    <td><strong>${episodio.name}</strong></td>
                    <td>${fechaFormateada}</td>
                    <td>${episodio.episode}</td>
                    <td>
                        <button class="action-btn view-btn" onclick="verEpisodio(${episodio.id})">
                            👁️ Ver
                        </button>
                        <button class="action-btn edit-btn" onclick="editarEpisodio(${episodio.id})">
                            ✏️ Editar
                        </button>
                    </td>
                </tr>
            `;
        });

        // Insertar el HTML en el tbody
        tbodyEpisodios.innerHTML = html;
    }


    function buscarEpisodios(termino) {
        // Si el término está vacío, mostrar todos
        if (!termino || termino.trim() === '') {
            episodiosFiltrados = [...todosLosEpisodios];
            mostrarEpisodios(episodiosFiltrados);
            return;
        }

        // Convertir a minúsculas para búsqueda insensible a mayúsculas
        const terminoBusqueda = termino.toLowerCase().trim();
        
        // Filtrar episodios por nombre
        episodiosFiltrados = todosLosEpisodios.filter(function(episodio) {
            return episodio.name.toLowerCase().includes(terminoBusqueda);
        });

        // Mostrar los resultados
        mostrarEpisodios(episodiosFiltrados);
        
        // Mostrar mensaje con el número de resultados
        const mensaje = `🔍 ${episodiosFiltrados.length} resultados para "${termino}"`;
        window.mostrarMensajeDashboard(mensaje, 'exito');
    }

    // Evento de búsqueda (se ejecuta mientras escribes)
    searchInputEpisodios.addEventListener('keyup', function() {
        buscarEpisodios(this.value);
    });

    function ordenarEpisodios(columna, direccion) {
        // Hacer una copia del array filtrado
        const episodiosOrdenados = [...episodiosFiltrados];
        
        // Ordenar según la columna
        episodiosOrdenados.sort(function(a, b) {
            let valorA = a[columna] || '';
            let valorB = b[columna] || '';
            
            // Si es un número, ordenar numéricamente
            if (columna === 'id') {
                valorA = parseInt(valorA);
                valorB = parseInt(valorB);
                return direccion === 'asc' ? valorA - valorB : valorB - valorA;
            }
            
            // Si es texto, ordenar alfabéticamente
            valorA = valorA.toString().toLowerCase();
            valorB = valorB.toString().toLowerCase();
            
            if (direccion === 'asc') {
                return valorA.localeCompare(valorB);
            } else {
                return valorB.localeCompare(valorA);
            }
        });

        // Guardar el estado del ordenamiento
        ordenActualEpisodios.columna = columna;
        ordenActualEpisodios.direccion = direccion;
        
        // Mostrar los episodios ordenados
        mostrarEpisodios(episodiosOrdenados);
        
        // Actualizar los botones de ordenamiento
        actualizarBotonesOrdenamientoEpisodios(columna, direccion);
    }

    // Función para actualizar los botones de ordenamiento
    function actualizarBotonesOrdenamientoEpisodios(columna, direccion) {
        sortButtonsEpisodios.forEach(function(boton) {
            const columnaBoton = boton.dataset.column;
            const texto = boton.textContent.replace(/ [⬍⬏]$/, '');
            
            if (columnaBoton === columna) {
                // Este es el botón activo
                const simbolo = direccion === 'asc' ? ' ⬏' : ' ⬍';
                boton.textContent = texto + simbolo;
            } else {
                // Resetear los demás botones
                boton.textContent = texto + ' ⬍';
            }
        });
    }

    // Eventos de ordenamiento
    sortButtonsEpisodios.forEach(function(boton) {
        boton.addEventListener('click', function() {
            const columna = this.dataset.column;
            
            // Determinar la dirección (alternar)
            let direccion = 'asc';
            if (columna === ordenActualEpisodios.columna && ordenActualEpisodios.direccion === 'asc') {
                direccion = 'desc';
            }
            
            ordenarEpisodios(columna, direccion);
        });
    });


    window.verEpisodio = function(id) {
        // Buscar el episodio por ID
        const episodio = todosLosEpisodios.find(function(e) {
            return e.id === id;
        });

        if (!episodio) {
            window.mostrarMensajeDashboard('❌ Episodio no encontrado', 'error');
            return;
        }

        // Formatear la fecha
        const fechaFormateada = window.formatearFecha(episodio.air_date);

        // Crear el contenido del modal
        const contenidoHTML = `
            <div style="text-align: center;">
                <div style="font-size: 48px; margin-bottom: 10px;">📺</div>
                
                <h2 style="color: #2c3e50; margin-bottom: 10px;">${episodio.name}</h2>
                
                <div style="display: inline-block; background: #3498db; color: white; padding: 5px 20px; border-radius: 20px; margin-bottom: 20px;">
                    ${episodio.episode}
                </div>
                
                <div style="display: grid; gap: 10px; text-align: left; max-width: 400px; margin: 0 auto;">
                    <div class="modal-info-item">
                        <strong>ID:</strong>
                        <span>${episodio.id}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Nombre:</strong>
                        <span>${episodio.name}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Fecha de Emisión:</strong>
                        <span>${fechaFormateada}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Código:</strong>
                        <span>${episodio.episode}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Personajes:</strong>
                        <span>${episodio.characters ? episodio.characters.length : 0}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Fecha de creación:</strong>
                        <span>${new Date(episodio.created).toLocaleDateString('es-ES')}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>URL:</strong>
                        <a href="${episodio.url}" target="_blank" style="color: #3498db; word-break: break-all;">
                            Ver en API
                        </a>
                    </div>
                </div>
                
                <div style="margin-top: 15px; padding: 10px; background: #f8f9fa; border-radius: 8px;">
                    <h4 style="color: #2c3e50; margin-bottom: 5px;">🎭 Personajes en este episodio:</h4>
                    <p style="font-size: 13px; color: #7f8c8d;">
                        ${episodio.characters ? 'Este episodio tiene ' + episodio.characters.length + ' personajes' : 'Sin información de personajes'}
                    </p>
                    <div style="display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; margin-top: 10px;">
                        ${episodio.characters ? episodio.characters.slice(0, 6).map(function(url) {
                            const idPersonaje = url.split('/').pop();
                            return `<span style="background: #ecf0f1; padding: 3px 10px; border-radius: 12px; font-size: 12px;">
                                        🧑 Personaje #${idPersonaje}
                                    </span>`;
                        }).join('') : ''}
                        ${episodio.characters && episodio.characters.length > 6 ? 
                            `<span style="background: #ecf0f1; padding: 3px 10px; border-radius: 12px; font-size: 12px;">
                                +${episodio.characters.length - 6} más
                            </span>` : ''}
                    </div>
                </div>
            </div>
        `;

        // Abrir el modal
        window.abrirModal(`📺 ${episodio.name}`, contenidoHTML, false);
    };


    window.editarEpisodio = function(id) {
        // Buscar el episodio por ID
        const episodio = todosLosEpisodios.find(function(e) {
            return e.id === id;
        });

        if (!episodio) {
            window.mostrarMensajeDashboard('❌ Episodio no encontrado', 'error');
            return;
        }

        // Crear el contenido del modal con campos editables
        const contenidoHTML = `
            <div style="text-align: center;">
                <div style="font-size: 36px; margin-bottom: 10px;">✏️</div>
                
                <h3 style="color: var(--text-primary); margin-bottom: 15px;">Editando: ${episodio.name}</h3>
                
                <form id="editar-episodio-form" style="text-align: left; max-width: 400px; margin: 0 auto;">
                    <div style="margin-bottom: 12px;">
                        <label style="font-weight: bold; display: block; margin-bottom: 3px; color: var(--text-secondary);">Nombre del episodio:</label>
                        <input type="text" id="edit-episode-name" value="${episodio.name}" 
                            class="modal-edit-field" required>
                    </div>
                    
                    <div style="margin-bottom: 12px;">
                        <label style="font-weight: bold; display: block; margin-bottom: 3px; color: var(--text-secondary);">Código del episodio:</label>
                        <input type="text" id="edit-episode-code" value="${episodio.episode}" 
                            class="modal-edit-field" placeholder="Ej: S01E01" required>
                    </div>
                    
                    <div style="margin-bottom: 12px;">
                        <label style="font-weight: bold; display: block; margin-bottom: 3px; color: var(--text-secondary);">Fecha de Emisión:</label>
                        <input type="date" id="edit-episode-date" value="${episodio.air_date}" 
                            class="modal-edit-field" required>
                    </div>
                    
                    <div style="margin-bottom: 12px;">
                        <label style="font-weight: bold; display: block; margin-bottom: 3px; color: var(--text-secondary);">Cantidad de personajes:</label>
                        <input type="number" id="edit-episode-characters" value="${episodio.characters ? episodio.characters.length : 0}" 
                            class="modal-edit-field" disabled>
                        <small style="color: var(--text-muted); font-size: 12px;">ℹ️ No se pueden modificar los personajes desde aquí</small>
                    </div>
                </form>
                
                <div style="margin-top: 15px; font-size: 12px; color: var(--text-muted);">
                    ℹ️ Los cambios se guardarán localmente
                </div>
            </div>
        `;

        // Abrir el modal con botón de guardar
        window.abrirModal(`✏️ Editando ${episodio.name}`, contenidoHTML, true);

        // ✅ OBTENER EL BOTÓN DE GUARDAR DE MANERA CORRECTA
        const modalSaveBtn = document.getElementById('modal-save-btn');
        
        // ✅ USAR addEventListener EN VEZ DE onclick
        const nuevoBtn = modalSaveBtn.cloneNode(true);
        modalSaveBtn.parentNode.replaceChild(nuevoBtn, modalSaveBtn);
        
        document.getElementById('modal-save-btn').addEventListener('click', function() {
            guardarEdicionEpisodio(id);
        });
    };

    function guardarEdicionEpisodio(id) {
        // Obtener los valores de los campos
        const nombre = document.getElementById('edit-episode-name').value.trim();
        const codigo = document.getElementById('edit-episode-code').value.trim();
        const fecha = document.getElementById('edit-episode-date').value;

        // Validar que los campos obligatorios estén llenos
        if (!nombre || !codigo || !fecha) {
            window.mostrarMensajeDashboard('❌ Todos los campos son obligatorios', 'error');
            return;
        }

        // Validar el formato del código del episodio
        const formatoValido = /^S\d{2}E\d{2}$/.test(codigo);
        if (!formatoValido) {
            window.mostrarMensajeDashboard('❌ El código debe tener formato S01E01', 'error');
            return;
        }

        // Buscar el episodio en el array
        const episodioIndex = todosLosEpisodios.findIndex(function(e) {
            return e.id === id;
        });

        if (episodioIndex === -1) {
            window.mostrarMensajeDashboard('❌ Episodio no encontrado', 'error');
            return;
        }

        // ✅ GUARDAR EL ESTADO DE BÚSQUEDA ACTUAL
        const terminoBusqueda = document.getElementById('episode-search').value.trim();

        // Actualizar los datos del episodio
        todosLosEpisodios[episodioIndex].name = nombre;
        todosLosEpisodios[episodioIndex].episode = codigo;
        todosLosEpisodios[episodioIndex].air_date = fecha;

        // ✅ ACTUALIZAR LA COPIA FILTRADA
        if (terminoBusqueda) {
            const terminoBusquedaLower = terminoBusqueda.toLowerCase();
            episodiosFiltrados = todosLosEpisodios.filter(function(e) {
                return e.name.toLowerCase().includes(terminoBusquedaLower);
            });
        } else {
            episodiosFiltrados = [...todosLosEpisodios];
        }

        // Guardar en caché
        guardarEpisodiosEnCache(todosLosEpisodios);

        // Refrescar la tabla con los datos filtrados
        mostrarEpisodios(episodiosFiltrados);

        // Cerrar el modal
        window.cerrarModal();

        // Mostrar mensaje de éxito
        window.mostrarMensajeDashboard(`✅ Episodio "${nombre}" actualizado correctamente`, 'exito');
    }

    // ============================================ */
    // 12. FUNCIÓN PARA REFRESCAR DATOS
    // ============================================ */

    refreshBtnEpisodios.addEventListener('click', function() {
        // Limpiar caché para forzar recarga
        localStorage.removeItem('episodiosCache');
        localStorage.removeItem('episodiosTimestamp');
        
        // Recargar episodios
        cargarEpisodios();
    });

    // Cargar episodios al iniciar
    cargarEpisodios();

    // Mostrar mensaje de inicio
    console.log('✅ episodes.js cargado correctamente');

}); // FIN del DOMContentLoaded