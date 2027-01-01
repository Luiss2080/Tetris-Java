ALTER TABLE usuarios ADD COLUMN bloqueado TINYINT(1) NOT NULL DEFAULT 0;

ALTER TABLE puntuaciones ADD COLUMN motivo VARCHAR(200) NULL;

CREATE TABLE auditoria (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NULL,
  usuario_nombre VARCHAR(24) NOT NULL,
  accion VARCHAR(20) NOT NULL,
  entidad VARCHAR(20) NOT NULL,
  referencia VARCHAR(40) NOT NULL,
  detalle VARCHAR(300) NOT NULL,
  creado_en DATETIME(3) NOT NULL,
  KEY idx_auditoria (creado_en),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE TABLE ajustes_sitio (
  clave VARCHAR(30) PRIMARY KEY,
  valor VARCHAR(255) NOT NULL
);

CREATE TABLE retos (
  fecha DATE PRIMARY KEY,
  titulo VARCHAR(60) NOT NULL,
  nota VARCHAR(200) NOT NULL DEFAULT '',
  activo TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE logros (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(40) NOT NULL UNIQUE,
  detalle VARCHAR(120) NOT NULL,
  metrica VARCHAR(30) NOT NULL,
  meta INT UNSIGNED NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE permisos (
  rol VARCHAR(15) NOT NULL,
  permiso VARCHAR(30) NOT NULL,
  PRIMARY KEY (rol, permiso)
);

INSERT INTO permisos (rol, permiso) VALUES
  ('moderador', 'jugadores.ver'),
  ('moderador', 'marcas.ver'),
  ('moderador', 'marcas.moderar'),
  ('moderador', 'reto.ver'),
  ('moderador', 'logros.ver');
