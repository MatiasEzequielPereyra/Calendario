QUINTA MEWEN - CALENDARIO MODIFICADO

Cambios:
1. Login previo al panel.
   Usuario: quintaMewen
   Contraseña: Quinta123.!

2. Reservas únicamente viernes, sábado y domingo.

3. Dos turnos por día:
   - 10:00 a 17:00
   - 22:00 a 05:00

4. El sistema evita reservar dos veces el mismo turno y fecha.
5. La lista muestra fecha y horario.
6. Botón para cerrar sesión.

IMPORTANTE SOBRE SEGURIDAD:
El login incluido es una protección de interfaz mediante sessionStorage. Las credenciales están dentro del JavaScript, por lo que NO debe considerarse autenticación segura para producción.
Para proteger realmente los datos de Supabase, hay que usar Supabase Auth y políticas RLS.

PASOS:
1. Abrí supabase_horarios.sql en el SQL Editor de Supabase y ejecutalo.
2. Subí/reemplazá los archivos del proyecto.
3. Entrá por login.html.
4. No abras directamente index.html si querés respetar el flujo de login.
