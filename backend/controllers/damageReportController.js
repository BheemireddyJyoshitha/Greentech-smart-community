import * as damageReportService from '../services/damageReportService.js';

/**
 * Damage Reports Controller
 * Coordinates maintenance issue submissions, resident-scoped views, and admin resolution workflows
 */

export const getAll = async (req, res, next) => {
  try {
    const reports = await damageReportService.getAllReports(req.user);
    return res.status(200).json({
      success: true,
      message: 'Damage reports retrieved successfully',
      data: reports
    });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const report = await damageReportService.getReportById(id, req.user);
    return res.status(200).json({
      success: true,
      message: 'Damage report retrieved successfully',
      data: report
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
    const { damageType, block, description } = req.body;

    if (!damageType || !block || !description) {
      return res.status(400).json({
        success: false,
        message: 'damageType, block, and description are required'
      });
    }

    const created = await damageReportService.createReport(req.body, req.user);
    return res.status(201).json({
      success: true,
      message: 'Damage report logged successfully',
      data: created
    });
  } catch (error) {
    next(error);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status field is required (Pending, Accepted, In Progress, Resolved)'
      });
    }

    const updated = await damageReportService.updateReportStatus(id, status);
    return res.status(200).json({
      success: true,
      message: `Damage report status updated to '${updated.status}'`,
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
