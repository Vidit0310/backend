const express = require("express");

const router = express.Router();

const shipmentController = require("../controllers/shipment.controller");

router.post("/", shipmentController.createShipment);

module.exports = router;