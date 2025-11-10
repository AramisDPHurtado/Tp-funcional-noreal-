/*const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
const morgan = require('morgan');

const PORT = process.env.PORT || 7000;

const app = express();

app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

const conn = mysql.createConnection({
    host:'localhost',
    user: 'root',
    database: 'alumnos'
});

conn.connect();

app.get('/api/cursos' , (req, res ) =>{
    const curso = req.params.curso;
    //conn.query('SELECT * FROM materias WHERE curso= ?',[curso] ,(err, rs) => {
    conn.query('SELECT * FROM materias',(err, rs) => {
    res.status(200).json(rs);
      });
});

app.get('/api/materias',(req,res) => {
    const materia = req.params.materia;
    const q ='SELECT a.id, a.nombres, a.apellidos FROM alumnos a JOIN cursos c ON a.curso = c.id JOIN materias m ON m.curso =c.id WHERE m.id =?'
    conn.query(q,[materia], (err, rs) => {
        res.status(200).json(rs);
      
    });
});

app.post('/api/asistencias', (req , res) => {
    const { tipo, alumno, materia } = req.body;
    const data = [tipo, alumno, materia];
    const q = 'INSERT INTO registros (tipo, alumno, materias) VALUES (?,?,?)'
    conn.query( data, (err, rs) => {
        res.status(201).json({msg: 'Alta OK'});
    });
});

app.listen(PORT, () => {
  console.log('Server andando nomás en el puerto 7000');
});
*/
// server/index.js
// server/main.js - servidor completo listo (Express + MySQL)
// Reemplaza el archivo server/main.js por este contenido



const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
const morgan = require('morgan');

const PORT = process.env.PORT || 7000;
const app = express();

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const conn = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'alumnos'
});

conn.connect(err => {
  if (err) {
    console.error('Error conectando a MySQL:', err);
    process.exit(1);
  }
  console.log('Conectado a MySQL');
});



app.get('/', (req, res) => res.json({ ok: true, msg: 'API funcionando' }));

app.get('/api/health/db', (req, res) => {
  conn.query('SELECT 1 AS ok', (err, rows) => {
    if (err) {
      console.error('DB health error:', err);
      return res.status(500).json({ ok: false, error: err.code || err.message });
    }
    res.json({ ok: true });
  });
});

app.get('/api/cursos', (req, res) => {
  conn.query('SELECT * FROM cursos LIMIT 100', (err, rows) => {
    if (err) {
      console.error('Fallo SELECT * FROM cursos:', {
        code: err.code, errno: err.errno, sqlState: err.sqlState, sqlMessage: err.sqlMessage, sql: err.sql
      });
      return res.status(500).json({ error: 'Tabla cursos inaccesible', details: err.code || err.message });
    }

    const mapped = (rows || []).map(r => ({
      id: r.id,

      anio: (r.curso ?? r.anio ?? r.year ?? null),
      division: (r.division ?? r.div ?? r.seccion ?? null),
      esp: (r.esp ?? r.especialidad ?? r.specialty ?? ''),
      aula: (r.aula ?? r.salon ?? null),
      _raw: r 
    }));

    console.log('Mapped /api/cursos ->', mapped.slice(0, 10));
    return res.json(mapped);
  });
});


app.get('/api/materias/:cursoId', (req, res) => {
  const rawId = req.params.cursoId;
  const cursoId = Number(rawId);
  console.log('Server -> REQUEST /api/materias rawId=', rawId, 'parsed=', cursoId);

  if (!rawId || Number.isNaN(cursoId)) {
    console.warn('Server -> cursoId inválido:', rawId);
    return res.status(400).json({ error: 'cursoId inválido', received: rawId });
  }

  const q = 'SELECT id, nombre, curso FROM materias WHERE curso = ?';
  conn.query(q, [cursoId], (err, rows) => {
    if (err) {
      console.error('Server -> Error SQL /api/materias:', {
        code: err.code, sqlMessage: err.sqlMessage, sql: err.sql
      });
      return res.status(500).json({ error: 'Error DB al obtener materias', details: err.code || err.message });
    }
    console.log('Server -> /api/materias rows count=', (rows || []).length, 'sample=', (rows || []).slice(0, 10));
    return res.json(rows || []);
  });
});
app.get('/api/alumnos', (req, res) => {
  const q = 'SELECT id, nombres, apellidos, dni FROM alumnos';
  conn.query(q, (err, rows) => {
    if (err) {
      console.error('Error SQL /api/alumnos:', err);
      return res.status(500).json({ error: 'Error en DB al obtener alumnos', details: err.code || err.message });
    }
    res.json(rows || []);
  });
});


app.post('/api/asistencias', (req, res) => {
  console.log('POST /api/asistencias body:', req.body);
  const { tipo, alumno, materia } = req.body || {};

  if (!tipo || !alumno || !materia) {
    return res.status(400).json({ error: 'Faltan campos: tipo, alumno o materia', received: req.body });
  }

  const q = 'INSERT INTO registros (tipo, alumno, materia, fecha) VALUES (?,?,?,NOW())';
  const data = [tipo, alumno, materia];

  conn.query(q, data, (err, result) => {
    if (err) {
      console.error('Error SQL INSERT /api/asistencias:', err);
      return res.status(500).json({ error: 'Error en DB al insertar asistencia', details: err.code || err.message });
    }
    res.status(201).json({ msg: 'Alta OK', insertId: result.insertId });
  });
});


app.use((req, res) => res.status(404).json({ error: 'Endpoint no encontrado' }));

app.listen(PORT, () => {
  console.log(`Server andando nomás en el puerto ${PORT}`);
});