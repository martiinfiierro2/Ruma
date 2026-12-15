// MODELOS · reflejan database/migraciones; las tablas las crea la migración, nunca sequelize.sync().
import { DataTypes } from "sequelize";
import { sequelize } from "../base/conexion.js";

const comun = { timestamps: false, underscored: true, freezeTableName: true };
const { INTEGER, UUID, STRING, DATEONLY, DECIMAL, JSONB, DATE, BOOLEAN, SMALLINT, BLOB } = DataTypes;

export const Usuario = sequelize.define("usuarios", {
  id: { type: INTEGER, primaryKey: true, autoIncrement: true },
  nombre: STRING(80),
  email: STRING(254),
  pwd: STRING(72),
  demo: { type: BOOLEAN, defaultValue: false },
  creado: { type: DATE, defaultValue: DataTypes.NOW },
}, comun);

export const Ticket = sequelize.define("tickets", {
  id: { type: UUID, primaryKey: true },
  usuarioId: INTEGER,
  tipo: STRING(20),
  tienda: STRING(120),
  fecha: DATEONLY,
  total: DECIMAL(10, 2),
  codigoBarras: JSONB,
  guardado: { type: DATE, defaultValue: DataTypes.NOW },
}, comun);

export const Articulo = sequelize.define("articulos", {
  id: { type: UUID, primaryKey: true },
  ticketId: UUID,
  posicion: SMALLINT,
  nombre: STRING(160),
  precio: DECIMAL(10, 2),
  destino: STRING(20),
}, comun);

export const Plazo = sequelize.define("plazos", {
  id: { type: UUID, primaryKey: true },
  ticketId: UUID,
  posicion: SMALLINT,
  tipo: STRING(20),
  modo: STRING(10),
  cantidad: SMALLINT,
  unidad: STRING(10),
  fecha: DATEONLY,
  origen: STRING(20),
}, comun);

// Los bytes del archivo no se leen al listar: solo al pedir el documento.
export const Documento = sequelize.define("documentos", {
  ticketId: { type: UUID, primaryKey: true },
  nombre: STRING(160),
  mime: STRING(40),
  tamano: INTEGER,
  datos: BLOB,
}, comun);

export const Deseo = sequelize.define("deseos", {
  id: { type: UUID, primaryKey: true },
  usuarioId: INTEGER,
  url: STRING(2000),
  nombre: STRING(160),
  tienda: STRING(120),
  precio: DECIMAL(10, 2),
  precioObjetivo: DECIMAL(10, 2),
  guardado: { type: DATE, defaultValue: DataTypes.NOW },
}, comun);

export const Captura = sequelize.define("capturas", {
  deseoId: { type: UUID, primaryKey: true },
  nombre: STRING(160),
  mime: STRING(40),
  tamano: INTEGER,
  datos: BLOB,
}, comun);

Ticket.hasMany(Articulo, { foreignKey: "ticketId", as: "articulos" });
Ticket.hasMany(Plazo, { foreignKey: "ticketId", as: "plazos" });
Ticket.hasOne(Documento, { foreignKey: "ticketId", as: "documento" });
Deseo.hasOne(Captura, { foreignKey: "deseoId", as: "captura" });
