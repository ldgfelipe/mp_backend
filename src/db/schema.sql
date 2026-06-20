-- MediProtect - Esquema de Base de Datos

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DROP TABLE IF EXISTS notificaciones CASCADE;
DROP TABLE IF EXISTS discrepancias CASCADE;
DROP TABLE IF EXISTS comisiones CASCADE;
DROP TABLE IF EXISTS cortes CASCADE;
DROP TABLE IF EXISTS gamificacion_pacientes CASCADE;
DROP TABLE IF EXISTS historial_puntos CASCADE;
DROP TABLE IF EXISTS disponibilidad_medico CASCADE;
DROP TABLE IF EXISTS citas CASCADE;
DROP TABLE IF EXISTS usuarios_sistema CASCADE;
DROP TABLE IF EXISTS medicos CASCADE;
DROP TABLE IF EXISTS pacientes CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
DROP TABLE IF EXISTS especialidades CASCADE;
DROP TABLE IF EXISTS disponibilidad CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- Tabla de especialidades médicas (catálogo)
CREATE TABLE especialidades (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de pacientes
CREATE TABLE pacientes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  telefono VARCHAR(20),
  fecha_nacimiento DATE,
  genero VARCHAR(20),
  direccion TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de médicos
CREATE TABLE medicos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  telefono VARCHAR(20),
  cedula_profesional VARCHAR(50),
  id_especialidad INTEGER REFERENCES especialidades(id),
  consultorio_direccion TEXT,
  consultorio_ciudad VARCHAR(100),
  consultorio_estado VARCHAR(100),
  bio TEXT,
  foto_url TEXT,
  score_confianza DECIMAL(3,2) DEFAULT 5.00,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Disponibilidad del médico
CREATE TABLE disponibilidad_medico (
  id SERIAL PRIMARY KEY,
  id_medico UUID NOT NULL REFERENCES medicos(id) ON DELETE CASCADE,
  dia_semana SMALLINT NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  activo BOOLEAN DEFAULT true,
  UNIQUE(id_medico, dia_semana, hora_inicio, hora_fin)
);

-- Citas
CREATE TABLE citas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  id_paciente UUID NOT NULL REFERENCES pacientes(id),
  id_medico UUID NOT NULL REFERENCES medicos(id),
  fecha_hora TIMESTAMP NOT NULL,
  estado VARCHAR(30) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'reagendada', 'cancelada', 'asistida', 'no_asistida')),
  notas_paciente TEXT,
  notas_medico TEXT,
  resultado_triangulacion VARCHAR(30) CHECK (resultado_triangulacion IN ('pendiente', 'coincide_asistio', 'coincide_no_asistio', 'discrepancia')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Historial de notificaciones WhatsApp
CREATE TABLE notificaciones (
  id SERIAL PRIMARY KEY,
  id_cita UUID NOT NULL REFERENCES citas(id),
  destinatario VARCHAR(30) NOT NULL CHECK (destinatario IN ('paciente', 'medico')),
  tipo VARCHAR(50) NOT NULL,
  contenido TEXT,
  estado_envio VARCHAR(30) DEFAULT 'pendiente' CHECK (estado_envio IN ('pendiente', 'enviado', 'entregado', 'leido', 'fallido')),
  respondido BOOLEAN DEFAULT false,
  respuesta TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Discrepancias (auditoría de triangulación)
CREATE TABLE discrepancias (
  id SERIAL PRIMARY KEY,
  id_cita UUID NOT NULL REFERENCES citas(id),
  respuesta_paciente BOOLEAN,
  respuesta_medico BOOLEAN,
  resuelto_por UUID REFERENCES pacientes(id),
  estado VARCHAR(30) DEFAULT 'abierta' CHECK (estado IN ('abierta', 'resuelta', 'invalida')),
  resolucion TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Comisiones por consulta
CREATE TABLE comisiones (
  id SERIAL PRIMARY KEY,
  id_cita UUID NOT NULL REFERENCES citas(id),
  id_medico UUID NOT NULL REFERENCES medicos(id),
  monto_consulta DECIMAL(10,2) NOT NULL,
  porcentaje_comision DECIMAL(5,2) NOT NULL,
  monto_comision DECIMAL(10,2) NOT NULL,
  cobrada BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Cortes / liquidaciones al médico
CREATE TABLE cortes (
  id SERIAL PRIMARY KEY,
  id_medico UUID NOT NULL REFERENCES medicos(id),
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  total_consultas INTEGER NOT NULL,
  total_comisiones DECIMAL(10,2) NOT NULL,
  pagado BOOLEAN DEFAULT false,
  fecha_pago DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Gamificación: puntaje del paciente
CREATE TABLE gamificacion_pacientes (
  id SERIAL PRIMARY KEY,
  id_paciente UUID NOT NULL REFERENCES pacientes(id),
  puntos INTEGER DEFAULT 0,
  nivel VARCHAR(30) DEFAULT 'basico' CHECK (nivel IN ('basico', 'plus', 'premium')),
  racha_respuestas INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Historial de puntos ganados/canjeados
CREATE TABLE historial_puntos (
  id SERIAL PRIMARY KEY,
  id_paciente UUID NOT NULL REFERENCES pacientes(id),
  puntos INTEGER NOT NULL,
  motivo VARCHAR(100) NOT NULL,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('ganado', 'canjeado')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Roles y permisos del sistema
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(50) UNIQUE NOT NULL,
  descripcion TEXT
);

CREATE TABLE usuarios_sistema (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  id_rol INTEGER REFERENCES roles(id),
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_citas_paciente ON citas(id_paciente);
CREATE INDEX idx_citas_medico ON citas(id_medico);
CREATE INDEX idx_citas_fecha ON citas(fecha_hora);
CREATE INDEX idx_citas_estado ON citas(estado);
CREATE INDEX idx_notificaciones_cita ON notificaciones(id_cita);
CREATE INDEX idx_disponibilidad_medico ON disponibilidad_medico(id_medico);
CREATE INDEX idx_comisiones_medico ON comisiones(id_medico);
CREATE INDEX idx_cortes_medico ON cortes(id_medico);
