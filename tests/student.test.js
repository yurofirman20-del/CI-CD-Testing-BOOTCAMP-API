// Test endpoint /api/students TANPA database.
// Method model Sequelize (findOne, findAndCountAll, create) diganti dengan
// versi palsu yang membaca/menulis array di memori.
// Jalankan: npm test

const { test, describe, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { Op } = require("sequelize");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-secret-for-student-endpoint-tests";
const app = require("../app");
const { ModelStudent } = require("../models");
const authToken = jwt.sign({ id: 1, role: "admin" }, process.env.JWT_SECRET);

// ---------- Database palsu ----------

let rows = [];
let lastFindAllArgs = null;

// Bentuk mirip instance Sequelize: punya method update().
const toInstance = (row) => ({
  ...row,
  async update(values) {
    Object.assign(row, values);
    Object.assign(this, values);
    return this;
  },
});

// Cocokkan satu kondisi where: nilai biasa, { [Op.ne] }, atau { [Op.substring] }.
const matches = (actual, cond) => {
  if (cond !== null && typeof cond === "object") {
    if (Op.ne in cond) return String(actual) !== String(cond[Op.ne]);
    if (Op.substring in cond) return String(actual).includes(cond[Op.substring]);
  }
  return String(actual) === String(cond);
};
const filterRows = (where = {}) =>
  rows.filter((r) =>
    Object.entries(where).every(([k, c]) => matches(r[k], c)) &&
    Object.getOwnPropertySymbols(where).length === 0,
  );

const original = {};
before(() => {
  for (const m of ["findOne", "findAndCountAll", "create"]) original[m] = ModelStudent[m];

  ModelStudent.findOne = async ({ where }) => {
    const found = filterRows(where)[0];
    return found ? toInstance(found) : null;
  };
  ModelStudent.findAndCountAll = async (args) => {
    lastFindAllArgs = args;
    const all = filterRows(args.where);
    return {
      count: all.length,
      rows: all.slice(args.offset, args.offset + args.limit).map(toInstance),
    };
  };
  ModelStudent.create = async (values) => {
    const row = { student_id: rows.length + 1, ...values };
    rows.push(row);
    return toInstance(row);
  };
});
after(() => Object.assign(ModelStudent, original));

beforeEach(() => {
  lastFindAllArgs = null;
  rows = [
    { student_id: 1, full_name: "Budi Santoso", email: "budi@mail.com", city: "Jakarta", phone: "0811", is_active: true },
    { student_id: 2, full_name: "Ani Wijaya", email: "ani@mail.com", city: "Bandung", phone: "0812", is_active: true },
    { student_id: 3, full_name: "Citra Dewi", email: "citra@mail.com", city: "Surabaya", phone: "0813", is_active: false },
  ];
});

// ---------- Server & helper request ----------

let server;
let baseUrl;
before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve); // port acak
  });
  baseUrl = `http://localhost:${server.address().port}/api/students`;
});
after(() => server.close());

const request = async (method, path = "", body) => {
  const res = await fetch(baseUrl + path, {
    method,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${authToken}`,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};

const validStudent = {
  full_name: "Dodi Pratama",
  email: "dodi@mail.com",
  city: "Medan",
  phone: "0814",
};

// ---------- Test ----------

describe("GET /api/students", () => {
  test("mengembalikan student aktif dengan metadata pagination", async () => {
    const { status, body } = await request("GET");
    assert.equal(status, 200);
    assert.equal(body.message, "Success get All Students");
    assert.deepEqual(body.data.metadata, { page: 1, per_page: 10, total: 2, total_page: 1 });
    assert.deepEqual(body.data.data.map((s) => s.student_id), [1, 2]);
  });

  test("filter, sort, dan pagination diteruskan ke query", async () => {
    const { status, body } = await request("GET", "?full_name=Budi&sort=email&order=desc&page=2&per_page=5");
    assert.equal(status, 200);
    assert.equal(lastFindAllArgs.where.full_name[Op.substring], "Budi");
    assert.equal(lastFindAllArgs.where.is_active, true);
    assert.deepEqual(lastFindAllArgs.order, [["email", "DESC"]]);
    assert.equal(lastFindAllArgs.offset, 5);
    assert.equal(lastFindAllArgs.limit, 5);
    assert.equal(body.data.metadata.total, 1);
  });

  for (const [query, message] of [
    ["?sort=password", "Sort must be one of: full_name, email, city, created_at"],
    ["?order=random", "Order must be one of: asc, desc"],
    ["?page=0", "Page must be a positive integer"],
    ["?per_page=abc", "Per Page must be a positive integer"],
    ["?per_page=1000", "Per Page must not be greater than 100"],
  ]) {
    test(`400 untuk query tidak valid ${query}`, async () => {
      const { status, body } = await request("GET", query);
      assert.equal(status, 400);
      assert.equal(body.message, message);
      assert.equal(lastFindAllArgs, null, "query DB tidak boleh jalan");
    });
  }
});

describe("GET /api/students/:id", () => {
  test("200 untuk student aktif", async () => {
    const { status, body } = await request("GET", "/1");
    assert.equal(status, 200);
    assert.equal(body.data.email, "budi@mail.com");
  });

  test("404 untuk student yang sudah dihapus (is_active false)", async () => {
    const { status, body } = await request("GET", "/3");
    assert.equal(status, 404);
    assert.equal(body.message, "Id student not found");
  });

  test("404 untuk id yang tidak ada", async () => {
    const { status } = await request("GET", "/99");
    assert.equal(status, 404);
  });

  test("400 untuk id bukan angka", async () => {
    const { status, body } = await request("GET", "/abc");
    assert.equal(status, 400);
    assert.equal(body.message, "Student ID must be a positive integer");
  });
});

describe("POST /api/students", () => {
  test("201 dan data tersimpan dengan created_at dari server", async () => {
    const { status, body } = await request("POST", "", validStudent);
    assert.equal(status, 201);
    assert.equal(body.message, "Student has been created");
    assert.equal(body.data.email, "dodi@mail.com");
    assert.equal(body.data.is_active, true);
    assert.ok(!Number.isNaN(Date.parse(body.data.created_at)));
    assert.equal(rows.length, 4);
  });

  test("field di-trim dan field tak dikenal diabaikan", async () => {
    const { body } = await request("POST", "", {
      ...validStudent,
      full_name: "  Dodi  ",
      is_active: false,
      student_id: 999,
    });
    assert.equal(body.data.full_name, "Dodi");
    assert.equal(body.data.is_active, true);
    assert.equal(body.data.student_id, 4);
  });

  test("400 berisi semua field wajib yang kosong", async () => {
    const { status, body } = await request("POST", "", {});
    assert.equal(status, 400);
    assert.deepEqual(body.data.map((e) => e.field), ["full_name", "email", "city", "phone"]);
    assert.equal(rows.length, 3);
  });

  test("400 untuk format email salah", async () => {
    const { status, body } = await request("POST", "", { ...validStudent, email: "dodi" });
    assert.equal(status, 400);
    assert.equal(body.message, "Email must be a valid email");
  });

  test("400 untuk email yang sudah dipakai", async () => {
    const { status, body } = await request("POST", "", { ...validStudent, email: "budi@mail.com" });
    assert.equal(status, 400);
    assert.equal(body.message, "Email already exists");
    assert.equal(rows.length, 3);
  });

  test("400 untuk email student yang sudah dihapus (tetap dianggap terpakai)", async () => {
    const { status } = await request("POST", "", { ...validStudent, email: "citra@mail.com" });
    assert.equal(status, 400);
  });

  test("400 untuk JSON rusak", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: '{"full_name":',
    });
    assert.equal(res.status, 400);
    assert.equal((await res.json()).message, "Invalid JSON body");
  });
});

describe("PUT /api/students/:id", () => {
  test("200 dan data berubah", async () => {
    const { status, body } = await request("PUT", "/2", { ...validStudent, email: "ani.baru@mail.com" });
    assert.equal(status, 200);
    assert.equal(body.message, "Updated successfully");
    assert.equal(rows[1].email, "ani.baru@mail.com");
    assert.equal(rows[1].full_name, "Dodi Pratama");
  });

  test("boleh memakai email miliknya sendiri", async () => {
    const { status } = await request("PUT", "/1", { ...validStudent, email: "budi@mail.com" });
    assert.equal(status, 200);
  });

  test("400 kalau email milik student lain", async () => {
    const { status, body } = await request("PUT", "/2", { ...validStudent, email: "budi@mail.com" });
    assert.equal(status, 400);
    assert.equal(body.message, "Email already exists");
    assert.equal(rows[1].email, "ani@mail.com");
  });

  test("404 untuk student yang tidak ada", async () => {
    const { status } = await request("PUT", "/99", validStudent);
    assert.equal(status, 404);
  });
});

describe("DELETE /api/students/:id", () => {
  test("soft delete: is_active jadi false, data tidak hilang", async () => {
    const { status, body } = await request("DELETE", "/1");
    assert.equal(status, 200);
    assert.equal(body.message, "Student has been deleted");
    assert.equal(rows[0].is_active, false);
    assert.equal(rows.length, 3);

    const after = await request("GET", "/1");
    assert.equal(after.status, 404);
  });

  test("404 kalau dihapus dua kali", async () => {
    await request("DELETE", "/1");
    const { status } = await request("DELETE", "/1");
    assert.equal(status, 404);
  });
});

describe("Error database", () => {
  test("500 dengan format JSON tanpa membocorkan detail error", async () => {
    const realFind = ModelStudent.findAndCountAll;
    ModelStudent.findAndCountAll = async () => {
      throw new Error("connect ECONNREFUSED secret-host");
    };
    const originalError = console.error;
    console.error = () => {}; // bungkam log error yang memang diharapkan
    try {
      const { status, body } = await request("GET");
      assert.equal(status, 500);
      assert.deepEqual(body, { code: 500, message: "Internal server error", data: [] });
    } finally {
      ModelStudent.findAndCountAll = realFind;
      console.error = originalError;
    }
  });
});
