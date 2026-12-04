const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const app = require("./app");
const sequelize = require("./config/database");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await sequelize.authenticate();

    console.log("MySQL connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    const details =
      error.message ||
      error.parent?.message ||
      error.parent?.code ||
      String(error);
    console.error("Unable to start server:", details);
    process.exit(1);
  }
};

startServer();