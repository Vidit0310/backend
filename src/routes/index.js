const express = require("express");

const router = express.Router();

const orderRoutes = require("./order.routes");
const providerRoutes = require("./provider.routes");
const shipmentRoutes = require("./shipment.routes");



router.use("/orders", orderRoutes);
router.use("/providers", providerRoutes);
router.use("/shipments", shipmentRoutes);



module.exports = router;