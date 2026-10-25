// Development Mock Assigned Works for Community Service Portal
// Organized by specialized roles: Water Worker, Electricity Worker, Plumber, Electrician, Admin

export const MOCK_Works = [
  // ==========================================
  // WATER WORKER COMPLAINTS (Role: WATER_WORKER)
  // ==========================================
  {
    id: 'JOB-W001',
    displayId: '#W001',
    complaintId: 'CASE-W101',
    complaintTitle: 'Low water pressure on 3rd & 4th floors',
    serviceCategory: 'Water Supply',
    role: 'WATER_WORKER',
    priority: 'URGENT',
    gateEntryOtp: '4892',
    whenToGo: 'Today, Oct 21 · 10:30 AM',
    status: 'ASSIGNED', // Displayed as Pending
    reportedAt: '2026-10-21T06:30:00.000Z',
    assignedAt: '2026-10-21T07:15:00.000Z',
    deadline: '2026-10-21T18:00:00.000Z',
    property: {
      id: 'PROP-101',
      name: 'Greenview Apartments',
      tower: 'Tower A',
      unit: 'Block A & B (Floors 3-4)',
      address: '100 Main Street, Cyber District',
      exactLocation: 'Main riser booster pump station and 4th floor distribution valve'
    },
    resident: {
      name: 'Suresh Rao',
      contactNumber: '+1-555-0199',
      email: 'suresh.rao@greenview.example'
    },
    originalDescription: 'Water pressure has drastically dropped since early morning. Taps are barely trickling on upper floors. Booster pump seems to be struggling.',
    technicianNote: 'Inspected pump inlet pressure. Strainer mesh is partially clogged with grit.',
    beforePhotos: [
      {
        id: 'bp-w01-1',
        fileName: 'pressure_gauge_low.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
        caption: 'Booster pump pressure gauge showing only 12 PSI instead of 45 PSI'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-w01-1', title: 'Complaint Registered', timestamp: '2026-10-21T06:30:00.000Z', user: 'Resident Desk' },
      { id: 't-w01-2', title: 'Assigned to Water Worker', timestamp: '2026-10-21T07:15:00.000Z', user: 'Operations' }
    ]
  },
  {
    id: 'JOB-W002',
    displayId: '#W002',
    complaintId: 'CASE-W102',
    complaintTitle: 'No water supply from municipal inlet valve',
    serviceCategory: 'Water Supply',
    role: 'WATER_WORKER',
    priority: 'URGENT',
    gateEntryOtp: '5173',
    whenToGo: 'Today, Oct 21 · 11:15 AM',
    status: 'IN_PROGRESS',
    reportedAt: '2026-10-21T05:45:00.000Z',
    assignedAt: '2026-10-21T06:30:00.000Z',
    deadline: '2026-10-21T14:00:00.000Z',
    property: {
      id: 'PROP-102',
      name: 'Lakeview Villas',
      tower: 'Phase 1',
      unit: 'Villas 101 to 120',
      address: '45 Lakeview Drive',
      exactLocation: 'Underground raw water reservoir and municipal junction meter'
    },
    resident: {
      name: 'Anita Sharma',
      contactNumber: '+1-555-0182',
      email: 'anita.sharma@lakeview.example'
    },
    originalDescription: 'Underground sump is completely dry and municipal inlet pipeline is shut off. Zero water supply to villas.',
    technicianNote: 'Coordinating with municipal water board engineer. Main sluice valve was throttled upstream.',
    beforePhotos: [
      {
        id: 'bp-w02-1',
        fileName: 'empty_sump_level.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
        caption: 'Underground sump float switch tripped at zero level'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-w02-1', title: 'Urgent Alert Created', timestamp: '2026-10-21T05:45:00.000Z', user: 'Society Secretary' },
      { id: 't-w02-2', title: 'Work In Progress', timestamp: '2026-10-21T07:00:00.000Z', user: 'Ramesh Kumar' }
    ]
  },
  {
    id: 'JOB-W003',
    displayId: '#W003',
    complaintId: 'CASE-W103',
    complaintTitle: 'Main supply pipeline leakage near clubhouse lawn',
    serviceCategory: 'Water Supply',
    role: 'WATER_WORKER',
    priority: 'URGENT',
    gateEntryOtp: '8320',
    whenToGo: 'Today, Oct 21 · 01:45 PM',
    status: 'ASSIGNED', // Pending
    reportedAt: '2026-10-21T07:10:00.000Z',
    assignedAt: '2026-10-21T07:45:00.000Z',
    deadline: '2026-10-21T16:00:00.000Z',
    property: {
      id: 'PROP-103',
      name: 'Rose Garden',
      tower: 'Central Park',
      unit: 'Clubhouse / Main Lawn',
      address: '12 Garden Avenue',
      exactLocation: 'Sub-surface 3-inch distribution ring near clubhouse path'
    },
    resident: {
      name: 'Estate Management',
      contactNumber: '+1-555-0144',
      email: 'estate@rosegarden.example'
    },
    originalDescription: 'Treated drinking water is gushing out from the lawn soil and flooding the driveway. Severe joint leak.',
    technicianNote: 'Isolating section valve 4 to prevent clean water loss. Heavy duty clamp required.',
    beforePhotos: [
      {
        id: 'bp-w03-1',
        fileName: 'pipe_leak_lawn.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
        caption: 'Water pooling on pavement from underground pipe fracture'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-w03-1', title: 'Emergency Leak Reported', timestamp: '2026-10-21T07:10:00.000Z', user: 'Security Guard' }
    ]
  },
  {
    id: 'JOB-W004',
    displayId: '#W004',
    complaintId: 'CASE-W104',
    complaintTitle: 'Water not clean / brown sediment in overhead tank',
    serviceCategory: 'Water Supply',
    role: 'WATER_WORKER',
    priority: 'URGENT',
    gateEntryOtp: '2941',
    whenToGo: 'Today, Oct 21 · 02:30 PM',
    status: 'COMPLETED',
    reportedAt: '2026-10-20T08:00:00.000Z',
    assignedAt: '2026-10-20T09:00:00.000Z',
    deadline: '2026-10-20T18:00:00.000Z',
    property: {
      id: 'PROP-104',
      name: 'Sunrise Residency',
      tower: 'Tower C',
      unit: 'Overhead Tank 2',
      address: '88 Sunrise Boulevard',
      exactLocation: 'Rooftop concrete reservoir chamber B'
    },
    resident: {
      name: 'Vikram Mehta',
      contactNumber: '+1-555-0176',
      email: 'vikram.mehta@sunrise.example'
    },
    originalDescription: 'Residents on upper floors noticed yellowish tint and sediment in tap water after tank refill.',
    technicianNote: 'Drained and cleaned tank interior with high-pressure washer. Disinfected and flushed clean water. Lab purity test verified 100% clear.',
    beforePhotos: [
      {
        id: 'bp-w04-1',
        fileName: 'sediment_in_tank.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
        caption: 'Silt deposition at the base of overhead tank'
      }
    ],
    afterPhotos: [
      {
        id: 'ap-w04-1',
        fileName: 'cleaned_tank_water.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80',
        caption: 'Tank washed, sanitized, and refilled with crystal-clear treated water'
      }
    ],
    timeline: [
      { id: 't-w04-1', title: 'Issue Reported', timestamp: '2026-10-20T08:00:00.000Z', user: 'Resident Desk' },
      { id: 't-w04-2', title: 'Tank Cleaning Complete', timestamp: '2026-10-20T15:30:00.000Z', user: 'Ramesh Kumar' }
    ]
  },

  // ==========================================
  // ELECTRICITY WORKER COMPLAINTS (Role: ELECTRICITY_WORKER)
  // ==========================================
  {
    id: 'JOB-E001',
    displayId: '#E001',
    complaintId: 'CASE-E101',
    complaintTitle: 'Main substation power blackout across Phase 2',
    serviceCategory: 'Electricity',
    role: 'ELECTRICITY_WORKER',
    priority: 'URGENT',
    gateEntryOtp: '6715',
    whenToGo: 'Today, Oct 21 · 03:15 PM',
    status: 'IN_PROGRESS',
    reportedAt: '2026-10-21T07:00:00.000Z',
    assignedAt: '2026-10-21T07:20:00.000Z',
    deadline: '2026-10-21T12:00:00.000Z',
    property: {
      id: 'PROP-102',
      name: 'Lakeview Villas',
      tower: 'Phase 2',
      unit: 'Substation Transformer 2',
      address: '45 Lakeview Drive',
      exactLocation: '11kV Incoming HT Panel Room'
    },
    resident: {
      name: 'Community Security',
      contactNumber: '+1-555-0188',
      email: 'security@lakeview.example'
    },
    originalDescription: 'Complete power loss across entire Phase 2 sector. Incomer circuit breaker tripped with heavy arc sound.',
    technicianNote: 'Isolating secondary bus coupler. Testing transformer insulation and neutral grounding.',
    beforePhotos: [
      {
        id: 'bp-e01-1',
        fileName: 'tripped_ht_panel.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
        caption: '11kV breaker tripped on overcurrent lockout'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-e01-1', title: 'Blackout Triggered', timestamp: '2026-10-21T07:00:00.000Z', user: 'Auto Alarm' },
      { id: 't-e01-2', title: 'Technician on Site', timestamp: '2026-10-21T07:30:00.000Z', user: 'Suresh Patel' }
    ]
  },
  {
    id: 'JOB-E002',
    displayId: '#E002',
    complaintId: 'CASE-E102',
    complaintTitle: 'Transformer voltage fluctuation in Tower B',
    serviceCategory: 'Electricity',
    role: 'ELECTRICITY_WORKER',
    priority: 'URGENT',
    gateEntryOtp: '9042',
    whenToGo: 'Today, Oct 21 · 04:00 PM',
    status: 'ASSIGNED', // Pending
    reportedAt: '2026-10-21T06:15:00.000Z',
    assignedAt: '2026-10-21T07:00:00.000Z',
    deadline: '2026-10-21T17:00:00.000Z',
    property: {
      id: 'PROP-101',
      name: 'Greenview Residences',
      tower: 'Tower B',
      unit: 'LT Distribution Room',
      address: '100 Main Street',
      exactLocation: 'Main LT Panel Board 3'
    },
    resident: {
      name: 'Kavita Nair',
      contactNumber: '+1-555-0165',
      email: 'kavita.nair@greenview.example'
    },
    originalDescription: 'Voltage dropping to 175V intermittently. Elevators and corridor air handlers are tripping on low voltage protection.',
    technicianNote: 'Will inspect On-Load Tap Changer (OLTC) contacts and automatic voltage regulator.',
    beforePhotos: [
      {
        id: 'bp-100240-1',
        fileName: 'broken_mixer_spout.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80',
        caption: 'Broken mixer tap handle and cracked union'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-e02-1', title: 'Voltage Alert Logged', timestamp: '2026-10-21T06:15:00.000Z', user: 'Building Ops' }
    ]
  },
  {
    id: 'JOB-E003',
    displayId: '#E003',
    complaintId: 'CASE-E103',
    complaintTitle: 'Corridor power supply single phase failure',
    serviceCategory: 'Electricity',
    role: 'ELECTRICITY_WORKER',
    priority: 'URGENT',
    gateEntryOtp: '3821',
    whenToGo: 'Today, Oct 21 · 05:30 PM',
    status: 'ASSIGNED', // Pending
    reportedAt: '2026-10-21T07:45:00.000Z',
    assignedAt: '2026-10-21T08:15:00.000Z',
    deadline: '2026-10-21T18:00:00.000Z',
    property: {
      id: 'PROP-103',
      name: 'Rose Garden',
      tower: 'Tower B',
      unit: 'Floors 1-5 Common Corridor',
      address: '12 Garden Avenue',
      exactLocation: 'Riser Electrical Shaft B'
    },
    resident: {
      name: 'Facility Supervisor',
      contactNumber: '+1-555-0112',
      email: 'ops@rosegarden.example'
    },
    originalDescription: 'Y-phase dropped on vertical riser bus duct. Common hallway lighting is dead on odd floors.',
    technicianNote: '',
    beforePhotos: [
      {
        id: 'bp-100240-1',
        fileName: 'broken_mixer_spout.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80',
        caption: 'Broken mixer tap handle and cracked union'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-e03-1', title: 'Phase Failure Logged', timestamp: '2026-10-21T07:45:00.000Z', user: 'Supervisor' }
    ]
  },
  {
    id: 'JOB-E004',
    displayId: '#E004',
    complaintId: 'CASE-E104',
    complaintTitle: 'Feeder pillar box water ingress and humming noise',
    serviceCategory: 'Electricity',
    role: 'ELECTRICITY_WORKER',
    priority: 'URGENT',
    gateEntryOtp: '7456',
    whenToGo: 'Tomorrow, Oct 22 · 09:30 AM',
    status: 'COMPLETED',
    reportedAt: '2026-10-20T10:00:00.000Z',
    assignedAt: '2026-10-20T10:30:00.000Z',
    deadline: '2026-10-20T16:00:00.000Z',
    property: {
      id: 'PROP-104',
      name: 'Sunrise Residency',
      tower: 'Perimeter',
      unit: 'Pillar Box FP-04',
      address: '88 Sunrise Boulevard',
      exactLocation: 'North gate pedestrian footpath'
    },
    resident: {
      name: 'Security Gate 1',
      contactNumber: '+1-555-0120',
      email: 'gate@sunrise.example'
    },
    originalDescription: 'Rainwater seeped into outdoor feeder pillar box. Sparks and loud humming buzzing sound reported.',
    technicianNote: 'Replaced damaged neoprene weather gasket, dried busbar connections, sprayed dielectric compound, and verified 415V three-phase stability.',
    beforePhotos: [
      {
        id: 'bp-e04-1',
        fileName: 'pillar_water_seep.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
        caption: 'Water stains inside outdoor feeder distribution enclosure'
      }
    ],
    afterPhotos: [
      {
        id: 'ap-e04-1',
        fileName: 'pillar_repaired_sealed.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
        caption: 'Enclosure resealed and tested with thermal camera'
      }
    ],
    timeline: [
      { id: 't-e04-1', title: 'Water Ingress Reported', timestamp: '2026-10-20T10:00:00.000Z', user: 'Guard Desk' },
      { id: 't-e04-2', title: 'Inspection & Repair Complete', timestamp: '2026-10-20T14:15:00.000Z', user: 'Suresh Patel' }
    ]
  },

  // ==========================================
  // PLUMBER COMPLAINTS (Role: PLUMBER)
  // ==========================================
  {
    id: 'JOB-100234',
    displayId: '#P001',
    complaintId: 'CASE-100088',
    complaintTitle: 'Severe Bathroom Drain Blockage & Water Overflow',
    serviceCategory: 'Plumbing',
    role: 'PLUMBER',
    priority: 'URGENT',
    gateEntryOtp: '1938',
    whenToGo: 'Tomorrow, Oct 22 · 10:45 AM',
    status: 'ASSIGNED', // Pending
    reportedAt: '2026-10-21T06:15:00.000Z',
    assignedAt: '2026-10-21T07:30:00.000Z',
    deadline: '2026-10-21T17:00:00.000Z',
    property: {
      id: 'PROP-101',
      name: 'Greenview Residences',
      tower: 'Tower B',
      unit: 'Flat 402',
      address: '100 Main Street, Cyber District',
      exactLocation: 'Master bathroom shower drain and floor trap'
    },
    resident: {
      name: 'Jordan Lee',
      contactNumber: '+1-555-0199',
      email: 'jordan.lee@greenview.example'
    },
    originalDescription: 'Water is backing up rapidly from the master bathroom shower drain and starting to seep onto the floorboards. Wastewater is stagnant and foul-smelling.',
    technicianNote: 'Electric drain snake loaded in tool kit. Will clear secondary vertical trap obstruction.',
    beforePhotos: [
      {
        id: 'bp-100234-1',
        fileName: 'shower_drain_overflow.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
        caption: 'Stagnant wastewater backup from master shower drain'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-p01-1', title: 'Urgent Drain Complaint', timestamp: '2026-10-21T06:15:00.000Z', user: 'Jordan Lee' }
    ]
  },
  {
    id: 'JOB-100237',
    displayId: '#P002',
    complaintId: 'CASE-100091',
    complaintTitle: 'Kitchen Sink Trap Leaking & Persistent Odor',
    serviceCategory: 'Plumbing',
    role: 'PLUMBER',
    priority: 'URGENT',
    gateEntryOtp: '5624',
    whenToGo: 'Tomorrow, Oct 22 · 11:30 AM',
    status: 'IN_PROGRESS',
    reportedAt: '2026-10-21T08:00:00.000Z',
    assignedAt: '2026-10-21T08:30:00.000Z',
    deadline: '2026-10-21T18:00:00.000Z',
    property: {
      id: 'PROP-105',
      name: 'Oakwood Gardens',
      tower: 'Block 2',
      unit: 'Flat 108',
      address: '24 Oakwood Lane',
      exactLocation: 'Kitchen cabinet below double stainless sink'
    },
    resident: {
      name: 'Elena Rostova',
      contactNumber: '+1-555-0177',
      email: 'elena.r@oakwood.example'
    },
    originalDescription: 'P-trap beneath the double bowl sink is cracked at union thread and dripping dirty water into cupboard shelves.',
    technicianNote: 'Replacing 1.5-inch PVC bottle trap with heavy-duty compression union. New rubber washers fitted.',
    beforePhotos: [
      {
        id: 'bp-100237-1',
        fileName: 'cracked_ptrap.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
        caption: 'Cracked PVC union weeping water beneath sink'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-p02-1', title: 'Complaint Assigned', timestamp: '2026-10-21T08:30:00.000Z', user: 'Dispatch Desk' },
      { id: 't-p02-2', title: 'Repair In Progress', timestamp: '2026-10-21T09:15:00.000Z', user: 'Raju Kumar' }
    ]
  },
  {
    id: 'JOB-100238',
    displayId: '#P003',
    complaintId: 'CASE-100092',
    complaintTitle: 'Flush Valve Running Continuously & Leaking',
    serviceCategory: 'Plumbing',
    role: 'PLUMBER',
    priority: 'URGENT',
    gateEntryOtp: '8193',
    whenToGo: 'Tomorrow, Oct 22 · 02:00 PM',
    status: 'COMPLETED',
    reportedAt: '2026-10-20T11:00:00.000Z',
    assignedAt: '2026-10-20T11:45:00.000Z',
    deadline: '2026-10-20T18:00:00.000Z',
    property: {
      id: 'PROP-106',
      name: 'Skyline Heights',
      tower: 'Tower 1',
      unit: 'Flat 802',
      address: '55 Skyline Boulevard',
      exactLocation: 'Powder room dual flush concealed cistern'
    },
    resident: {
      name: 'David Chen',
      contactNumber: '+1-555-0133',
      email: 'david.chen@skyline.example'
    },
    originalDescription: 'Concealed toilet cistern flush valve does not shut off, wasting clean water continuously into bowl.',
    technicianNote: 'Replaced worn silicone seal diaphragm on Geberit flush cartridge. Adjusted fill level float. Zero leakage confirmed.',
    beforePhotos: [
      {
        id: 'bp-100240-1',
        fileName: 'broken_mixer_spout.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80',
        caption: 'Broken mixer tap handle and cracked union'
      }
    ],
    afterPhotos: [
      {
        id: 'ap-100238-1',
        fileName: 'flush_valve_fixed.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80',
        caption: 'Diaphragm replaced and shutoff verified'
      }
    ],
    timeline: [
      { id: 't-p03-1', title: 'Job Completed', timestamp: '2026-10-20T15:00:00.000Z', user: 'Raju Kumar' }
    ]
  },
  {
    id: 'JOB-100240',
    displayId: '#P004',
    complaintId: 'CASE-100094',
    complaintTitle: 'Broken Shower Mixer Tap Spout & Supply Pipe Weep',
    serviceCategory: 'Plumbing',
    role: 'PLUMBER',
    priority: 'URGENT',
    gateEntryOtp: '4207',
    whenToGo: 'Tomorrow, Oct 22 · 03:30 PM',
    status: 'ON_HOLD', // Negative case: waiting for spare parts
    assignedBy: 'Agency Admin (BEE Dispatch Desk)',
    reportedAt: '2026-10-21T08:30:00.000Z',
    assignedAt: '2026-10-21T09:00:00.000Z',
    deadline: '2026-10-21T18:00:00.000Z',
    property: {
      id: 'PROP-103',
      name: 'Rose Garden',
      tower: 'Block A',
      unit: 'Flat 201',
      address: '12 Garden Avenue',
      exactLocation: 'Guest bathroom shower stall'
    },
    resident: {
      name: 'Maria Garcia',
      contactNumber: '+1-555-0155',
      email: 'maria.g@rosegarden.example'
    },
    originalDescription: 'Shower mixer tap lever broke off in hand and braided hot water line has a fine high-pressure spray.',
    technicianNote: 'Water supply to bathroom isolated. Put on hold: waiting for replacement ceramic cartridge from agency store.',
    holdInfo: {
      reason: 'Spare 35mm ceramic cartridge unavailable in field van; requested from central warehouse.',
      reportedAt: '2026-10-21T09:30:00.000Z'
    },
    neededItems: [
      { id: 'itm-1', name: '35mm Ceramic Cartridge', qty: 1, status: 'NEEDED' },
      { id: 'itm-2', name: 'Braided Hose 1/2"', qty: 2, status: 'NEEDED' }
    ],
    beforePhotos: [
      {
        id: 'bp-100240-1',
        fileName: 'broken_mixer_spout.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80',
        caption: 'Broken mixer tap handle and cracked union'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-p04-1', title: 'Complaint Registered', timestamp: '2026-10-21T08:30:00.000Z', user: 'Tenant Portal' }
    ]
  },

  // ==========================================
  // ELECTRICIAN COMPLAINTS (Role: ELECTRICIAN)
  // ==========================================
  {
    id: 'JOB-100235',
    displayId: '#EL001',
    complaintId: 'CASE-100089',
    complaintTitle: 'Main MCB Tripping & Smelling Burnt Wire',
    serviceCategory: 'Electrical',
    role: 'ELECTRICIAN',
    priority: 'URGENT',
    gateEntryOtp: '6381',
    whenToGo: 'Tomorrow, Oct 22 · 04:15 PM',
    status: 'IN_PROGRESS',
    reportedAt: '2026-10-21T06:30:00.000Z',
    assignedAt: '2026-10-21T07:00:00.000Z',
    deadline: '2026-10-21T14:00:00.000Z',
    property: {
      id: 'PROP-106',
      name: 'Skyline Heights',
      tower: 'Tower 2',
      unit: 'Flat 1204',
      address: '55 Skyline Boulevard',
      exactLocation: 'Foyer distribution board DB-1'
    },
    resident: {
      name: 'Tanya Brooks',
      contactNumber: '+1-555-0166',
      email: 'tanya.b@skyline.example'
    },
    originalDescription: 'Kitchen appliance circuit breaker trips immediately upon resetting. Slight burnt smell near main distribution box.',
    technicianNote: 'Located burnt neutral wire terminal behind 32A RCBO breaker. Replaced fried conductor segment and installed new ceramic terminal block.',
    beforePhotos: [
      {
        id: 'bp-el01-1',
        fileName: 'mcb_burnt_wire.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
        caption: 'Overheated neutral wire insulation at terminal lug'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-el01-1', title: 'Burnt Wire Reported', timestamp: '2026-10-21T06:30:00.000Z', user: 'Resident Desk' },
      { id: 't-el01-2', title: 'Inspection Underway', timestamp: '2026-10-21T07:15:00.000Z', user: 'Amit Sharma' }
    ]
  },
  {
    id: 'JOB-100236',
    displayId: '#EL002',
    complaintId: 'CASE-100090',
    complaintTitle: 'Bedroom Wall Switch Board Sparking & Loose',
    serviceCategory: 'Electrical',
    role: 'ELECTRICIAN',
    priority: 'URGENT',
    gateEntryOtp: '7519',
    whenToGo: 'Tomorrow, Oct 22 · 05:00 PM',
    status: 'ASSIGNED', // Pending
    reportedAt: '2026-10-21T07:15:00.000Z',
    assignedAt: '2026-10-21T07:45:00.000Z',
    deadline: '2026-10-21T18:00:00.000Z',
    property: {
      id: 'PROP-101',
      name: 'Greenview Residences',
      tower: 'Tower B',
      unit: 'Flat 201',
      address: '100 Main Street',
      exactLocation: 'Master bedroom bedside switch plate'
    },
    resident: {
      name: 'Mohit Agarwal',
      contactNumber: '+1-555-0185',
      email: 'mohit.a@greenview.example'
    },
    originalDescription: '6-module modular switch plate in master bedroom sparked when turning on the AC switch. Plate is loose from wall.',
    technicianNote: 'Need new Legrand Arteor 25A switch module and metallic mounting grid.',
    neededItems: [
      { id: 'itm-3', name: '25A Modular Switch Module', qty: 1, status: 'NEEDED' },
      { id: 'itm-4', name: 'Metallic Mounting Grid', qty: 1, status: 'RECEIVED' }
    ],
    beforePhotos: [
      {
        id: 'bp-100240-1',
        fileName: 'broken_mixer_spout.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80',
        caption: 'Broken mixer tap handle and cracked union'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-el02-1', title: 'Switch Sparking Logged', timestamp: '2026-10-21T07:15:00.000Z', user: 'Mohit Agarwal' }
    ]
  },
  {
    id: 'JOB-100241',
    displayId: '#EL003',
    complaintId: 'CASE-100095',
    complaintTitle: 'Corridor Light Fixture Faulty & Flickering',
    serviceCategory: 'Electrical',
    role: 'ELECTRICIAN',
    priority: 'URGENT',
    gateEntryOtp: '3492',
    whenToGo: 'Today, Oct 21 · 06:15 PM',
    status: 'COMPLETED',
    reportedAt: '2026-10-20T12:00:00.000Z',
    assignedAt: '2026-10-20T13:00:00.000Z',
    deadline: '2026-10-20T18:00:00.000Z',
    property: {
      id: 'PROP-102',
      name: 'Lakeview Villas',
      tower: 'Phase 1',
      unit: 'Villa 14 Corridor',
      address: '45 Lakeview Drive',
      exactLocation: 'Covered car porch ceiling light'
    },
    resident: {
      name: 'Robert Taylor',
      contactNumber: '+1-555-0149',
      email: 'robert.t@lakeview.example'
    },
    originalDescription: 'Recessed spotlight fixture flickering continuously and ballast emitting high-pitched whine.',
    technicianNote: 'Replaced failed LED driver ballast with Philips 18W constant-current unit. Illumination tested stable.',
    beforePhotos: [
      {
        id: 'bp-100240-1',
        fileName: 'broken_mixer_spout.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80',
        caption: 'Broken mixer tap handle and cracked union'
      }
    ],
    afterPhotos: [
      {
        id: 'ap-el03-1',
        fileName: 'porch_light_fixed.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
        caption: 'New LED driver installed and tested'
      }
    ],
    timeline: [
      { id: 't-el03-1', title: 'Repaired and Closed', timestamp: '2026-10-20T16:00:00.000Z', user: 'Amit Sharma' }
    ]
  },
  {
    id: 'JOB-100242',
    displayId: '#EL004',
    complaintId: 'CASE-100096',
    complaintTitle: 'Balcony Power Socket Short Circuit After Rain',
    serviceCategory: 'Electrical',
    role: 'ELECTRICIAN',
    priority: 'URGENT',
    gateEntryOtp: '8610',
    whenToGo: 'Tomorrow, Oct 22 · 01:00 PM',
    status: 'ASSIGNED', // Pending
    reportedAt: '2026-10-21T08:15:00.000Z',
    assignedAt: '2026-10-21T08:45:00.000Z',
    deadline: '2026-10-21T18:00:00.000Z',
    property: {
      id: 'PROP-103',
      name: 'Rose Garden',
      tower: 'Block C',
      unit: 'Flat 505',
      address: '12 Garden Avenue',
      exactLocation: 'East balcony weather socket'
    },
    resident: {
      name: 'Sunil Verma',
      contactNumber: '+1-555-0192',
      email: 'sunil.v@rosegarden.example'
    },
    originalDescription: 'Windblown rainwater penetrated outdoor 16A socket on the balcony, tripping the main RCD.',
    technicianNote: '',
    beforePhotos: [
      {
        id: 'bp-100240-1',
        fileName: 'broken_mixer_spout.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&w=800&q=80',
        caption: 'Broken mixer tap handle and cracked union'
      }
    ],
    afterPhotos: [],
    timeline: [
      { id: 't-el04-1', title: 'Socket Tripping Logged', timestamp: '2026-10-21T08:15:00.000Z', user: 'Resident Desk' }
    ]
  }
];

export const MOCK_JOBS = MOCK_Works;
export default MOCK_Works;
