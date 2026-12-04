const { Order } = require("../models");

const createOrder = async (orderData) => {
  return await Order.create(orderData);
};

const getAllOrders = async () => {
  return await Order.findAll({
    order: [["createdAt", "DESC"]]
  });
};

const getOrderById = async (id) => {
  return await Order.findByPk(id);
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById
};