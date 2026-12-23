import type { FleetItem, ServiceAreaItem, ServiceItem } from '../types/booking';

export const BUSINESS_INFO = {
  brandName: 'Breadman Lawn and Landscape',
  shortBrand: 'Breadman Landscape',
  alternateName: 'Breadman Property Care',
  owner: 'Bobby Breadman',
  sloganPrimary: 'Quality Without Compromise',
  sloganSecondary: 'Ready for Any Season',
  bookingBanner: 'Now booking 2027 spring and summer projects. Limited winter snow routes available.',
  phoneDisplay: '613-848-5324',
  phoneHref: 'tel:+16138485324',
  emailPrimary: 'bobby@breadmanlandscapes.com',
  emailSecondary: 'info@breadmanlandscapes.com',
  address: '25C Snow Road, Napanee, ON',
  hoursDisplay: 'Monday to Friday, 7:00 AM to 5:00 PM',
  hoursWeekend: 'Weekends closed. Scheduled commercial off hour sweeping and winter snow response available.',
  instagramHandle: '@breadmanlandscapes',
  instagramUrl: 'https://www.instagram.com/breadmanlandscapes',
  instagramFollowers: 'about 2.5K',
  facebookFollowers: 'about 1.1K',
  googleRating: '5.0',
  googleReviewsNote: '8 to 12 Google reviews across listings',
  bbbRating: 'A+',
  bbbNote: 'No complaints in 3 years, non accredited profile, 1 BBB review',
  snowStartingPrice: '$600',
  crewNames: ['Bobby Breadman', 'Alex', 'Carl'],
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'lawn-care',
    index: '01',
    category: 'lawn',
    categoryLabel: 'Lawn & Garden',
    divisionLabel: 'Grounds Division',
    title: 'Residential and Commercial Lawn Care',
    shortTitle: 'Lawn Care',
    summary:
      'Consistent turf maintenance with crisp mechanical edges, thorough cleanups, and reliable weekday routes built around your property.',
    longDescription:
      'Clean lawn care sets the tone for your entire home or storefront. Our grounds crew handles weekly and bi weekly mowing, mechanical edging along concrete and interlock, careful trimming around gardens and fixtures, and seasonal spring and fall cleanups across Napanee, Belleville, Kingston, and Bath.',
    included: [
      'Weekly or bi weekly mowing and precision trimming',
      'Clean sidewalk, driveway, and garden bed edges',
      'Spring debris clearing and fall leaf cleanup',
      'Mulch bed refresh and seasonal garden upkeep',
    ],
    processSteps: [
      { title: 'Property Walk', detail: 'We measure turf area, check gate widths, and note slopes or delicate beds.' },
      { title: 'Route Assignment', detail: 'Your lawn is placed on a dependable Monday to Friday route.' },
      { title: 'Crisp Weekly Cut', detail: 'Mowing, edging, trimming, and blowing clippings off hard surfaces every visit.' },
      { title: 'Seasonal Check Ins', detail: 'Seamless transition into spring prep, fall cleanup, or winter snow care.' },
    ],
    equipmentIds: ['kubota', 'super-duty'],
    seasonalNote: '2027 weekly and bi weekly residential and commercial routes are open for booking now.',
    note: 'Available for private homes, commercial sites, and recurring seasonal care.',
    defaultAppointmentType: 'On Site Walkthrough and Estimate',
    faqs: [
      {
        question: 'Do you offer both residential and commercial lawn contracts?',
        answer: 'Yes. We care for private residential yards, rental properties, storefronts, and larger commercial grounds.',
      },
      {
        question: 'Are edging and cleanup included with mowing?',
        answer: 'Yes. We edge cleanly, trim tight edges, and clear clippings off walkways and driveways before leaving.',
      },
    ],
  },
  {
    id: 'interlock-hardscape',
    index: '02',
    category: 'hardscape',
    categoryLabel: 'Hardscape & Outdoor',
    divisionLabel: 'Hardscape Division',
    title: 'Interlock, Armour Stone and Outdoor Living',
    shortTitle: 'Interlock & Stone',
    summary:
      'Structural stonework and finished outdoor spaces built for Ontario freeze thaw cycles, including pool surrounds, patios, and steps.',
    longDescription:
      'From backyard interlock patios and pool surrounds to heavy armour stone retaining walls and steps, we build outdoor living spaces from the sub base up. Because our crew also handles winter snow removal, we understand how to grade and finish interlock so it holds up cleanly through harsh Eastern Ontario winters.',
    included: [
      'Interlock patios, walkways, and driveways',
      'Armour stone retaining walls and stone edging',
      'Pool and hot tub surrounds with planting beds',
      'Retaining wall steps, gardens, fences, and decks',
    ],
    processSteps: [
      { title: 'Scope and Design', detail: 'We review layout, elevations, drainage flow, and stone selections on site.' },
      { title: 'Deep Base Excavation', detail: 'Proper excavation and compacted granular base to prevent frost heave.' },
      { title: 'Clean Installation', detail: 'Precision stone laying, edging, polymeric joint sand, and tidy nightly wrap ups.' },
      { title: 'Final Walkthrough', detail: 'Bobby walks the completed project with you to confirm every detail.' },
    ],
    equipmentIds: ['mini-excavator', 'skid-steer', 'dump-truck', 'kubota'],
    seasonalNote: 'Now reserving 2027 interlock, patio, pool surround, and retaining wall build dates.',
    note: 'Clean nightly jobsite wrap ups with clear project timelines from start to finish.',
    defaultAppointmentType: 'On Site Walkthrough and Estimate',
    faqs: [
      {
        question: 'Do you leave the yard torn up during multi day builds?',
        answer: 'No. Clients consistently note that our crew cleans up the work area every evening and communicates daily progress.',
      },
      {
        question: 'Can you handle fences, decks, and garden beds around the patio?',
        answer: 'Yes. We can coordinate interlocking stone alongside garden beds, mulch, retaining steps, fences, and decks.',
      },
    ],
  },
  {
    id: 'excavation-grading',
    index: '03',
    category: 'excavation',
    categoryLabel: 'Excavation & Grading',
    divisionLabel: 'Construction Division',
    title: 'Land Prep, Excavation and Grading',
    shortTitle: 'Excavation & Grading',
    summary:
      'In house heavy iron for proper drainage, level foundations, driveway resurfacing, and prepared building or shed pads.',
    longDescription:
      'Good drainage and solid compaction prevent costly repairs down the road. Operating our own mini excavator, skid steer, JCB wheel loaders, Case backhoe, and dump truck lets us respond directly without waiting on rental yards, delivering accurate shed pads, gravel lanes, foundation wetproofing, and full lot clearing.',
    included: [
      'Site excavation and precision final grading',
      'Foundation wetproofing and drainage prep',
      'Lot clearing and compacted shed pads',
      'Driveway resurfacing and gravel grading',
    ],
    processSteps: [
      { title: 'Site Access Check', detail: 'Confirm machine access, slope elevations, and material delivery paths.' },
      { title: 'Utility Locates', detail: 'Coordinate underground locates before digging begins for safe execution.' },
      { title: 'Excavate and Grade', detail: 'Shape positive drainage away from structures and compact granular layers.' },
      { title: 'Clean Finish', detail: 'Haul off surplus spoil, dress gravel or soil edges, and inspect grade.' },
    ],
    equipmentIds: ['case-backhoe', 'mini-excavator', 'jcb-loaders', 'skid-steer', 'dump-truck'],
    seasonalNote: 'Available spring through late fall across Napanee, Belleville, Kingston, and rural routes.',
    note: 'Executed directly with our own Kubota, Case, JCB, and dump truck fleet.',
    defaultAppointmentType: 'On Site Walkthrough and Estimate',
    faqs: [
      {
        question: 'Do you prepare gravel shed pads to exact dimensions?',
        answer: 'Yes. We excavate soft topsoil, install compacted aggregate, and level the pad precisely for your shed or outbuilding.',
      },
      {
        question: 'Can you fix pooling water near a foundation?',
        answer: 'Yes. We handle both foundation wetproofing excavation and exterior regrading to direct runoff away from the house.',
      },
    ],
  },
  {
    id: 'lot-sweeping',
    index: '04',
    category: 'commercial',
    categoryLabel: 'Commercial & Snow',
    divisionLabel: 'Commercial Division',
    title: 'Commercial Parking Lot Sweeping',
    shortTitle: 'Lot Sweeping',
    summary:
      'Scheduled contracts or one time power sweeping to clear winter sand, salt residue, debris, and litter without disrupting business hours.',
    longDescription:
      'Winter sand and spring debris quickly make commercial properties look neglected and wear down asphalt markings. We provide dependable parking lot sweeping, litter removal, and sand and salt cleanup for plazas, offices, and industrial lots along the Highway 401 corridor, including night and off hour service windows.',
    included: [
      'Spring sand and salt cleanup',
      'Routine debris and litter removal',
      'Scheduled route or one time deep sweep',
      'Night and off hour commercial availability',
    ],
    processSteps: [
      { title: 'Lot Assessment', detail: 'Review lot size, curb edges, catch basins, and peak customer hours.' },
      { title: 'Off Hour Scheduling', detail: 'Choose a night or quiet window so customer parking stays clear.' },
      { title: 'Thorough Sweep', detail: 'Remove sand buildup, winter salt residue, litter, and edge debris.' },
      { title: 'Ongoing Route', detail: 'Optional recurring schedule to keep entrances sharp all season.' },
    ],
    equipmentIds: ['jcb-loaders', 'skid-steer', 'dump-truck', 'super-duty'],
    seasonalNote: 'Book early for spring sand and salt cleanup before busy retail traffic picks up.',
    note: 'Off hour booking slots available specifically for retail plazas and commercial lots.',
    defaultAppointmentType: 'Site Scope and Commercial Quote',
    faqs: [
      {
        question: 'Can you sweep our parking lot overnight or outside open hours?',
        answer: 'Yes. We offer dedicated off hour and night scheduling for commercial sites so customers and staff are not interrupted.',
      },
      {
        question: 'Do you accept one time spring cleanups?',
        answer: 'Yes. You can book a single spring sand and salt cleanup or set up a scheduled commercial sweeping plan.',
      },
    ],
  },
  {
    id: 'snow-ice',
    index: '05',
    category: 'commercial',
    categoryLabel: 'Commercial & Snow',
    divisionLabel: 'Snow Division',
    title: 'Snow and Ice Management',
    shortTitle: 'Snow & Ice',
    summary:
      'Reliable, fully insured winter clearing for residential driveways and commercial parking lots across Napanee and surrounding corridors.',
    longDescription:
      'Eastern Ontario winters demand equipment that starts every storm and a crew that actually shows up. Our fully insured snow division handles seasonal residential driveways starting from $600 and custom quoted commercial lots using dedicated plows, blowers, JCB wheel loaders, and our orange Kubota tractor.',
    included: [
      'Seasonal residential clearing starting from $600',
      'Commercial plowing, blowing, and ice control',
      'Custom commercial site quotes on request',
      'Backed by plows, blowers, loaders, and Super Duty trucks',
    ],
    processSteps: [
      { title: 'Pre Season Walkthrough', detail: 'We mark driveway edges, curbs, interlock borders, and snow stacking zones.' },
      { title: 'Route Planning', detail: 'Your property is assigned to a tight regional route for steady storm response.' },
      { title: 'Careful Clearing', detail: 'Thorough snow removal with attention to protecting asphalt and interlock surfaces.' },
      { title: 'Ice Control', detail: 'Optional salting and traction management to keep entries safe after freezing rain.' },
    ],
    equipmentIds: ['snow-plow-blower', 'kubota', 'jcb-loaders', 'super-duty'],
    seasonalNote: 'Limited residential openings from $600 per season. Commercial quotes provided after walkthrough.',
    note: 'Seasonal residential contracts start at $600. Commercial sites quoted after walkthrough.',
    defaultAppointmentType: 'Snow Route Walkthrough and Quote',
    faqs: [
      {
        question: 'How much does seasonal residential snow removal cost?',
        answer: 'Seasonal residential snow clearing starts from $600 depending on driveway size, walkways, and whether ice control is added.',
      },
      {
        question: 'Are you insured for commercial snow contracts?',
        answer: 'Yes. Breadman Lawn and Landscape is fully insured for both residential and commercial snow and ice management.',
      },
    ],
  },
  {
    id: 'seasonal-maintenance',
    index: '06',
    category: 'lawn',
    categoryLabel: 'Lawn & Garden',
    divisionLabel: 'Grounds Division',
    title: 'Full Season Property Care',
    shortTitle: 'Seasonal Care',
    summary:
      'One dependable crew across all four seasons, coordinating spring cleanup, summer turf and beds, fall preparation, and winter snow clearing.',
    longDescription:
      'Instead of chasing four different contractors every year, consolidate your entire calendar with Bobby and crew. From April leaf and bed cleanup through summer mowing, autumn pruning, and winter plowing, your property stays ready for every season under a single point of contact.',
    included: [
      'Dedicated four season schedule coordination',
      'Combined turf, clean edging, and garden upkeep',
      'Priority transition into our winter snow route',
      'Direct communication with Bobby Breadman',
    ],
    processSteps: [
      { title: 'Annual Plan Review', detail: 'Walk the property once and map every seasonal task from spring through winter.' },
      { title: 'Spring Readiness', detail: 'Clear winter debris, edge garden beds, refresh mulch, and start turf care.' },
      { title: 'Summer and Fall', detail: 'Weekly grounds upkeep followed by complete fall cleanup before frost.' },
      { title: 'Winter Handoff', detail: 'Transition straight into reliable snow clearing with zero contractor scrambling.' },
    ],
    equipmentIds: ['kubota', 'super-duty', 'snow-plow-blower'],
    seasonalNote: 'Combine 2027 grounds maintenance with priority placement on our winter snow list.',
    note: 'Ideal for busy homeowners, acreage properties, and commercial managers.',
    defaultAppointmentType: 'On Site Walkthrough and Estimate',
    faqs: [
      {
        question: 'Can I customize which seasons are included?',
        answer: 'Yes. Pick full year coverage or pair specific services such as summer lawn care and winter snow clearing.',
      },
    ],
  },
];

export const SERVICE_ADDONS = [
  'Clean Edging and Trimming',
  'Garden Bed and Mulch Install',
  'Spring or Fall Cleanup',
  'Armour Stone or Retaining Steps',
  'Fence or Deck Scope',
  'Foundation Wetproofing',
  'Gravel Grading or Shed Pad',
  'Sand and Salt Lot Cleanup',
  'Night or Off Hour Sweeping',
  'Salting and Ice Management',
];

export const STANDARD_TIME_SLOTS = [
  '7:00 AM to 9:00 AM',
  '9:00 AM to 11:00 AM',
  '11:00 AM to 1:00 PM',
  '1:00 PM to 3:00 PM',
  '3:00 PM to 5:00 PM',
];

export const OFF_HOUR_SWEEPING_SLOT = 'Off Hour / Night Slot (Commercial Sweeping)';

export const EQUIPMENT_FLEET: FleetItem[] = [
  {
    id: 'kubota',
    name: 'Orange Kubota Tractor',
    category: 'Primary Tractor',
    role: 'Grading, turf attachments, snow blowing, and community events',
    iconKey: 'tractor',
  },
  {
    id: 'mini-excavator',
    name: 'Mini Excavator',
    category: 'Excavation',
    role: 'Tight access trenching, wetproofing digs, and stone setting',
    iconKey: 'excavator',
  },
  {
    id: 'skid-steer',
    name: 'Skid Steer',
    category: 'Material Handling',
    role: 'Sub base prep, gravel spreading, interlock, and shed pads',
    iconKey: 'skidsteer',
  },
  {
    id: 'jcb-loaders',
    name: 'JCB Wheel Loaders',
    category: 'Heavy Loading',
    role: 'High volume aggregate loading and commercial snow stacking',
    iconKey: 'loader',
  },
  {
    id: 'case-backhoe',
    name: 'Case Backhoe',
    category: 'Earthwork',
    role: 'Deep excavation, foundation prep, and heavy lot clearing',
    iconKey: 'backhoe',
  },
  {
    id: 'super-duty',
    name: 'Ford Super Duty Trucks',
    category: 'Haul and Dispatch',
    role: 'Daily crew dispatch, trailer towing, and plow response',
    iconKey: 'truck',
  },
  {
    id: 'dump-truck',
    name: 'Dump Truck',
    category: 'Delivery and Removal',
    role: 'Topsoil, mulch, gravel delivery, and clean jobsite haul off',
    iconKey: 'dumptruck',
  },
  {
    id: 'snow-plow-blower',
    name: 'Snow Plow and Blower',
    category: 'Winter Fleet',
    role: 'Fast residential and commercial clearing through heavy drifts',
    iconKey: 'plow',
  },
];

export const VERIFIED_HIGHLIGHTS = [
  {
    id: 'wedding-project',
    title: 'Backyard Wedding Turnaround',
    source: 'Verified Client Feedback',
    summary:
      'Finished ahead of schedule for a daughter’s backyard wedding. Clients noted thorough communication, punctuality, fair pricing, nightly site cleanups, and dedicated workmanship from crew members Alex and Carl with Bobby checking in to ensure satisfaction.',
    tags: 'Punctual · Cleaned nightly · Crew: Alex and Carl',
  },
  {
    id: 'pool-interlock',
    title: 'Interlock Pool, Hot Tub and Gardens',
    source: 'Verified Client Feedback',
    summary:
      'Complete backyard interlock surrounding a pool and hot tub paired with finished garden beds, praised as beautiful workmanship at a reasonable, honest price.',
    tags: 'Interlock · Pool and hot tub · Gardens',
  },
  {
    id: 'shed-pad',
    title: 'Precision Shed Pad and Lawn Care',
    source: 'Verified Client Feedback',
    summary:
      'Prepared a level, properly built shed pad delivered exactly as requested, alongside recurring feedback recognizing thorough lawn care and clear communication.',
    tags: 'Shed pad · Thorough lawn care · Fair pricing',
  },
];

export const COMMUNITY_ITEMS = [
  {
    id: 'shannonville',
    title: 'Shannonville Fair Western Games',
    date: 'May 2026',
    detail: 'Tractor sponsor supporting local fair competitions and community events.',
  },
  {
    id: 'selby-school',
    title: 'Selby Public School Auction',
    date: 'Community Fundraising',
    detail: 'Donated a complimentary lawn care voucher to support local school fundraising.',
  },
  {
    id: 'aldc',
    title: 'Aboriginal Labour and Development Circle',
    date: 'Regional Partnership',
    detail: 'Featured partner collaboration highlighted in regional workforce video.',
  },
];

export const SERVICE_AREAS: ServiceAreaItem[] = [
  {
    id: 'napanee',
    name: 'Napanee',
    corridor: 'Home Base · Snow Road',
    description:
      'Central dispatch for lawn routes, residential and commercial snow contracts, excavation, and hardscape installations.',
    mapX: 46,
    mapY: 48,
    primary: true,
  },
  {
    id: 'belleville',
    name: 'Belleville',
    corridor: 'West Corridor · Hwy 401',
    description:
      'Full coverage for commercial lot sweeping, interlock patios, grading, drainage prep, and seasonal property maintenance.',
    mapX: 16,
    mapY: 54,
  },
  {
    id: 'bath',
    name: 'Bath',
    corridor: 'South Shore · Hwy 33',
    description:
      'Waterfront and residential properties serviced for clean lawn edges, armour stone work, driveway grading, and winter care.',
    mapX: 60,
    mapY: 74,
  },
  {
    id: 'kingston',
    name: 'Kingston',
    corridor: 'East Corridor · Hwy 401',
    description:
      'Scheduled commercial sweeping, snow management quotes, excavation, foundation wetproofing, and residential hardscaping.',
    mapX: 84,
    mapY: 58,
  },
  {
    id: 'surrounding',
    name: 'Surrounding Areas',
    corridor: 'Selby · Shannonville · Rural Routes',
    description:
      'Serving neighbouring towns and rural properties throughout the Napanee, Belleville, and Kingston corridor. Request a walkthrough to confirm scheduling.',
    mapX: 46,
    mapY: 22,
  },
];

export const HOW_WE_WORK = [
  {
    step: '01',
    title: 'Book Your Walkthrough',
    detail: 'Choose your service, Canadian postal code, and an open weekday window in under two minutes.',
  },
  {
    step: '02',
    title: 'On Site Assessment',
    detail: 'Bobby reviews property grades, stone layout, snow stacking zones, or equipment access directly with you.',
  },
  {
    step: '03',
    title: 'Clear Scope and Pricing',
    detail: 'Receive straightforward pricing with honest timelines before work begins. Residential snow starts from $600.',
  },
  {
    step: '04',
    title: 'Clean Finish Every Day',
    detail: 'Executed with our own crew and fleet, leaving your yard clean every night until final walkthrough.',
  },
];

export const URGENCY_OPTIONS = [
  'This Week (Urgent)',
  'Within 2 Weeks',
  'Within the Next Month',
  '2027 Spring and Summer Planning',
  'Seasonal Snow Contract',
  'Flexible / Planning Ahead',
];

export const BUDGET_OPTIONS = [
  'Under $1,000',
  '$1,000 to $3,000',
  '$3,000 to $10,000',
  '$10,000 to $25,000',
  '$25,000+',
  'Commercial Quote / Unsure',
];

export const ACCESS_OPTIONS = [
  'Open Driveway (Full Equipment Access)',
  'Wide Gate (Mini Excavator or Skid Steer)',
  'Standard Backyard Gate',
  'Tight or Limited Access',
  'Not Sure, Please Assess On Site',
];

export const APPOINTMENT_TYPES = [
  'On Site Walkthrough and Estimate',
  'Phone Consultation',
  'Scheduled Service Dispatch',
  'Snow Route Walkthrough and Quote',
  'Site Scope and Commercial Quote',
];

export const CONTACT_METHODS = ['Phone Call', 'Text Message', 'Email'];

export const REFERRAL_SOURCES = [
  'Google Search or Reviews',
  'Instagram (@breadmanlandscapes)',
  'Facebook',
  'Neighbour or Word of Mouth',
  'Shannonville Fair or Community Event',
  'Returning Client',
  'Other',
];
