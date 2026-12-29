const { rules } = require("../../utils/validator");
const { sendError } = require("../../utils/response");
const { ModelStudent } = require("../../models");

// ---- Schema ----

const studentIdParam = {
  id: { label: "Student ID", rules: ["required", "positiveInteger"] },
};

// Kolom yang boleh dipakai untuk sorting (whitelist, supaya kolom sembarang
// dari client tidak bikin query error).
const SORTABLE_COLUMNS = ["full_name", "email", "city", "created_at"];

const studentQuery = {
  full_name: { label: "Full Name", rules: ["string"] },
  email: { label: "Email", rules: ["string"] },
  sort: { label: "Sort", rules: ["string", rules.oneOf(SORTABLE_COLUMNS)] },
  order: { label: "Order", rules: ["string", rules.oneOf(["asc", "desc"])] },
  page: { label: "Page", rules: ["positiveInteger"] },
  per_page: { label: "Per Page", rules: ["positiveInteger", rules.max(100)] },
};

// created_at tidak diterima dari client; diisi server saat create.
const studentBody = {
  full_name: {
    label: "Full Name",
    rules: ["required", "string", rules.maxLength(100)],
  },
  email: {
    label: "Email",
    rules: [
      "required",
      "string",
      "email",
      rules.maxLength(100),
      // dicek paling akhir; saat update (PUT /:id) email milik student itu sendiri diabaikan
      rules.unique(ModelStudent, "email", {
        ignore: { column: "student_id", param: "id" },
      }),
    ],
  },
  city: { label: "City", rules: ["required", "string", rules.maxLength(50)] },
  phone: { label: "Phone", rules: ["required", "string", rules.maxLength(20)] },
};

// ---- Middleware yang butuh database ----

// Cek student ada (dan masih aktif), lalu simpan di req.studentData.
const checkStudentExists = async (req, res, next) => {
  const { id } = req.validated.params;
  const data = await ModelStudent.findOne({
    where: { student_id: id, is_active: true },
  });
  if (!data) {
    return sendError(res, 404, "Id student not found");
  }
  req.studentData = data;
  next();
};

module.exports = {
  studentIdParam,
  studentQuery,
  studentBody,
  checkStudentExists,
};
