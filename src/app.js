const express = require("express");
const cors = require("cors");

const routes = require("./routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", routes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

app.use((err, req, res, next) => {
  if (process.env.NODE_ENV !== "production") {
    console.error("Error:", err.message);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message;

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON payload";
  } else if (err.name === "SequelizeUniqueConstraintError") {
    statusCode = 409;
    const field = err.errors?.[0]?.path;
    message = field
      ? `A record with this ${field} already exists`
      : "Duplicate record already exists";
  } else if (err.name === "SequelizeValidationError") {
    statusCode = 400;
    message = err.errors?.[0]?.message || "Validation error";
  } else if (err.name === "SequelizeForeignKeyConstraintError") {
    statusCode = 400;
    message = "Referenced record does not exist";
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500 && process.env.NODE_ENV === "production"
        ? "Internal server error"
        : statusCode === 500
          ? "Internal server error"
          : message
  });
});

module.exports = app;