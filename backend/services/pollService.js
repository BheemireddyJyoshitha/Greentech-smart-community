import { readData, writeData } from '../data/db.js';

const FILE = 'polls.json';

/**
 * Polls Service
 * Handles resident priority voting, option tabulations, and admin poll management
 */

export const getAllPolls = async () => {
  const data = await readData(FILE);
  return Array.isArray(data) ? data : [];
};

export const getPollById = async (id) => {
  const list = await getAllPolls();
  const poll = list.find((p) => String(p.id) === String(id));
  if (!poll) {
    const error = new Error(`Poll with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }
  return poll;
};

export const createPoll = async ({ question, options, category, startDate, endDate }) => {
  const list = await getAllPolls();

  const formattedOptions = (options || []).map((opt, idx) => {
    if (typeof opt === 'string') {
      return { id: `opt-${idx + 1}`, text: opt.trim(), votes: 0 };
    }
    return {
      id: opt.id || `opt-${idx + 1}`,
      text: opt.text || `Option ${idx + 1}`,
      votes: opt.votes || 0
    };
  });

  const newPoll = {
    id: 'poll-' + Date.now(),
    category: category || 'Official Community Vote',
    question: question.trim(),
    options: formattedOptions,
    startDate: startDate || 'Immediate',
    endDate: endDate || 'Open',
    totalVotes: 0,
    createdAt: new Date().toISOString()
  };

  list.unshift(newPoll);
  await writeData(FILE, list);
  return newPoll;
};

export const updatePoll = async (id, updateData) => {
  const list = await getAllPolls();
  const index = list.findIndex((p) => String(p.id) === String(id));

  if (index === -1) {
    const error = new Error(`Poll with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }

  const updated = {
    ...list[index],
    ...updateData,
    id: list[index].id
  };

  list[index] = updated;
  await writeData(FILE, list);
  return updated;
};

export const deletePoll = async (id) => {
  const list = await getAllPolls();
  const index = list.findIndex((p) => String(p.id) === String(id));

  if (index === -1) {
    const error = new Error(`Poll with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }

  const removed = list.splice(index, 1)[0];
  await writeData(FILE, list);
  return removed;
};

export const votePoll = async (pollId, { optionId }) => {
  const list = await getAllPolls();
  const index = list.findIndex((p) => String(p.id) === String(pollId));

  if (index === -1) {
    const error = new Error(`Poll with ID '${pollId}' not found`);
    error.statusCode = 404;
    throw error;
  }

  const poll = list[index];
  const option = poll.options.find((opt) => String(opt.id) === String(optionId));

  if (!option) {
    const error = new Error(`Option with ID '${optionId}' not found in poll '${pollId}'`);
    error.statusCode = 400;
    throw error;
  }

  option.votes = (option.votes || 0) + 1;
  poll.totalVotes = poll.options.reduce((sum, opt) => sum + (opt.votes || 0), 0);

  list[index] = poll;
  await writeData(FILE, list);
  return poll;
};
