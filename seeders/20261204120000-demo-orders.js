"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const seedOrders = [
      {
        orderNumber: "ORD-SEED-1001",
        customerName: "Aarav Sharma",
        customerEmail: "aarav.sharma@example.com",
        customerPhone: "+91-9876543210",
        deliveryAddress: "402 Navrangpura Heights, Ahmedabad, Gujarat 380009",
        status: "PROCESSED",
        createdAt: now,
        updatedAt: now
      },
      {
        orderNumber: "ORD-SEED-1002",
        customerName: "Priya Patel",
        customerEmail: "priya.patel@example.com",
        customerPhone: "+91-9825012345",
        deliveryAddress: "18B Satellite Road, Ahmedabad, Gujarat 380015",
        status: "PROCESSED",
        createdAt: now,
        updatedAt: now
      },
      {
        orderNumber: "ORD-SEED-1003",
        customerName: "Rohan Verma",
        customerEmail: "rohan.verma@example.com",
        customerPhone: "+91-9811122334",
        deliveryAddress: "77 Indiranagar 100ft Road, Bengaluru, Karnataka 560038",
        status: "PROCESSED",
        createdAt: now,
        updatedAt: now
      },
      {
        orderNumber: "ORD-SEED-1004",
        customerName: "Neha Desai",
        customerEmail: "neha.desai@example.com",
        customerPhone: "+91-9765432109",
        deliveryAddress: "12 Bandra West, Mumbai, Maharashtra 400050",
        status: "PENDING",
        createdAt: now,
        updatedAt: now
      },
      {
        orderNumber: "ORD-SEED-1005",
        customerName: "Vikram Mehta",
        customerEmail: "vikram.mehta@example.com",
        customerPhone: "+91-9898011223",
        deliveryAddress: "55 C-Scheme, Jaipur, Rajasthan 302001",
        status: "CANCELLED",
        createdAt: now,
        updatedAt: now
      }
    ];

    const [existing] = await queryInterface.sequelize.query(
      "SELECT orderNumber FROM orders"
    );
    const existingNumbers = new Set(existing.map((row) => row.orderNumber));
    const toInsert = seedOrders.filter(
      (order) => !existingNumbers.has(order.orderNumber)
    );

    if (toInsert.length > 0) {
      await queryInterface.bulkInsert("orders", toInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("orders", {
      orderNumber: [
        "ORD-SEED-1001",
        "ORD-SEED-1002",
        "ORD-SEED-1003",
        "ORD-SEED-1004",
        "ORD-SEED-1005"
      ]
    });
  }
};
