/**
 * =============================================================================
 * SMART COMMUNITY INITIATIVES - SINGLE SHARED FRONTEND DATA STORE
 * =============================================================================
 * 
 * Acts as the single source of truth for all frontend pages (Resident & Admin)
 * using localStorage.
 * 
 * Data Flow:
 *   Initial Seed JSON -> localStorage -> Shared Application Data
 * 
 * All pages (Dashboard, Initiatives, Polls, Damage Reports, Projects, Impact,
 * Admin Dashboard, Admin Management Console) read and write through this store.
 * =============================================================================
 */

(function (global) {
  'use strict';

  const KEYS = {
    INITIALIZED: 'sc_datastore_initialized_v1',
    ANNOUNCEMENTS: 'sc_announcements',
    INITIATIVES: 'sc_initiatives',
    POLLS: 'sc_polls',
    POLL_VOTES: 'sc_poll_votes',
    DAMAGE_REPORTS: 'sc_damage_reports',
    PROJECTS: 'sc_projects',
    IMPACT: 'sc_impact_reports',
    COMMUNITY: 'sc_community',
    USERS: 'sc_users'
  };

  /* ===========================================================================
   * INITIAL SEED DATA (Used only on first application load)
   * =========================================================================== */

  const SEED_COMMUNITY = {
    blocks: 8,
    families: 420,
    residents: 1280,
    activeInitiatives: 12
  };

  const SEED_USERS = [
    {
      id: 'resident-001',
      name: 'Resident User',
      email: 'resident@example.com',
      password: 'resident123',
      role: 'resident'
    },
    {
      id: 'admin-001',
      name: 'Community Admin',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    }
  ];

  const SEED_ANNOUNCEMENTS = [
    {
      id: 'ann-1',
      title: 'Community Herb & Vegetable Garden Phase 2 Groundbreaking',
      relatedInitiative: 'Green Spaces & Urban Agriculture',
      location: 'Behind Block 4 Community Plot',
      date: 'October 2, 2026',
      shortDescription:
        'Ground preparation begins this Saturday behind Block 4. All families and gardening enthusiasts are invited to participate in planting native herbs and saplings.',
      image: '/images/announcement_garden.jpg',
      details:
        "The community urban garden initiative is expanding into its second phase with 16 new raised wooden beds, composting stations, and drip irrigation. Families who wish to reserve a planter box can register during Saturday's orientation."
    },
    {
      id: 'ann-2',
      title: 'Installation of Energy-Saving Solar Pathway Bollards',
      relatedInitiative: 'Solar Pathway Lighting Initiative',
      location: 'Central Greenway & Blocks 1–6',
      date: 'September 28, 2026',
      shortDescription:
        'Installation of 45 solar bollard lights along the central greenway and walking loop has completed, reducing night energy usage by 38%.',
      image: '/images/announcement_solar.jpg',
      details:
        'Contractors have completed lighting upgrades across Blocks 1 through 6. The motion-sensing ambient LED pathway lights ensure continuous nocturnal visibility while reducing grid electricity reliance.'
    },
    {
      id: 'ann-3',
      title: 'Quarterly Electronic Waste & Battery Recycling Drive',
      relatedInitiative: 'Zero-Waste Residential Campaign',
      location: 'Block 3 Community Pavilion',
      date: 'September 22, 2026',
      shortDescription:
        'Drop-off bins for old electronics, cables, batteries, and appliances are now stationed at the Block 3 community pavilion through Sunday.',
      image: null,
      details:
        'In partnership with local certified e-waste processors, all collected electronics will be safely dismantled, recycled, and diverted from landfills. Bring your old gadgets to the marked collection bins.'
    }
  ];

  const SEED_INITIATIVES = [
    {
      id: 'sug-1',
      name: 'Rainwater Harvesting & Garden Irrigation',
      category: 'Water',
      shortDescription:
        'Installation of rooftop catchment barrels on Block 1 & 2 community halls to feed drip irrigation.',
      description:
        'Installation of rooftop catchment barrels on Block 1 & 2 community halls to feed gravity-assisted drip irrigation lines for neighborhood greenery.',
      expectedBenefit: 'Reduces municipal water usage for garden irrigation by 40%.',
      submittedBy: 'Resident (Block A)',
      status: 'Pending',
      date: 'October 1, 2026'
    },
    {
      id: 'sug-2',
      name: 'Community Herb Garden & Composting Hub',
      category: 'Environment',
      shortDescription:
        'Transforming the vacant plot behind Block 4 into raised herb and vegetable planters.',
      description:
        'Transforming the vacant plot behind Block 4 into raised herb and vegetable planters with organic composting stations.',
      expectedBenefit: 'Provides fresh organic produce and promotes neighborhood cohesion.',
      submittedBy: 'Resident (Block C)',
      status: 'Approved',
      date: 'September 15, 2026'
    },
    {
      id: 'sug-3',
      name: 'Solar Pathway Lighting & Energy Autonomy',
      category: 'Energy',
      shortDescription:
        'Installing solar-powered LED pathway luminaires along pedestrian routes to enhance evening safety.',
      description:
        'Installing solar-powered LED pathway luminaires along pedestrian routes to enhance evening safety and decrease common area power bills.',
      expectedBenefit: '38% reduction in common nighttime electricity consumption.',
      submittedBy: 'Resident (Block B)',
      status: 'In Progress',
      date: 'September 5, 2026'
    },
    {
      id: 'sug-4',
      name: 'Quarterly E-Waste Collection Hub',
      category: 'Cleanliness',
      shortDescription: 'Quarterly drop-off hub for old electronics and appliance recycling.',
      description: 'Quarterly drop-off hub for old electronics, batteries, and appliance recycling at Block 3 pavilion.',
      expectedBenefit: 'Safely diverts hazardous electronic waste from municipal landfills.',
      submittedBy: 'Resident (Block B)',
      status: 'Completed',
      date: 'August 20, 2026'
    }
  ];

  const SEED_POLLS = [
    {
      id: 'poll-1',
      category: 'Infrastructure & Parks',
      question: 'Which amenity should the community prioritize for the Central Park area in Q4?',
      startDate: 'October 1, 2026',
      endDate: 'October 31, 2026',
      status: 'Active',
      options: [
        { id: 'opt-1', text: 'Additional shaded bench seating & gazebo', votes: 48 },
        { id: 'opt-2', text: 'Dedicated fenced dog recreation zone', votes: 72 },
        { id: 'opt-3', text: 'Outdoor calisthenics & fitness equipment', votes: 53 },
        { id: 'opt-4', text: 'Covered bicycle repair & air pump station', votes: 31 }
      ],
      totalVotes: 204
    },
    {
      id: 'poll-2',
      category: 'Community Events',
      question: 'Preferred frequency for community weekend organic farmers & artisans market:',
      startDate: 'October 1, 2026',
      endDate: 'October 25, 2026',
      status: 'Active',
      options: [
        { id: 'opt-a', text: 'Every Saturday morning (Weekly)', votes: 64 },
        { id: 'opt-b', text: 'Bi-weekly (Twice a month)', votes: 95 },
        { id: 'opt-c', text: 'Monthly festival edition', votes: 27 }
      ],
      totalVotes: 186
    }
  ];

  const SEED_DAMAGE_REPORTS = [
    {
      id: 'rep-1',
      damageType: 'Broken Street Light',
      block: 'Block C',
      location: 'Near East Gate & Guest Parking',
      description: 'Solar luminaire #14 flickers intermittently after sunset, making the walkway dark.',
      image: null,
      status: 'Pending',
      submittedBy: 'Resident',
      date: 'October 2, 2026'
    },
    {
      id: 'rep-2',
      damageType: 'Damaged Pathway',
      block: 'Block A',
      location: 'Central Lawn Jogging Track',
      description: 'A loose paving brick has created a slight tripping hazard near the children fountain.',
      image: null,
      status: 'In Progress',
      submittedBy: 'Resident',
      date: 'September 28, 2026'
    },
    {
      id: 'rep-3',
      damageType: 'Waste Bin',
      block: 'Block B',
      location: 'Courtyard Recycling Station',
      description: 'Lid hinge on the organic composting barrel is cracked and needs re-attachment.',
      image: null,
      status: 'Resolved',
      submittedBy: 'Resident',
      date: 'September 19, 2026'
    }
  ];

  const SEED_PROJECTS = [
    {
      id: 'proj-1',
      name: 'Community Garden Restoration',
      relatedInitiative: 'Green Spaces & Urban Agriculture',
      description:
        'Transformed an untended 450 sq. meter weed patch into 16 raised wooden planter boxes, composting barrels, and native pollinator beds.',
      beforeImage: '/images/projects/before-garden.jpg',
      afterImage: '/images/projects/after-garden.jpg',
      completionDate: 'October 2026',
      communityImpact: '25 plants added · 18 residents participated'
    },
    {
      id: 'proj-2',
      name: 'Central Greenway Solar Pathway Lighting',
      relatedInitiative: 'Sustainability & Neighborhood Safety',
      description:
        'Replaced dark, cracked pedestrian pavement with permeable paving and 45 autonomous motion-sensing solar LED bollards.',
      beforeImage: '/images/projects/before-pathway.jpg',
      afterImage: '/images/projects/after-pathway.jpg',
      completionDate: 'September 2026',
      communityImpact: '45 solar lights installed · 38% reduction in common nighttime electricity usage'
    }
  ];

  const SEED_IMPACT = {
    summary: {
      totalTreesPlanted: 128,
      totalWasteRecycledKg: 476,
      totalWaterSavedL: 14200,
      totalEnergySavedKwh: 4820,
      totalVolunteers: 340,
      totalCompletedInitiatives: 18
    },
    months: [
      {
        month: 'October 2026',
        status: 'In Progress',
        treesPlanted: 32,
        treesTarget: 40,
        wasteRecycledKg: 126,
        wasteTarget: 150,
        waterSavedL: 3250,
        waterTarget: 4000,
        energySavedKwh: 1240,
        energyTarget: 1500,
        volunteers: 84,
        volunteersTarget: 100,
        completedInitiatives: 7,
        completedInitiativesTarget: 8,
        highlight:
          'Groundbreaking of Block 4 Herb Garden & expansion of solar pathway lighting to the West Loop.'
      },
      {
        month: 'September 2026',
        status: 'Completed',
        treesPlanted: 42,
        treesTarget: 40,
        wasteRecycledKg: 145,
        wasteTarget: 140,
        waterSavedL: 4100,
        waterTarget: 4000,
        energySavedKwh: 1380,
        energyTarget: 1300,
        volunteers: 96,
        volunteersTarget: 90,
        completedInitiatives: 5,
        completedInitiativesTarget: 5,
        highlight:
          'Central Greenway pedestrian solar lighting completed; 45 solar bollards operational.'
      },
      {
        month: 'August 2026',
        status: 'Completed',
        treesPlanted: 30,
        treesTarget: 35,
        wasteRecycledKg: 110,
        wasteTarget: 120,
        waterSavedL: 3600,
        waterTarget: 3500,
        energySavedKwh: 1150,
        energyTarget: 1200,
        volunteers: 82,
        volunteersTarget: 80,
        completedInitiatives: 3,
        completedInitiativesTarget: 4,
        highlight:
          'Rooftop rainwater harvesting barrels installed on Block 1 & 2 community sheds.'
      },
      {
        month: 'July 2026',
        status: 'Completed',
        treesPlanted: 24,
        treesTarget: 25,
        wasteRecycledKg: 95,
        wasteTarget: 100,
        waterSavedL: 3250,
        waterTarget: 3000,
        energySavedKwh: 1050,
        energyTarget: 1000,
        volunteers: 78,
        volunteersTarget: 75,
        completedInitiatives: 3,
        completedInitiativesTarget: 3,
        highlight:
          'Inaugural community clean-up drive and launch of household organic waste composting.'
      }
    ]
  };

  /* ===========================================================================
   * INTERNAL STORAGE HELPERS
   * =========================================================================== */

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null && raw !== undefined) {
        return JSON.parse(raw);
      }
    } catch (err) {
      console.warn(`Error reading ${key} from localStorage:`, err);
    }
    return fallback;
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error(`Error writing ${key} to localStorage:`, err);
    }
    return value;
  }

  function mergeById(primaryList = [], secondaryList = []) {
    const map = new Map();
    [...primaryList, ...secondaryList].forEach((item) => {
      if (item && item.id && !map.has(String(item.id))) {
        map.set(String(item.id), item);
      }
    });
    return Array.from(map.values());
  }

  /**
   * Initialize the shared data store on first application load.
   * Ensures every collection exists in localStorage and migrates any legacy keys.
   */
  function initializeDataStore() {
    try {
      // 1. Announcements
      if (localStorage.getItem(KEYS.ANNOUNCEMENTS) === null) {
        const legacyAnn = readStorage('community_announcements', []);
        writeStorage(KEYS.ANNOUNCEMENTS, mergeById(legacyAnn, SEED_ANNOUNCEMENTS));
      }

      // 2. Initiatives
      if (localStorage.getItem(KEYS.INITIATIVES) === null) {
        const legacyInit = readStorage('resident_initiatives', []);
        writeStorage(KEYS.INITIATIVES, mergeById(legacyInit, SEED_INITIATIVES));
      }

      // 3. Polls
      if (localStorage.getItem(KEYS.POLLS) === null) {
        const legacyPolls = readStorage('community_polls', []);
        writeStorage(KEYS.POLLS, mergeById(legacyPolls, SEED_POLLS));
      }

      // 4. Poll Votes map
      if (localStorage.getItem(KEYS.POLL_VOTES) === null) {
        writeStorage(KEYS.POLL_VOTES, {});
      }

      // 5. Damage Reports
      if (localStorage.getItem(KEYS.DAMAGE_REPORTS) === null) {
        const legacyReports = readStorage('resident_damage_reports', []);
        writeStorage(KEYS.DAMAGE_REPORTS, mergeById(legacyReports, SEED_DAMAGE_REPORTS));
      }

      // 6. Projects
      if (localStorage.getItem(KEYS.PROJECTS) === null) {
        const legacyProjects = readStorage('community_projects', []);
        writeStorage(KEYS.PROJECTS, mergeById(legacyProjects, SEED_PROJECTS));
      }

      // 7. Impact Reports
      if (localStorage.getItem(KEYS.IMPACT) === null) {
        writeStorage(KEYS.IMPACT, SEED_IMPACT);
      }

      // 8. Community Overview
      if (localStorage.getItem(KEYS.COMMUNITY) === null) {
        writeStorage(KEYS.COMMUNITY, SEED_COMMUNITY);
      }

      // 9. Users
      if (localStorage.getItem(KEYS.USERS) === null) {
        writeStorage(KEYS.USERS, SEED_USERS);
      }

      localStorage.setItem(KEYS.INITIALIZED, 'true');
    } catch (err) {
      console.error('Error initializing shared DataStore:', err);
    }
  }

  /* ===========================================================================
   * 1. ANNOUNCEMENTS
   * =========================================================================== */

  function getAnnouncements() {
    initializeDataStore();
    return readStorage(KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS);
  }

  function saveAnnouncements(data) {
    const list = Array.isArray(data) ? data : [];
    writeStorage(KEYS.ANNOUNCEMENTS, list);
    writeStorage('community_announcements', list);
    return list;
  }

  function createAnnouncement(item) {
    const list = getAnnouncements();
    const newAnn = {
      id: item.id || 'ann-' + Date.now(),
      title: String(item.title || '').trim(),
      relatedInitiative: String(item.relatedInitiative || 'Community Initiative').trim(),
      location: String(item.location || 'Community Grounds').trim(),
      date:
        item.date ||
        new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      shortDescription: String(item.shortDescription || item.description || '').trim(),
      details: String(item.details || item.shortDescription || item.description || '').trim(),
      image: item.image !== undefined ? item.image : '/images/community_hero.jpg'
    };
    list.unshift(newAnn);
    saveAnnouncements(list);
    return newAnn;
  }

  function updateAnnouncement(id, updates) {
    const list = getAnnouncements();
    const idx = list.findIndex((a) => String(a.id) === String(id));
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates, id: list[idx].id };
      saveAnnouncements(list);
      return list[idx];
    }
    return null;
  }

  function deleteAnnouncement(id) {
    const list = getAnnouncements();
    const filtered = list.filter((a) => String(a.id) !== String(id));
    saveAnnouncements(filtered);
    return true;
  }

  /* ===========================================================================
   * 2. INITIATIVES & SUGGESTIONS
   * =========================================================================== */

  function getInitiatives() {
    initializeDataStore();
    return readStorage(KEYS.INITIATIVES, SEED_INITIATIVES);
  }

  function saveInitiatives(data) {
    const list = Array.isArray(data) ? data : [];
    writeStorage(KEYS.INITIATIVES, list);
    writeStorage('resident_initiatives', list);
    return list;
  }

  function createInitiative(item) {
    const list = getInitiatives();
    const currentUser = global.getCurrentUser ? global.getCurrentUser() : null;
    const desc = String(item.description || item.shortDescription || '').trim();
    const newInit = {
      id: item.id || 'sug-' + Date.now(),
      name: String(item.name || '').trim(),
      category: String(item.category || 'General').trim(),
      shortDescription: String(item.shortDescription || desc).trim(),
      description: desc,
      expectedBenefit: String(item.expectedBenefit || 'Community betterment').trim(),
      submittedBy: item.submittedBy || (currentUser ? currentUser.name : 'Resident'),
      status: item.status || 'Pending',
      date:
        item.date ||
        new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    };
    list.unshift(newInit);
    saveInitiatives(list);
    return newInit;
  }

  function updateInitiative(id, updates) {
    const list = getInitiatives();
    const idx = list.findIndex((i) => String(i.id) === String(id));
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates, id: list[idx].id };
      saveInitiatives(list);
      return list[idx];
    }
    return null;
  }

  function deleteInitiative(id) {
    const list = getInitiatives();
    const filtered = list.filter((i) => String(i.id) !== String(id));
    saveInitiatives(filtered);
    return true;
  }

  /* ===========================================================================
   * 3. POLLS & VOTING
   * =========================================================================== */

  function getPolls() {
    initializeDataStore();
    return readStorage(KEYS.POLLS, SEED_POLLS);
  }

  function savePolls(data) {
    const list = Array.isArray(data) ? data : [];
    writeStorage(KEYS.POLLS, list);
    writeStorage('community_polls', list);
    return list;
  }

  function createPoll(item) {
    const list = getPolls();
    const pollId = item.id || 'poll-' + Date.now();
    const rawOptions = Array.isArray(item.options) ? item.options : [];
    const formattedOptions = rawOptions.map((opt, idx) => {
      if (typeof opt === 'string') {
        return { id: `${pollId}-opt-${idx + 1}`, text: opt.trim(), votes: 0 };
      }
      return {
        id: opt.id || `${pollId}-opt-${idx + 1}`,
        text: String(opt.text || `Option ${idx + 1}`).trim(),
        votes: Number(opt.votes) || 0
      };
    });

    const newPoll = {
      id: pollId,
      category: String(item.category || 'Official Community Vote').trim(),
      question: String(item.question || '').trim(),
      options: formattedOptions,
      startDate: item.startDate || 'Immediate',
      endDate: item.endDate || 'Open',
      status: item.status || 'Active',
      totalVotes: formattedOptions.reduce((sum, o) => sum + (o.votes || 0), 0)
    };

    list.unshift(newPoll);
    savePolls(list);
    return newPoll;
  }

  function updatePoll(id, updates) {
    const list = getPolls();
    const idx = list.findIndex((p) => String(p.id) === String(id));
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates, id: list[idx].id };
      savePolls(list);
      return list[idx];
    }
    return null;
  }

  function deletePoll(id) {
    const list = getPolls();
    const filtered = list.filter((p) => String(p.id) !== String(id));
    savePolls(filtered);
    return true;
  }

  function resolveUserVoteKey(userKey) {
    if (userKey) return String(userKey);
    const currentUser = global.getCurrentUser ? global.getCurrentUser() : null;
    if (currentUser && currentUser.email) return currentUser.email.toLowerCase();
    if (currentUser && currentUser.id) return String(currentUser.id);
    return 'resident';
  }

  function getUserVote(pollId, userKey) {
    const uKey = resolveUserVoteKey(userKey);
    const votesMap = readStorage(KEYS.POLL_VOTES, {});
    if (votesMap[pollId] && votesMap[pollId][uKey]) {
      return votesMap[pollId][uKey];
    }
    // Check legacy keys for backward compatibility
    return (
      localStorage.getItem(`voted_poll_${pollId}`) ||
      localStorage.getItem(`voted_${pollId}`) ||
      null
    );
  }

  function hasUserVoted(pollId, userKey) {
    return Boolean(getUserVote(pollId, userKey));
  }

  function votePoll(pollId, optionId, userKey) {
    const uKey = resolveUserVoteKey(userKey);
    const existingVote = getUserVote(pollId, uKey);

    const polls = getPolls();
    const pollIdx = polls.findIndex((p) => String(p.id) === String(pollId));
    if (pollIdx === -1) return null;

    const poll = polls[pollIdx];

    // Prevent the same resident from voting more than once
    if (existingVote) {
      return poll;
    }

    const option = (poll.options || []).find((o) => String(o.id) === String(optionId));
    if (!option) return null;

    option.votes = (Number(option.votes) || 0) + 1;
    poll.totalVotes = (poll.options || []).reduce((sum, o) => sum + (Number(o.votes) || 0), 0);

    polls[pollIdx] = poll;
    savePolls(polls);

    // Record user vote in shared store & legacy keys
    const votesMap = readStorage(KEYS.POLL_VOTES, {});
    if (!votesMap[pollId]) votesMap[pollId] = {};
    votesMap[pollId][uKey] = optionId;
    writeStorage(KEYS.POLL_VOTES, votesMap);
    localStorage.setItem(`voted_poll_${pollId}`, optionId);
    localStorage.setItem(`voted_${pollId}`, optionId);

    return poll;
  }

  function clearUserVote(pollId, userKey) {
    const uKey = resolveUserVoteKey(userKey);
    const existingOptionId = getUserVote(pollId, uKey);

    if (existingOptionId) {
      const polls = getPolls();
      const poll = polls.find((p) => String(p.id) === String(pollId));
      if (poll && Array.isArray(poll.options)) {
        const opt = poll.options.find((o) => String(o.id) === String(existingOptionId));
        if (opt && opt.votes > 0) {
          opt.votes -= 1;
        }
        poll.totalVotes = poll.options.reduce((sum, o) => sum + (Number(o.votes) || 0), 0);
        savePolls(polls);
      }
    }

    const votesMap = readStorage(KEYS.POLL_VOTES, {});
    if (votesMap[pollId]) {
      delete votesMap[pollId][uKey];
      writeStorage(KEYS.POLL_VOTES, votesMap);
    }
    localStorage.removeItem(`voted_poll_${pollId}`);
    localStorage.removeItem(`voted_${pollId}`);
  }

  /* ===========================================================================
   * 4. DAMAGE REPORTS
   * =========================================================================== */

  function getDamageReports() {
    initializeDataStore();
    return readStorage(KEYS.DAMAGE_REPORTS, SEED_DAMAGE_REPORTS);
  }

  function saveDamageReports(data) {
    const list = Array.isArray(data) ? data : [];
    writeStorage(KEYS.DAMAGE_REPORTS, list);
    writeStorage('resident_damage_reports', list);
    return list;
  }

  function createDamageReport(item) {
    const list = getDamageReports();
    const currentUser = global.getCurrentUser ? global.getCurrentUser() : null;
    const newReport = {
      id: item.id || 'rep-' + Date.now(),
      damageType: String(item.damageType || 'General Maintenance').trim(),
      block: String(item.block || 'Block C').trim(),
      location: String(item.location || 'Community Grounds').trim(),
      description: String(item.description || '').trim(),
      image: item.image || null,
      status: item.status || 'Pending',
      submittedBy: item.submittedBy || (currentUser ? currentUser.name : 'Resident'),
      userId: currentUser ? currentUser.id : '1',
      date:
        item.date ||
        new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    };
    list.unshift(newReport);
    saveDamageReports(list);
    return newReport;
  }

  function updateDamageStatus(id, status) {
    const list = getDamageReports();
    const idx = list.findIndex((r) => String(r.id) === String(id));
    if (idx !== -1) {
      list[idx].status = status;
      saveDamageReports(list);
      return list[idx];
    }
    return null;
  }

  /* ===========================================================================
   * 5. BEFORE -> AFTER PROJECTS
   * =========================================================================== */

  function getProjects() {
    initializeDataStore();
    return readStorage(KEYS.PROJECTS, SEED_PROJECTS);
  }

  function saveProjects(data) {
    const list = Array.isArray(data) ? data : [];
    writeStorage(KEYS.PROJECTS, list);
    writeStorage('community_projects', list);
    return list;
  }

  function createProject(item) {
    const list = getProjects();
    const newProj = {
      id: item.id || 'proj-' + Date.now(),
      name: String(item.name || '').trim(),
      relatedInitiative: String(item.relatedInitiative || 'Community Initiative').trim(),
      description: String(item.description || '').trim(),
      beforeImage: item.beforeImage || '/images/projects/before-garden.jpg',
      afterImage: item.afterImage || '/images/projects/after-garden.jpg',
      completionDate: item.completionDate || 'October 2026',
      communityImpact: String(item.communityImpact || 'Tangible neighborhood improvement').trim()
    };
    list.unshift(newProj);
    saveProjects(list);
    return newProj;
  }

  function updateProject(id, updates) {
    const list = getProjects();
    const idx = list.findIndex((p) => String(p.id) === String(id));
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates, id: list[idx].id };
      saveProjects(list);
      return list[idx];
    }
    return null;
  }

  function deleteProject(id) {
    const list = getProjects();
    const filtered = list.filter((p) => String(p.id) !== String(id));
    saveProjects(filtered);
    return true;
  }

  /* ===========================================================================
   * 6. MONTHLY IMPACT REPORTS
   * =========================================================================== */

  function recalculateImpactSummary(months = []) {
    return {
      totalTreesPlanted: months.reduce((sum, m) => sum + (Number(m.treesPlanted) || 0), 0),
      totalWasteRecycledKg: months.reduce((sum, m) => sum + (Number(m.wasteRecycledKg) || 0), 0),
      totalWaterSavedL: months.reduce((sum, m) => sum + (Number(m.waterSavedL) || 0), 0),
      totalEnergySavedKwh: months.reduce((sum, m) => sum + (Number(m.energySavedKwh) || 0), 0),
      totalVolunteers: months.reduce((sum, m) => sum + (Number(m.volunteers) || 0), 0),
      totalCompletedInitiatives: months.reduce(
        (sum, m) => sum + (Number(m.completedInitiatives) || 0),
        0
      )
    };
  }

  function getImpactReports() {
    initializeDataStore();
    return readStorage(KEYS.IMPACT, SEED_IMPACT);
  }

  function saveImpactReports(data) {
    if (!data || typeof data !== 'object') return SEED_IMPACT;
    const months = Array.isArray(data.months) ? data.months : SEED_IMPACT.months;
    const summary = data.summary || recalculateImpactSummary(months);
    const payload = { summary, months };
    writeStorage(KEYS.IMPACT, payload);
    return payload;
  }

  function updateMonthlyImpact(monthName, updates) {
    const data = getImpactReports();
    const months = Array.isArray(data.months) ? [...data.months] : [];
    const targetQuery = String(monthName || '').toLowerCase().trim();
    const idx = months.findIndex(
      (m) =>
        m.month.toLowerCase().trim() === targetQuery ||
        m.month.toLowerCase().startsWith(targetQuery)
    );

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

    const normalizedUpdates = { ...updates };
    numericFields.forEach((f) => {
      if (normalizedUpdates[f] !== undefined) {
        normalizedUpdates[f] = Number(normalizedUpdates[f]) || 0;
      }
    });

    if (idx !== -1) {
      months[idx] = { ...months[idx], ...normalizedUpdates };
    } else if (monthName) {
      months.unshift({
        month: monthName,
        status: normalizedUpdates.status || 'In Progress',
        treesPlanted: normalizedUpdates.treesPlanted || 0,
        treesTarget: normalizedUpdates.treesTarget || 40,
        wasteRecycledKg: normalizedUpdates.wasteRecycledKg || 0,
        wasteTarget: normalizedUpdates.wasteTarget || 150,
        waterSavedL: normalizedUpdates.waterSavedL || 0,
        waterTarget: normalizedUpdates.waterTarget || 4000,
        energySavedKwh: normalizedUpdates.energySavedKwh || 0,
        energyTarget: normalizedUpdates.energyTarget || 1500,
        volunteers: normalizedUpdates.volunteers || 0,
        volunteersTarget: normalizedUpdates.volunteersTarget || 100,
        completedInitiatives: normalizedUpdates.completedInitiatives || 0,
        completedInitiativesTarget: normalizedUpdates.completedInitiativesTarget || 8,
        highlight: normalizedUpdates.highlight || 'Monthly community environmental milestone.'
      });
    }

    const summary = recalculateImpactSummary(months);
    return saveImpactReports({ summary, months });
  }

  /* ===========================================================================
   * 7. COMMUNITY OVERVIEW & USERS
   * =========================================================================== */

  function getCommunity() {
    initializeDataStore();
    const base = readStorage(KEYS.COMMUNITY, SEED_COMMUNITY);
    const initiatives = getInitiatives();
    return {
      ...base,
      activeInitiatives: initiatives.length || base.activeInitiatives || 12
    };
  }

  function saveCommunity(data) {
    return writeStorage(KEYS.COMMUNITY, { ...SEED_COMMUNITY, ...data });
  }

  function getUsers() {
    initializeDataStore();
    const stored = readStorage(KEYS.USERS, SEED_USERS);
    // Ensure the two required demo accounts are always present with canonical roles and IDs
    const hasAdmin = Array.isArray(stored) && stored.some((u) => u.email === 'admin@example.com' && u.role === 'admin' && u.id === 'admin-001');
    const hasResident = Array.isArray(stored) && stored.some((u) => u.email === 'resident@example.com' && u.role === 'resident' && u.id === 'resident-001');
    if (!hasAdmin || !hasResident) {
      writeStorage(KEYS.USERS, SEED_USERS);
      return SEED_USERS;
    }
    return stored;
  }

  function saveUsers(data) {
    const list = Array.isArray(data) ? data : SEED_USERS;
    return writeStorage(KEYS.USERS, list);
  }

  // Initialize immediately on script load
  initializeDataStore();

  const DataStoreAPI = {
    KEYS,
    initializeDataStore,
    getAnnouncements,
    saveAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    getInitiatives,
    saveInitiatives,
    createInitiative,
    updateInitiative,
    deleteInitiative,
    getPolls,
    savePolls,
    createPoll,
    updatePoll,
    deletePoll,
    votePoll,
    getUserVote,
    hasUserVoted,
    clearUserVote,
    getDamageReports,
    saveDamageReports,
    createDamageReport,
    updateDamageStatus,
    getProjects,
    saveProjects,
    createProject,
    updateProject,
    deleteProject,
    getImpactReports,
    getImpact: getImpactReports,
    saveImpactReports,
    updateMonthlyImpact,
    addMonthlyImpact: (monthData) => updateMonthlyImpact(monthData.month, monthData),
    getCommunity,
    saveCommunity,
    getUsers,
    saveUsers
  };

  global.DataStore = DataStoreAPI;

  // Expose reusable functions on window for direct controller access
  Object.keys(DataStoreAPI).forEach((fnName) => {
    global[fnName] = DataStoreAPI[fnName];
  });
})(typeof window !== 'undefined' ? window : globalThis);
