// =========================================================================
// 1. CONTROL DE LA ANIMACIÓN DEL SLIDER (DESPLAZAMIENTO DEL PANEL)
// =========================================================================
const container = document.getElementById('container');
const toRegisterBtn = document.getElementById('toRegister');
const toSearchBtn = document.getElementById('toSearch');

// Deslizar hacia la pantalla de Registro (Añade clase active)
if (toRegisterBtn) {
    toRegisterBtn.addEventListener('click', () => {
        container.classList.add('active');
    });
}

// Deslizar de vuelta a la pantalla de Búsqueda (Remueve clase active)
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
        e.preventDefault(); // Evita que la página se recargue e interrumpa la animación
        
        let consulta = document.getElementById('campo-busqueda').value;
        let tablaCuerpo = document.getElementById('lista-cuerpos');
        
        // Mensaje temporal de espera en la tabla con estilo Aurora UI
        tablaCuerpo.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #94a3b8; padding: 20px;">Buscando en el sistema...</td></tr>';
        
        // Petición AJAX por Fetch dirigida a la IP de tu XAMPP
        fetch(`http://192.168.101.110/claudio/programar/misOcurrencias/buscar.php?consulta=${encodeURIComponent(consulta)}`)
            .then(response => response.json())
            .then(datos => {
                tablaCuerpo.innerHTML = ''; // Limpiamos el mensaje de espera
                
                if (datos.error) {
                    tablaCuerpo.innerHTML = `<tr><td colspan="3" style="text-align: center; color: #ef4444; padding: 20px;">${datos.error}</td></tr>`;
                    return;
                }
                
                if (datos.length === 0) {
                    tablaCuerpo.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #f87171; font-weight: bold; padding: 20px;">No se encontraron registros.</td></tr>';
                    return;
                }
                
                // CORRECCIÓN: Recorremos inyectando las 3 columnas reales y limpias de la Base de Datos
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
// 3. LÓGICA DE REGISTRO ASÍNCRONO (CAPTURA INTELIGENTE DE CAMPOS)
// =========================================================================
const formularioRegistro = document.getElementById('formulario-registro');

if (formularioRegistro) {
    formularioRegistro.addEventListener('submit', function(e) {
        e.preventDefault(); // Evita que la pantalla se quede en blanco o recargue

        const formData = new FormData(this);

        // Convertimos a JSON estructurado para que viaje impecable desde la App/Capacitor
        const datosJSON = {
            cedula: formData.get('cedula'),
            nombre: formData.get('nombre'),
            sector: formData.get('sector'),
            fosa: formData.get('fosa')
        };

        // Petición AJAX dirigida a tu archivo de guardado
        fetch('http://192.168.101.110/claudio/programar/misOcurrencias/guardar.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosJSON)
        })
        .then(response => response.text()) // Leemos la respuesta del PHP
        .then(html => {
            // Esto inyecta y ejecuta los scripts de alerta (alert) que manda tu PHP
            const contenedorScript = document.createElement('div');
            contenedorScript.innerHTML = html;
            document.body.appendChild(contenedorScript);
            
            // Limpiar el formulario tras el éxito
            if(html.includes('Éxito total') || html.includes('guardado exitosamente')) {
                formularioRegistro.reset();
                // Regresar automáticamente a la pantalla de búsqueda quitando la animación
                if(container) container.classList.remove('active');
            }
        })
        .catch(error => {
            console.error('Error al guardar el registro:', error);
            alert('Error de red: No se pudo conectar con el servidor.');
        });
    });
}