document.addEventListener('DOMContentLoaded', function() {    
    function obtenerTemaGuardado() {
        return localStorage.getItem('tema') || 'light';
    }

    function aplicarTema(tema) {
        if (tema === 'dark') {
            // Aplicar tema oscuro
            document.documentElement.setAttribute('data-theme', 'dark');
            document.querySelector('#theme-toggle').textContent = '☀️';
            document.querySelector('#theme-toggle').title = 'Cambiar a Claro';
        } else {
            // Aplicar tema claro
            document.documentElement.removeAttribute('data-theme');
            document.querySelector('#theme-toggle').textContent = '🌙';
            document.querySelector('#theme-toggle').title = 'Cambiar a Oscuro';
        }
        
        // Guardar preferencia
        localStorage.setItem('tema', tema);
    }
    
    function cambiarTema() {
        const temaActual = obtenerTemaGuardado();
        const nuevoTema = temaActual === 'light' ? 'dark' : 'light';
        aplicarTema(nuevoTema);
    }

    const themeToggle = document.getElementById('theme-toggle');
    
    if (themeToggle) {
        // Aplicar tema guardado al cargar
        const temaGuardado = obtenerTemaGuardado();
        aplicarTema(temaGuardado);
        
        // Evento para cambiar tema
        themeToggle.addEventListener('click', cambiarTema);
        
        console.log('✅ theme.js cargado correctamente');
    } else {
        console.warn('⚠️ Botón de tema no encontrado');
    }
    
});