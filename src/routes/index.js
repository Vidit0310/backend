const express = require("express");

const router = express.Router();

const orderRoutes = require("./order.routes");
const providerRoutes = require("./provider.routes");
const shipmentRoutes = require("./shipment.routes");
const dashboardRoutes = require("./dashboard.routes");



router.use("/orders", orderRoutes);
router.use("/providers", providerRoutes);
router.use("/shipments", shipmentRoutes);
router.use("/dashboard", dashboardRoutes);

module.exports = router;