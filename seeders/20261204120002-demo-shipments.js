"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const [orders] = await queryInterface.sequelize.query(
      "SELECT id, orderNumber, customerName, customerEmail, customerPhone, deliveryAddress FROM orders WHERE orderNumber IN ('ORD-SEED-1001', 'ORD-SEED-1002', 'ORD-SEED-1003')"
    );
    const [providers] = await queryInterface.sequelize.query(
      "SELECT id, code FROM shipment_providers WHERE code IN ('BLUEDART', 'DELHIVERY', 'FEDEX')"
    );

    if (orders.length === 0 || providers.length === 0) {
      return;
    }

    const orderMap = Object.fromEntries(orders.map((o) => [o.orderNumber, o]));
    const providerMap = Object.fromEntries(providers.map((p) => [p.code, p]));

    const firstOrder = orderMap["ORD-SEED-1001"] || orders[0];
    const secondOrder = orderMap["ORD-SEED-1002"] || orders[0];
    const thirdOrder = orderMap["ORD-SEED-1003"] || orders[0];

    const primaryProvider = providerMap["BLUEDART"] || providers[0];
    const secondaryProvider = providerMap["DELHIVERY"] || providers[0];

    const now = Date.now();
    const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000);

    const seedShipments = [
      {
        shipmentReference: "SHP-SEED000001",
        orderId: firstOrder.id,
        shipmentProviderId: primaryProvider.id,
        trackingNumber: "TRK-SEED000001",
        recipientName: firstOrder.customerName,
        recipientEmail: firstOrder.customerEmail,
        recipientPhone: firstOrder.customerPhone,
        deliveryAddress: firstOrder.deliveryAddress,
        packageWeight: 2.4,
        packageLength: 25,
        packageWidth: 18,
        packageHeight: 12,
        status: "OUT_FOR_DELIVERY",
        createdAt: hoursAgo(24),
        updatedAt: hoursAgo(2)
      },
      {
        shipmentReference: "SHP-SEED000002",
        orderId: secondOrder.id,
        shipmentProviderId: secondaryProvider.id,
        trackingNumber: "TRK-SEED000002",
        recipientName: secondOrder.customerName,
        recipientEmail: secondOrder.customerEmail,
        recipientPhone: secondOrder.customerPhone,
        deliveryAddress: secondOrder.deliveryAddress,
        packageWeight: 1.15,
        packageLength: 15,
        packageWidth: 12,
        packageHeight: 8,
        status: "DELIVERED",
        createdAt: hoursAgo(48),
        updatedAt: hoursAgo(6)
      },
      {
        shipmentReference: "SHP-SEED000003",
        orderId: thirdOrder.id,
        shipmentProviderId: primaryProvider.id,
        trackingNumber: "TRK-SEED000003",
        recipientName: thirdOrder.customerName,
        recipientEmail: thirdOrder.customerEmail,
        recipientPhone: thirdOrder.customerPhone,
        deliveryAddress: thirdOrder.deliveryAddress,
        packageWeight: 4.8,
        packageLength: 40,
        packageWidth: 30,
        packageHeight: 20,
        status: "DELIVERY_FAILED",
        createdAt: hoursAgo(36),
        updatedAt: hoursAgo(4)
      }
    ];

    const [existingShipments] = await queryInterface.sequelize.query(
      "SELECT shipmentReference FROM shipments"
    );
    const existingRefs = new Set(
      existingShipments.map((row) => row.shipmentReference)
    );
    const shipmentsToInsert = seedShipments.filter(
      (s) => !existingRefs.has(s.shipmentReference)
    );

    if (shipmentsToInsert.length === 0) {
      return;
    }

    await queryInterface.bulkInsert("shipments", shipmentsToInsert);

    const [insertedRows] = await queryInterface.sequelize.query(
      "SELECT id, shipmentReference, trackingNumber FROM shipments WHERE shipmentReference IN ('SHP-SEED000001', 'SHP-SEED000002', 'SHP-SEED000003')"
    );
    const shipmentByRef = Object.fromEntries(
      insertedRows.map((row) => [row.shipmentReference, row])
    );

    const events = [];

    if (shipmentByRef["SHP-SEED000001"]) {
      const s = shipmentByRef["SHP-SEED000001"];
      events.push(
        {
          shipmentId: s.id,
          externalEventId: `LOCAL-INITIAL-${s.trackingNumber}`,
          status: "BOOKED",
          description: "Shipment booked successfully",
          location: null,
          eventTime: hoursAgo(24),
          createdAt: hoursAgo(24),
          updatedAt: hoursAgo(24)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-DISPATCHED`,
          status: "DISPATCHED",
          description: "Shipment dispatched from origin facility",
          location: "Ahmedabad Sorting Facility",
          eventTime: hoursAgo(18),
          createdAt: hoursAgo(18),
          updatedAt: hoursAgo(18)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-IN_TRANSIT`,
          status: "IN_TRANSIT",
          description: "Shipment is in transit",
          location: "Ahmedabad Distribution Center",
          eventTime: hoursAgo(10),
          createdAt: hoursAgo(10),
          updatedAt: hoursAgo(10)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-OUT_FOR_DELIVERY`,
          status: "OUT_FOR_DELIVERY",
          description: "Shipment is out for delivery",
          location: "Destination Delivery Hub",
          eventTime: hoursAgo(2),
          createdAt: hoursAgo(2),
          updatedAt: hoursAgo(2)
        }
      );
    }

    if (shipmentByRef["SHP-SEED000002"]) {
      const s = shipmentByRef["SHP-SEED000002"];
      events.push(
        {
          shipmentId: s.id,
          externalEventId: `LOCAL-INITIAL-${s.trackingNumber}`,
          status: "BOOKED",
          description: "Shipment booked successfully",
          location: null,
          eventTime: hoursAgo(48),
          createdAt: hoursAgo(48),
          updatedAt: hoursAgo(48)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-DISPATCHED`,
          status: "DISPATCHED",
          description: "Shipment dispatched from origin facility",
          location: "Ahmedabad Sorting Facility",
          eventTime: hoursAgo(36),
          createdAt: hoursAgo(36),
          updatedAt: hoursAgo(36)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-IN_TRANSIT`,
          status: "IN_TRANSIT",
          description: "Shipment is in transit",
          location: "Ahmedabad Distribution Center",
          eventTime: hoursAgo(20),
          createdAt: hoursAgo(20),
          updatedAt: hoursAgo(20)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-OUT_FOR_DELIVERY`,
          status: "OUT_FOR_DELIVERY",
          description: "Shipment is out for delivery",
          location: "Destination Delivery Hub",
          eventTime: hoursAgo(10),
          createdAt: hoursAgo(10),
          updatedAt: hoursAgo(10)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-DELIVERED`,
          status: "DELIVERED",
          description: "Shipment delivered successfully",
          location: "Customer Address",
          eventTime: hoursAgo(6),
          createdAt: hoursAgo(6),
          updatedAt: hoursAgo(6)
        }
      );
    }

    if (shipmentByRef["SHP-SEED000003"]) {
      const s = shipmentByRef["SHP-SEED000003"];
      events.push(
        {
          shipmentId: s.id,
          externalEventId: `LOCAL-INITIAL-${s.trackingNumber}`,
          status: "BOOKED",
          description: "Shipment booked successfully",
          location: null,
          eventTime: hoursAgo(36),
          createdAt: hoursAgo(36),
          updatedAt: hoursAgo(36)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-DISPATCHED`,
          status: "DISPATCHED",
          description: "Shipment dispatched from origin facility",
          location: "Ahmedabad Sorting Facility",
          eventTime: hoursAgo(28),
          createdAt: hoursAgo(28),
          updatedAt: hoursAgo(28)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-IN_TRANSIT`,
          status: "IN_TRANSIT",
          description: "Shipment is in transit",
          location: "Ahmedabad Distribution Center",
          eventTime: hoursAgo(18),
          createdAt: hoursAgo(18),
          updatedAt: hoursAgo(18)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-OUT_FOR_DELIVERY`,
          status: "OUT_FOR_DELIVERY",
          description: "Shipment is out for delivery",
          location: "Destination Delivery Hub",
          eventTime: hoursAgo(8),
          createdAt: hoursAgo(8),
          updatedAt: hoursAgo(8)
        },
        {
          shipmentId: s.id,
          externalEventId: `MOCK-${s.trackingNumber}-DELIVERY_FAILED`,
          status: "DELIVERY_FAILED",
          description: "Delivery attempt failed",
          location: "Customer Address",
          eventTime: hoursAgo(4),
          createdAt: hoursAgo(4),
          updatedAt: hoursAgo(4)
        }
      );
    }

    if (events.length > 0) {
      await queryInterface.bulkInsert("tracking_events", events);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("shipments", {
      shipmentReference: [
        "SHP-SEED000001",
        "SHP-SEED000002",
        "SHP-SEED000003"
      ]
    });
  }
};
