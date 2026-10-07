import { readData, writeData } from '../data/db.js';

const FILE = 'damageReports.json';

const VALID_STATUSES = ['Pending', 'Accepted', 'In Progress', 'Resolved'];

/**
 * Damage Reports Service
 * Handles maintenance reporting, resident-scoped filtering, and admin status updates
 */

export const getAllReports = async (user = null) => {
  const data = await readData(FILE);
  const list = Array.isArray(data) ? data : [];

  // Admins view all damage reports across the community
  if (!user || user.role === 'admin') {
    return list;
  }

  // Residents view their own submitted damage reports (plus default unowned seed reports)
  return list.filter(
    (r) =>
      !r.userId ||
      String(r.userId) === String(user.id) ||
      (r.userEmail && user.email && r.userEmail.toLowerCase() === user.email.toLowerCase())
  );
};

export const getReportById = async (id, user = null) => {
  const data = await readData(FILE);
  const list = Array.isArray(data) ? data : [];
  const item = list.find((r) => String(r.id) === String(id));

  if (!item) {
    const error = new Error(`Damage report with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }

  if (
    user &&
    user.role === 'resident' &&
    item.userId &&
    String(item.userId) !== String(user.id)
  ) {
    const error = new Error('Access denied. You can only view your own damage reports.');
    error.statusCode = 403;
    throw error;
  }

  return item;
};

export const createReport = async (reportData, user = null) => {
  const data = await readData(FILE);
  const list = Array.isArray(data) ? data : [];

  const newReport = {
    id: 'dmg-' + Date.now(),
    damageType: reportData.damageType?.trim() || 'General Maintenance',
    block: reportData.block?.trim() || 'Block 1',
    location: reportData.location?.trim() || 'Community Grounds',
    description: reportData.description?.trim() || '',
    status: 'Pending',
    date:
      reportData.date?.trim() ||
      new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    image: reportData.image || '',
    userId: user ? user.id : null,
    userEmail: user ? user.email : null,
    submittedBy: user ? user.name : reportData.submittedBy || 'Resident'
  };

  list.unshift(newReport);
  await writeData(FILE, list);
  return newReport;
};

export const updateReportStatus = async (id, status) => {
  const data = await readData(FILE);
  const list = Array.isArray(data) ? data : [];
  const index = list.findIndex((r) => String(r.id) === String(id));

  if (index === -1) {
    const error = new Error(`Damage report with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }

  const matchedStatus = VALID_STATUSES.find((s) => s.toLowerCase() === status.toLowerCase());
  if (!matchedStatus) {
    const error = new Error(`Invalid status '${status}'. Must be one of: ${VALID_STATUSES.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }

  list[index].status = matchedStatus;
  await writeData(FILE, list);
  return list[index];
};
