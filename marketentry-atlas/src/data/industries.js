export const INDUSTRIES = [
  {
    "naics": "541211",
    "label": "Accounting offices",
    "category": "Professional services",
    "slug": "accounting-firms",
    "description": "Accounting practices providing bookkeeping, auditing and tax preparation services."
  },
  {
    "naics": "541110",
    "label": "Law offices",
    "category": "Professional services",
    "slug": "law-firms",
    "description": "Legal practices serving individuals and businesses."
  },
  {
    "naics": "541511",
    "label": "Custom software services",
    "category": "Technology",
    "slug": "software-development",
    "description": "Businesses writing and adapting software for client needs."
  },
  {
    "naics": "541512",
    "label": "Computer systems design",
    "category": "Technology",
    "slug": "it-consulting",
    "description": "Firms designing and integrating computer systems."
  },
  {
    "naics": "541611",
    "label": "Management consulting",
    "category": "Professional services",
    "slug": "management-consulting",
    "description": "Businesses advising organizations on strategy, operations and management."
  },
  {
    "naics": "541810",
    "label": "Advertising agencies",
    "category": "Professional services",
    "slug": "advertising-agencies",
    "description": "Agencies planning and producing advertising campaigns."
  },
  {
    "naics": "541613",
    "label": "Marketing consulting",
    "category": "Professional services",
    "slug": "marketing-consulting",
    "description": "Consultants helping organizations improve marketing strategy and execution."
  },
  {
    "naics": "524210",
    "label": "Insurance agencies and brokerages",
    "category": "Finance and insurance",
    "slug": "insurance-agencies",
    "description": "Businesses selling and servicing insurance policies as agents or brokers."
  },
  {
    "naics": "522310",
    "label": "Mortgage and loan brokers",
    "category": "Finance and insurance",
    "slug": "mortgage-brokers",
    "description": "Businesses arranging mortgage and other loan transactions."
  },
  {
    "naics": "531311",
    "label": "Residential property managers",
    "category": "Real estate",
    "slug": "property-management",
    "description": "Businesses managing residential real estate for property owners."
  },
  {
    "naics": "621210",
    "label": "Dental offices",
    "category": "Health care",
    "slug": "dentists",
    "description": "Dental practices providing oral health services."
  },
  {
    "naics": "621610",
    "label": "Home health care services",
    "category": "Health care",
    "slug": "home-health-care",
    "description": "Providers delivering skilled health services in patients\u2019 homes."
  },
  {
    "naics": "624410",
    "label": "Child day care services",
    "category": "Local services",
    "slug": "child-care",
    "description": "Businesses providing day care for infants and children."
  },
  {
    "naics": "238220",
    "label": "Plumbing contractors",
    "category": "Home services",
    "slug": "plumbers",
    "description": "Contractors installing and servicing plumbing systems."
  },
  {
    "naics": "238210",
    "label": "Electrical contractors",
    "category": "Home services",
    "slug": "electricians",
    "description": "Contractors installing and maintaining electrical systems."
  },
  {
    "naics": "238160",
    "label": "Roofing contractors",
    "category": "Home services",
    "slug": "roofers",
    "description": "Contractors installing, repairing and maintaining roofs."
  },
  {
    "naics": "561710",
    "label": "Pest control services",
    "category": "Home services",
    "slug": "pest-control",
    "description": "Businesses providing pest and termite control services."
  },
  {
    "naics": "561720",
    "label": "Janitorial services",
    "category": "Business services",
    "slug": "commercial-cleaning",
    "description": "Businesses cleaning commercial and institutional buildings."
  },
  {
    "naics": "811111",
    "label": "General automotive repair",
    "category": "Automotive services",
    "slug": "auto-repair",
    "description": "Shops providing general mechanical repair and maintenance."
  },
  {
    "naics": "541940",
    "label": "Veterinary services",
    "category": "Health care",
    "slug": "veterinarians",
    "description": "Veterinary practices providing medical care for animals."
  },
  {
    "naics": "713940",
    "label": "Fitness and recreational sports centers",
    "category": "Health and recreation",
    "slug": "fitness-centers",
    "description": "Gyms and fitness facilities providing exercise services."
  },
  {
    "naics": "484110",
    "label": "Local general freight trucking",
    "category": "Transportation",
    "slug": "local-trucking",
    "description": "Trucking businesses moving general freight within local areas."
  },
  {
    "naics": "493110",
    "label": "General warehousing and storage",
    "category": "Logistics",
    "slug": "warehousing",
    "description": "Facilities storing general merchandise for businesses."
  },
  {
    "naics": "561621",
    "label": "Security systems services",
    "category": "Business services",
    "slug": "security-systems",
    "description": "Businesses installing and monitoring electronic security systems."
  }
];
export function findIndustry(value) { return INDUSTRIES.find((item) => item.naics === value || item.slug === value); }
