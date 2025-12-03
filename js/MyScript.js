
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('admin.html')) {
        verificarAdmin();
    } else if (window.location.pathname.includes('usuario.html')) {
        verificarUsuario();
    }
    cargarPeliculas();
});

function guardarPeliculas(peliculas) {
    localStorage.setItem('peliculas', JSON.stringify(peliculas));
}

function guardarUsuarios(usuarios) {
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

function cargarUsuarios() {
    return JSON.parse(localStorage.getItem('usuarios')) || [];
}

function cargarPeliculas() {
    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    
    if (window.location.pathname.includes('publico.html')) {
        mostrarPeliculasPublico(peliculas);
    } else if (window.location.pathname.includes('admin.html')) {
        mostrarTablaAdmin(peliculas);
    } else if (window.location.pathname.includes('usuario.html')) {
        mostrarPeliculasUsuario(peliculas);
    }
}

function verificarUsuario() {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    if (!usuario || usuario.tipo !== 'usuario') {
        document.getElementById('panelUsuario').style.display = 'none';
        document.getElementById('accesoDenegado').style.display = 'block';
        return false;
    }
    document.getElementById('nombreUsuario').textContent = usuario.nombre;
    document.getElementById('favoritasCount').textContent = usuario.favoritas || 0;
    return true;
}

function verificarAdmin() {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    if (!usuario || !usuario.admin) {
        document.getElementById('panelAdmin').style.display = 'none';
        document.getElementById('accesoDenegado').style.display = 'block';
        return false;
    }
    return true;
}

document.getElementById('registroForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const nombre = document.getElementById('regNombre').value;
    
    const usuarios = cargarUsuarios();
    if (usuarios.find(u => u.email === email)) {
        mostrarMensaje('registro', 'danger', 'Email ya registrado');
        return;
    }
    
    const nuevoUsuario = {
        email,
        password,
        nombre,
        tipo: 'usuario',
        fechaRegistro: new Date().toISOString(),
        favoritas: 0
    };
    
    usuarios.push(nuevoUsuario);
    guardarUsuarios(usuarios);
    
    mostrarMensaje('registro', 'success', '¡Registro exitoso! Redirigiendo al login...');
    setTimeout(() => window.location.href = 'login.html', 2000);
});


document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const tipoLogin = document.querySelector('input[name="tipoLogin"]:checked').value;
    
    if (tipoLogin === 'admin') {
        if (email === 'admin@test.com' && password === '123') {
            localStorage.setItem('usuarioLogueado', JSON.stringify({email, admin: true}));
            mostrarMensaje('', 'success', 'Login admin exitoso!');
            setTimeout(() => window.location.href = 'admin.html', 1500);
        } else {
            mostrarMensaje('', 'danger', 'Credenciales admin incorrectas');
        }
    } else {
        const usuarios = cargarUsuarios();
        const usuario = usuarios.find(u => u.email === email && u.password === password);
        if (usuario) {
            localStorage.setItem('usuarioLogueado', JSON.stringify(usuario));
            mostrarMensaje('', 'success', 'Login exitoso!');
            setTimeout(() => window.location.href = 'usuario.html', 1500);
        } else {
            mostrarMensaje('', 'danger', 'Credenciales incorrectas');
        }
    }
});

function mostrarMensaje(elementoId, tipo, mensaje) {
    const contenedor = document.getElementById(elementoId || 'mensaje');
    contenedor.innerHTML = `<div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
}

function logout() {
    localStorage.removeItem('usuarioLogueado');
    window.location.href = 'index.html';
}

document.getElementById('formPelicula')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    const nuevaPelicula = {
        id: Date.now(),
        titulo: document.getElementById('titulo').value,
        imagen: document.getElementById('imagen').value,
        descripcion: document.getElementById('descripcion').value,
        votos: 0,
        promedioEstrellas: 0,
        calificaciones: []
    };
    
    peliculas.push(nuevaPelicula);
    guardarPeliculas(peliculas);
    cargarPeliculas();
    this.reset();
    alert('Película agregada!');
});


function mostrarTablaAdmin(peliculas) {
    const tbody = document.querySelector('#tablaPeliculas tbody');
    tbody.innerHTML = '';
    
    peliculas.forEach(pelicula => {
        const estrellas = generarEstrellas(pelicula.promedioEstrellas);
        const fila = `
            <tr>
                <td><img src="${pelicula.imagen}" style="width:50px; height:50px; object-fit:cover;" alt="${pelicula.titulo}"></td>
                <td>${pelicula.titulo}</td>
                <td>${pelicula.descripcion.substring(0, 50)}...</td>
                <td>${pelicula.votos} <br><small>${estrellas}</small></td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="editarPelicula(${pelicula.id})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="borrarPelicula(${pelicula.id})">Borrar</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += fila;
    });
}


function generarEstrellas(calificacion, interactiva = false, peliculaId = null) {
    let estrellas = '';
    const estrellasLlenas = Math.floor(calificacion);
    const tieneMedia = calificacion % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
        if (i <= estrellasLlenas) {
            estrellas += interactiva 
                ? `<i class="fas fa-star estrella activa" data-pelicula="${peliculaId}" data-estrellas="${i}"></i>`
                : '<i class="fas fa-star"></i>';
        } else if (i === estrellasLlenas + 1 && tieneMedia) {
            estrellas += interactiva 
                ? `<i class="fas fa-star-half-alt estrella activa" data-pelicula="${peliculaId}" data-estrellas="${i}"></i>`
                : '<i class="fas fa-star-half-alt"></i>';
        } else {
            estrellas += interactiva 
                ? `<i class="far fa-star estrella" data-pelicula="${peliculaId}" data-estrellas="${i}"></i>`
                : '<i class="far fa-star"></i>';
        }
    }
    return estrellas;
}

function mostrarPeliculasUsuario(peliculas) {
    const contenedor = document.getElementById('contenedorPeliculasUsuario');
    contenedor.innerHTML = '';
    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    
    peliculas.forEach(pelicula => {
        const calificacionUsuario = pelicula.calificaciones?.find(c => c.usuario === usuario.email)?.estrellas || 0;
        const tarjeta = `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card pelicula-card h-100">
                    <img src="${pelicula.imagen}" class="card-img-top" alt="${pelicula.titulo}">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${pelicula.titulo}</h5>
                        <p class="card-text flex-grow-1">${pelicula.descripcion}</p>
                        <div class="text-center mb-3">
                            <div class="promedio-estrellas mb-2">${generarEstrellas(pelicula.promedioEstrellas)}</div>
                            <small>Promedio: ${pelicula.promedioEstrellas?.toFixed(1) || '0.0'}</small>
                        </div>
                        <div class="text-center">
                            <div id="estrellas-${pelicula.id}" class="estrella-container">
                                ${generarEstrellas(calificacionUsuario, true, pelicula.id)}
                            </div>
                            <small>Tu calificación</small>
                        </div>
                    </div>
                </div>
            </div>
        `;
        contenedor.innerHTML += tarjeta;
    });
    
    document.querySelectorAll('.estrella').forEach(estrella => {
        estrella.addEventListener('mouseover', manejarHoverEstrella);
        estrella.addEventListener('mouseout', manejarOutEstrella);
        estrella.addEventListener('click', calificarPelicula);
    });
}

function manejarHoverEstrella(e) {
    const estrellasContainer = e.target.closest('.estrella-container');
    const peliculaId = e.target.dataset.pelicula;
    const estrellas = estrellasContainer.querySelectorAll('.estrella');
    
    estrellas.forEach((estrella, index) => {
        if (index < parseInt(e.target.dataset.estrellas)) {
            estrella.classList.add('hover');
        } else {
            estrella.classList.remove('hover');
        }
    });
}

function manejarOutEstrella(e) {
    document.querySelectorAll('.estrella').forEach(estrella => {
        estrella.classList.remove('hover');
    });
}

function calificarPelicula(e) {
    const peliculaId = parseInt(e.target.dataset.pelicula);
    const estrellas = parseInt(e.target.dataset.estrellas);
    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    
    let peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    const peliculaIndex = peliculas.findIndex(p => p.id === peliculaId);
    
    if (peliculaIndex !== -1) {
        // Actualizar calificación del usuario
        const calificacionExistente = peliculas[peliculaIndex].calificaciones?.find(c => c.usuario === usuario.email);
        if (calificacionExistente) {
            calificacionExistente.estrellas = estrellas;
        } else {
            if (!peliculas[peliculaIndex].calificaciones) peliculas[peliculaIndex].calificaciones = [];
            peliculas[peliculaIndex].calificaciones.push({usuario: usuario.email, estrellas});
        }
        
       
        const calificaciones = peliculas[peliculaIndex].calificaciones;
        const promedio = calificaciones.reduce((sum, c) => sum + c.estrellas, 0) / calificaciones.length;
        peliculas[peliculaIndex].promedioEstrellas = promedio;
        
        guardarPeliculas(peliculas);
        cargarPeliculas();
        
        
        if (estrellas >= 4) {
            usuario.favoritas = (usuario.favoritas || 0) + 1;
            localStorage.setItem('usuarioLogueado', JSON.stringify(usuario));
            document.getElementById('favoritasCount').textContent = usuario.favoritas;
        }
    }
}

function mostrarPeliculasPublico(peliculas) {
    const contenedor = document.getElementById('contenedorPeliculas');
    contenedor.innerHTML = '';
    
    peliculas.forEach(pelicula => {
        const estrellas = generarEstrellas(pelicula.promedioEstrellas);
        const tarjeta = `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card pelicula-card h-100">
                    <img src="${pelicula.imagen}" class="card-img-top" alt="${pelicula.titulo}">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${pelicula.titulo}</h5>
                        <p class="card-text flex-grow-1">${pelicula.descripcion}</p>
                        <div class="text-center mb-3">
                            <div class="d-flex justify-content-center align-items-center mb-2">
                                <button class="btn btn-up btn-voto" onclick="votar(${pelicula.id}, 1)">+</button>
                                <span class="votos mx-3">${pelicula.votos}</span>
                                <button class="btn btn-down btn-voto" onclick="votar(${pelicula.id}, -1)">-</button>
                            </div>
                            <div class="promedio-estrellas">${estrellas}</div>
                            <small>Estrellas: ${pelicula.promedioEstrellas?.toFixed(1) || '0.0'}</small>
                        </div>
                    </div>
                </div>
            </div>
        `;
        contenedor.innerHTML += tarjeta;
    });
}

function votar(id, voto) {
    let peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
    const index = peliculas.findIndex(p => p.id === id);
    
    if (index !== -1) {
        peliculas[index].votos += voto;
        guardarPeliculas(peliculas);
        cargarPeliculas();
    }
}


function borrarPelicula(id) {
    if (confirm('¿Eliminar esta película?')) {
        let peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];
        peliculas = peliculas.filter(p => p.id !== id);
        guardarPeliculas(peliculas);
        cargarPeliculas();
    }
}

function editarPelicula(id) {
    alert('Función de edición disponible - Implementar modal');
}
