document.addEventListener('DOMContentLoaded', function() {

    function obtenerUsuarioActual() {
        const usuario = sessionStorage.getItem('usuarioActual');
        if (usuario) {
            return JSON.parse(usuario);
        }
        return null;
    }

    const usuario = obtenerUsuarioActual();

    if (!usuario) {
        alert('⚠️ Por favor, inicia sesión primero');
        window.location.href = 'index.html';
        return; 
    }

    const userNameSpan = document.getElementById('user-name');
    if (userNameSpan) {
        userNameSpan.textContent = '👤 ' + usuario.name;
    }

    console.log('✅ Usuario logueado:', usuario.name);

    const navCharacters = document.getElementById('nav-characters');
    const navEpisodes = document.getElementById('nav-episodes');

    const charactersSection = document.getElementById('characters-section');
    const episodesSection = document.getElementById('episodes-section');

    const logoutBtn = document.getElementById('logout-btn');

    const modal = document.getElementById('modal');
    const modalClose = document.getElementById('modal-close');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalSaveBtn = document.getElementById('modal-save-btn');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    const onlineStatus = document.getElementById('online-status');

    function mostrarPersonajes() {
        // Cambiar clases de las secciones
        charactersSection.className = 'section-active';
        episodesSection.className = 'section-hidden';
        
        // Cambiar clases de la navegación
        navCharacters.className = 'active';
        navEpisodes.className = '';
    }

    // Función para mostrar la sección de episodios
    function mostrarEpisodios() {
        // Cambiar clases de las secciones
        charactersSection.className = 'section-hidden';
        episodesSection.className = 'section-active';
        
        // Cambiar clases de la navegación
        navCharacters.className = '';
        navEpisodes.className = 'active';
    }


    // Cuando se hace clic en "Personajes"
    navCharacters.addEventListener('click', function(e) {
        e.preventDefault(); // Evita que el enlace recargue la página
        mostrarPersonajes();
    });

    // Cuando se hace clic en "Episodios"
    navEpisodes.addEventListener('click', function(e) {
        e.preventDefault();
        mostrarEpisodios();
    });


    logoutBtn.addEventListener('click', function() {
        // Preguntar si está seguro
        const confirmar = confirm('¿Estás seguro de que quieres cerrar sesión?');
        
        if (confirmar) {
            // Eliminar la sesión
            sessionStorage.removeItem('usuarioActual');
            
            // Mostrar mensaje
            alert('✅ Sesión cerrada correctamente');
            
            // Redirigir al login
            window.location.href = 'index.html';
        }
    });

    // Función para abrir el modal
    window.abrirModal = function(titulo, contenidoHTML, mostrarGuardar = false) {
        // Establecer el título
        modalTitle.textContent = titulo;
        
        // Establecer el contenido
        modalBody.innerHTML = contenidoHTML;
        
        // Mostrar u ocultar el botón de guardar
        if (mostrarGuardar) {
            modalSaveBtn.style.display = 'inline-block';
        } else {
            modalSaveBtn.style.display = 'none';
        }
        
        // Mostrar el modal (añadir clase visible)
        modal.className = 'modal-visible';
        
        // Bloquear el scroll de la página
        document.body.style.overflow = 'hidden';
    };

    // Función para cerrar el modal
    window.cerrarModal = function() {
        // Ocultar el modal (quitar clase visible)
        modal.className = 'modal-hidden';
        
        // Restaurar el scroll de la página
        document.body.style.overflow = 'auto';
    };

    // Eventos para cerrar el modal
    modalClose.addEventListener('click', window.cerrarModal);
    modalCloseBtn.addEventListener('click', window.cerrarModal);

    // Cerrar modal al hacer clic fuera de él
    modal.addEventListener('click', function(e) {
        // Si el clic fue en el fondo (no en el contenido)
        if (e.target === modal) {
            window.cerrarModal();
        }
    });

    function actualizarEstadoConexion() {
        if (navigator.onLine) {
            // Estamos en línea
            onlineStatus.textContent = '🟢 En línea';
            onlineStatus.className = 'online';
        } else {
            // Estamos sin conexión
            onlineStatus.textContent = '🔴 Sin conexión';
            onlineStatus.className = 'offline';
        }
    }

    // Actualizar al cargar la página
    actualizarEstadoConexion();

    // Escuchar eventos de conexión
    window.addEventListener('online', actualizarEstadoConexion);
    window.addEventListener('offline', actualizarEstadoConexion);

    window.mostrarMensajeDashboard = function(mensaje, tipo) {
        // Crear el mensaje
        const mensajeDiv = document.createElement('div');
        mensajeDiv.textContent = mensaje;
        mensajeDiv.className = tipo === 'error' ? 'mensaje-error' : 'mensaje-exito';
        mensajeDiv.style.display = 'block';
        mensajeDiv.id = 'mensaje-dashboard';
        mensajeDiv.style.marginBottom = '15px';

        // Eliminar mensajes anteriores
        const mensajeAnterior = document.getElementById('mensaje-dashboard');
        if (mensajeAnterior) {
            mensajeAnterior.remove();
        }

        // Insertar al inicio del contenido principal
        const mainContent = document.getElementById('main-content');
        mainContent.insertBefore(mensajeDiv, mainContent.firstChild);

        // Eliminar después de 5 segundos
        setTimeout(function() {
            const mensaje = document.getElementById('mensaje-dashboard');
            if (mensaje) {
                mensaje.remove();
            }
        }, 5000);
    };

    function cargarDatosIniciales() {
        console.log('🔄 Cargando datos iniciales...');
        
        // Aquí llamaremos a las funciones de characters.js y episodes.js
        // cuando los tengamos listos
        
        // Por ahora, mostramos un mensaje
        window.mostrarMensajeDashboard('🔄 Cargando datos...', 'exito');
    }

    // Cargar datos al inicio
    cargarDatosIniciales();

    window.formatearFecha = function(fecha) {
        if (!fecha) return 'N/A';
        
        // Intentar convertir a un formato más legible
        try {
            const fechaObj = new Date(fecha);
            return fechaObj.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (e) {
            return fecha;
        }
    };

    // Función para capitalizar texto (primera letra mayúscula)
    window.capitalizar = function(texto) {
        if (!texto) return 'N/A';
        return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
    };

    // Función para obtener el color según el estado (para personajes)
    window.obtenerColorEstado = function(estado) {
        if (!estado) return '#95a5a6';
        
        const estadoLower = estado.toLowerCase();
        if (estadoLower === 'alive') return '#2ecc71'; // Verde
        if (estadoLower === 'dead') return '#e74c3c'; // Rojo
        return '#95a5a6'; // Gris (unknown)
    };

    function cargarScript(url) {
        return new Promise(function(resolve, reject) {
            const script = document.createElement('script');
            script.src = url;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    console.log('✅ dashboard.js cargado correctamente');

    mostrarPersonajes();

    console.log('👋 Bienvenido al panel de Rick and Morty');
    console.log('📊 Datos cargados desde la API');

}); 