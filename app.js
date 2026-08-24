if (!Auth.estaAutenticado()) { window.location.replace('login.html'); } else {
/* =========================================================
   CONFIGURACIÓN SUPABASE
========================================================= */

const SUPABASE_URL =
  'https://vebqlbcfjxnpryjdgfvq.supabase.co';

const SUPABASE_ANON_KEY =
  'sb_publishable_xN-Z3i_sUAyB15QmoM67iw_y3Xisvqv';


/* =========================================================
   VARIABLES
========================================================= */

let supabaseClient = null;

let reservas = [];

let mesActual = new Date().getMonth();

let anioActual = new Date().getFullYear();

let editandoId = null;


const meses = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre'
];


/* =========================================================
   INICIALIZAR SUPABASE
========================================================= */

function initSupabase() {

  const alerta =
    document.getElementById('alertaConfig');

  if (
    !SUPABASE_URL ||
    !SUPABASE_ANON_KEY
  ) {

    alerta.classList.remove('hidden');

    alerta.innerHTML = `
      ⚠️ Falta configurar Supabase.
    `;

    return false;
  }


  try {

    /*
      IMPORTANTE:

      window.supabase es el objeto
      proporcionado por la librería.

      NO declaramos:

      let supabase = null;

      porque eso genera conflicto.
    */

    supabaseClient =
      window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
      );


    console.log(
      '✅ Supabase inicializado correctamente'
    );


    return true;

  } catch (error) {

    console.error(
      '❌ Error inicializando Supabase:',
      error
    );


    alerta.classList.remove('hidden');

    alerta.innerHTML = `
      ⚠️ Error inicializando Supabase.
      Revisá la consola del navegador.
    `;


    return false;
  }
}


/* =========================================================
   FECHAS
========================================================= */

function formatearFecha(fechaStr) {

  if (!fechaStr) return '';

  const partes =
    fechaStr.split('-');

  if (partes.length !== 3)
    return fechaStr;

  const [y, m, d] = partes;

  return `${d}/${m}/${y}`;
}


/* =========================================================
   MONEDA
========================================================= */

function formatearMoneda(numero) {

  return new Intl.NumberFormat(
    'es-AR',
    {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0
    }
  ).format(numero || 0);

}


/* =========================================================
   TOAST
========================================================= */

function mostrarToast(mensaje) {

  const toast =
    document.getElementById('toast');

  toast.textContent = mensaje;

  toast.classList.add('show');


  setTimeout(() => {

    toast.classList.remove('show');

  }, 2500);

}


/* =========================================================
   CARGAR RESERVAS
========================================================= */

async function cargarReservas() {

  if (!supabaseClient) {

    console.error(
      'Supabase no está inicializado'
    );

    return;
  }


  const {
    data,
    error
  } = await supabaseClient

    .from('reservas')

    .select('*')

    .order(
      'fecha',
      {
        ascending: true
      }
    );


  if (error) {

    console.error(
      '❌ Error cargando reservas:',
      error
    );


    document.getElementById(
      'listaReservas'
    ).innerHTML = `

      <div class="empty-state">

        <strong>Error cargando reservas</strong>

        <br><br>

        ${error.message}

        <br><br>

        <small>
          Verificá que exista la tabla
          "reservas" en Supabase.
        </small>

      </div>

    `;


    reservas = [];

    renderCalendario();

    return;
  }


  console.log(
    'Reservas cargadas:',
    data
  );


  reservas = data || [];


  renderCalendario();

  renderLista();

}


/* =========================================================
   CALENDARIO
========================================================= */

function renderCalendario() {

  const titulo =
    document.getElementById('mesAnio');


  titulo.textContent =
    `${meses[mesActual]} ${anioActual}`;


  const grid =
    document.getElementById('diasGrid');


  grid.innerHTML = '';


  const primerDia =
    new Date(
      anioActual,
      mesActual,
      1
    );


  let diaSemana =
    primerDia.getDay();


  /*
    JavaScript:

    Domingo = 0
    Lunes = 1

    Nosotros queremos:

    Lunes = 0
    Domingo = 6
  */

  diaSemana =
    diaSemana === 0
      ? 6
      : diaSemana - 1;


  const diasEnMes =
    new Date(
      anioActual,
      mesActual + 1,
      0
    ).getDate();


  const hoy =
    new Date();


  const hoyStr =
    `${hoy.getFullYear()}-${String(
      hoy.getMonth() + 1
    ).padStart(2, '0')}-${String(
      hoy.getDate()
    ).padStart(2, '0')}`;


  /* ESPACIOS ANTES DEL PRIMER DÍA */

  for (
    let i = 0;
    i < diaSemana;
    i++
  ) {

    const empty =
      document.createElement('div');

    empty.className =
      'day empty';

    grid.appendChild(empty);

  }


  /* DÍAS */

  for (
    let d = 1;
    d <= diasEnMes;
    d++
  ) {

    const fecha =
      `${anioActual}-${String(
        mesActual + 1
      ).padStart(2, '0')}-${String(
        d
      ).padStart(2, '0')}`;


    const div =
      document.createElement('div');


    div.className =
      'day';


    const numero =
      document.createElement('span');


    numero.textContent = d;


    div.appendChild(numero);


    /* HOY */

    if (fecha === hoyStr) {

      div.classList.add('today');

    }


    /* RESERVAS DEL DÍA */

    const reservasDia =
      reservas.filter(
        reserva =>
          reserva.fecha === fecha
      );


    if (reservasDia.length > 0) {

      const tieneSenaPendiente =
        reservasDia.some(
          reserva =>
            !reserva.sena_pagada &&
            Number(reserva.sena) > 0
        );


      if (tieneSenaPendiente) {

        div.classList.add('partial');

      } else {

        div.classList.add('reserved');

      }


      const dot =
        document.createElement('div');

      dot.className =
        'dot';

      div.appendChild(dot);

    }


    /* CLICK */

    div.addEventListener(
      'click',
      () => {

        if (
          reservasDia.length > 0
        ) {

          abrirModalEditar(
            reservasDia[0].id
          );

        } else {

          abrirModalNueva(
            fecha
          );

        }

      }
    );


    grid.appendChild(div);

  }

}


/* =========================================================
   CAMBIAR MES
========================================================= */

function cambiarMes(direccion) {

  mesActual += direccion;


  if (mesActual > 11) {

    mesActual = 0;

    anioActual++;

  }


  if (mesActual < 0) {

    mesActual = 11;

    anioActual--;

  }


  renderCalendario();

}


/* =========================================================
   LISTA
========================================================= */

function renderLista() {

  const contenedor =
    document.getElementById(
      'listaReservas'
    );


  const hoy =
    new Date();


  const hoyStr =
    `${hoy.getFullYear()}-${String(
      hoy.getMonth() + 1
    ).padStart(2, '0')}-${String(
      hoy.getDate()
    ).padStart(2, '0')}`;


  const visibles =
    reservas

      .filter(
        reserva =>
          reserva.fecha >= hoyStr
      )

      .sort(
        (a, b) =>
          a.fecha.localeCompare(
            b.fecha
          )
      );


  document.getElementById(
    'contadorReservas'
  ).textContent =
    `(${visibles.length})`;


  if (
    visibles.length === 0
  ) {

    contenedor.innerHTML = `

      <div class="empty-state">

        No hay reservas próximas.

      </div>

    `;

    return;

  }


  contenedor.innerHTML =
    visibles.map(
      reserva => {

        const saldo =
          calcularSaldoReserva(
            reserva
          );


        let badge = '';


        if (
          reserva.sena_pagada ||
          Number(reserva.sena) === 0
        ) {

          if (saldo <= 0) {

            badge = `
              <span class="badge badge-ok">
                Pagado
              </span>
            `;

          } else {

            badge = `
              <span class="badge badge-pendiente">
                Falta
                ${formatearMoneda(saldo)}
              </span>
            `;

          }

        } else {

          badge = `
            <span class="badge badge-parcial">
              Seña pendiente
            </span>
          `;

        }


        return `

          <div
            class="reserva-item"
            data-id="${reserva.id}">

            <div class="nombre">
              ${escaparHTML(reserva.nombre)}
            </div>

            <div class="fechas">
              ${formatearFecha(reserva.fecha)}
            </div>

            <div class="montos">

              <span>
                Total:
                ${formatearMoneda(reserva.total)}
              </span>

              ${badge}

            </div>

          </div>

        `;

      }
    ).join('');


  /*
    Agregamos los eventos
    después de crear el HTML.
  */

  contenedor
    .querySelectorAll('.reserva-item')
    .forEach(elemento => {

      elemento.addEventListener(
        'click',
        () => {

          abrirModalEditar(
            elemento.dataset.id
          );

        }
      );

    });

}


/* =========================================================
   SEGURIDAD HTML
========================================================= */

function escaparHTML(texto) {

  if (!texto) return '';

  return String(texto)

    .replaceAll('&', '&amp;')

    .replaceAll('<', '&lt;')

    .replaceAll('>', '&gt;')

    .replaceAll('"', '&quot;')

    .replaceAll("'", '&#039;');

}


/* =========================================================
   CALCULAR SALDO RESERVA
========================================================= */

function calcularSaldoReserva(reserva) {

  const total =
    Number(reserva.total) || 0;


  const sena =
    Number(reserva.sena) || 0;


  if (
    reserva.sena_pagada
  ) {

    return Math.max(
      0,
      total - sena
    );

  }


  return total;

}


/* =========================================================
   NUEVA RESERVA
========================================================= */

function abrirModalNueva(
  fecha = null
) {

  editandoId = null;


  document.getElementById(
    'modalTitulo'
  ).textContent =
    'Nueva reserva';


  document.getElementById(
    'btnEliminar'
  ).style.display =
    'none';


  document.getElementById(
    'reservaId'
  ).value = '';


  document.getElementById(
    'nombre'
  ).value = '';


  document.getElementById(
    'telefono'
  ).value = '';


  document.getElementById(
    'email'
  ).value = '';


  document.getElementById(
    'fecha'
  ).value =
    fecha || '';


  document.getElementById(
    'total'
  ).value = '';


  document.getElementById(
    'sena'
  ).value = '';


  document.getElementById(
    'senaPagada'
  ).checked = false;


  document.getElementById(
    'notas'
  ).value = '';


  calcularSaldo();


  document.getElementById(
    'modal'
  ).classList.add('active');


  document.getElementById(
    'nombre'
  ).focus();

}


/* =========================================================
   EDITAR RESERVA
========================================================= */

function abrirModalEditar(id) {

  const reserva =
    reservas.find(
      item =>
        String(item.id) === String(id)
    );


  if (!reserva) {

    console.error(
      'No se encontró la reserva:',
      id
    );

    return;

  }


  editandoId = id;


  document.getElementById(
    'modalTitulo'
  ).textContent =
    'Editar reserva';


  document.getElementById(
    'btnEliminar'
  ).style.display =
    'inline-block';


  document.getElementById(
    'reservaId'
  ).value =
    reserva.id;


  document.getElementById(
    'nombre'
  ).value =
    reserva.nombre || '';


  document.getElementById(
    'telefono'
  ).value =
    reserva.telefono || '';


  document.getElementById(
    'email'
  ).value =
    reserva.email || '';


  document.getElementById(
    'fecha'
  ).value =
    reserva.fecha || '';


  document.getElementById(
    'total'
  ).value =
    reserva.total || '';


  document.getElementById(
    'sena'
  ).value =
    reserva.sena || '';


  document.getElementById(
    'senaPagada'
  ).checked =
    !!reserva.sena_pagada;


  document.getElementById(
    'notas'
  ).value =
    reserva.notas || '';


  calcularSaldo();


  document.getElementById(
    'modal'
  ).classList.add('active');

}


/* =========================================================
   CERRAR MODAL
========================================================= */

function cerrarModal() {

  document.getElementById(
    'modal'
  ).classList.remove('active');

}


/* =========================================================
   CALCULAR SALDO DEL FORMULARIO
========================================================= */

function calcularSaldo() {

  const total =
    Number(
      document.getElementById(
        'total'
      ).value
    ) || 0;


  const sena =
    Number(
      document.getElementById(
        'sena'
      ).value
    ) || 0;


  const pagada =
    document.getElementById(
      'senaPagada'
    ).checked;


  let texto;


  if (pagada) {

    const saldo =
      Math.max(
        0,
        total - sena
      );


    texto =
      formatearMoneda(saldo);


    if (
      saldo === 0 &&
      total > 0
    ) {

      texto +=
        ' (¡todo pago!)';

    }

  } else {

    texto =
      formatearMoneda(total);


    if (sena > 0) {

      texto +=
        ` (incluye seña de ${formatearMoneda(sena)})`;

    }

  }


  document.getElementById(
    'saldoTexto'
  ).textContent =
    texto;

}


/* =========================================================
   GUARDAR
========================================================= */

async function guardarReserva() {

  if (!supabaseClient) {

    alert(
      'Supabase no está conectado.'
    );

    return;

  }


  const nombre =
    document.getElementById(
      'nombre'
    ).value.trim();


  const telefono =
    document.getElementById(
      'telefono'
    ).value.trim();


  const fecha =
    document.getElementById(
      'fecha'
    ).value;


  if (!nombre) {

    alert(
      'El nombre es obligatorio.'
    );

    return;

  }


  if (!fecha) {

    alert(
      'La fecha es obligatoria.'
    );

    return;

  }


  const total =
    Number(
      document.getElementById(
        'total'
      ).value
    ) || 0;


  const sena =
    Number(
      document.getElementById(
        'sena'
      ).value
    ) || 0;


  if (sena > total) {

    alert(
      'La seña no puede ser mayor que el total.'
    );

    return;

  }


  const data = {

    nombre,

    telefono,

    email:
      document.getElementById(
        'email'
      ).value.trim() || null,

    fecha,

    total,

    sena,

    sena_pagada:
      document.getElementById(
        'senaPagada'
      ).checked,

    notas:
      document.getElementById(
        'notas'
      ).value.trim() || null

  };


  console.log(
    'Guardando reserva:',
    data
  );


  let error;


  /* EDITAR */

  if (editandoId) {

    const resultado =
      await supabaseClient

        .from('reservas')

        .update(data)

        .eq(
          'id',
          editandoId
        );


    error =
      resultado.error;

  }


  /* NUEVA */

  else {

    const resultado =
      await supabaseClient

        .from('reservas')

        .insert([
          data
        ]);


    error =
      resultado.error;

  }


  if (error) {

    console.error(
      '❌ Error guardando:',
      error
    );


    alert(
      'Error al guardar:\n\n' +
      error.message
    );

    return;

  }


  await cargarReservas();


  cerrarModal();


  mostrarToast(
    editandoId
      ? 'Reserva actualizada'
      : 'Reserva creada'
  );

}


/* =========================================================
   ELIMINAR
========================================================= */

async function eliminarReserva() {

  if (
    !editandoId ||
    !supabaseClient
  ) {

    return;

  }


  const confirmar =
    confirm(
      '¿Seguro que querés eliminar esta reserva?'
    );


  if (!confirmar) return;


  const {
    error
  } = await supabaseClient

    .from('reservas')

    .delete()

    .eq(
      'id',
      editandoId
    );


  if (error) {

    console.error(
      'Error eliminando:',
      error
    );


    alert(
      'Error al eliminar:\n\n' +
      error.message
    );

    return;

  }


  await cargarReservas();


  cerrarModal();


  mostrarToast(
    'Reserva eliminada'
  );

}


/* =========================================================
   EVENTOS
========================================================= */

document
  .getElementById(
    'btnNuevaReserva'
  )
  .addEventListener(
    'click',
    () => abrirModalNueva()
  );


document
  .getElementById(
    'btnMesAnterior'
  )
  .addEventListener(
    'click',
    () => cambiarMes(-1)
  );


document
  .getElementById(
    'btnMesSiguiente'
  )
  .addEventListener(
    'click',
    () => cambiarMes(1)
  );


document
  .getElementById(
    'btnCerrarModal'
  )
  .addEventListener(
    'click',
    cerrarModal
  );


document
  .getElementById(
    'btnCancelar'
  )
  .addEventListener(
    'click',
    cerrarModal
  );


document
  .getElementById(
    'btnEliminar'
  )
  .addEventListener(
    'click',
    eliminarReserva
  );


document
  .getElementById(
    'btnGuardar'
  )
  .addEventListener(
    'click',
    guardarReserva
  );


document
  .getElementById(
    'total'
  )
  .addEventListener(
    'input',
    calcularSaldo
  );


document
  .getElementById(
    'sena'
  )
  .addEventListener(
    'input',
    calcularSaldo
  );


document
  .getElementById(
    'senaPagada'
  )
  .addEventListener(
    'change',
    calcularSaldo
  );


/* ESC */

document.addEventListener(
  'keydown',
  event => {

    if (
      event.key === 'Escape'
    ) {

      cerrarModal();

    }

  }
);


/* CLICK AFUERA */

document
  .getElementById('modal')
  .addEventListener(
    'click',
    event => {

      if (
        event.target.id === 'modal'
      ) {

        cerrarModal();

      }

    }
  );


/* =========================================================
   INICIO
========================================================= */

document.addEventListener(
  'DOMContentLoaded',
  async () => {

    console.log(
      '🚀 Aplicación iniciando...'
    );


    renderCalendario();


    if (
      initSupabase()
    ) {

      await cargarReservas();

    }

  }
);
}
