document.addEventListener('DOMContentLoaded', function() {


    let todosLosPersonajes = [];
    
    let personajesFiltrados = [];
    
    let ordenActual = {
        columna: 'id',
        direccion: 'asc' // 'asc' o 'desc'
    };

    const tbody = document.getElementById('characters-tbody');
    const searchInput = document.getElementById('character-search');
    const refreshBtn = document.getElementById('refresh-characters');
    
    const sortButtons = document.querySelectorAll('#characters-table .sort-btn');

    function guardarPersonajesEnCache(personajes) {
        try {
            localStorage.setItem('personajesCache', JSON.stringify(personajes));
            localStorage.setItem('personajesTimestamp', Date.now().toString());
            console.log('✅ Personajes guardados en caché');
        } catch (error) {
            console.error('❌ Error al guardar en caché:', error);
        }
    }

    function obtenerPersonajesDelCache() {
        try {
            const personajes = localStorage.getItem('personajesCache');
            const timestamp = localStorage.getItem('personajesTimestamp');
            
            if (personajes && timestamp) {
                const tiempoActual = Date.now();
                const tiempoCache = parseInt(timestamp);
                const diferencia = tiempoActual - tiempoCache;
                
                if (diferencia < 3600000) {
                    console.log('✅ Usando personajes del caché');
                    return JSON.parse(personajes);
                }
            }
            return null;
        } catch (error) {
            console.error('❌ Error al leer caché:', error);
            return null;
        }
    }


    async function cargarPersonajes() {
        try {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="loading-message">⏳ Cargando personajes...</td>
                </tr>
            `;

            const personajesCache = obtenerPersonajesDelCache();
            
            if (personajesCache) {
                todosLosPersonajes = personajesCache;
                personajesFiltrados = [...todosLosPersonajes];
                mostrarPersonajes(personajesFiltrados);
                return;
            }

            console.log('🔄 Cargando personajes desde la API...');
            
            let todosLosPersonajesAPI = [];
            let pagina = 1;
            let totalPaginas = 1;

            const primeraRespuesta = await fetch(`https://rickandmortyapi.com/api/character?page=${pagina}`);
            
            if (!primeraRespuesta.ok) {
                throw new Error('Error al cargar personajes');
            }
            
            const primeraData = await primeraRespuesta.json();
            totalPaginas = primeraData.info.pages;
            
            todosLosPersonajesAPI = [...primeraData.results];

            for (let i = 2; i <= totalPaginas; i++) {
                console.log(`🔄 Cargando página ${i} de ${totalPaginas}...`);
                
                const respuesta = await fetch(`https://rickandmortyapi.com/api/character?page=${i}`);
                const data = await respuesta.json();
                todosLosPersonajesAPI = [...todosLosPersonajesAPI, ...data.results];
            }

            todosLosPersonajes = todosLosPersonajesAPI;
            personajesFiltrados = [...todosLosPersonajes];

            guardarPersonajesEnCache(todosLosPersonajes);

            mostrarPersonajes(personajesFiltrados);
            
            window.mostrarMensajeDashboard(
                `✅ ${todosLosPersonajes.length} personajes cargados correctamente`,
                'exito'
            );

        } catch (error) {
            console.error('❌ Error al cargar personajes:', error);
            
            const personajesCache = localStorage.getItem('personajesCache');
            if (personajesCache) {
                console.log('🔄 Usando caché expirado por error de conexión');
                todosLosPersonajes = JSON.parse(personajesCache);
                personajesFiltrados = [...todosLosPersonajes];
                mostrarPersonajes(personajesFiltrados);
                window.mostrarMensajeDashboard(
                    '⚠️ Usando datos en caché (conexión fallida)',
                    'error'
                );
            } else {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="6" class="loading-message" style="color: #e74c3c;">
                            ❌ Error al cargar personajes. Intenta de nuevo.
                        </td>
                    </tr>
                `;
                window.mostrarMensajeDashboard('❌ Error al cargar personajes', 'error');
            }
        }
    }


    function mostrarPersonajes(personajes) {
        if (!personajes || personajes.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="loading-message">🔍 No se encontraron personajes</td>
                </tr>
            `;
            return;
        }

        let html = '';
        
        personajes.forEach(function(personaje) {
            let estadoColor = '#95a5a6'; 
            if (personaje.status === 'Alive') estadoColor = '#2ecc71';
            else if (personaje.status === 'Dead') estadoColor = '#e74c3c';
            
            html += `
                <tr>
                    <td>${personaje.id}</td>
                    <td><strong>${personaje.name}</strong></td>
                    <td>${personaje.species}</td>
                    <td>${personaje.gender}</td>
                    <td>${personaje.type || 'N/A'}</td>
                    <td>
                        <button class="action-btn view-btn" onclick="verPersonaje(${personaje.id})">
                            👁️ Ver
                        </button>
                        <button class="action-btn edit-btn" onclick="editarPersonaje(${personaje.id})">
                            ✏️ Editar
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }


    function buscarPersonajes(termino) {
        if (!termino || termino.trim() === '') {
            personajesFiltrados = [...todosLosPersonajes];
            mostrarPersonajes(personajesFiltrados);
            return;
        }

        const terminoBusqueda = termino.toLowerCase().trim();
        
        personajesFiltrados = todosLosPersonajes.filter(function(personaje) {
            return personaje.name.toLowerCase().includes(terminoBusqueda);
        });

        mostrarPersonajes(personajesFiltrados);
        
        const mensaje = `🔍 ${personajesFiltrados.length} resultados para "${termino}"`;
        window.mostrarMensajeDashboard(mensaje, 'exito');
    }

    searchInput.addEventListener('keyup', function() {
        buscarPersonajes(this.value);
    });


    function ordenarPersonajes(columna, direccion) {
        const personajesOrdenados = [...personajesFiltrados];
        
        personajesOrdenados.sort(function(a, b) {
            let valorA = a[columna] || '';
            let valorB = b[columna] || '';
            
            if (columna === 'id') {
                valorA = parseInt(valorA);
                valorB = parseInt(valorB);
                return direccion === 'asc' ? valorA - valorB : valorB - valorA;
            }
            
            valorA = valorA.toString().toLowerCase();
            valorB = valorB.toString().toLowerCase();
            
            if (direccion === 'asc') {
                return valorA.localeCompare(valorB);
            } else {
                return valorB.localeCompare(valorA);
            }
        });

        ordenActual.columna = columna;
        ordenActual.direccion = direccion;
        
        mostrarPersonajes(personajesOrdenados);
        
        actualizarBotonesOrdenamiento(columna, direccion);
    }

    function actualizarBotonesOrdenamiento(columna, direccion) {
        sortButtons.forEach(function(boton) {
            const columnaBoton = boton.dataset.column;
            const texto = boton.textContent.replace(/ [⬍⬏]$/, '');
            
            if (columnaBoton === columna) {
                const simbolo = direccion === 'asc' ? ' ⬏' : ' ⬍';
                boton.textContent = texto + simbolo;
            } else {
                boton.textContent = texto + ' ⬍';
            }
        });
    }

    sortButtons.forEach(function(boton) {
        boton.addEventListener('click', function() {
            const columna = this.dataset.column;
            
            let direccion = 'asc';
            if (columna === ordenActual.columna && ordenActual.direccion === 'asc') {
                direccion = 'desc';
            }
            
            ordenarPersonajes(columna, direccion);
        });
    });

    window.verPersonaje = function(id) {
        const personaje = todosLosPersonajes.find(function(p) {
            return p.id === id;
        });

        if (!personaje) {
            window.mostrarMensajeDashboard('❌ Personaje no encontrado', 'error');
            return;
        }

        let estadoColor = '#95a5a6';
        let estadoIcono = '❓';
        if (personaje.status === 'Alive') {
            estadoColor = '#2ecc71';
            estadoIcono = '🟢';
        } else if (personaje.status === 'Dead') {
            estadoColor = '#e74c3c';
            estadoIcono = '💀';
        }

        const contenidoHTML = `
            <div style="text-align: center;">
                <img src="${personaje.image}" 
                     alt="${personaje.name}" 
                     style="width: 200px; border-radius: 50%; margin-bottom: 15px; border: 3px solid ${estadoColor};">
                
                <h2 style="color: #2c3e50; margin-bottom: 10px;">${personaje.name}</h2>
                
                <div style="display: grid; gap: 10px; text-align: left; max-width: 400px; margin: 0 auto;">
                    <div class="modal-info-item">
                        <strong>Estado:</strong>
                        <span style="color: ${estadoColor}; font-weight: bold;">
                            ${estadoIcono} ${personaje.status || 'Desconocido'}
                        </span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Especie:</strong>
                        <span>${personaje.species || 'N/A'}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Género:</strong>
                        <span>${personaje.gender || 'N/A'}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Tipo:</strong>
                        <span>${personaje.type || 'N/A'}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Origen:</strong>
                        <span>${personaje.origin ? personaje.origin.name : 'N/A'}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Ubicación:</strong>
                        <span>${personaje.location ? personaje.location.name : 'N/A'}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>Episodios:</strong>
                        <span>${personaje.episode ? personaje.episode.length : 0}</span>
                    </div>
                    <div class="modal-info-item">
                        <strong>URL:</strong>
                        <a href="${personaje.url}" target="_blank" style="color: #3498db; word-break: break-all;">
                            Ver en API
                        </a>
                    </div>
                </div>
            </div>
        `;

        window.abrirModal(`👤 ${personaje.name}`, contenidoHTML, false);
    };


    window.editarPersonaje = function(id) {
        const personaje = todosLosPersonajes.find(function(p) {
            return p.id === id;
        });

        if (!personaje) {
            window.mostrarMensajeDashboard('❌ Personaje no encontrado', 'error');
            return;
        }

        const contenidoHTML = `
            <div style="text-align: center;">
                <img src="${personaje.image}" 
                    alt="${personaje.name}" 
                    style="width: 150px; border-radius: 50%; margin-bottom: 15px;">
                
                <h3 style="color: var(--text-primary); margin-bottom: 15px;">✏️ Editando: ${personaje.name}</h3>
                
                <form id="editar-personaje-form" style="text-align: left; max-width: 400px; margin: 0 auto;">
                    <div style="margin-bottom: 12px;">
                        <label style="font-weight: bold; display: block; margin-bottom: 3px; color: var(--text-secondary);">Nombre:</label>
                        <input type="text" id="edit-name" value="${personaje.name}" 
                            class="modal-edit-field" required>
                    </div>
                    
                    <div style="margin-bottom: 12px;">
                        <label style="font-weight: bold; display: block; margin-bottom: 3px; color: var(--text-secondary);">Especie:</label>
                        <input type="text" id="edit-species" value="${personaje.species}" 
                            class="modal-edit-field" required>
                    </div>
                    
                    <div style="margin-bottom: 12px;">
                        <label style="font-weight: bold; display: block; margin-bottom: 3px; color: var(--text-secondary);">Género:</label>
                        <select id="edit-gender" class="modal-edit-field">
                            <option value="Male" ${personaje.gender === 'Male' ? 'selected' : ''}>Masculino</option>
                            <option value="Female" ${personaje.gender === 'Female' ? 'selected' : ''}>Femenino</option>
                            <option value="unknown" ${personaje.gender === 'unknown' ? 'selected' : ''}>Desconocido</option>
                        </select>
                    </div>
                    
                    <div style="margin-bottom: 12px;">
                        <label style="font-weight: bold; display: block; margin-bottom: 3px; color: var(--text-secondary);">Tipo:</label>
                        <input type="text" id="edit-type" value="${personaje.type || ''}" 
                            class="modal-edit-field" placeholder="N/A">
                    </div>
                    
                    <div style="margin-bottom: 12px;">
                        <label style="font-weight: bold; display: block; margin-bottom: 3px; color: var(--text-secondary);">Estado:</label>
                        <select id="edit-status" class="modal-edit-field">
                            <option value="Alive" ${personaje.status === 'Alive' ? 'selected' : ''}>🟢 Vivo</option>
                            <option value="Dead" ${personaje.status === 'Dead' ? 'selected' : ''}>💀 Muerto</option>
                            <option value="unknown" ${personaje.status === 'unknown' ? 'selected' : ''}>❓ Desconocido</option>
                        </select>
                    </div>
                </form>
                
                <div style="margin-top: 15px; font-size: 12px; color: var(--text-muted);">
                    ℹ️ Los cambios se guardarán localmente
                </div>
            </div>
        `;

        window.abrirModal(`✏️ Editando ${personaje.name}`, contenidoHTML, true);

        const modalSaveBtn = document.getElementById('modal-save-btn');
  
        const nuevoBtn = modalSaveBtn.cloneNode(true);
        modalSaveBtn.parentNode.replaceChild(nuevoBtn, modalSaveBtn);
        
        document.getElementById('modal-save-btn').addEventListener('click', function() {
            guardarEdicionPersonaje(id);
        });
    };

    function guardarEdicionPersonaje(id) {
        const nombre = document.getElementById('edit-name').value.trim();
        const especie = document.getElementById('edit-species').value.trim();
        const genero = document.getElementById('edit-gender').value;
        const tipo = document.getElementById('edit-type').value.trim();
        const estado = document.getElementById('edit-status').value;

        if (!nombre || !especie) {
            window.mostrarMensajeDashboard('❌ Nombre y especie son obligatorios', 'error');
            return;
        }

        const personajeIndex = todosLosPersonajes.findIndex(function(p) {
            return p.id === id;
        });

        if (personajeIndex === -1) {
            window.mostrarMensajeDashboard('❌ Personaje no encontrado', 'error');
            return;
        }

        const terminoBusqueda = document.getElementById('character-search').value.trim();

        todosLosPersonajes[personajeIndex].name = nombre;
        todosLosPersonajes[personajeIndex].species = especie;
        todosLosPersonajes[personajeIndex].gender = genero;
        todosLosPersonajes[personajeIndex].type = tipo || 'N/A';
        todosLosPersonajes[personajeIndex].status = estado;

        if (terminoBusqueda) {
            const terminoBusquedaLower = terminoBusqueda.toLowerCase();
            personajesFiltrados = todosLosPersonajes.filter(function(p) {
                return p.name.toLowerCase().includes(terminoBusquedaLower);
            });
        } else {
            personajesFiltrados = [...todosLosPersonajes];
        }

        guardarPersonajesEnCache(todosLosPersonajes);

        mostrarPersonajes(personajesFiltrados);

        window.cerrarModal();

        window.mostrarMensajeDashboard(`✅ Personaje "${nombre}" actualizado correctamente`, 'exito');
    }

    refreshBtn.addEventListener('click', function() {
        localStorage.removeItem('personajesCache');
        localStorage.removeItem('personajesTimestamp');
        
        cargarPersonajes();
    });

    cargarPersonajes();

    console.log('✅ characters.js cargado correctamente');

}); 