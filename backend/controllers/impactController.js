import * as impactService from '../services/impactService.js';

/**
 * Monthly Impact Controller
 * Handles requests for cumulative metrics and monthly conservation records
 */

export const getImpact = async (req, res, next) => {
  try {
    const impact = await impactService.getImpactData();
    return res.status(200).json({
      success: true,
      message: 'Impact data retrieved successfully',
      data: impact
    });
  } catch (error) {
    next(error);
  }
};

export const getByMonth = async (req, res, next) => {
  try {
    const { month } = req.params;
    const record = await impactService.getImpactByMonth(month);
    return res.status(200).json({
      success: true,
      message: `Impact record for '${month}' retrieved successfully`,
      data: record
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
    const { month } = req.body;

    if (!month) {
      return res.status(400).json({
        success: false,
        message: 'Month field is required (e.g., "November 2026")'
      });
    }

    const created = await impactService.addMonthlyImpact(req.body);
    return res.status(201).json({
      success: true,
      message: 'Monthly impact record created successfully',
      data: created
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const { month } = req.params;
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Update payload cannot be empty'
      });
    }
    const updated = await impactService.updateMonthlyImpact(month, req.body);
    return res.status(200).json({
      success: true,
      message: `Monthly impact record for '${month}' updated successfully`,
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
