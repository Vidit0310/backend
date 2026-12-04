const providerService = require("../services/provider.service");

const createProvider = async (req, res, next) => {
  try {
    const { name, code } = req.body;

    if (!name || !code) {
      return res.status(400).json({
        success: false,
        message: "Provider name and code are required"
      });
    }

    const provider = await providerService.createProvider({
      name,
      code: code.toUpperCase(),
      isActive: true
    });

    return res.status(201).json({
      success: true,
      message: "Provider created successfully",
      data: provider
    });
  } catch (error) {
    next(error);
  }
};

const getAllProviders = async (req, res, next) => {
  try {
    const providers = await providerService.getAllProviders();

    return res.status(200).json({
      success: true,
      count: providers.length,
      data: providers
    });
  } catch (error) {
    next(error);
  }
};

const getProviderById = async (req, res, next) => {
  try {
    const provider = await providerService.getProviderById(req.params.id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: provider
    });
  } catch (error) {
    next(error);
  }
};

const updateProviderStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false"
      });
    }

    const provider = await providerService.updateProviderStatus(
      req.params.id,
      isActive
    );

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Provider status updated successfully",
      data: provider
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProvider,
  getAllProviders,
  getProviderById,
  updateProviderStatus
};