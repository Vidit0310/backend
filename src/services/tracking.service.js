const {
  Shipment,
  TrackingEvent,
  sequelize
} = require("../models");

const {
  fetchTrackingUpdates
} = require("../providers/mockTrackingProvider");

// Define valid shipment status transitions
const allowedTransitions = {
  BOOKED: ["DISPATCHED"],
  DISPATCHED: ["IN_TRANSIT"],
  IN_TRANSIT: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED", "DELIVERY_FAILED"],
  DELIVERY_FAILED: ["RETURNED"],
  DELIVERED: [],
  RETURNED: []
};

const refreshTracking = async (shipmentId, outcome = "SUCCESS") => {

  return await sequelize.transaction(async (transaction) => {

    // 1. Find and lock the shipment row
    const shipment = await Shipment.findByPk(shipmentId, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });

    if (!shipment) {
      const error = new Error("Shipment not found");
      error.statusCode = 404;
      throw error;
    }

    // 2. Fetch updates from provider
    const updates = await fetchTrackingUpdates(shipment, outcome);

    if (updates.length === 0) {
      return {
        message: "No new tracking updates available",
        shipment
      };
    }

    let appliedCount = 0;

    // 3. Process each tracking update
    for (const update of updates) {

      // Check whether the event already exists
      const existingEvent = await TrackingEvent.findOne({
        where: {
          shipmentId: shipment.id,
          externalEventId: update.externalEventId
        },
        transaction
      });

      if (existingEvent) {
        continue;
      }

      // Get the latest saved tracking event
      const latestEvent = await TrackingEvent.findOne({
        where: {
          shipmentId: shipment.id
        },
        order: [["eventTime", "DESC"], ["id", "DESC"]],
        transaction
      });

      // Reject older or equal-time events
      if (
        latestEvent &&
        new Date(update.eventTime) <= new Date(latestEvent.eventTime)
      ) {
        continue;
      }

      // Validate status transition
      const validNextStatuses = allowedTransitions[shipment.status] || [];

      if (!validNextStatuses.includes(update.status)) {
        continue;
      }

      // Save tracking event
      await TrackingEvent.create({
        shipmentId: shipment.id,
        externalEventId: update.externalEventId,
        status: update.status,
        description: update.description,
        location: update.location,
        eventTime: update.eventTime
      }, { transaction });

      // Update shipment status
      shipment.status = update.status;

      await shipment.save({ transaction });
      appliedCount += 1;
    }

    // 4. Return updated shipment with tracking history
    const updatedShipment = await Shipment.findByPk(shipment.id, {
      include: [
        {
          model: TrackingEvent,
          as: "trackingEvents",
          separate: true,
          order: [["eventTime", "ASC"]]
        }
      ],
      transaction
    });

    return {
      message:
        appliedCount > 0
          ? "Tracking refresh completed"
          : "No new tracking updates available",
      shipment: updatedShipment
    };

  });
};

module.exports = { refreshTracking };