const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { getPool } = require('../config/database')

const generarToken = (usuario, tipo) => {
  return jwt.sign(
    { id: usuario.id, email: usuario.email, tipo },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  )
}

// Registro de paciente
const registrarPaciente = async (req, res) => {
  try {
    const { nombre, apellido, email, password, telefono, fecha_nacimiento, genero, direccion } = req.body

    const existing = await getPool().query('SELECT id FROM pacientes WHERE email = $1', [email])
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'El email ya está registrado' })
    }

    const password_hash = await bcrypt.hash(password, 10)

    const result = await getPool().query(
      `INSERT INTO pacientes (nombre, apellido, email, password_hash, telefono, fecha_nacimiento, genero, direccion)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id, nombre, apellido, email, telefono, created_at`,
      [nombre, apellido, email, password_hash, telefono, fecha_nacimiento, genero, direccion]
    )

    const paciente = result.rows[0]
    const token = generarToken(paciente, 'paciente')

    res.status(201).json({ usuario: paciente, token })
  } catch (error) {
    console.error('Error al registrar paciente:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

// Registro de médico
const registrarMedico = async (req, res) => {
  try {
    const { nombre, apellido, email, password, telefono, cedula_profesional, id_especialidad, consultorio_direccion, consultorio_ciudad, consultorio_estado, bio } = req.body

    const existing = await getPool().query('SELECT id FROM medicos WHERE email = $1', [email])
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'El email ya está registrado' })
    }

    const password_hash = await bcrypt.hash(password, 10)

    const result = await getPool().query(
      `INSERT INTO medicos (nombre, apellido, email, password_hash, telefono, cedula_profesional, id_especialidad, consultorio_direccion, consultorio_ciudad, consultorio_estado, bio)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id, nombre, apellido, email, telefono, cedula_profesional, id_especialidad, created_at`,
      [nombre, apellido, email, password_hash, telefono, cedula_profesional, id_especialidad, consultorio_direccion, consultorio_ciudad, consultorio_estado, bio]
    )

    const medico = result.rows[0]
    const token = generarToken(medico, 'medico')

    res.status(201).json({ usuario: medico, token })
  } catch (error) {
    console.error('Error al registrar médico:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

// Login (funciona para pacientes y médicos)
const login = async (req, res) => {
  try {
    const { email, password, tipo } = req.body

    if (!tipo || !['paciente', 'medico'].includes(tipo)) {
      return res.status(400).json({ error: 'Tipo de usuario inválido (paciente o medico)' })
    }

    const table = tipo === 'paciente' ? 'pacientes' : 'medicos'
    const result = await getPool().query(`SELECT * FROM ${table} WHERE email = $1`, [email])

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    const usuario = result.rows[0]
    const passwordValida = await bcrypt.compare(password, usuario.password_hash)

    if (!passwordValida) {
      return res.status(401).json({ error: 'Credenciales inválidas' })
    }

    const token = generarToken(usuario, tipo)
    const { password_hash, ...usuarioSinPassword } = usuario

    res.json({ usuario: usuarioSinPassword, token })
  } catch (error) {
    console.error('Error al iniciar sesión:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

// Obtener perfil del usuario autenticado
const obtenerPerfil = async (req, res) => {
  try {
    const { id, tipo } = req.user
    const table = tipo === 'paciente' ? 'pacientes' : 'medicos'

    const result = await getPool().query(
      tipo === 'medico'
        ? `SELECT m.id, m.nombre, m.apellido, m.email, m.telefono, m.cedula_profesional,
                  m.consultorio_direccion, m.consultorio_ciudad, m.consultorio_estado,
                  m.bio, m.foto_url, m.score_confianza, m.activo, e.nombre as especialidad,
                  m.created_at
           FROM medicos m
           LEFT JOIN especialidades e ON m.id_especialidad = e.id
           WHERE m.id = $1`
        : `SELECT id, nombre, apellido, email, telefono, fecha_nacimiento, genero, direccion, created_at
           FROM pacientes WHERE id = $1`,
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    res.json({ usuario: result.rows[0] })
  } catch (error) {
    console.error('Error al obtener perfil:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

// Obtener especialidades
const obtenerEspecialidades = async (req, res) => {
  try {
    const result = await getPool().query('SELECT * FROM especialidades ORDER BY nombre')
    res.json({ especialidades: result.rows })
  } catch (error) {
    console.error('Error al obtener especialidades:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}

module.exports = {
  registrarPaciente,
  registrarMedico,
  login,
  obtenerPerfil,
  obtenerEspecialidades,
}
