/**
 * Smart Community Initiatives - Domain Models & Data Contracts
 * 
 * Purpose of models/ folder:
 * Defines domain entities, schemas, and object shapes for data validation.
 * In subsequent stages, these models will map directly to database collections/tables
 * (e.g., Mongoose schemas or PostgreSQL ORM definitions).
 */

/**
 * Community Overview Entity
 * @typedef {Object} CommunityOverview
 * @property {number} blocks - Total residential blocks
 * @property {number} families - Total resident families
 * @property {number} residents - Total community residents
 * @property {number} activeInitiatives - Count of active initiatives
 */

/**
 * User Entity
 * @typedef {Object} User
 * @property {string|number} id - Unique user identifier
 * @property {string} name - Resident or administrator full name
 * @property {string} email - Email address
 * @property {string} password - Hashed password
 * @property {'resident'|'admin'} role - Access control role
 */

/**
 * Announcement Entity
 * @typedef {Object} Announcement
 * @property {string} id - Unique announcement identifier
 * @property {string} title - Broadcast title
 * @property {string} relatedInitiative - Associated community initiative
 * @property {string} location - Meeting/event location
 * @property {string} date - Date string
 * @property {string} shortDescription - Summary text
 * @property {string} details - Extended markdown/HTML details
 * @property {string} image - Image asset path
 */

/**
 * Initiative Suggestion Entity
 * @typedef {Object} InitiativeSuggestion
 * @property {string} id - Unique initiative identifier
 * @property {string} name - Initiative name
 * @property {string} category - Environment | Cleanliness | Water | Energy | Community
 * @property {string} description - Problem statement and plan
 * @property {string} expectedBenefit - Expected neighborhood benefit
 * @property {string} submittedBy - Resident name & block
 * @property {'Pending'|'Approved'|'Rejected'|'Completed'} status - Review workflow state
 * @property {string} date - Submission date
 */

/**
 * Damage Report Entity
 * @typedef {Object} DamageReport
 * @property {string} id - Unique ticket identifier
 * @property {string} damageType - Broken Street Light | Damaged Pathway | Waste Bin | etc.
 * @property {string} block - Block identifier
 * @property {string} location - Specific landmark or coordinates
 * @property {string} description - Detailed issue description
 * @property {'Pending'|'Accepted'|'In Progress'|'Resolved'} status - Maintenance lifecycle status
 * @property {string} [image] - Optional photo URL
 * @property {string} date - Reported date
 */

/**
 * Community Poll Entity
 * @typedef {Object} Poll
 * @property {string} id - Unique poll identifier
 * @property {string} question - Question posed to residents
 * @property {Array<{id: string, text: string, votes: number}>} options - Survey choices
 * @property {string} [startDate] - Poll start date
 * @property {string} [endDate] - Poll closing date
 */

/**
 * Before/After Project Entity
 * @typedef {Object} Project
 * @property {string} id - Unique project identifier
 * @property {string} name - Project name
 * @property {string} relatedInitiative - Linked initiative
 * @property {string} description - Transformation description
 * @property {string} beforeImage - Before photo path
 * @property {string} afterImage - After photo path
 * @property {string} completionDate - Date of completion
 * @property {string} communityImpact - Quantified impact metrics
 */

export const MODELS_INFO = {
  version: '1.0.0',
  description: 'Entity schemas for Smart Community Initiatives REST API'
};
