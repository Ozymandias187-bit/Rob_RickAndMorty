document.addEventListener('DOMContentLoaded', function() {

    
    function inicializarUsuariosSimulados() {
        const usuariosExistentes = localStorage.getItem('users');
        
        if (!usuariosExistentes) {
            console.log('🔄 Creando usuarios simulados...');
            
            const usuariosSimulados = [
                { id: 1, name: "Rick Sanchez", email: "rick@morty.com", password: "wubbalubbadubdub" },
                { id: 2, name: "Morty Smith", email: "morty@rick.com", password: "ohjeez123" },
                { id: 3, name: "Summer Smith", email: "summer@smith.com", password: "summer123" },
                { id: 4, name: "Beth Smith", email: "beth@smith.com", password: "beth123" },
                { id: 5, name: "Jerry Smith", email: "jerry@smith.com", password: "jerry123" },
                { id: 6, name: "Bird Person", email: "bird@person.com", password: "birdperson" },
                { id: 7, name: "Evil Morty", email: "evil@morty.com", password: "evil123" }
            ];
            
            localStorage.setItem('users', JSON.stringify(usuariosSimulados));
            console.log('✅ Usuarios simulados creados:', usuariosSimulados.length);
            
            console.log('📋 Usuarios disponibles:');
            usuariosSimulados.forEach(function(user) {
                console.log(`   👤 ${user.name} - ${user.email} / ${user.password}`);
            });
        } else {
            console.log('✅ Usuarios ya existen en localStorage');
        }
    }
    
    inicializarUsuariosSimulados();
    


    const loginContainer = document.getElementById('login-container');
    const registerContainer = document.getElementById('register-container');
    const recoverContainer = document.getElementById('recover-container');

    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const recoverForm = document.getElementById('recover-form');

    const showRegisterLink = document.getElementById('show-register');
    const showRecoverLink = document.getElementById('show-recover');
    const showLoginLink = document.getElementById('show-login');
    const showLoginFromRecoverLink = document.getElementById('show-login-from-recover');


    function showLogin() {
        loginContainer.style.display = 'block';
        registerContainer.style.display = 'none';
        recoverContainer.style.display = 'none';
    }

    function showRegister() {
        loginContainer.style.display = 'none';
        registerContainer.style.display = 'block';
        recoverContainer.style.display = 'none';
    }

    function showRecover() {
        loginContainer.style.display = 'none';
        registerContainer.style.display = 'none';
        recoverContainer.style.display = 'block';
    }

    showRegisterLink.addEventListener('click', function(e) {
        e.preventDefault();
        showRegister();
    });

    showRecoverLink.addEventListener('click', function(e) {
        e.preventDefault();
        showRecover();
    });

    showLoginLink.addEventListener('click', function(e) {
        e.preventDefault();
        showLogin();
    });

    showLoginFromRecoverLink.addEventListener('click', function(e) {
        e.preventDefault();
        showLogin();
    });


    function getUsers() {
        const users = localStorage.getItem('users');
        if (!users) {
            return [];
        }
        return JSON.parse(users);
    }

    function saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    function mostrarMensaje(mensaje, tipo) {
        const mensajeDiv = document.createElement('div');
        mensajeDiv.textContent = mensaje;
        mensajeDiv.className = tipo === 'error' ? 'mensaje-error' : 'mensaje-exito';
        mensajeDiv.style.display = 'block';
        mensajeDiv.id = 'mensaje-temporal';

        const mensajeAnterior = document.getElementById('mensaje-temporal');
        if (mensajeAnterior) {
            mensajeAnterior.remove();
        }

        const formularioActivo = document.querySelector('#auth-section form');
        formularioActivo.parentNode.insertBefore(mensajeDiv, formularioActivo);

        setTimeout(function() {
            const mensaje = document.getElementById('mensaje-temporal');
            if (mensaje) {
                mensaje.remove();
            }
        }, 5000);
    }


    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;

        if (!name || !email || !password || !confirmPassword) {
            mostrarMensaje('❌ Todos los campos son obligatorios', 'error');
            return;
        }

        if (password.length < 6) {
            mostrarMensaje('❌ La contraseña debe tener al menos 6 caracteres', 'error');
            return;
        }

        if (password !== confirmPassword) {
            mostrarMensaje('❌ Las contraseñas no coinciden', 'error');
            return;
        }

        if (!email.includes('@') || !email.includes('.')) {
            mostrarMensaje('❌ Por favor, ingresa un correo electrónico válido', 'error');
            return;
        }

        const users = getUsers();

        const emailExistente = users.some(function(user) {
            return user.email === email;
        });

        if (emailExistente) {
            mostrarMensaje('❌ Este correo electrónico ya está registrado', 'error');
            return;
        }

        const nuevoUsuario = {
            id: Date.now(),
            name: name,
            email: email,
            password: password
        };

        users.push(nuevoUsuario);
        saveUsers(users);

        mostrarMensaje('✅ ¡Registro exitoso! Ahora puedes iniciar sesión', 'exito');
        registerForm.reset();

        setTimeout(function() {
            showLogin();
        }, 2000);
    });

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            mostrarMensaje('❌ Por favor, completa todos los campos', 'error');
            return;
        }

        const users = getUsers();

        const usuarioEncontrado = users.find(function(user) {
            return user.email === email && user.password === password;
        });

        if (!usuarioEncontrado) {
            mostrarMensaje('❌ Correo o contraseña incorrectos', 'error');
            return;
        }

        sessionStorage.setItem('usuarioActual', JSON.stringify({
            id: usuarioEncontrado.id,
            name: usuarioEncontrado.name,
            email: usuarioEncontrado.email
        }));

        mostrarMensaje('✅ ¡Bienvenido ' + usuarioEncontrado.name + '!', 'exito');

        setTimeout(function() {
            window.location.href = './dashboard.html';
        }, 1500);
    });


    recoverForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const email = document.getElementById('recover-email').value.trim();

        if (!email) {
            mostrarMensaje('❌ Por favor, ingresa tu correo electrónico', 'error');
            return;
        }

        if (!email.includes('@') || !email.includes('.')) {
            mostrarMensaje('❌ Por favor, ingresa un correo electrónico válido', 'error');
            return;
        }

        const users = getUsers();

        const usuarioExistente = users.find(function(user) {
            return user.email === email;
        });

        if (!usuarioExistente) {
            mostrarMensaje('❌ No encontramos una cuenta con ese correo', 'error');
            return;
        }

        mostrarMensaje('✅ Se ha enviado un enlace de recuperación a ' + email, 'exito');
        recoverForm.reset();

        setTimeout(function() {
            showLogin();
        }, 3000);
    });

    function verificarSesion() {
        const usuarioActual = sessionStorage.getItem('usuarioActual');
        
        if (usuarioActual) {
            const usuario = JSON.parse(usuarioActual);
            console.log('Usuario logueado:', usuario.name);
            window.location.href = './dashboard.html';
        }
    }

    verificarSesion();

    window.cerrarSesion = function() {
        sessionStorage.removeItem('usuarioActual');
        window.location.href = './index.html';
    };

    window.obtenerUsuarioActual = function() {
        const usuario = sessionStorage.getItem('usuarioActual');
        if (usuario) {
            return JSON.parse(usuario);
        }
        return null;
    };

    console.log('✅ auth.js cargado correctamente');

}); 