const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env")
});

const app = require("../src/app");
const {
  sequelize,
  Order,
  ShipmentProvider,
  Shipment,
  TrackingEvent
} = require("../src/models");

let server;
let baseUrl;
const createdOrderIds = [];
const createdProviderIds = [];
const createdShipmentIds = [];

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe("Shipment Tracking & Management API", () => {
  const suffix = Date.now();

  before(async () => {
    await sequelize.authenticate();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (createdShipmentIds.length > 0) {
      await TrackingEvent.destroy({
        where: { shipmentId: createdShipmentIds }
      });
      await Shipment.destroy({
        where: { id: createdShipmentIds }
      });
    }
    if (createdOrderIds.length > 0) {
      await Order.destroy({ where: { id: createdOrderIds } });
    }
    if (createdProviderIds.length > 0) {
      await ShipmentProvider.destroy({ where: { id: createdProviderIds } });
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await sequelize.close();
  });

  it("handles orders lifecycle and duplicate order error", async () => {
    const orderNumber = `ORD-TEST-${suffix}`;
    const createRes = await apiRequest("/orders", {
      method: "POST",
      body: JSON.stringify({
        orderNumber,
        customerName: "Test Customer",
        customerEmail: "test@example.com",
        customerPhone: "9999999999",
        deliveryAddress: "123 Test Street",
        status: "PROCESSED"
      })
    });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.success, true);
    const orderId = createRes.body.data.id;
    createdOrderIds.push(orderId);

    const dupRes = await apiRequest("/orders", {
      method: "POST",
      body: JSON.stringify({
        orderNumber,
        customerName: "Dup",
        customerEmail: "dup@example.com",
        customerPhone: "8888888888",
        deliveryAddress: "456 Test Street"
      })
    });
    assert.equal(dupRes.status, 409);
    assert.equal(dupRes.body.success, false);

    const listRes = await apiRequest("/orders");
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.data.some((o) => o.id === orderId));

    const detailRes = await apiRequest(`/orders/${orderId}`);
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.data.orderNumber, orderNumber);
  });

  it("handles providers lifecycle, duplicate code, and status toggle", async () => {
    const code = `TST${String(suffix).slice(-5)}`;
    const createRes = await apiRequest("/providers", {
      method: "POST",
      body: JSON.stringify({
        name: "Test Carrier",
        code
      })
    });

    assert.equal(createRes.status, 201);
    const providerId = createRes.body.data.id;
    createdProviderIds.push(providerId);

    const dupRes = await apiRequest("/providers", {
      method: "POST",
      body: JSON.stringify({ name: "Test Carrier 2", code })
    });
    assert.equal(dupRes.status, 409);

    const deactivateRes = await apiRequest(`/providers/${providerId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: false })
    });
    assert.equal(deactivateRes.status, 200);
    assert.equal(deactivateRes.body.data.isActive, false);

    const activateRes = await apiRequest(`/providers/${providerId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: true })
    });
    assert.equal(activateRes.status, 200);
    assert.equal(activateRes.body.data.isActive, true);
  });

  it("rejects shipment creation for ineligible orders and inactive providers", async () => {
    const pendingOrderRes = await apiRequest("/orders", {
      method: "POST",
      body: JSON.stringify({
        orderNumber: `ORD-PEND-${suffix}`,
        customerName: "Pending User",
        customerEmail: "pending@example.com",
        customerPhone: "7777777777",
        deliveryAddress: "Pending Address",
        status: "PENDING"
      })
    });
    const pendingOrderId = pendingOrderRes.body.data.id;
    createdOrderIds.push(pendingOrderId);

    const activeProviderId = createdProviderIds[0];
    const failOrderRes = await apiRequest("/shipments", {
      method: "POST",
      body: JSON.stringify({
        orderId: pendingOrderId,
        shipmentProviderId: activeProviderId,
        packageWeight: 2.0
      })
    });
    assert.equal(failOrderRes.status, 400);
    assert.match(failOrderRes.body.message, /processed orders/i);

    const inactiveProvRes = await apiRequest("/providers", {
      method: "POST",
      body: JSON.stringify({
        name: "Inactive Carrier",
        code: `INACT${String(suffix).slice(-4)}`
      })
    });
    const inactiveProviderId = inactiveProvRes.body.data.id;
    createdProviderIds.push(inactiveProviderId);

    await apiRequest(`/providers/${inactiveProviderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: false })
    });

    const processedOrderId = createdOrderIds[0];
    const failProvRes = await apiRequest("/shipments", {
      method: "POST",
      body: JSON.stringify({
        orderId: processedOrderId,
        shipmentProviderId: inactiveProviderId,
        packageWeight: 1.5
      })
    });
    assert.equal(failProvRes.status, 400);
    assert.match(failProvRes.body.message, /inactive/i);
  });

  it("creates multiple shipments for an order, searches, and simulates tracking & concurrency", async () => {
    const orderId = createdOrderIds[0];
    const providerId = createdProviderIds[0];

    // Create first shipment (will test SUCCESS path + concurrent refresh)
    const s1Res = await apiRequest("/shipments", {
      method: "POST",
      body: JSON.stringify({
        orderId,
        shipmentProviderId: providerId,
        packageWeight: 3.25,
        packageLength: 20,
        packageWidth: 15,
        packageHeight: 10
      })
    });
    assert.equal(s1Res.status, 201);
    const s1 = s1Res.body.data;
    createdShipmentIds.push(s1.id);
    assert.equal(s1.status, "BOOKED");
    assert.equal(s1.trackingEvents.length, 1);

    // Create second shipment for the SAME order
    const s2Res = await apiRequest("/shipments", {
      method: "POST",
      body: JSON.stringify({
        orderId,
        shipmentProviderId: providerId,
        packageWeight: 1.0
      })
    });
    assert.equal(s2Res.status, 201);
    const s2 = s2Res.body.data;
    createdShipmentIds.push(s2.id);

    // Search & invalid pagination resilience
    const searchRes = await apiRequest(
      `/shipments?search=${encodeURIComponent(s1.shipmentReference)}&page=abc`
    );
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.length, 1);
    assert.equal(searchRes.body.data[0].id, s1.id);

    // Concurrent refresh on s1: LOCK.UPDATE serializes them cleanly without duplicate crashes
    const [r1, r2] = await Promise.all([
      apiRequest(`/shipments/${s1.id}/refresh`, { method: "POST" }),
      apiRequest(`/shipments/${s1.id}/refresh`, { method: "POST" })
    ]);
    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);

    const afterConcurrent = await apiRequest(`/shipments/${s1.id}`);
    assert.equal(afterConcurrent.body.data.status, "IN_TRANSIT");
    assert.equal(afterConcurrent.body.data.trackingEvents.length, 3);

    // Advance s1 to DELIVERED
    await apiRequest(`/shipments/${s1.id}/refresh`, { method: "POST" }); // OUT_FOR_DELIVERY
    const deliveredRes = await apiRequest(`/shipments/${s1.id}/refresh`, {
      method: "POST"
    }); // DELIVERED
    assert.equal(deliveredRes.body.data.status, "DELIVERED");

    // Further refresh on DELIVERED produces no new updates
    const extraRes = await apiRequest(`/shipments/${s1.id}/refresh`, {
      method: "POST"
    });
    assert.equal(extraRes.status, 200);
    assert.match(extraRes.body.message, /no new tracking updates/i);
    assert.equal(extraRes.body.data.status, "DELIVERED");

    // Failed delivery + Returned simulation on s2
    await apiRequest(`/shipments/${s2.id}/refresh`, { method: "POST" }); // DISPATCHED
    await apiRequest(`/shipments/${s2.id}/refresh`, { method: "POST" }); // IN_TRANSIT
    await apiRequest(`/shipments/${s2.id}/refresh`, { method: "POST" }); // OUT_FOR_DELIVERY
    const failedRes = await apiRequest(`/shipments/${s2.id}/refresh`, {
      method: "POST",
      body: JSON.stringify({ outcome: "FAILED" })
    });
    assert.equal(failedRes.status, 200);
    assert.equal(failedRes.body.data.status, "DELIVERY_FAILED");

    const returnedRes = await apiRequest(`/shipments/${s2.id}/refresh`, {
      method: "POST"
    });
    assert.equal(returnedRes.status, 200);
    assert.equal(returnedRes.body.data.status, "RETURNED");
  });

  it("returns dashboard statistics and handles invalid routes/JSON", async () => {
    const dashRes = await apiRequest("/dashboard");
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.success, true);
    assert.equal(typeof dashRes.body.data.statistics.totalShipments, "number");
    assert.ok(Array.isArray(dashRes.body.data.recentShipments));

    const notFoundRes = await apiRequest("/non-existent-route");
    assert.equal(notFoundRes.status, 404);

    const badJsonResponse = await fetch(`${baseUrl}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ invalid json"
    });
    assert.equal(badJsonResponse.status, 400);
  });

  it("enforces unique externalEventId per shipment and prevents status regression", async () => {
    const shipmentId = createdShipmentIds[0];
    const detail = await apiRequest(`/shipments/${shipmentId}`);
    const firstEvent = detail.body.data.trackingEvents[0];

    await assert.rejects(
      async () => {
        await TrackingEvent.create({
          shipmentId,
          externalEventId: firstEvent.externalEventId,
          status: "BOOKED",
          description: "Duplicate event test",
          location: null,
          eventTime: new Date()
        });
      },
      (err) => err.name === "SequelizeUniqueConstraintError"
    );

    const afterAttempt = await apiRequest(`/shipments/${shipmentId}`);
    assert.equal(afterAttempt.body.data.status, "DELIVERED");
  });
});
