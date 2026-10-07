import { readData, writeData } from '../data/db.js';

const FILE = 'impact.json';

const DEFAULT_IMPACT = {
  summary: {
    totalTreesPlanted: 128,
    totalWasteRecycledKg: 3850,
    totalWaterSavedL: 14200,
    totalEnergySavedKwh: 4820,
    totalVolunteers: 340,
    totalCompletedInitiatives: 18
  },
  months: []
};

/**
 * Monthly Impact Service
 * Manages environmental savings metrics and monthly record timelines
 */

export const getImpactData = async () => {
  const data = await readData(FILE);
  return data || DEFAULT_IMPACT;
};

export const getImpactByMonth = async (monthQuery) => {
  const data = await getImpactData();
  const normalizedQuery = decodeURIComponent(monthQuery).toLowerCase().replace(/[-_]/g, ' ').trim();

  const record = (data.months || []).find(
    (m) => m.month.toLowerCase().trim() === normalizedQuery ||
           m.month.toLowerCase().startsWith(normalizedQuery)
  );

  if (!record) {
    const error = new Error(`Impact record for month '${monthQuery}' not found`);
    error.statusCode = 404;
    throw error;
  }

  return record;
};

export const addMonthlyImpact = async (monthData) => {
  const data = await getImpactData();

  const newMonth = {
    month: monthData.month?.trim() || 'New Month 2026',
    status: monthData.status?.trim() || 'In Progress',
    treesPlanted: Number(monthData.treesPlanted) || 0,
    treesTarget: Number(monthData.treesTarget) || 40,
    wasteRecycledKg: Number(monthData.wasteRecycledKg) || 0,
    wasteTarget: Number(monthData.wasteTarget) || 150,
    waterSavedL: Number(monthData.waterSavedL) || 0,
    waterTarget: Number(monthData.waterTarget) || 4000,
    energySavedKwh: Number(monthData.energySavedKwh) || 0,
    energyTarget: Number(monthData.energyTarget) || 1500,
    volunteers: Number(monthData.volunteers) || 0,
    volunteersTarget: Number(monthData.volunteersTarget) || 100,
    completedInitiatives: Number(monthData.completedInitiatives) || 0,
    completedInitiativesTarget: Number(monthData.completedInitiativesTarget) || 8,
    highlight: monthData.highlight?.trim() || ''
  };

  data.months = data.months || [];
  data.months.unshift(newMonth);

  // Recalculate cumulative totals
  data.summary = {
    totalTreesPlanted: data.months.reduce((sum, m) => sum + (m.treesPlanted || 0), 0),
    totalWasteRecycledKg: data.months.reduce((sum, m) => sum + (m.wasteRecycledKg || 0), 0),
    totalWaterSavedL: data.months.reduce((sum, m) => sum + (m.waterSavedL || 0), 0),
    totalEnergySavedKwh: data.months.reduce((sum, m) => sum + (m.energySavedKwh || 0), 0),
    totalVolunteers: data.months.reduce((sum, m) => sum + (m.volunteers || 0), 0),
    totalCompletedInitiatives: data.months.reduce((sum, m) => sum + (m.completedInitiatives || 0), 0)
  };

  await writeData(FILE, data);
  return newMonth;
};

export const updateMonthlyImpact = async (monthQuery, updateData) => {
  const data = await getImpactData();
  const normalizedQuery = decodeURIComponent(monthQuery).toLowerCase().replace(/[-_]/g, ' ').trim();

  data.months = data.months || [];
  const index = data.months.findIndex(
    (m) => m.month.toLowerCase().trim() === normalizedQuery ||
           m.month.toLowerCase().startsWith(normalizedQuery)
  );

  if (index === -1) {
    const error = new Error(`Impact record for month '${monthQuery}' not found`);
    error.statusCode = 404;
    throw error;
  }

  const numericFields = [
    'treesPlanted',
    'treesTarget',
    'wasteRecycledKg',
    'wasteTarget',
    'waterSavedL',
    'waterTarget',
    'energySavedKwh',
    'energyTarget',
    'volunteers',
    'volunteersTarget',
    'completedInitiatives',
    'completedInitiativesTarget'
  ];

  const sanitizedUpdate = { ...updateData };
  for (const field of numericFields) {
    if (sanitizedUpdate[field] !== undefined) {
      const val = Number(sanitizedUpdate[field]);
      if (Number.isNaN(val) || val < 0) {
        const error = new Error(`Invalid value for '${field}'. Must be a non-negative number.`);
        error.statusCode = 400;
        throw error;
      }
      sanitizedUpdate[field] = val;
    }
  }

  const updated = {
    ...data.months[index],
    ...sanitizedUpdate
  };

  data.months[index] = updated;

  // Recalculate cumulative totals
  data.summary = {
    totalTreesPlanted: data.months.reduce((sum, m) => sum + (m.treesPlanted || 0), 0),
    totalWasteRecycledKg: data.months.reduce((sum, m) => sum + (m.wasteRecycledKg || 0), 0),
    totalWaterSavedL: data.months.reduce((sum, m) => sum + (m.waterSavedL || 0), 0),
    totalEnergySavedKwh: data.months.reduce((sum, m) => sum + (m.energySavedKwh || 0), 0),
    totalVolunteers: data.months.reduce((sum, m) => sum + (m.volunteers || 0), 0),
    totalCompletedInitiatives: data.months.reduce((sum, m) => sum + (m.completedInitiatives || 0), 0)
  };

  await writeData(FILE, data);
  return updated;
};
