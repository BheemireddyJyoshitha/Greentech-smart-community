import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Data Access Layer (JSON-backed temporary storage)
 * Reads and persists data in backend/data/*.json files
 */
export const readData = async (fileName) => {
  const filePath = path.join(__dirname, fileName);
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
};

export const writeData = async (fileName, data) => {
  const filePath = path.join(__dirname, fileName);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
  return data;
};
