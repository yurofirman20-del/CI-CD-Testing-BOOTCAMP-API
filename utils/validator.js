// Utils validasi: fungsi murni (tanpa req/res) supaya bisa dipakai di mana saja
// dan gampang dites. Middleware `validate` memakai fungsi-fungsi ini.

const isEmpty = (value) =>
  value === undefined || value === null || String(value).trim() === "";

const { Op } = require("sequelize");

// Setiap rule menerima (value, label, context) dan mengembalikan pesan error
// atau null (boleh juga Promise, untuk rule yang cek ke database).
// Rule hanya dijalankan kalau value tidak kosong (kecuali `required`).
// `context` berisi { req } saat dipanggil dari middleware validateRequest.
const rules = {
  required: (value, label) => (isEmpty(value) ? `${label} is required` : null),

  string: (value, label) =>
    typeof value !== "string" ? `${label} must be a string` : null,

  number: (value, label) =>
    Number.isNaN(Number(value)) ? `${label} must be a number` : null,

  integer: (value, label) =>
    !Number.isInteger(Number(value)) ? `${label} must be an integer` : null,

  positiveInteger: (value, label) => {
    const n = Number(value);
    return !Number.isInteger(n) || n <= 0
      ? `${label} must be a positive integer`
      : null;
  },

  nonNegativeInteger: (value, label) => {
    const n = Number(value);
    return !Number.isInteger(n) || n < 0
      ? `${label} must be a non-negative integer`
      : null;
  },

  date: (value, label) =>
    Number.isNaN(Date.parse(value)) ? `${label} must be a valid date` : null,

  boolean: (value, label) =>
    ![true, false, "true", "false", 1, 0, "1", "0"].includes(value)
      ? `${label} must be a boolean`
      : null,

  maxLength: (max) => (value, label) =>
    String(value).length > max
      ? `${label} must be at most ${max} characters`
      : null,

  minLength: (min) => (value, label) =>
    String(value).length < min
      ? `${label} must be at least ${min} characters`
      : null,

  // Nilai harus salah satu dari daftar, mis. rules.oneOf(["asc", "desc"])
  oneOf: (allowed) => (value, label) =>
    !allowed.includes(value)
      ? `${label} must be one of: ${allowed.join(", ")}`
      : null,

  // Nilai angka maksimal, mis. rules.max(100)
  max: (limit) => (value, label) =>
    Number(value) > limit ? `${label} must not be greater than ${limit}` : null,

  email: (value, label) =>
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())
      ? `${label} must be a valid email`
      : null,

  /**
   * Nilai belum dipakai di tabel (cek ke database).
   *
   *   rules.unique(ModelStudent, "email")
   *   // saat update, abaikan data milik dirinya sendiri:
   *   rules.unique(ModelStudent, "email", {
   *     ignore: { column: "student_id", param: "id" }, // pakai req.params.id
   *   })
   */
  unique:
    (Model, column, { ignore } = {}) =>
    async (value, label, { req } = {}) => {
      const where = {
        [column]: typeof value === "string" ? value.trim() : value,
      };

      const ignoreValue = ignore && req?.params?.[ignore.param];
      if (ignoreValue !== undefined && ignoreValue !== null) {
        where[ignore.column] = { [Op.ne]: ignoreValue };
      }

      const exists = await Model.findOne({ where, attributes: [column] });
      return exists ? `${label} already exists` : null;
    },
};

// Ubah nilai mentah (mis. string dari query/params) ke tipe yang sesuai.
const casters = {
  number: Number,
  integer: Number,
  positiveInteger: Number,
  nonNegativeInteger: Number,
  boolean: (v) => v === true || v === "true" || v === 1 || v === "1",
  string: (v) => v.trim(),
};

/**
 * Validasi objek `data` berdasarkan `schema`.
 *
 * schema = {
 *   price: { label: "Price", rules: ["required", "nonNegativeInteger"] },
 *   name:  { label: "Name",  rules: ["required", "string", rules.maxLength(100)] },
 *   email: { label: "Email", rules: ["required", "email", rules.unique(Model, "email")] },
 * }
 *
 * @param {object} context  diteruskan ke setiap rule (mis. { req } untuk rule unique)
 * @returns {Promise<{ errors: {field: string, message: string}[], values: object }>}
 *   errors kosong berarti valid; values berisi field di schema yang sudah di-cast.
 */
const validate = async (data = {}, schema = {}, context = {}) => {
  const errors = [];
  const values = {};

  for (const [
    field,
    { label = field, rules: fieldRules = [] },
  ] of Object.entries(schema)) {
    const value = data[field];
    const isRequired = fieldRules.includes("required");

    // Field opsional yang kosong dilewati.
    if (isEmpty(value) && !isRequired) continue;

    let castTo = null;
    for (const rule of fieldRules) {
      const fn = typeof rule === "function" ? rule : rules[rule];
      if (!fn) throw new Error(`Unknown validation rule: ${rule}`);

      // Rule dijalankan berurutan; rule DB (unique) sebaiknya ditaruh paling akhir
      // supaya query hanya jalan kalau format nilainya sudah benar.
      const message = await fn(value, label, context);
      if (message) {
        errors.push({ field, message });
        break; // satu error per field sudah cukup
      }
      if (typeof rule === "string" && casters[rule]) castTo = casters[rule];
    }

    if (!errors.some((e) => e.field === field)) {
      values[field] = castTo ? castTo(value) : value;
    }
  }

  return { errors, values };
};

module.exports = { validate, rules, isEmpty };