export const CATEGORIES = [
  {
    "slug": "appliances",
    "name": "Appliances",
    "queryTerms": [
      "appliance",
      "refrigerator",
      "washer"
    ],
    "description": "Refrigerators, washers, dryers, vacuums and other household appliances.",
    "traffic": "model + recall"
  },
  {
    "slug": "furniture",
    "name": "Furniture",
    "queryTerms": [
      "dresser",
      "furniture",
      "chair"
    ],
    "description": "Dressers, cabinets, beds, chairs, tables and storage furniture.",
    "traffic": "brand/model + recall"
  },
  {
    "slug": "electronics-batteries",
    "name": "Electronics & batteries",
    "queryTerms": [
      "battery",
      "charger",
      "power bank"
    ],
    "description": "Consumer electronics, chargers, batteries and power accessories.",
    "traffic": "model + battery recall"
  },
  {
    "slug": "children-baby",
    "name": "Children & baby",
    "queryTerms": [
      "toddler",
      "infant",
      "baby"
    ],
    "description": "Nursery products, strollers, high chairs, gates and child-use products.",
    "traffic": "baby product + recall"
  },
  {
    "slug": "toys",
    "name": "Toys",
    "queryTerms": [
      "toy",
      "game",
      "doll"
    ],
    "description": "Toys, activity products, games and children's play items.",
    "traffic": "toy name + recall"
  },
  {
    "slug": "kitchen-dining",
    "name": "Kitchen & dining",
    "queryTerms": [
      "grill",
      "cup",
      "cookware"
    ],
    "description": "Cookware, grills, cups, utensils and kitchen equipment.",
    "traffic": "brand/model + safety recall"
  },
  {
    "slug": "home-garden",
    "name": "Home & garden",
    "queryTerms": [
      "lawn",
      "garden",
      "home"
    ],
    "description": "Home maintenance, lawn, garden and household-use products.",
    "traffic": "product + CPSC recall"
  },
  {
    "slug": "sports-outdoors",
    "name": "Sports & outdoors",
    "queryTerms": [
      "outdoor",
      "bicycle",
      "diving"
    ],
    "description": "Outdoor recreation, exercise and sporting equipment.",
    "traffic": "equipment model + recall"
  },
  {
    "slug": "tools-hardware",
    "name": "Tools & hardware",
    "queryTerms": [
      "tool",
      "saw",
      "drill"
    ],
    "description": "Power tools, hand tools, hardware and workshop equipment.",
    "traffic": "tool model + recall"
  },
  {
    "slug": "clothing-accessories",
    "name": "Clothing & accessories",
    "queryTerms": [
      "clothing",
      "shoe",
      "jewelry"
    ],
    "description": "Clothing, footwear, jewelry and wearable accessories.",
    "traffic": "brand item + recall"
  },
  {
    "slug": "heating-cooling",
    "name": "Heating & cooling",
    "queryTerms": [
      "heater",
      "fan",
      "air conditioner"
    ],
    "description": "Space heaters, fans, air conditioners and related home equipment.",
    "traffic": "model + fire recall"
  },
  {
    "slug": "pools-water",
    "name": "Pools & water",
    "queryTerms": [
      "pool",
      "float",
      "water"
    ],
    "description": "Pools, pool equipment, water recreation and related products.",
    "traffic": "product + drowning hazard"
  }
];

export const HAZARDS = [
  {
    "slug": "fire",
    "name": "Fire hazard",
    "query": "fire",
    "description": "Recalls involving ignition, overheating, flames or fire risk."
  },
  {
    "slug": "burn",
    "name": "Burn hazard",
    "query": "burn",
    "description": "Recalls involving hot surfaces, liquids, steam or thermal injury risk."
  },
  {
    "slug": "choking",
    "name": "Choking hazard",
    "query": "choking",
    "description": "Small parts or product failures that can create a choking risk."
  },
  {
    "slug": "fall",
    "name": "Fall hazard",
    "query": "fall",
    "description": "Products that may collapse, break, tip or otherwise lead to falls."
  },
  {
    "slug": "electric-shock",
    "name": "Electric shock hazard",
    "query": "electric",
    "description": "Electrical faults that may expose users to shock or electrocution risk."
  },
  {
    "slug": "laceration",
    "name": "Laceration hazard",
    "query": "laceration",
    "description": "Sharp edges, breakage or fragments that can cause cuts."
  },
  {
    "slug": "tip-over",
    "name": "Tip-over hazard",
    "query": "tip-over",
    "description": "Furniture or equipment that may become unstable and tip over."
  },
  {
    "slug": "poisoning",
    "name": "Poisoning hazard",
    "query": "poison",
    "description": "Lead, carbon monoxide or other exposure-related poisoning risks."
  },
  {
    "slug": "entrapment",
    "name": "Entrapment hazard",
    "query": "entrapment",
    "description": "Openings or product movement that can trap a person or body part."
  },
  {
    "slug": "drowning",
    "name": "Drowning hazard",
    "query": "drowning",
    "description": "Water-use products or equipment associated with drowning risk."
  },
  {
    "slug": "impact",
    "name": "Impact hazard",
    "query": "impact",
    "description": "Parts or products that can strike users or bystanders."
  },
  {
    "slug": "ingestion",
    "name": "Ingestion hazard",
    "query": "ingestion",
    "description": "Parts or materials that can be swallowed and cause injury."
  }
];

export const REMEDIES = [
  {
    "slug": "refund",
    "name": "Refund",
    "query": "Refund",
    "description": "The official remedy includes a full or partial refund."
  },
  {
    "slug": "repair",
    "name": "Repair",
    "query": "Repair",
    "description": "The official remedy includes a repair, repair kit or service correction."
  },
  {
    "slug": "replace",
    "name": "Replacement",
    "query": "Replace",
    "description": "The official remedy includes replacing the product or affected component."
  },
  {
    "slug": "dispose",
    "name": "Dispose",
    "query": "Dispose",
    "description": "The official instructions include safe disposal or destruction."
  },
  {
    "slug": "inspection",
    "name": "Inspection",
    "query": "Inspect",
    "description": "The remedy requires checking a model, serial number or component."
  },
  {
    "slug": "warning-label",
    "name": "Warning or label update",
    "query": "Warning",
    "description": "The corrective action includes new warnings, labels or instructions."
  }
];

export const STARTER_BRANDS = [
  {
    "slug": "cuisinart",
    "name": "Cuisinart"
  },
  {
    "slug": "anker",
    "name": "Anker"
  },
  {
    "slug": "target",
    "name": "Target"
  },
  {
    "slug": "ikea",
    "name": "IKEA"
  },
  {
    "slug": "fisher-price",
    "name": "Fisher-Price"
  },
  {
    "slug": "graco",
    "name": "Graco"
  },
  {
    "slug": "samsung",
    "name": "Samsung"
  },
  {
    "slug": "lg",
    "name": "LG"
  },
  {
    "slug": "whirlpool",
    "name": "Whirlpool"
  },
  {
    "slug": "black-decker",
    "name": "BLACK+DECKER"
  },
  {
    "slug": "dewalt",
    "name": "DEWALT"
  },
  {
    "slug": "ryobi",
    "name": "RYOBI"
  },
  {
    "slug": "generac",
    "name": "Generac"
  },
  {
    "slug": "stanley",
    "name": "Stanley"
  },
  {
    "slug": "yeti",
    "name": "YETI"
  },
  {
    "slug": "wayfair",
    "name": "Wayfair"
  }
];

export const YEARS = Array.from({length: 2026-1973+1}, (_, i) => 2026-i);
