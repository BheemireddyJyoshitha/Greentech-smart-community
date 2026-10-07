import { readData, writeData } from '../data/db.js';

const FILE = 'initiatives.json';

/**
 * Initiatives Service
 * Handles resident project ideas and administrator status progression (Approve / Reject)
 */

export const getAllInitiatives = async () => {
  const data = await readData(FILE);
  return Array.isArray(data) ? data : [];
};

export const getInitiativeById = async (id) => {
  const list = await getAllInitiatives();
  const item = list.find((i) => String(i.id) === String(id));
  if (!item) {
    const error = new Error(`Initiative with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }
  return item;
};

export const createInitiative = async (initiativeData, user = null) => {
  const list = await getAllInitiatives();

  const newInitiative = {
    id: 'init-' + Date.now(),
    name: initiativeData.name?.trim() || '',
    category: initiativeData.category?.trim() || 'General',
    status: 'Pending',
    shortDescription: initiativeData.shortDescription?.trim() || initiativeData.description?.trim() || '',
    description: initiativeData.description?.trim() || initiativeData.shortDescription?.trim() || '',
    expectedBenefit: initiativeData.expectedBenefit?.trim() || '',
    submittedBy: initiativeData.submittedBy?.trim() || (user ? user.name : 'Resident'),
    userId: user ? user.id : null,
    date:
      initiativeData.date?.trim() ||
      new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  };

  list.unshift(newInitiative);
  await writeData(FILE, list);
  return newInitiative;
};

const VALID_INITIATIVE_STATUSES = [
  'Pending',
  'Approved',
  'Rejected',
  'In Progress',
  'Completed',
  'Planning',
  'Under Review'
];

export const updateInitiative = async (id, updateData) => {
  const list = await getAllInitiatives();
  const index = list.findIndex((i) => String(i.id) === String(id));

  if (index === -1) {
    const error = new Error(`Initiative with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }

  if (updateData.status !== undefined) {
    const matchedStatus = VALID_INITIATIVE_STATUSES.find(
      (s) => s.toLowerCase() === String(updateData.status).trim().toLowerCase()
    );
    if (!matchedStatus) {
      const error = new Error(
        `Invalid initiative status '${updateData.status}'. Must be one of: ${VALID_INITIATIVE_STATUSES.join(', ')}`
      );
      error.statusCode = 400;
      throw error;
    }
    updateData.status = matchedStatus;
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

export const deleteInitiative = async (id) => {
  const list = await getAllInitiatives();
  const index = list.findIndex((i) => String(i.id) === String(id));

  if (index === -1) {
    const error = new Error(`Initiative with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }

  const removed = list.splice(index, 1)[0];
  await writeData(FILE, list);
  return removed;
};
