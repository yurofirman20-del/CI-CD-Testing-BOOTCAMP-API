const { Op } = require("sequelize");
const { sendSuccess } = require("../utils/response");
const { ModelClass, ModelMentor } = require("../models");
const { getCache, setCache, deletedCacheByPattern } = require("../utils/cache");

const CACHE_PREFIX = "classes";
const CACHE_TTL = 60; // detik

// Hapus semua cache list class setiap ada data yang berubah
const clearClassCache = () => deletedCacheByPattern(`${CACHE_PREFIX}:*`);

// Semua validasi input dilakukan di middleware (lihat routes/class.js).
// Controller cukup memakai req.validated dan req.classData.

const getAll = async (req, res) => {
  const {
    category,
    min_price,
    max_price,
    sort = "start_date",
    order = "asc",
    page = 1,
    per_page = 1,
  } = req.validated.query;

  // console.log(req.validated.query, "ini check");

  // Key cache unik per kombinasi query (filter, sort, pagination)
  const cacheKey = `${CACHE_PREFIX}:list:${JSON.stringify({
    category,
    min_price,
    max_price,
    sort,
    order,
    page,
    per_page,
  })}`;

  const cached = await getCache(cacheKey);
  console.log(cacheKey, "test");
  if (cached) {
    res.set("X-Cache", "HIT");
    return sendSuccess(res, cached, "Success get all Class from cache");
  }

  const filter = { is_active: true };

  if (category) {
    filter.category = category;
  }

  if (min_price !== undefined || max_price !== undefined) {
    filter.price = {};
    if (min_price !== undefined) filter.price[Op.gte] = min_price;
    if (max_price !== undefined) filter.price[Op.lte] = max_price;
  }

  const offset = (page - 1) * per_page;

  const { count, rows } = await ModelClass.findAndCountAll({
    where: filter,
    include: [
      {
        model: ModelMentor,
        as: "mentors",
        attributes: ["mentor_id", "full_name"],
      },
    ],
    order: [[sort, order.toUpperCase()]],
    offset,
    limit: per_page,
  });

  const response = {
    metadata: {
      page: page,
      per_page: per_page,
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
  sendSuccess(res, req.classData, "Success get Class");
};

const store = async (req, res) => {
  const { class_name, category, price, start_date, mentor_id } =
    req.validated.body;

  const data = await ModelClass.create({
    class_name,
    category,
    price,
    start_date,
    mentor_id,
    is_active: true,
  });

  await clearClassCache();
  sendSuccess(res, data, "Class has been created", 201);
};

const update = async (req, res) => {
  const { class_name, category, price, start_date, mentor_id } =
    req.validated.body;

  const data = await req.classData.update({
    class_name,
    category,
    price,
    start_date,
    mentor_id,
  });

  await data.reload();

  await clearClassCache();
  sendSuccess(res, data, "Updated successfully");
};

const destroy = async (req, res) => {
  const data = await req.classData.update({ is_active: false });

  sendSuccess(res, data, "Class has been deleted");
};

module.exports = { getAll, getById, store, update, destroy };
