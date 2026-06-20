-- Datos iniciales para MediProtect

-- Roles del sistema
INSERT INTO roles (nombre, descripcion) VALUES
  ('admin', 'Administrador total del sistema'),
  ('operador', 'Operador de atención al cliente'),
  ('soporte', 'Soporte técnico');

-- Especialidades médicas
INSERT INTO especialidades (nombre, descripcion) VALUES
  ('Medicina General', 'Atención médica primaria'),
  ('Pediatría', 'Atención médica para niños'),
  ('Ginecología', 'Salud femenina y reproductiva'),
  ('Cardiología', 'Salud del corazón y sistema circulatorio'),
  ('Dermatología', 'Salud de la piel'),
  ('Ortopedia', 'Salud del sistema musculoesquelético'),
  ('Oftalmología', 'Salud visual'),
  ('Psicología', 'Salud mental'),
  ('Nutrición', 'Nutrición y dietética'),
  ('Odontología', 'Salud dental'),
  ('Medicina Interna', 'Atención integral del adulto'),
  ('Neurología', 'Sistema nervioso'),
  ('Urología', 'Sistema urinario masculino y femenino'),
  ('Traumatología', 'Lesiones y accidentes'),
  ('Neumología', 'Sistema respiratorio');
