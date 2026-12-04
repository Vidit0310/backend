const shipmentService = require("../services/shipment.service");
const trackingService = require("../services/tracking.service");

const createShipment = async (req, res, next) => {
  try {
    const {
      orderId,
      shipmentProviderId,
      packageWeight,
      packageLength,
      packageWidth,
      packageHeight,
      recipientName,
      recipientEmail,
      recipientPhone,
      deliveryAddress
    } = req.body;

    if (!orderId || !shipmentProviderId || packageWeight == null) {
      return res.status(400).json({
        success: false,
        message: "Order ID, provider ID and package weight are required"
      });
    }

    if (
      !Number.isInteger(Number(orderId)) ||
      !Number.isInteger(Number(shipmentProviderId)) ||
      !Number.isFinite(Number(packageWeight)) ||
      Number(packageWeight) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID, provider ID or package weight"
      });
    }

    const shipment = await shipmentService.createShipment({
      orderId: Number(orderId),
      shipmentProviderId: Number(shipmentProviderId),
      packageWeight: Number(packageWeight),
      packageLength,
      packageWidth,
      packageHeight,
      recipientName,
      recipientEmail,
      recipientPhone,
      deliveryAddress
    });

    return res.status(201).json({
      success: true,
      message: "Shipment created successfully",
      data: shipment
    });

  } catch (error) {
    next(error);
  }
};


const getAllShipments = async (req, res, next) => {
  try {
    const result = await shipmentService.getAllShipments(req.query);

    return res.status(200).json({
      success: true,
      data: result.shipments,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};


const getShipmentById = async (req, res, next) => {
  try {
    const shipment = await shipmentService.getShipmentById(
      req.params.id
    );

    if (!shipment) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: shipment
    });

  } catch (error) {
    next(error);
  }
};



const refreshTracking = async (req, res, next) => {
  try {
    const outcome = req.body?.outcome || "SUCCESS";

    if (!["SUCCESS", "FAILED"].includes(outcome)) {
      return res.status(400).json({
        success: false,
        message: "Outcome must be SUCCESS or FAILED"
      });
    }

    const result = await trackingService.refreshTracking(
      req.params.id,
      outcome
    );

    return res.status(200).json({
      success: true,
      message: result.message || "Tracking refreshed successfully",
      data: result.shipment || result
    });

  } catch (error) {
    next(error);
  }
};



module.exports = {
  createShipment, getAllShipments, getShipmentById, refreshTracking
};
