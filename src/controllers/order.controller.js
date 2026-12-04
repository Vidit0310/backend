const orderService = require("../services/order.service");

const createOrder = async (req, res, next) => {
  try {
    const {
      orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      status
    } = req.body;

    if (
      !orderNumber ||
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !deliveryAddress
    ) {
      return res.status(400).json({
        success: false,
        message: "All required order fields must be provided"
      });
    }

    const order = await orderService.createOrder({
      orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      status: status || "PENDING"
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getAllOrders();

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById
};