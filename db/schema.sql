-- =====================================================================
-- El Snack de Doña Chuy — Esquema PostgreSQL (Neon / Supabase / Vercel Postgres)
-- Pégalo completo en el "SQL Editor" de tu base de datos y ejecútalo UNA vez.
-- =====================================================================

CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  rol TEXT NOT NULL DEFAULT 'mesero' CHECK (rol IN ('admin','mesero','cajero')),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Usuario inicial -> usuario: admin / contraseña: DonaChuy2026
-- (cámbiala al entrar, en Panel > Mi cuenta)
INSERT INTO usuarios (nombre, usuario, password, rol) VALUES
('Administrador', 'admin', '$2b$12$u342dSQqWTOlKoYdBfWmv.x3rIx1HmJ/owsLW3XnCLAX0oI2OaRHW', 'admin');

CREATE TABLE categorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  seccion TEXT NOT NULL CHECK (seccion IN ('Desayunos','Comidas','Bebidas','Snacks')),
  orden INT NOT NULL DEFAULT 0
);

CREATE TABLE productos (
  id SERIAL PRIMARY KEY,
  categoria_id INT NOT NULL REFERENCES categorias(id),
  nombre VARCHAR(150) NOT NULL,
  descripcion VARCHAR(255),
  precio NUMERIC(8,2) NOT NULL CHECK (precio >= 0),
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE mesas (
  id SERIAL PRIMARY KEY,
  numero VARCHAR(20) NOT NULL,
  estado TEXT NOT NULL DEFAULT 'libre' CHECK (estado IN ('libre','ocupada')),
  capacidad INT NOT NULL DEFAULT 4
);

CREATE TABLE pedidos (
  id SERIAL PRIMARY KEY,
  mesa_id INT NOT NULL REFERENCES mesas(id),
  usuario_id INT REFERENCES usuarios(id),
  estado TEXT NOT NULL DEFAULT 'abierto' CHECK (estado IN ('abierto','pagado','cancelado')),
  metodo_pago TEXT CHECK (metodo_pago IN ('efectivo','tarjeta','transferencia')),
  total NUMERIC(10,2) NOT NULL DEFAULT 0,
  notas VARCHAR(255),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  cerrado_en TIMESTAMPTZ
);
-- Una sola cuenta abierta por mesa
CREATE UNIQUE INDEX pedidos_una_abierta_por_mesa ON pedidos (mesa_id) WHERE estado = 'abierto';
CREATE INDEX pedidos_estado_idx ON pedidos (estado, cerrado_en);

CREATE TABLE pedido_items (
  id SERIAL PRIMARY KEY,
  pedido_id INT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id INT NOT NULL REFERENCES productos(id),
  cantidad INT NOT NULL DEFAULT 1 CHECK (cantidad > 0),
  precio_unitario NUMERIC(8,2) NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL,
  notas VARCHAR(255),
  UNIQUE (pedido_id, producto_id)
);

CREATE TABLE info_restaurante (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  nombre VARCHAR(150) NOT NULL DEFAULT 'El Snack de Doña Chuy',
  telefono VARCHAR(30) DEFAULT '452-480-44-69',
  direccion VARCHAR(255),
  horario_semana VARCHAR(100) DEFAULT 'Mar-Vier 9:00am - 8:00pm',
  horario_finde VARCHAR(100) DEFAULT 'Sáb y Dom - 9:00am - Indefinido',
  facebook VARCHAR(255),
  instagram VARCHAR(255),
  mensaje_bienvenida TEXT
);
INSERT INTO info_restaurante (id, mensaje_bienvenida) VALUES
(1, 'Sabor casero, buen ambiente y los mejores desayunos y snacks de Uruapan.');

-- ---------------------- MENÚ ----------------------
INSERT INTO categorias (nombre, seccion, orden) VALUES
('Tortas y Sándwich','Desayunos',1),
('Omelette','Desayunos',2),
('Antojitos','Desayunos',3),
('Chilaquiles','Desayunos',4),
('Croissant','Desayunos',5),
('Hot-Cakes y Waffles','Desayunos',6),
('Combos','Desayunos',7),
('Guisados','Comidas',1),
('Especial del día','Comidas',2),
('Fin de semana','Comidas',3),
('Calientes','Bebidas',1),
('Frias','Bebidas',2),
('Con alcohol','Bebidas',3),
('Crepas','Snacks',1),
('Frapuchinos','Snacks',2);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(1,'Torta/Sándwich 1 ingrediente','Elige: Pierna, Jamón, Adobera, Queso de puerco, Salchicha',65),
(1,'Torta/Sándwich 2 ingredientes','Combina dos ingredientes a elegir',75),
(1,'Torta/Sándwich de Pierna','Ingrediente extra',70),
(1,'Torta/Sándwich Milanesa',NULL,80),
(1,'Quesadilla (1 pza)',NULL,35),
(1,'Quesadilla con guisado',NULL,50),
(1,'Sincronizada',NULL,45),
(1,'Sincronizada con carne',NULL,60),
(1,'Burrito',NULL,45),
(1,'Burrito con carne',NULL,60),
(1,'Molletes',NULL,65),
(1,'Molletes con carne',NULL,80),
(1,'Ensalada de atún','Jícama, pepino, zanahoria y atún. Incluye 1 paq. de galletas',85);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(2,'Omelette','Incluye frijoles y ensalada. Opciones: a la mexicana, jamón, calabacitas, salchicha, espinacas, champiñones',115);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(4,'Chilaquiles sencillos','Rojos / Verdes / Divorciados',85),
(4,'Chilaquiles con huevo','Rojos / Verdes / Divorciados',105),
(4,'Chilaquiles con proteína','Arrachera o Pollo',120);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(5,'Croissant Jamón y queso',NULL,85),
(5,'Croissant Huevos estrellados',NULL,95),
(5,'Croissant Arrachera o pollo gratinados',NULL,110),
(5,'Croissant Especial de la casa','Pierna con adóbera. Lleva lechuga, germinado, aguacate y jitomate',100);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(6,'Hot-Cakes sencillos',NULL,55),
(6,'Hot-Cakes con frutos rojos','Incluyen 2 toppings a elegir',80),
(6,'Pan francés','Incluye frutos rojos y 2 toppings a elegir',80);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(7,'Ensalada de frutas','Fruta con yogurt, granola y miel',55),
(7,'Avo toast - Aguacate y huevo estrellado',NULL,80),
(7,'Avo toast - Aguacate y pierna de la casa',NULL,90),
(7,'Avo toast - Aguacate y pechuga a la plancha',NULL,90),
(7,'Acaí bowl','Acompañado con granola, plátano, fresas, frutos rojos y miel',85),
(7,'Combo extra (+ café y jugo chico)','Súmalo a cualquier platillo',50);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(8,'Taco de guisado','Aporreadillo, Chicharrón o Carne de puerco',30),
(8,'Plato de guisado','Aporreadillo, Chicharrón o Carne de puerco. Incluye frijoles, ensalada y tortillas',110);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(9,'Morisqueta sencilla',NULL,40),
(9,'Morisqueta con carne de puerco','Incluye ensalada, frijoles y tortillas',75),
(9,'Milanesa Pollo/Res','Incluye ensalada, frijoles y tortillas',115);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(10,'Tacos jalisquillos','Disponibilidad varía, preguntar',0),
(10,'Tacos de cochinita','Disponibilidad varía, preguntar',0),
(10,'Menudo','Disponibilidad varía, preguntar',0),
(10,'Ceviche de camarón','Disponibilidad varía, preguntar',0),
(10,'Tiritas de pescado','Disponibilidad varía, preguntar',0),
(10,'Tacos y tortas ahogadas','Disponibilidad varía, preguntar',0);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(11,'Café de la lucha',NULL,40),
(11,'Capuchino',NULL,50),
(11,'Chocolate',NULL,40),
(11,'Té',NULL,30);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(12,'Electrolit',NULL,38),
(12,'Gatorade chico',NULL,35),
(12,'Gatorade grande',NULL,45),
(12,'Refresco',NULL,30),
(12,'Jugo Jumex',NULL,15),
(12,'Arizona',NULL,30),
(12,'Agua natural 1L',NULL,25),
(12,'Rusa chica',NULL,35),
(12,'Rusa grande',NULL,70),
(12,'Boost preparado',NULL,45),
(12,'Boost c/gomitas',NULL,60),
(12,'Agua fresca',NULL,25);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(13,'Caguama',NULL,90),
(13,'Cerveza Ultra',NULL,50),
(13,'Cerveza Corona',NULL,45),
(13,'Michelada chica',NULL,70),
(13,'Michelada grande',NULL,100);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(14,'Crepa 1 ingrediente','Nutella, Cajeta, Mermelada, Lechera, Queso crema, Jamón, Fresa, Plátano o Arándanos',60),
(14,'Crepa 2 ingredientes','Combina dos ingredientes a elegir',70);

INSERT INTO productos (categoria_id, nombre, descripcion, precio) VALUES
(15,'Frapuchino de Café - Chico',NULL,55),
(15,'Frapuchino de Café - Grande',NULL,70),
(15,'Frapuchino Oreo - Chico',NULL,70),
(15,'Frapuchino Oreo - Grande',NULL,85),
(15,'Frapuchino Caramelo - Chico',NULL,70),
(15,'Frapuchino Caramelo - Grande',NULL,85);

-- ---------------------- MESAS ----------------------
INSERT INTO mesas (numero, capacidad) VALUES
('1',4),('2',4),('3',2),('4',2),('5',6),('6',4),('7',4),('8',6),
('Para llevar 1',1),('Para llevar 2',1);
