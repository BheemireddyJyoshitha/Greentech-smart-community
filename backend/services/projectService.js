import { readData, writeData } from '../data/db.js';

const FILE = 'projects.json';

/**
 * Projects Service
 * Handles physical community transformation records and impact metrics
 */

export const getAllProjects = async () => {
  const data = await readData(FILE);
  return Array.isArray(data) ? data : [];
};

export const getProjectById = async (id) => {
  const list = await getAllProjects();
  const project = list.find((p) => String(p.id) === String(id));
  if (!project) {
    const error = new Error(`Project with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }
  return project;
};

export const createProject = async (projectData) => {
  const list = await getAllProjects();

  const newProject = {
    id: 'proj-' + Date.now(),
    name: projectData.name?.trim() || '',
    relatedInitiative: projectData.relatedInitiative?.trim() || 'Community Enhancement',
    description: projectData.description?.trim() || '',
    beforeImage: projectData.beforeImage || '/images/projects/before-garden.jpg',
    afterImage: projectData.afterImage || '/images/projects/after-garden.jpg',
    completionDate: projectData.completionDate?.trim() || new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    communityImpact: projectData.communityImpact?.trim() || 'Neighborhood enhancement'
  };

  list.unshift(newProject);
  await writeData(FILE, list);
  return newProject;
};

export const updateProject = async (id, updateData) => {
  const list = await getAllProjects();
  const index = list.findIndex((p) => String(p.id) === String(id));

  if (index === -1) {
    const error = new Error(`Project with ID '${id}' not found`);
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

export const deleteProject = async (id) => {
  const list = await getAllProjects();
  const index = list.findIndex((p) => String(p.id) === String(id));

  if (index === -1) {
    const error = new Error(`Project with ID '${id}' not found`);
    error.statusCode = 404;
    throw error;
  }

  const removed = list.splice(index, 1)[0];
  await writeData(FILE, list);
  return removed;
};
