const fetchTrackingUpdates = async (shipment) => {
  const statusFlow = {
    BOOKED: {
      status: "DISPATCHED",
      description: "Shipment dispatched from the origin facility",
      location: "Ahmedabad Sorting Facility"
    },
    DISPATCHED: {
      status: "IN_TRANSIT",
      description: "Shipment is in transit",
      location: "Ahmedabad Distribution Center"
    },
    IN_TRANSIT: {
      status: "OUT_FOR_DELIVERY",
      description: "Shipment is out for delivery",
      location: "Destination Delivery Hub"
    },
    OUT_FOR_DELIVERY: {
      status: "DELIVERED",
      description: "Shipment delivered successfully",
      location: "Customer Address"
    }
  };

  const nextUpdate = statusFlow[shipment.status];

  if (!nextUpdate) {
    return [];
  }

  return [
    {
      externalEventId: `MOCK-${shipment.trackingNumber}-${nextUpdate.status}`,
      status: nextUpdate.status,
      description: nextUpdate.description,
      location: nextUpdate.location,
      eventTime: new Date()
    }
  ];
};

module.exports = { fetchTrackingUpdates };