CREATE TABLE progresos (
  usuario_id INT UNSIGNED PRIMARY KEY,
  datos JSON NOT NULL,
  ajustes JSON NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE boletos (
  id CHAR(32) PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  categoria VARCHAR(10) NOT NULL,
  reto_fecha DATE NULL,
  semilla INT UNSIGNED NOT NULL,
  creado_en DATETIME(3) NOT NULL,
  iniciado_en DATETIME(3) NULL,
  usado_en DATETIME(3) NULL,
  KEY idx_boletos_reto (usuario_id, reto_fecha),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE puntuaciones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  categoria VARCHAR(10) NOT NULL,
  reto_fecha DATE NULL,
  semilla INT UNSIGNED NOT NULL,
  puntos INT UNSIGNED NOT NULL,
  lineas INT UNSIGNED NOT NULL,
  piezas INT UNSIGNED NOT NULL,
  tiempo_ms INT UNSIGNED NOT NULL,
  nivel INT UNSIGNED NOT NULL,
  ganada TINYINT(1) NOT NULL,
  oculta TINYINT(1) NOT NULL DEFAULT 0,
  repeticion MEDIUMTEXT NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_puntuaciones (categoria, reto_fecha, oculta),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);
