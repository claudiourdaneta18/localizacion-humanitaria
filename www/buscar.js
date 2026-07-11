document.getElementById('formulario-busqueda').addEventListener('submit', function(e) {
    e.preventDefault(); // Evita que la página se refresque
    
    let consulta = document.getElementById('campo-busqueda').value;
    let tablaCuerpo = document.getElementById('lista-cuerpos');
    
    // Mensaje de espera con la estética del modo oscuro / Aurora UI
    tablaCuerpo.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #94a3b8; padding: 20px;">Buscando en el sistema...</td></tr>';
    
    // Consulta vía AJAX a buscar.php (Apuntando a tu servidor local)
    fetch(`http://192.168.101.110/claudio/programar/misOcurrencias/buscar.php?consulta=${encodeURIComponent(consulta)}`)
        .then(response => response.json())
        .then(datos => {
            tablaCuerpo.innerHTML = ''; // Vaciar el mensaje de espera
            
            if (datos.error) {
                tablaCuerpo.innerHTML = `<tr><td colspan="3" style="text-align: center; color: #ef4444; padding: 20px;">${datos.error}</td></tr>`;
                return;
            }
            
            if (datos.length === 0) {
                tablaCuerpo.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #f87171; font-weight: bold; padding: 20px;">No se encontraron registros.</td></tr>';
                return;
            }
            
            // Recorrer los registros y pintar las filas con las columnas reales de la BD
            datos.forEach(persona => {
                // CORRECCIÓN: Usamos persona.cedula, persona.nombre_completo y persona.ubicacion_cuerpo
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
            tablaCuerpo.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #ef4444; padding: 20px;">Error al conectar con el servidor.</td></tr>';
        });
});