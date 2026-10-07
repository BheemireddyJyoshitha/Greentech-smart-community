import * as pollService from '../services/pollService.js';

/**
 * Polls Controller
 * Handles retrieval, creation, modification, deletion, and voting on community polls
 */

export const getAll = async (req, res, next) => {
  try {
    const polls = await pollService.getAllPolls();
    return res.status(200).json({
      success: true,
      message: 'Polls retrieved successfully',
      data: polls
    });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const poll = await pollService.getPollById(id);
    return res.status(200).json({
      success: true,
      message: 'Poll retrieved successfully',
      data: poll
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
    const { question, options, category, startDate, endDate } = req.body;

    if (!question || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'A poll question and at least 2 options are required'
      });
    }

    const created = await pollService.createPoll({ question, options, category, startDate, endDate });
    return res.status(201).json({
      success: true,
      message: 'Poll created successfully',
      data: created
    });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await pollService.updatePoll(id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Poll updated successfully',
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
    const deleted = await pollService.deletePoll(id);
    return res.status(200).json({
      success: true,
      message: 'Poll deleted successfully',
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

export const vote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { optionId } = req.body;

    if (!optionId) {
      return res.status(400).json({
        success: false,
        message: 'optionId is required to record a vote'
      });
    }

    const updatedPoll = await pollService.votePoll(id, { optionId });
    return res.status(200).json({
      success: true,
      message: 'Vote recorded successfully',
      data: updatedPoll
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
