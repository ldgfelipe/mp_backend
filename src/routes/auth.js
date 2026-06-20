const { Router } = require('express')
const { body } = require('express-validator')
const { validate } = require('../middleware/validate')
const { authenticate } = require('../middleware/auth')
const authController = require('../controllers/authController')

const router = Router()

const registroPacienteValidation = [
  body('nombre').trim().notEmpty().withMessage('El nombre es requerido'),
  body('apellido').trim().notEmpty().withMessage('El apellido es requerido'),
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('telefono').optional().trim(),
  body('fecha_nacimiento').optional().isDate(),
  body('genero').optional().trim(),
  body('direccion').optional().trim(),
]

const registroMedicoValidation = [
  body('nombre').trim().notEmpty().withMessage('El nombre es requerido'),
  body('apellido').trim().notEmpty().withMessage('El apellido es requerido'),
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('telefono').optional().trim(),
  body('cedula_profesional').optional().trim(),
  body('id_especialidad').optional().isInt().withMessage('Especialidad inválida'),
  body('consultorio_direccion').optional().trim(),
  body('consultorio_ciudad').optional().trim(),
  body('consultorio_estado').optional().trim(),
  body('bio').optional().trim(),
]

const loginValidation = [
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').notEmpty().withMessage('La contraseña es requerida'),
  body('tipo').isIn(['paciente', 'medico']).withMessage('Tipo debe ser paciente o medico'),
]

router.post('/registro/paciente', registroPacienteValidation, validate, authController.registrarPaciente)
router.post('/registro/medico', registroMedicoValidation, validate, authController.registrarMedico)
router.post('/login', loginValidation, validate, authController.login)
router.get('/perfil', authenticate, authController.obtenerPerfil)
router.get('/especialidades', authController.obtenerEspecialidades)

module.exports = router
