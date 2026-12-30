const { Op } = require("sequelize");
const { sendSuccess } = require("../utils/response");
const { ModelStudent } = require("../models");
const { getCache, setCache, deletedCacheByPattern } = require("../utils/cache");

const CACHE_PREFIX = "classes";
const CACHE_TTL = 60; // detik

// Semua validasi input dilakukan di middleware (lihat routes/student.js).
// Controller cukup memakai req.validated dan req.studentData.

const clearClassCache = () => deletedCacheByPattern(`${CACHE_PREFIX}:*`);

const getAll = async (req, res) => {
  const {
    full_name,
    email,
    sort = "full_name",
    order = "asc",
    page = 1,
    per_page = 10,
  } = req.validated.query;

  // Key cache unik per kombinasi query (filter, sort, pagination)
  const cacheKey = `${CACHE_PREFIX}:list:${JSON.stringify({
    full_name,
    email,
    sort,
    order,
    page,
    per_page,
  })}`;

  const cached = await getCache(cacheKey);
  if (cached) {
    res.set("X-Cache", "HIT");
    return sendSuccess(res, cached, "Success get all Class from cache");
  }

  const filter = { is_active: true };

  if (full_name) {
    filter.full_name = { [Op.substring]: full_name };
  }

  if (email) {
    filter.email = { [Op.substring]: email };
  }

  const offset = (page - 1) * per_page;

  const { count, rows } = await ModelStudent.findAndCountAll({
    where: filter,
    order: [[sort, order.toUpperCase()]],
    offset,
    limit: per_page,
  });

  const response = {
    metadata: {
      page,
      per_page,
      total: count,
      total_page: Math.ceil(count / per_page),
    },
    data: rows,
  };
  await setCache(cacheKey, response, CACHE_TTL);
  res.set("X-Cache", "MISS");
  sendSuccess(res, response, "Success get All Class");
};

const getById = (req, res) => {
  sendSuccess(res, req.studentData, "Success get Student");
};

const store = async (req, res) => {
  const { full_name, email, city, phone } = req.validated.body;

  const data = await ModelStudent.create({
    full_name,
    email,
    city,
    phone,
    created_at: new Date(),
    is_active: true,
  });

  await clearClassCache();
  sendSuccess(res, data, "Student has been created", 201);
};

const update = async (req, res) => {
  const { full_name, email, city, phone } = req.validated.body;

  const data = await req.studentData.update({
    full_name,
    email,
    city,
    phone,
  });

  await clearClassCache();
  sendSuccess(res, data, "Updated successfully");
};

const destroy = async (req, res) => {
  const data = await req.studentData.update({ is_active: false });

  await clearClassCache();
  sendSuccess(res, data, "Student has been deleted");
};

module.exports = { getAll, getById, store, update, destroy };
