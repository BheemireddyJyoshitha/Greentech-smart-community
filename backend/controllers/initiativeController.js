import * as initiativeService from '../services/initiativeService.js';

/**
 * Initiatives Controller
 * Handles HTTP requests for initiative suggestions and administrator approvals/rejections
 */

export const getAll = async (req, res, next) => {
  try {
    const list = await initiativeService.getAllInitiatives();
    return res.status(200).json({
      success: true,
      message: 'Initiatives retrieved successfully',
      data: list
    });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const initiative = await initiativeService.getInitiativeById(id);
    return res.status(200).json({
      success: true,
      message: 'Initiative retrieved successfully',
      data: initiative
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

export const create = async (req, res, next) => {
  try {
    const { name, description, shortDescription } = req.body;

    if (!name || (!description && !shortDescription)) {
      return res.status(400).json({
        success: false,
        message: 'Name and description are required'
      });
    }

    const created = await initiativeService.createInitiative(req.body, req.user);
    return res.status(201).json({
      success: true,
      message: 'Initiative proposed successfully',
      data: created
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await initiativeService.updateInitiative(id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Initiative updated successfully',
      data: updated
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

export const remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await initiativeService.deleteInitiative(id);
    return res.status(200).json({
      success: true,
      message: 'Initiative deleted successfully',
      data: deleted
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};
