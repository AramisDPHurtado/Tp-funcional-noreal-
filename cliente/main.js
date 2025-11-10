/*const url = 'http://localhost:7000/api/cursos';

cargarLista()

function cargarLista(){

    fetch(url)
    .then(res => res.json())
    .then(data =>{
    let tbody = document.querySelector("tbody");
    tbody.innerHTML= '';
     for (let alumno of data) {
    let tr = document.createElement('tr');
    let aid = document.createElement('td');
    let nombre = document.createElement('td');
    let apellido = document.createElement('td');
    let {id,nombres ,apellidos } = alumno;
    aid.textContent=id;
    nombre.textContent = nombres;
    apellido.textContent = apellidos;
    tr.append(aid, nombre , apellido);
    const btns = ['P','A','T','AP','RA'];
    let td = document.createElement('td');
    for(let text of btns) {
        let button = document.createElement('button');
        button.textContent = text;
        button.onclick = handleClick;
        td.append(button);
    }
    tr.append(td);
    tbody.append(tr);

    }})
}

function cargarCursos() {
    fetch('http://localhost:7000/api/cursos')
    .then(res => res.json())
    .then(data => {
        console.log(data);
        const select = document.querySelector('#cursos');
        select.innerHTML = '';
        for (let curso of data) {
            const option = document.createElement('option');
            const {anio,division,esp} = curso;
            option.value = curso.id;
            option.textContent = anio + esp + division;
            select.append(option); 
        }
    })
    .catch(err => alert (err.stack));
}

cargarCursos();

function cargarMaterias(e) {
    const cursoId = e.target.value;
    fetch('http://localhost:7000/api/materias/' + cursoId)
    .then(res => res.json())
    .then(data => {
        const select = document.querySelector ('#materias');
        select.innerHTML = ' ';
        for(let materia of data) {
            const option = document.createElement('option');
            option.textContent = materia.nombre;
            option.value = materia.id;
            select.append(option);
        }
    })
}

function handleClick(event) {
    let row = event.target.parentElement.parentElement;
    let idAlumno = row.children[0].textContent;
    let select = document.querySelector('#materias');
    let idMateria = select.value;
    let datos = {
        tipo: event.target.textContent,
        alumno:idAlumno,
        materia : idMateria
    };
    const options = {
        method:'POST',
        body: JSON.stringify(datos),
        headers :{'Content-Type': 'application/json' }

    };
    fetch('http://localhost:7000/api/asistencias', options)
    .then(res => res.json())
    .then(data => alert(data))
    .catch(err => alert(err.stack));
}*/


const urlAlumnos = 'http://localhost:7000/api/alumnos';
const urlCursos  = 'http://localhost:7000/api/cursos';
const urlMateriasBase = 'http://localhost:7000/api/materias'; 
const urlAsistencias = 'http://localhost:7000/api/asistencias';

function _pick(obj, keys) {
  if (!obj) return undefined;
  for (let k of keys) {
    if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  return undefined;
}

document.addEventListener('DOMContentLoaded', () => {
  cargarLista();    
  cargarCursos();   
});


function cargarLista(){
  fetch(urlAlumnos)
    .then(res => res.json())
    .then(data =>{
      console.log('DEBUG - /api/alumnos response:', data);
      let tbody = document.querySelector("tbody");
      tbody.innerHTML= '';

      for (let alumno of data) {
        let tr = document.createElement('tr');


        let nombreTd = document.createElement('td');
        let apellidoTd = document.createElement('td');
        let dniTd = document.createElement('td');

      
        const id       = _pick(alumno, ['id','alumno_id','codigo','legajo']);
        const nombres  = _pick(alumno, ['nombres','nombre','first_name','name']);
        const apellidos= _pick(alumno, ['apellidos','apellido','last_name','surname']);
        const dni      = _pick(alumno, ['dni','documento','dni_num','numero_documento']);

        nombreTd.textContent = nombres || '';
        apellidoTd.textContent = apellidos || '';
        dniTd.textContent = dni || '';

        tr.append(nombreTd, apellidoTd, dniTd);

       
        const btns = ['P','A','T','AP','RA'];
        let tdAcc = document.createElement('td');
        for(let text of btns) {
          let button = document.createElement('button');
          button.textContent = text;
          button.onclick = handleClick;
          tdAcc.append(button);
        }
        tr.append(tdAcc);


        if (id !== undefined) tr.dataset.alumnoId = id;
        tbody.append(tr);
      }
    })
    .catch(err => {
      console.error('Error cargarLista:', err);
      alert('Error al cargar alumnos (ver consola).');
    });
}

function cargarCursos() {
  fetch('http://localhost:7000/api/cursos')
    .then(res => res.json())
    .then(raw => {
      console.log('CLIENT DEBUG /api/cursos raw:', raw);
      let data = raw;
      if (!Array.isArray(data)) {
        if (data && Array.isArray(data.rows)) data = data.rows;
        else if (data && Array.isArray(data.data)) data = data.data;
        else data = [];
      }

      const select = document.querySelector('#cursos');
      if (!select) { console.error('CLIENT: #cursos no existe'); return; }
      select.innerHTML = '<option value="">-- Seleccioná un curso --</option>';

      for (let curso of data) {
        const option = document.createElement('option');
   
        option.value = curso.id !== undefined ? curso.id : (curso.curso ?? '');
        const anio = curso.anio ?? curso.curso ?? '';
        const division = curso.division ?? curso.div ?? '';
        const esp = curso.esp ?? curso.especialidad ?? '';
        option.textContent = [anio, division, esp].filter(Boolean).join(' ');
        select.append(option);
      }

      select.removeEventListener('change', cargarMaterias);
      select.addEventListener('change', cargarMaterias);
    })
    .catch(err => {
      console.error('CLIENT Error cargarCursos:', err);
    });
}

function cargarMaterias(e) {
  const cursoId = e && e.target ? e.target.value : e;
  console.log('CLIENT -> cargarMaterias cursoId=', cursoId);

  const select = document.querySelector('#materias');
  if (!select) { console.error('CLIENT: #materias no existe'); return; }
  select.innerHTML = '<option value="">-- Seleccioná una materia --</option>';

  if (!cursoId) {
    console.log('CLIENT -> cursoId vacío; no pido materias');
    return;
  }

  const url = 'http://localhost:7000/api/materias/' + encodeURIComponent(cursoId);
  console.log('CLIENT -> fetch', url);

  fetch(url)
    .then(res => res.json())
    .then(raw => {
      console.log('CLIENT DEBUG /api/materias raw:', raw);
      let data = raw;
      if (!Array.isArray(data)) {
        if (data && Array.isArray(data.rows)) data = data.rows;
        else if (data && Array.isArray(data.data)) data = data.data;
        else if (data && data.error) {
          console.error('CLIENT -> /api/materias devolvió error:', data);
          return;
        } else if (data && typeof data === 'object') data = [data];
        else data = [];
      }

      console.log('CLIENT -> materias normalizadas (len):', data.length);
      for (let m of data) {
        const opt = document.createElement('option');
        const name = m.nombre ?? m.name ?? m.nombre_materia ?? ('Materia ' + (m.id ?? 'sin-id'));
        const id   = m.id ?? m.materia_id ?? '';
        opt.value = id;
        opt.textContent = name;
        select.append(opt);
      }

      if (data.length === 0) {
        console.warn('CLIENT -> no se encontraron materias para cursoId=', cursoId);
      }
    })
    .catch(err => {
      console.error('CLIENT Error cargarMaterias (fetch):', err);
      alert('Error al cargar materias. Mirá consola del navegador.');
    });
}



function handleClick(event) {
  let row = event.target.closest('tr');
  let idAlumno = row ? row.dataset.alumnoId : null;
  let select = document.querySelector('#materias');
  let idMateria = select ? select.value : null;

  if (!idMateria) {
    alert('Seleccioná primero una materia en el select.');
    return;
  }
  if (!idAlumno) {
    alert('No se pudo identificar el alumno. Refrescá la página e intentá de nuevo.');
    return;
  }

  let datos = {
    tipo: event.target.textContent,
    alumno: Number(idAlumno),
    materia: Number(idMateria)
  };

  console.log('Enviando asistencia:', datos);

  const options = {
    method:'POST',
    body: JSON.stringify(datos),
    headers :{'Content-Type': 'application/json' }
  };

  fetch(urlAsistencias, options)
    .then(async res => {
      const body = await res.json().catch(()=>null);
      if (!res.ok) {
        console.error('Error respuesta /asistencias:', res.status, body);
        alert('Error al registrar asistencia: ' + (body && body.error ? body.error : ('Status ' + res.status)));
        return;
      }
      alert(body && body.msg ? body.msg : 'Asistencia registrada');
    })
    .catch(err => {
      console.error('fetch /asistencias error:', err);
      alert('Error al enviar la asistencia (ver consola).');
    });
}