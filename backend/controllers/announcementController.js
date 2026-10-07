import * as announcementService from '../services/announcementService.js';

/**
 * Announcements Controller
 * Handles CRUD operations for announcements
 */

export const getAll = async (req, res, next) => {
  try {
    const announcements = await announcementService.getAllAnnouncements();
    return res.status(200).json({
      success: true,
      message: 'Announcements retrieved successfully',
      data: announcements
    });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const announcement = await announcementService.getAnnouncementById(id);
    return res.status(200).json({
      success: true,
      message: 'Announcement details retrieved successfully',
      data: announcement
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
    const { title, shortDescription, description } = req.body;
    const desc = shortDescription || description;

    if (!title || !String(title).trim() || !desc || !String(desc).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title and shortDescription are required'
      });
    }

    const created = await announcementService.createAnnouncement({
      ...req.body,
      shortDescription: String(desc).trim()
    });
    return res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      data: created
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await announcementService.updateAnnouncement(id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Announcement updated successfully',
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
    const deleted = await announcementService.deleteAnnouncement(id);
    return res.status(200).json({
      success: true,
      message: 'Announcement deleted successfully',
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
