// Development Mock Assigned Jobs
// Adheres strictly to the BEE Management schema and workflow rules
// Includes rich Before (Complaint Issue) and After (Resolved Fix) photographic proof

export const MOCK_JOBS = [
  {
    id: 'JOB-100234',
    complaintId: 'CASE-100088',
    complaintTitle: 'Severe Bathroom Drain Blockage & Water Overflow',
    originalDescription: 'Water is backing up rapidly from the master bathroom shower drain and starting to seep onto the wooden floorboards in the adjacent hallway. We turned off the local valve under the basin, but wastewater is still stagnant and foul-smelling. We cannot use the bathroom and fear wood rot in the hallway floor.',
    serviceCategory: 'Plumbing',
    subCategory: 'Drain Clearing & Pipe Unclogging',
    priority: 'URGENT',
    status: 'ASSIGNED',
    reportedAt: '2026-10-17T06:15:00.000Z',
    assignedAt: '2026-10-17T07:30:00.000Z',
    deadline: '2026-10-17T17:00:00.000Z',
    slaMinutes: 480,
    slaStatus: 'WITHIN_SLA',
    gatePassId: 'GP-2026-0891',
    property: {
      id: 'PROP-101',
      name: 'Greenview Residences',
      tower: 'Tower B',
      floor: '4th Floor',
      unit: 'Flat 402',
      address: '100 Main Street, Cyber District, Austin, TX 78701',
      city: 'Austin',
      contactPerson: 'Site Manager Marcus Wright',
      contactNumber: '+1-555-0180',
      exactLocation: 'Master bathroom shower drain and floor trap adjacent to bedroom corridor',
      accessInstructions: 'Enter through Gate 2 Service Entrance. Service Elevator B accessible from Basement 1.'
    },
    resident: {
      name: 'Jordan Lee',
      contactNumber: '+1-555-0199',
      email: 'jordan.lee@greenview.example',
      accessNotes: 'Resident is working from home today and available throughout the day. Please ring doorbell twice.'
    },
    complaintSymptoms: {
      symptoms: 'Wastewater backup, gurgling sound in drainage line, persistent odor',
      problemStarted: 'Today at 05:45 AM during morning shower',
      severity: 'Critical / Urgent',
      impact: 'Restricted usage of master bathroom, imminent risk of water damage to wood flooring',
      suspectedCause: 'Hair accumulation or foreign obstruction down the secondary vertical trap',
      additionalComments: 'Please bring an electric drum snake or drain camera if possible.',
      accessRestrictions: 'Please wear protective shoe covers upon entering the residential apartment.'
    },
    technician: {
      id: 'TECH-001',
      name: 'Raju Kumar',
      phone: '+1-555-0142',
      employeeNumber: 'EMP-101'
    },
    supervisor: {
      id: 'SUP-101',
      name: 'David Vance',
      role: 'Operations Technical Supervisor',
      phone: '+1-555-0177',
      email: 'supervisor@zivion.com'
    },
    workInstructions: 'Clear blockage down the 4-inch drain pipe. Verify clean water flow for 5 minutes. Inspect seal ring and report any pipe cracking before signing off.',
    // BEFORE PHOTOS: Issue as reported by resident
    beforePhotos: [
      {
        id: 'bp-100234-1',
        fileName: 'shower_drain_overflow_issue.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Stagnant wastewater overflow backing up from master shower drain',
        uploadedAt: '2026-10-17T06:16:00.000Z',
        uploadedBy: 'Jordan Lee (Resident)'
      },
      {
        id: 'bp-100234-2',
        fileName: 'hallway_edge_water.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Water seeping near hardwood floor transition outside bathroom door',
        uploadedAt: '2026-10-17T06:17:00.000Z',
        uploadedBy: 'Jordan Lee (Resident)'
      }
    ],
    // AFTER PHOTOS: Available once completed
    afterPhotos: [
      {
        id: 'ap-100234-1',
        fileName: 'drain_cleared_flowing_freely.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Obstruction cleared with electric auger. Tested 100% flow rate with hot water flush.',
        uploadedAt: '2026-10-17T11:30:00.000Z',
        uploadedBy: 'Raju Kumar (Technician)'
      }
    ],
    attachments: [
      {
        id: 'att-101',
        fileName: 'shower_drain_overflow.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        uploadedAt: '2026-10-17T06:16:00.000Z',
        uploadedBy: 'Jordan Lee (Resident)'
      }
    ],
    inspection: null,
    workUpdates: [],
    holdInfo: null,
    completion: null,
    verification: null,
    timeline: [
      {
        id: 'evt-1',
        title: 'Complaint Reported',
        description: 'Resident Jordan Lee submitted urgent case for master bathroom drain blockage.',
        timestamp: '2026-10-17T06:15:00.000Z',
        user: 'Resident Portal'
      },
      {
        id: 'evt-2',
        title: 'Reviewed & Categorized',
        description: 'Case classified under Plumbing (Drain Clearing) with High SLA priority.',
        timestamp: '2026-10-17T07:10:00.000Z',
        user: 'Supervisor David Vance'
      },
      {
        id: 'evt-3',
        title: 'Job Assigned to Technician',
        description: 'Allocated to primary field technician Raju Kumar. Work order WO-100234 generated.',
        timestamp: '2026-10-17T07:30:00.000Z',
        user: 'BEE Agency Dispatch'
      },
      {
        id: 'evt-4',
        title: 'Gate Pass Issued',
        description: 'Service entry gate pass GP-2026-0891 generated and verified with Greenview Security.',
        timestamp: '2026-10-17T07:32:00.000Z',
        user: 'Security Operations'
      }
    ]
  },
  {
    id: 'JOB-100235',
    complaintId: 'CASE-100079',
    complaintTitle: 'HVAC Air Handler Compressor Malfunction & Noise',
    originalDescription: 'The central ducted air handling unit in the utility closet makes loud grinding metallic noises whenever it kicks on and blows warm air instead of cooling. Ambient temperature inside flat is 84°F.',
    serviceCategory: 'HVAC',
    subCategory: 'Compressor & Fan Diagnostics',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    reportedAt: '2026-10-16T14:20:00.000Z',
    assignedAt: '2026-10-16T16:00:00.000Z',
    deadline: '2026-10-17T18:00:00.000Z',
    slaMinutes: 1440,
    slaStatus: 'WITHIN_SLA',
    gatePassId: 'GP-2026-0892',
    property: {
      id: 'PROP-102',
      name: 'Skyline Heights',
      tower: 'North Tower',
      floor: '12th Floor',
      unit: 'Unit 12B',
      address: '450 North Boulevard, Downtown, Austin, TX 78702',
      city: 'Austin',
      contactPerson: 'Building Superintendent Sarah Jenkins',
      contactNumber: '+1-555-0182',
      exactLocation: 'Hallway Utility HVAC Closet next to laundry alcove',
      accessInstructions: 'Check in at Front Desk. Take Service Lift 3 to Level 12.'
    },
    resident: {
      name: 'Elena Rostova',
      contactNumber: '+1-555-0192',
      email: 'elena.r@skyline.example',
      accessNotes: 'Call resident 15 minutes before arrival.'
    },
    complaintSymptoms: {
      symptoms: 'Loud grinding sound, air blowing at room temperature, thermostat set to 70°F but reading 84°F',
      problemStarted: 'Yesterday afternoon around 2:00 PM',
      severity: 'High',
      impact: 'Unit uncomfortable to inhabit during day hours',
      suspectedCause: 'Blower motor bearing failure or compressor capacitor issue',
      additionalComments: 'Sound vibrates into adjoining bedroom.',
      accessRestrictions: 'None'
    },
    technician: {
      id: 'TECH-001',
      name: 'Raju Kumar',
      phone: '+1-555-0142',
      employeeNumber: 'EMP-101'
    },
    supervisor: {
      id: 'SUP-101',
      name: 'David Vance',
      role: 'Operations Technical Supervisor',
      phone: '+1-555-0177',
      email: 'supervisor@zivion.com'
    },
    workInstructions: 'Check refrigerant pressure, inspect blower fan squirrel cage and capacitor voltage.',
    beforePhotos: [
      {
        id: 'bp-100235-1',
        fileName: 'bulged_capacitor_defect.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Bulged 45/5 MFD dual run capacitor and loose chassis mount',
        uploadedAt: '2026-10-16T14:22:00.000Z',
        uploadedBy: 'Elena Rostova (Resident)'
      }
    ],
    afterPhotos: [
      {
        id: 'ap-100235-1',
        fileName: 'new_capacitor_balanced_hvac.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'New heavy-duty run capacitor installed, blower balanced, cold air delivery restored at 68°F.',
        uploadedAt: '2026-10-17T10:15:00.000Z',
        uploadedBy: 'Raju Kumar (Technician)'
      }
    ],
    attachments: [
      {
        id: 'att-103',
        fileName: 'hvac_unit_nameplate.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        uploadedAt: '2026-10-16T14:22:00.000Z',
        uploadedBy: 'Elena Rostova (Resident)'
      }
    ],
    inspection: {
      startedAt: '2026-10-17T09:15:00.000Z',
      notes: 'Opened HVAC closet and inspected air handler. Found blower motor mount bolts loose and capacitor bulged.',
      observedSymptoms: 'Blower fan vibrating against chassis; dual run capacitor showing signs of bulging.',
      preliminaryDiagnosis: 'Failed 45/5 MFD dual run capacitor causing compressor stall and loose blower housing.',
      toolsRequired: 'Multimeter, Socket set, HVAC pressure manifold, 45/5 MFD 440V run capacitor',
      beforePhotos: []
    },
    workUpdates: [
      {
        id: 'wu-1',
        stage: 'Diagnosis & Disassembly',
        description: 'Disconnected power supply, tested capacitor with multimeter (reading 12 MFD instead of rated 45 MFD). Procuring replacement capacitor from truck inventory.',
        workPerformed: 'Chassis secured, vibration dampeners retightened, old capacitor safely discharged and removed.',
        materialsUsed: 'Vibration mounting bushings (4 units)',
        additionalMaterialsNeeded: '45/5 MFD 440V round capacitor',
        cost: 35,
        updatedAt: '2026-10-17T10:00:00.000Z',
        evidence: []
      }
    ],
    holdInfo: null,
    completion: null,
    verification: null,
    timeline: [
      {
        id: 'evt-201',
        title: 'Complaint Reported',
        description: 'Resident reported air handler breakdown.',
        timestamp: '2026-10-16T14:20:00.000Z',
        user: 'Elena Rostova'
      },
      {
        id: 'evt-202',
        title: 'Job Assigned',
        description: 'Assigned to technician Raju Kumar.',
        timestamp: '2026-10-16T16:00:00.000Z',
        user: 'Agency Coordinator'
      },
      {
        id: 'evt-203',
        title: 'Gate Pass Issued',
        description: 'Gate pass GP-2026-0892 activated for Skyline Heights.',
        timestamp: '2026-10-16T16:05:00.000Z',
        user: 'Security Operations'
      },
      {
        id: 'evt-204',
        title: 'Technician Started Work',
        description: 'Raju Kumar checked in on-site and submitted initial inspection diagnosis.',
        timestamp: '2026-10-17T09:15:00.000Z',
        user: 'Raju Kumar'
      }
    ]
  },
  {
    id: 'JOB-100236',
    complaintId: 'CASE-100065',
    complaintTitle: 'Electrical Distribution Board Tripping Check',
    originalDescription: 'Main circuit breaker for the kitchen appliance ring repeatedly trips when the microwave and induction stove are energized together.',
    serviceCategory: 'Electrical',
    subCategory: 'Circuit Breaker & Load Balancing',
    priority: 'MEDIUM',
    status: 'ON_HOLD',
    reportedAt: '2026-10-15T11:00:00.000Z',
    assignedAt: '2026-10-15T14:00:00.000Z',
    deadline: '2026-10-18T12:00:00.000Z',
    slaMinutes: 2880,
    slaStatus: 'WITHIN_SLA',
    gatePassId: 'GP-2026-0880',
    property: {
      id: 'PROP-103',
      name: 'Oakwood Gardens',
      tower: 'Block C',
      floor: '3rd Floor',
      unit: 'Flat 3A',
      address: '78 Pine Road, Westside, Austin, TX 78704',
      city: 'Austin',
      contactPerson: 'Estate Manager Robert Vance',
      contactNumber: '+1-555-0185',
      exactLocation: 'Kitchen distribution board behind pantry door',
      accessInstructions: 'Gate 1 Visitor Entrance. Gate Pass renewal required as previous pass expired.'
    },
    resident: {
      name: 'Samantha Grey',
      contactNumber: '+1-555-0195',
      email: 'sgrey@oakwood.example',
      accessNotes: 'Call resident on arrival.'
    },
    complaintSymptoms: {
      symptoms: '32A MCB trips instantly upon turning on kitchen induction stove',
      problemStarted: '2 days ago',
      severity: 'Medium',
      impact: 'Cannot cook or use kitchen sockets',
      suspectedCause: 'Overloaded circuit or faulty RCBO breaker',
      additionalComments: 'Breaker feels warm to touch',
      accessRestrictions: 'None'
    },
    technician: {
      id: 'TECH-001',
      name: 'Raju Kumar',
      phone: '+1-555-0142',
      employeeNumber: 'EMP-101'
    },
    supervisor: {
      id: 'SUP-101',
      name: 'David Vance',
      role: 'Operations Technical Supervisor',
      phone: '+1-555-0177',
      email: 'supervisor@zivion.com'
    },
    workInstructions: 'Perform insulation resistance test and circuit breaker load analysis.',
    beforePhotos: [
      {
        id: 'bp-100236-1',
        fileName: 'tripped_faulty_breaker.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Defective 32A Type B breaker with internal latch failure and heat discoloration',
        uploadedAt: '2026-10-15T11:05:00.000Z',
        uploadedBy: 'Samantha Grey (Resident)'
      }
    ],
    afterPhotos: [
      {
        id: 'ap-100236-1',
        fileName: 'new_rcbo_breaker_installed.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Replaced with Schneider Acti9 32A Type C RCBO, fully load tested under 28A load',
        uploadedAt: '2026-10-17T11:00:00.000Z',
        uploadedBy: 'Raju Kumar (Technician)'
      }
    ],
    attachments: [],
    inspection: {
      startedAt: '2026-10-16T11:00:00.000Z',
      notes: 'Tested 32A Type B breaker. Internal thermal trip latch defective; requires replacement with 32A Type C RCBO.',
      observedSymptoms: 'Premature tripping under 14A load; breaker thermal imaging shows hotspot.',
      preliminaryDiagnosis: 'Defective breaker unit; requires replacement part not stocked on standard truck.',
      toolsRequired: 'Megohmmeter, Thermal Camera, Torque screwdriver',
      beforePhotos: []
    },
    workUpdates: [],
    holdInfo: {
      reason: 'Required parts unavailable',
      explanation: '32A Type C RCBO breaker (Schneider Acti9) out of truck stock. Part requisition submitted to central warehouse. Delivery expected by tomorrow morning.',
      reportedAt: '2026-10-16T12:30:00.000Z',
      nextAction: 'Warehouse dispatch expected October 18, 09:00 AM. Also supervisor must renew gate pass.'
    },
    completion: null,
    verification: null,
    timeline: [
      {
        id: 'evt-301',
        title: 'Complaint Reported',
        description: 'Resident reported kitchen breaker tripping.',
        timestamp: '2026-10-15T11:00:00.000Z',
        user: 'Samantha Grey'
      },
      {
        id: 'evt-302',
        title: 'Job Assigned',
        description: 'Assigned to Raju Kumar.',
        timestamp: '2026-10-15T14:00:00.000Z',
        user: 'Agency Desk'
      },
      {
        id: 'evt-303',
        title: 'Inspection Recorded',
        description: 'Technician inspected distribution board and identified defective RCBO.',
        timestamp: '2026-10-16T11:00:00.000Z',
        user: 'Raju Kumar'
      },
      {
        id: 'evt-304',
        title: 'Job Placed On Hold',
        description: 'Hold request submitted: Specialized 32A RCBO part awaited from central warehouse.',
        timestamp: '2026-10-16T12:30:00.000Z',
        user: 'Raju Kumar'
      }
    ]
  },
  {
    id: 'JOB-100237',
    complaintId: 'CASE-100052',
    complaintTitle: 'Water Heater Element Replacement & Thermostat Calibration',
    originalDescription: 'The 50-gallon water heater in the basement utility room stopped heating water completely. Breaker did not trip, but water remains cold after 2 hours.',
    serviceCategory: 'Plumbing',
    subCategory: 'Water Heater & Geyser Repair',
    priority: 'HIGH',
    status: 'COMPLETED',
    reportedAt: '2026-10-14T08:00:00.000Z',
    assignedAt: '2026-10-14T09:30:00.000Z',
    deadline: '2026-10-15T18:00:00.000Z',
    slaMinutes: 1440,
    slaStatus: 'WITHIN_SLA',
    gatePassId: 'GP-2026-0875',
    property: {
      id: 'PROP-104',
      name: 'Lakeside Villas',
      tower: 'Villa Row 2',
      floor: 'Basement',
      unit: 'Villa 9',
      address: '12 Shoreline Way, Lakeside, Austin, TX 78734',
      city: 'Austin',
      contactPerson: 'HOA President Arthur Pendelton',
      contactNumber: '+1-555-0188',
      exactLocation: 'Basement mechanical room adjacent to water booster pump',
      accessInstructions: 'Access via rear basement service door.'
    },
    resident: {
      name: 'Daniel Boone',
      contactNumber: '+1-555-0196',
      email: 'dboone@lakeside.example',
      accessNotes: 'Key safe on site, code provided by site manager.'
    },
    complaintSymptoms: {
      symptoms: 'No hot water throughout villa; indicator light off on lower element',
      problemStarted: 'October 13 night',
      severity: 'High',
      impact: 'Family without hot water',
      suspectedCause: 'Burnt lower heating element or tripped ECO cutoff',
      additionalComments: 'Unit is 4 years old, AO Smith 50 gal',
      accessRestrictions: 'None'
    },
    technician: {
      id: 'TECH-001',
      name: 'Raju Kumar',
      phone: '+1-555-0142',
      employeeNumber: 'EMP-101'
    },
    supervisor: {
      id: 'SUP-101',
      name: 'David Vance',
      role: 'Operations Technical Supervisor',
      phone: '+1-555-0177',
      email: 'supervisor@zivion.com'
    },
    workInstructions: 'Replace lower immersion element and test upper thermostat cycle.',
    beforePhotos: [
      {
        id: 'bp-100237-1',
        fileName: 'burnt_corroded_element.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Burned out lower immersion heating element with mineral calcification',
        uploadedAt: '2026-10-14T08:05:00.000Z',
        uploadedBy: 'Daniel Boone (Resident)'
      }
    ],
    afterPhotos: [
      {
        id: 'ap-100237-1',
        fileName: 'new_copper_element_installed.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Brand new 4500W heating element installed with high-temp gasket, water heated to 120°F',
        uploadedAt: '2026-10-14T15:25:00.000Z',
        uploadedBy: 'Raju Kumar (Technician)'
      }
    ],
    attachments: [],
    inspection: {
      startedAt: '2026-10-14T11:00:00.000Z',
      notes: 'Continuity test across lower heating element showed open loop (burnt element). High limit switch had also tripped.',
      observedSymptoms: 'Zero resistance reading on element terminals, sediment accumulation at tank bottom.',
      preliminaryDiagnosis: 'Sediment buildup caused lower 4500W element to burn out dry.',
      toolsRequired: 'Element wrench, multimeter, tank flush hose',
      beforePhotos: []
    },
    workUpdates: [
      {
        id: 'wu-2',
        stage: 'Drain and Flush',
        description: 'Drained 50 gallons of water and sediment through drain valve. Flushed tank interior with clean water.',
        workPerformed: 'Full tank flush, removed corroded element.',
        materialsUsed: 'Flush hose, safety goggles',
        additionalMaterialsNeeded: 'None',
        cost: 0,
        updatedAt: '2026-10-14T12:30:00.000Z',
        evidence: []
      }
    ],
    holdInfo: null,
    completion: {
      submittedAt: '2026-10-14T15:30:00.000Z',
      description: 'Replaced lower heating element with new 4500W 240V high-density copper element. Replaced rubber gasket seal, refilled tank, purged all air from plumbing lines, and calibrated upper/lower thermostats to 120°F.',
      cause: 'Burnt lower heating element due to mineral sediment accumulation.',
      repairPerformed: 'Installed new 4500W heating element, new gasket, flushed sediment, recalibrated thermostats.',
      partsUsed: [
        { name: '4500W 240V Screw-in Heating Element', quantity: 1 },
        { name: 'High-Temp Silicone Gasket', quantity: 1 }
      ],
      remarks: 'Hot water output reached 120°F in 45 minutes. Tested pressure relief valve; operates normally without leaks. Resident verified hot water at kitchen tap.',
      afterPhotos: [
        {
          id: 'ap-1',
          fileName: 'completed_water_heater_install.jpg',
          fileUrl: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
          uploadedAt: '2026-10-14T15:25:00.000Z'
        }
      ]
    },
    verification: {
      status: 'AWAITING_VERIFICATION',
      submittedAt: '2026-10-14T15:30:00.000Z',
      verifiedAt: null,
      remarks: 'Pending site supervisor review and final resident signoff rating.',
      verifiedBy: null,
      requiredCorrections: null
    },
    timeline: [
      {
        id: 'evt-401',
        title: 'Complaint Reported',
        description: 'Resident reported lack of hot water.',
        timestamp: '2026-10-14T08:00:00.000Z',
        user: 'Daniel Boone'
      },
      {
        id: 'evt-402',
        title: 'Job Assigned',
        description: 'Assigned to Raju Kumar.',
        timestamp: '2026-10-14T09:30:00.000Z',
        user: 'Agency Desk'
      },
      {
        id: 'evt-403',
        title: 'Technician Started Work',
        description: 'Raju Kumar commenced repair work on site.',
        timestamp: '2026-10-14T11:00:00.000Z',
        user: 'Raju Kumar'
      },
      {
        id: 'evt-404',
        title: 'Completion Report Submitted',
        description: 'Heating element replaced and work completed. Submitted for supervisor verification.',
        timestamp: '2026-10-14T15:30:00.000Z',
        user: 'Raju Kumar'
      }
    ]
  },
  {
    id: 'JOB-100238',
    complaintId: 'CASE-100041',
    complaintTitle: 'Intercom System Handset & Door Release Failure',
    originalDescription: 'Audio from the main lobby entrance panel cannot be heard on the apartment handset, and pressing the remote door release button fails to unlock the security foyer door.',
    serviceCategory: 'Access Control',
    subCategory: 'Audio Intercom & Strike Lock',
    priority: 'LOW',
    status: 'VERIFIED',
    reportedAt: '2026-10-12T09:00:00.000Z',
    assignedAt: '2026-10-12T10:15:00.000Z',
    deadline: '2026-10-14T18:00:00.000Z',
    slaMinutes: 2880,
    slaStatus: 'WITHIN_SLA',
    gatePassId: null,
    property: {
      id: 'PROP-101',
      name: 'Greenview Residences',
      tower: 'Tower A',
      floor: '2nd Floor',
      unit: 'Flat 205',
      address: '100 Main Street, Cyber District, Austin, TX 78701',
      city: 'Austin',
      contactPerson: 'Site Manager Marcus Wright',
      contactNumber: '+1-555-0180',
      exactLocation: 'Living room entry vestibule intercom panel',
      accessInstructions: 'Main lobby entrance.'
    },
    resident: {
      name: 'Mei Chen',
      contactNumber: '+1-555-0198',
      email: 'mchen@greenview.example',
      accessNotes: 'Available mornings between 9 AM and 12 PM.'
    },
    complaintSymptoms: {
      symptoms: 'No dial tone or voice audio on handset, door release button unresponsive',
      problemStarted: '3 days ago',
      severity: 'Low',
      impact: 'Cannot buzz in guests or delivery drivers',
      suspectedCause: 'Broken wire or loose screw terminal on back of handset cradle',
      additionalComments: 'Handset unit was bumped during furniture delivery',
      accessRestrictions: 'None'
    },
    technician: {
      id: 'TECH-001',
      name: 'Raju Kumar',
      phone: '+1-555-0142',
      employeeNumber: 'EMP-101'
    },
    supervisor: {
      id: 'SUP-101',
      name: 'David Vance',
      role: 'Operations Technical Supervisor',
      phone: '+1-555-0177',
      email: 'supervisor@zivion.com'
    },
    workInstructions: 'Check continuity of 4-wire bus cable and verify 12V DC power from riser distributor.',
    beforePhotos: [
      {
        id: 'bp-100238-1',
        fileName: 'disconnected_intercom_wires.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Damaged handset wiring with disconnected audio ground and strike release leads',
        uploadedAt: '2026-10-12T09:05:00.000Z',
        uploadedBy: 'Mei Chen (Resident)'
      }
    ],
    afterPhotos: [
      {
        id: 'ap-100238-1',
        fileName: 're_terminated_intercom.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Re-terminated bus cables with strain-relief ferrules, verified two-way audio & door release',
        uploadedAt: '2026-10-13T11:15:00.000Z',
        uploadedBy: 'Raju Kumar (Technician)'
      }
    ],
    attachments: [],
    inspection: {
      startedAt: '2026-10-13T10:00:00.000Z',
      notes: 'Opened handset housing. Found wire #3 (Audio ground) and wire #4 (Door lock pulse) disconnected from terminal block.',
      observedSymptoms: 'Disconnected push-in wire terminals.',
      preliminaryDiagnosis: 'Mechanical strain pulled wires out of cradle connector.',
      toolsRequired: 'Precision screwdriver, Wire stripper, Multimeter',
      beforePhotos: []
    },
    workUpdates: [],
    holdInfo: null,
    completion: {
      submittedAt: '2026-10-13T11:15:00.000Z',
      description: 'Stripped and re-terminated all 4 conductors into terminal block with proper strain-relief clip. Tested audio clarity with building lobby panel and confirmed door strike unlocks reliably.',
      cause: 'Loose wiring from previous impact.',
      repairPerformed: 'Re-terminated bus cables and tested door release circuit.',
      partsUsed: [
        { name: 'Wire ferrules 0.5mm', quantity: 4 }
      ],
      remarks: 'Tested 3 consecutive door release cycles with resident Mei Chen. Full functionality restored.',
      afterPhotos: []
    },
    verification: {
      status: 'VERIFIED',
      submittedAt: '2026-10-13T11:15:00.000Z',
      verifiedAt: '2026-10-13T14:30:00.000Z',
      remarks: 'Verified by Supervisor David Vance and acknowledged by resident with 5-star rating. Work closed.',
      verifiedBy: 'David Vance (Supervisor)',
      requiredCorrections: null
    },
    timeline: [
      {
        id: 'evt-501',
        title: 'Complaint Reported',
        description: 'Resident reported intercom issue.',
        timestamp: '2026-10-12T09:00:00.000Z',
        user: 'Mei Chen'
      },
      {
        id: 'evt-502',
        title: 'Job Assigned',
        description: 'Assigned to Raju Kumar.',
        timestamp: '2026-10-12T10:15:00.000Z',
        user: 'Agency Desk'
      },
      {
        id: 'evt-503',
        title: 'Technician Started Work',
        description: 'Raju Kumar arrived and performed diagnostic checks.',
        timestamp: '2026-10-13T10:00:00.000Z',
        user: 'Raju Kumar'
      },
      {
        id: 'evt-504',
        title: 'Completion Report Submitted',
        description: 'Work completed and submitted for verification.',
        timestamp: '2026-10-13T11:15:00.000Z',
        user: 'Raju Kumar'
      },
      {
        id: 'evt-505',
        title: 'Verified & Closed',
        description: 'Supervisor verified work. Case closed successfully.',
        timestamp: '2026-10-13T14:30:00.000Z',
        user: 'David Vance (Supervisor)'
      }
    ]
  },
  {
    id: 'JOB-100239',
    complaintId: 'CASE-100030',
    complaintTitle: 'Main Corridor Pressure Relief Valve Leaking',
    originalDescription: 'Fire sprinkler and domestic booster riser valve in the 5th floor common riser cabinet is weeping water into the drip tray at 1 drip per 2 seconds.',
    serviceCategory: 'Plumbing',
    subCategory: 'High Pressure Valves',
    priority: 'HIGH',
    status: 'REWORK_REQUIRED',
    reportedAt: '2026-10-11T12:00:00.000Z',
    assignedAt: '2026-10-11T13:30:00.000Z',
    deadline: '2026-10-12T18:00:00.000Z',
    slaMinutes: 1440,
    slaStatus: 'BREACHED',
    gatePassId: 'GP-2026-0891',
    property: {
      id: 'PROP-101',
      name: 'Greenview Residences',
      tower: 'Tower B',
      floor: '5th Floor',
      unit: 'Common Service Cabinet 5B',
      address: '100 Main Street, Cyber District, Austin, TX 78701',
      city: 'Austin',
      contactPerson: 'Site Manager Marcus Wright',
      contactNumber: '+1-555-0180',
      exactLocation: '5th Floor Service Cabinet B next to fire hydrant riser',
      accessInstructions: 'Service key required from Building Management office.'
    },
    resident: {
      name: 'Building Management (Common Area)',
      contactNumber: '+1-555-0180',
      email: 'ops@greenview.example',
      accessNotes: 'Cabinet unlocked by security on request.'
    },
    complaintSymptoms: {
      symptoms: 'Constant weeping from pressure relief valve body',
      problemStarted: 'October 11 morning',
      severity: 'High',
      impact: 'Drip tray overflow risk into electrical shaft below',
      suspectedCause: 'Worn seat washer or grit caught in valve diaphragm',
      additionalComments: 'High priority due to proximity to riser shaft',
      accessRestrictions: 'Common area'
    },
    technician: {
      id: 'TECH-001',
      name: 'Raju Kumar',
      phone: '+1-555-0142',
      employeeNumber: 'EMP-101'
    },
    supervisor: {
      id: 'SUP-101',
      name: 'David Vance',
      role: 'Operations Technical Supervisor',
      phone: '+1-555-0177',
      email: 'supervisor@zivion.com'
    },
    workInstructions: 'Inspect pressure relief valve and replace seat seal.',
    beforePhotos: [
      {
        id: 'bp-100239-1',
        fileName: 'weeping_relief_valve.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Pressure relief valve weeping at 1 drop per 2 seconds into corridor riser drip tray',
        uploadedAt: '2026-10-11T12:05:00.000Z',
        uploadedBy: 'Building Ops'
      }
    ],
    afterPhotos: [
      {
        id: 'ap-100239-1',
        fileName: 'new_cartridge_sealed.jpg',
        fileUrl: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=800&q=80',
        fileType: 'image/jpeg',
        caption: 'Honeywell Braukmann D06F cartridge installed, tested under 90 PSI line pressure without leaks',
        uploadedAt: '2026-10-12T11:00:00.000Z',
        uploadedBy: 'Raju Kumar (Technician)'
      }
    ],
    attachments: [],
    inspection: {
      startedAt: '2026-10-12T09:00:00.000Z',
      notes: 'Valve was flushed to remove debris from seal.',
      observedSymptoms: 'Minor weeping continued after initial flush.',
      preliminaryDiagnosis: 'Debris or worn seal.',
      toolsRequired: 'Pipe wrench, teflon tape, replacement washer kit',
      beforePhotos: []
    },
    workUpdates: [],
    holdInfo: null,
    completion: {
      submittedAt: '2026-10-12T11:00:00.000Z',
      description: 'Flushed valve body and retightened spindle nut.',
      cause: 'Sediment buildup.',
      repairPerformed: 'Cleaned valve seat and retightened assembly.',
      partsUsed: [],
      remarks: 'Dripping appeared to stop after tightening.',
      afterPhotos: []
    },
    verification: {
      status: 'REWORK_REQUIRED',
      submittedAt: '2026-10-12T11:00:00.000Z',
      verifiedAt: '2026-10-12T16:00:00.000Z',
      remarks: 'Inspector observed weeping resumed at 1 drop per 5 seconds under peak evening line pressure (85 PSI). Retightening is insufficient; full diaphragm/cartridge replacement is mandatory.',
      verifiedBy: 'Marcus Wright (Site Facility Lead)',
      requiredCorrections: 'Replace entire pressure relief cartridge kit (Honeywell Braukmann D06F). Re-test under 90 PSI line pressure for 1 hour with photo proof.'
    },
    timeline: [
      {
        id: 'evt-601',
        title: 'Complaint Reported',
        description: 'Facility team reported weeping valve in riser cabinet.',
        timestamp: '2026-10-11T12:00:00.000Z',
        user: 'Building Ops'
      },
      {
        id: 'evt-602',
        title: 'Job Assigned',
        description: 'Assigned to Raju Kumar.',
        timestamp: '2026-10-11T13:30:00.000Z',
        user: 'Agency Desk'
      },
      {
        id: 'evt-603',
        title: 'Initial Completion Submitted',
        description: 'Technician reported valve flushed and tightened.',
        timestamp: '2026-10-12T11:00:00.000Z',
        user: 'Raju Kumar'
      },
      {
        id: 'evt-604',
        title: 'Verification Rejected - Rework Required',
        description: 'Facility manager verified that weeping resumed. Cartridge replacement instructed.',
        timestamp: '2026-10-12T16:00:00.000Z',
        user: 'Marcus Wright'
      }
    ]
  }
];
