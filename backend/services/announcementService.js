import { readData, writeData } from '../data/db.js';

const FILE = 'announcements.json';

/**
 * Announcements Service
 * Business logic for community news & bulletins
 */

export const getAllAnnouncements = async () => {
  const data = await readData(FILE);
  return Array.isArray(data) ? data : [];
};

export const getAnnouncementById = async (id) => {
  const list = await getAllAnnouncements();
  const item = list.find((a) => String(a.id) === String(id));
  if (!item) {
    const error = new Error(`Announcement with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }
  return item;
};

export const createAnnouncement = async (announcementData) => {
  const list = await getAllAnnouncements();

  const newAnnouncement = {
    id: 'ann-' + Date.now(),
    title: announcementData.title?.trim() || '',
    relatedInitiative: announcementData.relatedInitiative?.trim() || 'General Announcement',
    location: announcementData.location?.trim() || 'Community Wide',
    date: announcementData.date?.trim() || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    shortDescription: announcementData.shortDescription?.trim() || '',
    details: announcementData.details?.trim() || announcementData.shortDescription?.trim() || '',
    image: announcementData.image || ''
  };

  list.unshift(newAnnouncement);
  await writeData(FILE, list);
  return newAnnouncement;
};

export const updateAnnouncement = async (id, updateData) => {
  const list = await getAllAnnouncements();
  const index = list.findIndex((a) => String(a.id) === String(id));

  if (index === -1) {
    const error = new Error(`Announcement with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }

  const updated = {
    ...list[index],
    ...updateData,
    id: list[index].id // immutable ID
  };

  list[index] = updated;
  await writeData(FILE, list);
  return updated;
};

export const deleteAnnouncement = async (id) => {
  const list = await getAllAnnouncements();
  const index = list.findIndex((a) => String(a.id) === String(id));

  if (index === -1) {
    const error = new Error(`Announcement with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }

  const removed = list.splice(index, 1)[0];
  await writeData(FILE, list);
  return removed;
};
