# Rob_RickAndMorty
# 🪐 Rick and Morty System

Aplicación web interactiva que consume la API de Rick and Morty, con autenticación de usuarios, gestión de personajes y episodios, modo offline, temas claro/oscuro y diseño responsive.

---

## 📋 ÍNDICE

- [Descripción](#descripción)
- [Características](#características)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Instalación y Configuración](#instalación-y-configuración)
- [Uso de la Aplicación](#uso-de-la-aplicación)
- [Usuarios de Prueba](#usuarios-de-prueba)
- [Uso de Inteligencia Artificial](#uso-de-inteligencia-artificial)
- [Requisitos de la Actividad](#requisitos-de-la-actividad)
- [Créditos](#créditos)

---

## 📝 DESCRIPCIÓN

Esta aplicación permite a los usuarios explorar el universo de Rick and Morty a través de una interfaz moderna y funcional. Los usuarios pueden:

- **Autenticarse** mediante login, registro y recuperación de contraseña.
- **Gestionar personajes** visualizando, buscando, ordenando, viendo detalles y editando información.
- **Gestionar episodios** visualizando, buscando, ordenando, viendo detalles y editando información.
- **Usar la aplicación sin conexión** gracias a un Service Worker que almacena datos en caché.
- **Cambiar entre temas claro y oscuro** para una experiencia visual cómoda.
- **Disfrutar de un diseño responsive** que se adapta a cualquier dispositivo.

---

## ✨ CARACTERÍSTICAS

### 🔐 Autenticación
- **Inicio de Sesión (Login):** Validación de credenciales de usuarios registrados.
- **Registro de Usuarios:** Formulario para creación de nuevas cuentas.
- **Recuperación de Contraseña:** Flujo simulado para restablecer contraseña en caso de olvido.

### 👥 Gestión de Personajes
- **Visualización de Datos:** Tabla principal con ID, Nombre, Especie, Género y Tipo.
- **Buscador:** Filtrado en tiempo real por nombre.
- **Ordenamiento:** Orden ascendente y descendente por cualquier columna.
- **Detalle del Personaje:** Ficha completa con fotografía y toda la información.
- **Edición:** Modificación y guardado de datos del personaje.

### 📺 Gestión de Episodios
- **Visualización de Datos:** Tabla principal con ID, Nombre, Fecha de Emisión y Código.
- **Buscador:** Filtrado en tiempo real por nombre.
- **Ordenamiento:** Orden ascendente y descendente por cualquier columna.
- **Detalle del Episodio:** Ficha técnica con información completa.
- **Edición:** Modificación y guardado de datos del episodio.

### 🌓 Tematización Dual
- **Modo Claro:** Diseño limpio con fondo blanco y texto negro.
- **Modo Oscuro:** Estilo ciencia ficción con colores neón y fondo espacial.
- **Transición fluida** entre ambos temas.

### 📱 Diseño Responsive
- Adaptación perfecta a dispositivos móviles, tablets y escritorio.
- Ocultamiento de columnas menos importantes en pantallas pequeñas.
- Botones y controles optimizados para interacción táctil.

### 📶 Modo Offline
- **Service Worker** que cachea archivos estáticos (HTML, CSS, JS).
- **Almacenamiento en caché** de datos de la API (personajes y episodios).
- **Estrategia Cache First** para respuestas rápidas y funcionamiento sin conexión.

---

## 🛠️ TECNOLOGÍAS UTILIZADAS

| Tecnología | Uso |
|------------|-----|
| **HTML5** | Estructura de las páginas |
| **CSS3** | Estilos y diseño (con variables CSS para temas) |
| **JavaScript (ES6+)** | Lógica de la aplicación |
| **LocalStorage** | Almacenamiento de usuarios y datos en caché |
| **SessionStorage** | Manejo de sesión de usuarios |
| **Service Worker** | Modo offline y almacenamiento en caché |
| **Fetch API** | Consumo de la API de Rick and Morty |
| **CSS Variables** | Implementación de temas claro/oscuro |

---

## 📁 ESTRUCTURA DEL PROYECTO
rick-morty-app/
│
├── index.html # Página de login/registro
├── dashboard.html # Panel principal
├── README.md # Este archivo
│
├── css/
│ ├── styles.css # Estilos generales y temas
│ └── dashboard.css # Estilos del dashboard
│
├── js/
│ ├── auth.js # Autenticación (login, registro, recuperación)
│ ├── dashboard.js # Lógica del panel (navegación, modal, conexión)
│ ├── characters.js # Gestión de personajes (CRUD, búsqueda, orden)
│ ├── episodes.js # Gestión de episodios (CRUD, búsqueda, orden)
│ └── sw.js # Service Worker para modo offline
│
└── assets/
└── images/ # Imágenes (opcional)
