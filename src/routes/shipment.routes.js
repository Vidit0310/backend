const express = require("express");

const router = express.Router();

const shipmentController = require("../controllers/shipment.controller");

router.get("/", shipmentController.getAllShipments);
router.post("/", shipmentController.createShipment);
router.get("/:id", shipmentController.getShipmentById);
router.post("/:id/refresh", shipmentController.refreshTracking);

module.exports = router;