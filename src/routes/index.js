const express = require("express");

const router = express.Router();

const orderRoutes = require("./order.routes");
const providerRoutes = require("./provider.routes");


router.use("/orders", orderRoutes);
router.use("/providers", providerRoutes);


module.exports = router;