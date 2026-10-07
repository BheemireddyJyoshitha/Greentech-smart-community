import * as projectService from '../services/projectService.js';

/**
 * Projects Controller
 * Handles Before → After community showcase projects
 */

export const getAll = async (req, res, next) => {
  try {
    const projects = await projectService.getAllProjects();
    return res.status(200).json({
      success: true,
      message: 'Projects retrieved successfully',
      data: projects
    });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const project = await projectService.getProjectById(id);
    return res.status(200).json({
      success: true,
      message: 'Project details retrieved successfully',
      data: project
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
    const { name, description } = req.body;

    if (!name || !description) {
      return res.status(400).json({
        success: false,
        message: 'Project name and description are required'
      });
    }

    const created = await projectService.createProject(req.body);
    return res.status(201).json({
      success: true,
      message: 'Before/After project created successfully',
      data: created
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await projectService.updateProject(id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Project updated successfully',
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
    const deleted = await projectService.deleteProject(id);
    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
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
