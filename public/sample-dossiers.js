export const seeds = [
  {
    id: 'shade-corridor',
    title: 'Shade at the bus stop',
    question: 'What mix of shelter and tree shade should a transit agency test at six exposed stops?',
    context: 'The fictional agency needs a pilot for the coming summer. Keep the boarding route accessible and plan for ordinary maintenance.',
    example: true,
    status: 'in_review',
    summary: 'Measure usable shade where riders wait and when they need it most. Compare built shade with a combination of structures and trees.',
    conclusion: 'Start with engineered shade for immediate coverage. At feasible sites, pair it with maintained trees for longer-term shade on the approach to the stop. Compare both treatments against current conditions before choosing a corridor-wide standard.',
    plan: 'Run three evidence reviews in parallel. Compare what was measured, what was feasible for a transit agency to deliver, and what riders can actually use. Reconcile the three in one pilot recommendation.',
    branches: [
      {
        id: 'heat', title: 'Heat exposure', status: 'complete',
        question: 'Which measures and design features tell us whether a stop offers usable shade?',
        method: 'Read the methods and limitations of field studies. Separate human thermal indices, air temperature, surface temperature and shade geometry.',
        result: 'Afternoon shade can substantially reduce measured thermal exposure. A roof alone may miss the usable waiting area at some times of day. Verify the footprint and measure at seated and standing positions.',
        sourceIds: ['dzyuban', 'review']
      },
      {
        id: 'delivery', title: 'Delivery and upkeep', status: 'complete',
        question: 'What can be installed for the coming summer and what needs sustained maintenance?',
        method: 'Compare the municipal delivery record with EPA vegetation guidance. Note installation constraints and sketch whole-life responsibilities.',
        result: 'Structures can deliver shade once installed. Trees have broader benefits and require space, establishment time and care. Assign pruning, establishment watering and shelter repairs before comparing treatments.',
        sourceIds: ['phoenix', 'epa']
      },
      {
        id: 'riders', title: 'Rider access', status: 'needs_input',
        question: 'Who can use the shade, and who could lose access after a retrofit?',
        method: 'Read design guidance and rider observations. Field-check the boarding path and waiting area alongside occupancy and trip timing.',
        result: 'The pilot needs to test shade over an accessible waiting position and a clear boarding route. Stop-level movement and rider feedback for the fictional corridor are still open.',
        sourceIds: ['prtdesign', 'dzyuban']
      }
    ],
    sources: [
      {
        id: 'dzyuban',
        title: 'Public transit infrastructure and heat perceptions in hot and dry climates',
        publisher: 'Dzyuban, Hondula, Coseo & Redman · International Journal of Biometeorology',
        date: '2022',
        url: 'https://doi.org/10.1007/s00484-021-02074-4',
        perspective: 'Field measurements and rider surveys',
        evidence: 'At six north-facing Phoenix stops, the average afternoon physiological equivalent temperature (PET) was 49.5°C in shade and 68.2°C in sun. Shade placement and the time of day affected how well particular features performed.',
        caveat: 'Sampled stops had shelters and faced the same direction. PET is a thermal comfort index, so these values cannot be read as air-temperature reductions or generalized to this corridor.'
      },
      {
        id: 'phoenix',
        title: 'Shade Phoenix · Action 8, Bus Stop Shade Structures',
        publisher: 'City of Phoenix',
        date: '2024 plan with progress updates',
        url: 'https://storymaps.arcgis.com/stories/fc03d8a6a86e4f998169205dc8705e56',
        perspective: 'Municipal delivery',
        evidence: 'Phoenix treats bus-stop structures as a named delivery program inside a broader shade plan. The plan tracks shelter construction and distinguishes bus stops where manufactured shade is feasible.',
        caveat: 'A delivery report tells us what was installed. Use separate field measures to learn where riders received usable afternoon shade.'
      },
      {
        id: 'epa',
        title: 'Using Trees and Vegetation to Reduce Heat Islands',
        publisher: 'U.S. Environmental Protection Agency',
        date: 'Web guidance',
        url: 'https://www.epa.gov/heatislands/using-trees-and-vegetation-reduce-heat-islands',
        perspective: 'Urban forestry and heat mitigation',
        evidence: 'Trees cool through shade and evapotranspiration. Species and location are design choices with consequences for the space required and ongoing care.',
        caveat: 'General heat-island guidance does not establish the canopy size, survival rate or time to useful shade at a particular stop.'
      },
      {
        id: 'prtdesign',
        title: 'Bus Stop & Street Design Guidelines',
        publisher: 'Pittsburgh Regional Transit',
        date: 'Agency design guidance',
        url: 'https://engage.rideprt.org/busstops/designguidelines',
        perspective: 'Practical accessibility and street design',
        evidence: 'Waiting space, boarding area and the connection to the sidewalk must be designed together. Check these before fixing the location of the shelter, seating or planting.',
        caveat: 'This agency guide is a practical comparator. Use the applicable local standards and qualified review for any real site.'
      },
      {
        id: 'review',
        title: 'Small but Significant: A Review of Research on the Potential of Bus Shelters as Resilient Infrastructure',
        publisher: 'Briant, Cushing, Washington & Swart · Applied Sciences',
        date: '2025',
        url: 'https://doi.org/10.3390/app15126724',
        perspective: 'Cross-study review',
        evidence: 'The review compares several kinds of shelter interventions. It describes how riders shift position as the sun moves, which supports observing where people choose to wait.',
        caveat: 'The underlying studies vary by climate, methods and retrofit type. Treat the review as a guide to what to measure before comparing effect sizes.'
      }
    ],
    findings: [
      {
        title: 'The shadow needs to reach the waiting area',
        body: 'An inventory of shelter roofs can overstate afternoon coverage. Map the actual shadow at the seat, accessible waiting position and approach path at the times with the longest waits.',
        confidence: 'Good evidence for the mechanism', sourceIds: ['dzyuban', 'review']
      },
      {
        title: 'Structures and canopy work on different timelines',
        body: 'Use a roof or screen where near-term exposure is high. Consider trees where roots and mature canopy fit, with a documented plan for watering and care. Measure tree contribution against actual canopy growth.',
        confidence: 'Direction supported, local cost unverified', sourceIds: ['phoenix', 'epa']
      },
      {
        title: 'An accessible wait is a condition of success',
        body: 'Pruning, furniture placement and shelter supports can reduce the usable path. Test both the path and shaded waiting space on the same drawing before selecting the hardware.',
        confidence: 'Design constraint', sourceIds: ['prtdesign']
      }
    ],
    tradeoffs: [
      'A structures-first case emphasizes predictable near-term coverage and established maintenance practices. It can miss hot approach routes and still leave the queue exposed if the canopy is sited for midday sun alone.',
      'A canopy-first case emphasizes shade along more of the pedestrian journey and multiple benefits from mature trees. It depends on usable soil, water and care, especially during establishment.',
      'The combined treatment has the most possibilities and the most coordination risk. Choose it after the site and maintenance checks, and track which part of a measurable gain each intervention can reasonably explain.'
    ],
    limitations: [
      'No stop geometry, utility clearance, ridership by time, maintenance quotes or rider interviews exist for the fictional corridor.',
      'Phoenix field evidence comes from a hot, dry setting. Surface temperature, PET and air temperature answer different questions.',
      'A six-stop field pilot can reveal operational problems. It will be too small to estimate corridor-wide effect sizes with precision.'
    ],
    followups: [
      {title: 'Audit the six candidate stops', body: 'Map afternoon shadows, waiting positions and boarding paths. Mark maintenance access and utility conflicts before selecting interventions.'},
      {title: 'Run paired observations', body: 'Compare similar time windows and weather conditions. Record shade at rider-relevant positions, temperature measurements and brief rider feedback.'},
      {title: 'Name the person responsible for upkeep', body: 'Obtain agreement on who waters trees, clears paths and repairs shelter hardware before pricing a combined treatment.'}
    ],
    activity: [
      {title: 'Question scoped', detail: 'Defined the coming summer as the pilot window and made rider access a decision criterion.'},
      {title: 'Parallel evidence reviewed', detail: 'Completed the heat and delivery branches. Kept site-level rider observations open.'},
      {title: 'Draft synthesis ready', detail: 'Proposed a near-term structure pilot with a site-dependent canopy treatment and field checks.'}
    ],
    exampleDiscussion: [
      {id: 'sample-shade-guest', actor: 'human', text: 'Please judge the shade from the waiting position at 4 p.m. The stop should work for someone who stays near the boarding point.'},
      {id: 'sample-shade-dot', actor: 'dot', text: 'Added that position to the field protocol. The Phoenix study is useful for the mechanism, and we still need observations at each of the six stops.'}
    ]
  },
  {
    id: 'repair-counter',
    title: 'The library repair counter',
    question: 'Could a repair café work as a monthly service at a small public library?',
    context: 'Fictional branch with one evening room and two staff on duty. The guest wants to assess a repair café pilot before selecting an intake design.',
    example: true,
    status: 'scoping',
    summary: 'A small library wants to test whether a regular repair café can connect patrons with volunteer fixers. This case is at the scoping stage. The next step is to define the service and work out how much staff time it needs.',
    plan: 'Investigate programme demand, on-site operating capacity and partner roles separately. Bring the branches back together around a low-capacity monthly pilot.',
    branches: [
      {id: 'demand', title: 'Demand and outcomes', status: 'researching', question: 'What would count as a worthwhile service even when a repair fails?', method: 'Define participation, repeat visits and knowledge gained. Compare open-entry with booked pilot models.'},
      {id: 'operations', title: 'Room and staffing', status: 'requested', question: 'How many repair stations can the branch support on a normal evening?', method: 'Estimate intake, triage, waiting and room reset time using a synthetic layout and public examples.'},
      {id: 'partners', title: 'Volunteer model', status: 'requested', question: 'Who owns the intake and manages tools?', method: 'Review public volunteer materials and write open questions for the branch operator.'}
    ],
    limitations: ['Branch staffing, layout and volunteer commitments are illustrative.'],
    followups: [
      {title: 'Choose the initial repair categories', body: 'Define the items the branch can handle, the intake questions and clear referral options for other items.'}
    ]
  }
];
