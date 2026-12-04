const {
  Shipment,
  TrackingEvent,
  sequelize
} = require("../models");

const { fetchTrackingUpdates } = require("../providers/mockTrackingProvider");

const refreshTracking = async (shipmentId) => {

  // 1. Find shipment
  const shipment = await Shipment.findByPk(shipmentId);

  if (!shipment) {
    const error = new Error("Shipment not found");
    error.statusCode = 404;
    throw error;
  }

  // 2. Fetch updates from provider
  const updates = await fetchTrackingUpdates(shipment);

  if (updates.length === 0) {
    return {
      message: "No new tracking updates available",
      shipment
    };
  }

  // 3. Save updates using transaction
  return await sequelize.transaction(async (transaction) => {

    for (const update of updates) {

      // Check whether event already exists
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

      // Save new tracking event
      await TrackingEvent.create({
        shipmentId: shipment.id,
        externalEventId: update.externalEventId,
        status: update.status,
        description: update.description,
        location: update.location,
        eventTime: update.eventTime
      }, { transaction });

      // Update current shipment status
      shipment.status = update.status;

      await shipment.save({ transaction });
    }

    return await Shipment.findByPk(shipment.id, {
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

  });

};

module.exports = { refreshTracking };