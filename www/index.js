// =========================================================================
// 0. CONFIGURACIÓN DINÁMICA DEL SERVIDOR (APUNTA AL BACKEND DE NODE.JS)
// =========================================================================
// Si estás probando en la misma computadora usas 'localhost'. 
// Si vas a probar desde el teléfono móvil, cambia 'localhost' por tu IP (ej: '192.168.101.110')
const API_URL = "http://localhost:3000"; 

// =========================================================================
// 1. CONTROL DE LA ANIMACIÓN DEL SLIDER (DESPLAZAMIENTO DEL PANEL)
// =========================================================================
const container = document.getElementById('container');
const toRegisterBtn = document.getElementById('toRegister');
const toSearchBtn = document.getElementById('toSearch');

if (toRegisterBtn) {
    toRegisterBtn.addEventListener('click', () => {
        container.classList.add('active');
    });
}

if (toSearchBtn) {
    toSearchBtn.addEventListener('click', () => {
        container.classList.remove('active');
    });
}

// =========================================================================
// 2. LÓGICA DE BÚSQUEDA DINÁMICA ASÍNCRONA
// =========================================================================
const formularioBusqueda = document.getElementById('formulario-busqueda');

if (formularioBusqueda) {
    formularioBusqueda.addEventListener('submit', function(e) {
        e.preventDefault(); 
        
        let consulta = document.getElementById('campo-busqueda').value;
        let tablaCuerpo = document.getElementById('lista-cuerpos');
        
        tablaCuerpo.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #94a3b8; padding: 20px;">Buscando en el sistema...</td></tr>';
        
        // CORREGIDO: Llama a la ruta limpia de Node.js /buscar
        fetch(`${API_URL}/buscar?consulta=${encodeURIComponent(consulta)}`)
            .then(response => response.json())
            .then(datos => {
                tablaCuerpo.innerHTML = ''; 
                
                if (datos.error) {
                    tablaCuerpo.innerHTML = `<tr><td colspan="3" style="text-align: center; color: #ef4444; padding: 20px;">${datos.error}</td></tr>`;
                    return;
                }
                
                if (datos.length === 0) {
                    tablaCuerpo.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #f87171; font-weight: bold; padding: 20px;">No se encontraron registros.</td></tr>';
                    return;
                }
                
                datos.forEach(persona => {
                    let fila = `<tr>
                        <td style="color: #f1f5f9; font-weight: 600;">${persona.cedula}</td>
                        <td>${persona.nombre_completo}</td>
                        <td>${persona.ubicacion_cuerpo}</td>
                    </tr>`;
                    tablaCuerpo.innerHTML += fila;
                });
            })
            .catch(error => {
                console.error('Error en la petición:', error);
                tablaCuerpo.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #ef4444; padding: 20px;">Error al procesar la búsqueda.</td></tr>';
            });
    });
}

// =========================================================================
// 3. LÓGICA DE REGISTRO MODERNA (CONEXIÓN CON EXPRESS)
// =========================================================================
const formularioRegistro = document.getElementById('formulario-registro');

if (formularioRegistro) {
    formularioRegistro.addEventListener('submit', function(e) {
        e.preventDefault(); 

        // Capturamos los valores usando los nuevos IDs que agregamos en el HTML
        const cedula = document.getElementById('reg-cedula').value;
        const nombre = document.getElementById('reg-nombre').value;
        const sector = document.getElementById('reg-sector').value;
        const fosa   = document.getElementById('reg-fosa').value;

        // CORREGIDO: Enviamos un JSON limpio a la ruta /guardar de Node.js
        fetch(`${API_URL}/guardar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ cedula, nombre, sector, fosa })
        })
        .then(response => response.text()) 
        .then(respuesta => {
            console.log("Respuesta del servidor Node:", respuesta);

            if (respuesta.trim() === 'exito') {
                Swal.fire({
                    title: '¡Éxito total!',
                    text: 'Registro guardado correctamente.',
                    icon: 'success',
                    background: '#1e293b',
                    color: '#f1f5f9',
                    confirmButtonColor: '#10b981',
                    confirmButtonText: 'Excelente'
                });
                
                formularioRegistro.reset(); 
                if (container) container.classList.remove('active');

            } else if (respuesta.trim() === 'duplicado') {
                Swal.fire({
                    title: '¡Atención!',
                    text: 'Error: La cédula ya está registrada en el sistema.',
                    icon: 'warning',
                    background: '#1e293b',
                    color: '#f1f5f9',
                    confirmButtonColor: '#f59e0b',
                    confirmButtonText: 'Entendido'
                });

            } else {
                Swal.fire({
                    title: 'Validación del Servidor',
                    text: respuesta,
                    icon: 'error',
                    background: '#1e293b',
                    color: '#f1f5f9',
                    confirmButtonColor: '#ef4444'
                });
            }
        })
        .catch(error => {
            console.error('Error al guardar el registro:', error);
            Swal.fire({
                title: '¡Error de conexión!',
                text: 'No se pudo establecer comunicación con el servidor de Node.js.',
                icon: 'error',
                background: '#1e293b',
                color: '#f1f5f9',
                confirmButtonColor: '#ef4444',
                confirmButtonText: 'Entendido'
            });
        });
    });
}