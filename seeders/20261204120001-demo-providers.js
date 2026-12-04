"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const seedProviders = [
      {
        name: "BlueDart Express",
        code: "BLUEDART",
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        name: "Delhivery Surface",
        code: "DELHIVERY",
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        name: "FedEx Priority",
        code: "FEDEX",
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        name: "Aramex International",
        code: "ARAMEX",
        isActive: false,
        createdAt: now,
        updatedAt: now
      }
    ];

    const [existing] = await queryInterface.sequelize.query(
      "SELECT code FROM shipment_providers"
    );
    const existingCodes = new Set(existing.map((row) => row.code));
    const toInsert = seedProviders.filter(
      (provider) => !existingCodes.has(provider.code)
    );

    if (toInsert.length > 0) {
      await queryInterface.bulkInsert("shipment_providers", toInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("shipment_providers", {
      code: ["BLUEDART", "DELHIVERY", "FEDEX", "ARAMEX"]
    });
  }
};
