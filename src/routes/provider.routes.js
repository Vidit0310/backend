const express = require("express");
const router = express.Router();

const providerController = require("../controllers/provider.controller");

router.post("/", providerController.createProvider);

router.get("/", providerController.getAllProviders);

router.get("/:id", providerController.getProviderById);

router.patch("/:id/status", providerController.updateProviderStatus);

module.exports = router;