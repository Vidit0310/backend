const { randomUUID } = require("crypto");

const {
  Order,
  Shipment,
  ShipmentProvider,
  TrackingEvent,
  sequelize
} = require("../models");

const createShipment = async (shipmentData) => {
  return await sequelize.transaction(async (transaction) => {

    const order = await Order.findByPk(shipmentData.orderId, {
      transaction
    });

    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }

    if (order.status !== "PROCESSED") {
      const error = new Error(
        "Shipment can only be created for processed orders"
      );
      error.statusCode = 400;
      throw error;
    }

    const provider = await ShipmentProvider.findByPk(
      shipmentData.shipmentProviderId,
      { transaction }
    );

    if (!provider) {
      const error = new Error("Shipment provider not found");
      error.statusCode = 404;
      throw error;
    }

    if (!provider.isActive) {
      const error = new Error("Selected provider is inactive");
      error.statusCode = 400;
      throw error;
    }

    const uniqueId = randomUUID();

    const shipmentReference = `SHP-${uniqueId
      .replace(/-/g, "")
      .slice(0, 12)
      .toUpperCase()}`;

    const trackingNumber = `TRK-${uniqueId
      .replace(/-/g, "")
      .slice(12, 24)
      .toUpperCase()}`;

    const shipment = await Shipment.create(
      {
        shipmentReference,
        orderId: order.id,
        shipmentProviderId: provider.id,
        trackingNumber,

        recipientName:
          shipmentData.recipientName || order.customerName,

        recipientEmail:
          shipmentData.recipientEmail || order.customerEmail,

        recipientPhone:
          shipmentData.recipientPhone || order.customerPhone,

        deliveryAddress:
          shipmentData.deliveryAddress || order.deliveryAddress,

        packageWeight: shipmentData.packageWeight,
        packageLength: shipmentData.packageLength || null,
        packageWidth: shipmentData.packageWidth || null,
        packageHeight: shipmentData.packageHeight || null,

        status: "BOOKED"
      },
      { transaction }
    );

    await TrackingEvent.create(
      {
        shipmentId: shipment.id,
        externalEventId: `LOCAL-INITIAL-${uniqueId}`,
        status: "BOOKED",
        description: "Shipment booked successfully",
        location: null,
        eventTime: new Date()
      },
      { transaction }
    );

    return await Shipment.findByPk(shipment.id, {
      include: [
        {
          model: Order,
          as: "order"
        },
        {
          model: ShipmentProvider,
          as: "provider"
        },
        {
          model: TrackingEvent,
          as: "trackingEvents"
        }
      ],
      transaction
    });
  });
};




const getAllShipments = async (filters) => {
  const {
    search,
    status,
    providerId,
    page = 1,
    limit = 10
  } = filters;

  const { Op } = require("sequelize");

  const where = {};

  // Filter by shipment status
  if (status) {
    where.status = status.toUpperCase();
  }

  // Filter by provider
  if (providerId) {
    where.shipmentProviderId = providerId;
  }

  // Search by shipment reference or tracking number
  if (search) {
    where[Op.or] = [
      {
        shipmentReference: {
          [Op.like]: `%${search}%`
        }
      },
      {
        trackingNumber: {
          [Op.like]: `%${search}%`
        }
      }
    ];
  }

  const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);
  const pageSize = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
  const offset = (currentPage - 1) * pageSize;

  const { count, rows } = await Shipment.findAndCountAll({
    where,
    include: [
      {
        model: Order,
        as: "order",
        attributes: ["id", "orderNumber", "customerName"]
      },
      {
        model: ShipmentProvider,
        as: "provider",
        attributes: ["id", "name", "code"]
      }
    ],
    order: [["createdAt", "DESC"]],
    limit: pageSize,
    offset
  });

  return {
    shipments: rows,
    pagination: {
      totalRecords: count,
      currentPage,
      pageSize,
      totalPages: Math.ceil(count / pageSize)
    }
  };
};


const getShipmentById = async (id) => {
  const shipment = await Shipment.findByPk(id, {
    include: [
      {
        model: Order,
        as: "order"
      },
      {
        model: ShipmentProvider,
        as: "provider"
      },
      {
        model: TrackingEvent,
        as: "trackingEvents",
        separate: true,
        order: [["eventTime", "ASC"]]
      }
    ]
  });

  return shipment;
};
module.exports = {
  createShipment, getAllShipments, getShipmentById
};