const { ShipmentProvider } = require("../models");

const createProvider = async (providerData) => {
  return await ShipmentProvider.create(providerData);
};

const getAllProviders = async () => {
  return await ShipmentProvider.findAll({
    order: [["createdAt", "DESC"]]
  });
};

const getProviderById = async (id) => {
  return await ShipmentProvider.findByPk(id);
};

const updateProviderStatus = async (id, isActive) => {
  const provider = await ShipmentProvider.findByPk(id);

  if (!provider) {
    return null;
  }

  provider.isActive = isActive;
  await provider.save();

  return provider;
};

module.exports = {
  createProvider,
  getAllProviders,
  getProviderById,
  updateProviderStatus
};