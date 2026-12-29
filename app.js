const express = require("express");

// routing
const classRoutes = require("./routes/class");
const studentsRoutes = require("./routes/students");
const authRoutes = require("./routes/auth");

const { checkConnectionDB } = require("./config/database");
const { connectRedis } = require("./config/redis");
const { checkEnv } = require("./config/env");

const app = express();
const PORT = 3000;

app.use(express.json());

app.use("/api/classes", classRoutes);
app.use("/api/students", studentsRoutes);
app.use("/api/auth", authRoutes);

const startServer = async () => {
  try {
    checkEnv();
    await checkConnectionDB();
    await connectRedis();

    app.listen(PORT, () => {
      console.log(`SERVER IDUP DI PORT ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to Start Server", error);
    process.exit(1);
  }
};

startServer();
