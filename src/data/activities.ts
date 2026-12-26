import { sampleAnswers } from "./sample.ts";

/**
 * Dummy data. Business activities in plain words, in the 21 sections of the UK industry codes (SIC 2007).
 * We wrote the names ourselves. This is not the official list of codes.
 * The words are the answer, so they are what we save. Each one stands here once.
 */
export const activityGroups: readonly { sector: string; activities: readonly string[] }[] = [
  {
    sector: "Shops, wholesale and vehicle repair",
    activities: [
      sampleAnswers.activity.activity,
      "Antique shop", "Art gallery selling art", "Bicycle shop and repairs", "Bookshop", "Builders' merchant",
      "Butcher", "Car and van sales", "Car parts and accessories shop", "Car wash and valeting", "Carpet and flooring shop",
      "Charity shop", "Clothing shop", "Computer and phone shop", "Convenience store or corner shop", "Delicatessen",
      "Department store", "DIY and hardware shop", "Electrical appliance shop", "Fabric and haberdashery shop", "Fishmonger",
      "Florist", "Furniture shop", "Garage, MOT and car repairs", "Garden centre", "Gift and card shop",
      "Greengrocer", "Health food shop", "Homeware shop", "Jeweller and watch shop", "Kitchen and bathroom showroom",
      "Market stall selling clothing or goods", "Market stall selling food", "Motorcycle sales and repairs", "Musical instrument shop",
      "Newsagent", "Off-licence and wine shop", "Online shop", "Optician", "Pet shop", "Petrol station", "Pharmacy",
      "Second-hand goods shop", "Shoe shop", "Sports and outdoor shop", "Stationery and office supplies shop", "Supermarket",
      "Sweet shop", "Toy and game shop", "Tyre and exhaust fitting", "Vape and tobacco shop", "Vehicle bodywork and paint repairs",
      "Wholesale of building materials", "Wholesale of clothing and textiles", "Wholesale of electrical goods",
      "Wholesale of flowers and plants", "Wholesale of food and drink", "Wholesale of household goods",
      "Wholesale of machinery and equipment", "Wholesale of medical supplies",
    ],
  },
  {
    sector: "Food, drink and places to stay",
    activities: [
      "Bar or cocktail bar", "Bed and breakfast or guest house", "Café or coffee shop", "Camping and caravan site", "Catering for events",
      "Contract catering and canteens", "Dessert or ice cream parlour", "Fish and chip shop", "Food truck or street food",
      "Holiday lets and self-catering", "Hostel", "Hotel", "Juice or smoothie bar", "Pub", "Restaurant", "Sandwich shop",
      "Student accommodation", "Takeaway", "Tea room",
    ],
  },
  {
    sector: "Building and trades",
    activities: [
      "Architectural metalwork and railings fitting", "Bathroom fitting", "Bricklaying", "Building houses and flats",
      "Building offices, shops and factories", "Carpentry and joinery", "Damp proofing", "Demolition", "Drainage and sewer work",
      "Electrician", "Fencing contractor", "Floor and carpet fitting", "Gas and heating engineer", "General builder",
      "Glazing and window fitting", "Groundworks and site preparation", "Handyman services", "Insulation installation", "Kitchen fitting",
      "Lift installation and repair", "Loft conversions and extensions", "Painting and decorating", "Paving and driveways", "Plant hire with operator",
      "Plastering", "Plumbing", "Property development", "Refrigeration and air conditioning installation", "Road and railway construction",
      "Roofing", "Scaffolding", "Security alarm and CCTV installation", "Shopfitting", "Solar panel installation", "Stonemasonry",
      "Swimming pool construction", "Tiling",
    ],
  },
  {
    sector: "Making and manufacturing",
    activities: [
      "Brewery", "Bakery supplying shops and restaurants", "Cheese and dairy production", "Chocolate and sweet making", "Distillery",
      "Drinks and bottled water production", "Fish processing", "Flour milling and cereal production", "Meat processing", "Pet food production",
      "Prepared meals and food production", "Winery or cider making",
      "Aircraft and aerospace parts manufacture", "Boat building", "Brick, tile and concrete manufacture", "Candle making",
      "Carpet and rug manufacture", "Ceramics and pottery making", "Chemical manufacture", "Clothing manufacture and tailoring",
      "Computer and electronics manufacture", "Cosmetics, soap and perfume making", "Curtain, blind and soft furnishing making",
      "Electrical equipment manufacture", "Furniture making", "Glass manufacture", "Jewellery making", "Leather goods and shoe making",
      "Machinery manufacture", "Medical and dental equipment manufacture", "Metal casting and foundry", "Metal fabrication and welding",
      "Musical instrument making", "Oil refining and fuel production", "Packaging manufacture", "Paint and coatings manufacture", "Paper and card manufacture",
      "Pharmaceutical manufacture", "Plastic products manufacture", "Precision engineering and machining", "Printing", "Rubber products manufacture",
      "Sawmill and wood products", "Sign making", "Sports goods manufacture", "Steel and metal production", "Textile weaving and finishing",
      "Tobacco products manufacture", "Toy and game manufacture", "Vehicle and trailer manufacture",
      "Industrial machinery repair and maintenance", "Industrial machinery installation",
    ],
  },
  {
    sector: "Professional and technical services",
    activities: [
      "Accountant or bookkeeper", "Advertising agency", "Architect", "Building surveyor", "Business and management consultant",
      "Engineering consultant", "Environmental consultant", "Fashion design", "Food safety consultant", "Graphic design", "Health and safety consultant",
      "Interior design", "Laboratory and technical testing", "Land surveyor", "Market research", "Marketing consultant",
      "Notary or conveyancer", "Payroll services", "Photography", "Planning consultant", "Product and industrial design", "Public relations agency",
      "Quantity surveyor", "Scientific research and development", "Solicitor or law firm", "Tax adviser", "Translation and interpreting", "Vet",
      "Videography",
    ],
  },
  {
    sector: "IT, media and communication",
    activities: [
      "App development", "Book publishing", "Computer games development", "Computer repairs and support", "Cyber security services",
      "Data analysis and hosting", "Film and TV production", "Internet service provider", "IT consultant", "Magazine and newspaper publishing",
      "Music recording and publishing", "News agency", "Podcast production", "Radio broadcasting", "Social media and content creation",
      "Software development", "Sound recording studio", "Telecoms installation and services", "TV broadcasting", "Cinema", "Web design and development",
    ],
  },
  {
    sector: "Money and insurance",
    activities: [
      "Bank or building society", "Credit union", "Currency exchange", "Debt advice", "Financial adviser", "Fund management", "Holding company",
      "Insurance broker", "Insurance company", "Investment company", "Money lending", "Mortgage broker", "Pawnbroker", "Payment services",
      "Pension fund", "Stockbroker",
    ],
  },
  {
    sector: "Property",
    activities: [
      "Business centre or co-working space", "Commercial property letting", "Estate agent", "Letting agent", "Property inventory services",
      "Property management", "Property valuation", "Residential landlord",
    ],
  },
  {
    sector: "Office, hire and support services",
    activities: [
      "Call centre", "Car and van hire", "Carpet and upholstery cleaning", "Conference and exhibition organiser", "Copying and document services",
      "Debt collection", "Domestic cleaning", "Employment agency", "Event equipment and marquee hire", "Facilities management", "Fancy dress and clothing hire",
      "Gardening and landscaping", "Industrial cleaning", "Locksmith", "Office cleaning", "Packing services", "Pest control",
      "Private investigator", "Security guard services", "Temporary staff agency", "Ticket agency", "Tool and equipment hire", "Tour guide",
      "Tour operator", "Travel agent", "Tree surgeon", "Virtual assistant and office support", "Window cleaning",
    ],
  },
  {
    sector: "Transport, delivery and storage",
    activities: [
      "Air freight", "Air passenger transport", "Airport and port services", "Boat trips and ferry services", "Bus services", "Car parking", "Coach hire",
      "Courier and parcel delivery", "Driving goods for others (haulage)", "Food delivery", "Freight forwarding", "Freight shipping by sea or canal", "Horse transport",
      "Minicab and private hire", "Pipeline transport", "Postal services", "Rail freight", "Rail passenger transport", "Removals", "Self-storage",
      "Taxi", "Vehicle recovery and breakdown", "Warehouse and storage",
    ],
  },
  {
    sector: "Health and social care",
    activities: [
      "Acupuncture and complementary therapy", "Ambulance and patient transport", "Care home", "Chiropractor", "Community support services", "Counselling and psychotherapy",
      "Day care for older or disabled people", "Dental laboratory", "Dentist", "Doctor's surgery", "Foot care and podiatry", "Home care",
      "Hospital or private clinic", "Medical laboratory", "Nursery or childminder", "Nursing agency", "Nursing home", "Osteopath", "Physiotherapy",
      "Residential care for children", "Speech therapy", "Supported housing",
    ],
  },
  {
    sector: "Teaching and training",
    activities: [
      "Art and craft classes", "College or sixth form", "Dance school", "Drama school", "Driving instructor", "Education consultant", "First aid training",
      "Language school", "Music teacher", "Pre-school", "Primary school", "Private tutor", "Secondary school", "Sports coaching", "Swimming lessons",
      "Training for businesses", "University",
    ],
  },
  {
    sector: "Arts, sport and leisure",
    activities: [
      "Amusement arcade", "Artist", "Betting shop", "Bowling alley", "Casino", "Children's entertainer", "Children's play centre", "Dance or yoga studio",
      "DJ or mobile disco", "Escape room", "Event and party planner", "Fitness instructor or personal trainer", "Football or sports club", "Golf course", "Gym",
      "Leisure centre", "Library or archive", "Live music venue", "Museum", "Musician or band", "Nature reserve", "Nightclub", "Online betting and gaming", "Outdoor activity centre",
      "Riding school and stables", "Swimming pool", "Theatre", "Theme park", "Visitor attraction or historic house", "Writer or journalist", "Zoo or animal park",
    ],
  },
  {
    sector: "Beauty, repairs and personal services",
    activities: [
      "Barber", "Beauty salon", "Clothing repairs and alterations", "Community group or charity", "Dog grooming", "Dog walking and pet sitting", "Dry cleaner",
      "Electrical appliance repair", "Funeral director", "Furniture restoration", "Hairdresser", "Kennels or cattery", "Launderette", "Massage therapy",
      "Mobile hairdresser or beautician", "Mobile phone and computer repairs", "Nail bar", "Professional or trade body", "Religious organisation",
      "Shoe repairs and key cutting", "Spa or sauna", "Tanning salon", "Tattoo and piercing studio", "Trade union", "Watch and jewellery repairs", "Wedding services",
    ],
  },
  {
    sector: "Farming, forestry and fishing",
    activities: [
      "Animal boarding and livery on a farm", "Beekeeping", "Cattle or dairy farm", "Crop farm", "Egg and poultry farm", "Farm contractor", "Fish farm",
      "Forestry and logging", "Fruit growing and orchards", "Game keeping and shooting", "Horse breeding", "Mixed farm", "Pig farm", "Plant nursery", "Sea fishing",
      "Sheep or goat farm", "Vegetable growing", "Vineyard",
    ],
  },
  {
    sector: "Mining and quarrying",
    activities: ["Coal mining", "Metal ore mining", "Mining support services", "Oil and gas extraction", "Peat extraction", "Quarrying of stone, sand and clay", "Salt production"],
  },
  {
    sector: "Electricity and gas",
    activities: ["Electricity generation", "Electricity supply", "Gas supply", "Heat networks and steam supply", "Solar or wind farm"],
  },
  {
    sector: "Water, waste and recycling",
    activities: [
      "Asbestos removal", "Contaminated land clean-up", "Hazardous waste services", "House clearance", "Recycling", "Scrap metal dealer", "Septic tank emptying",
      "Sewage treatment", "Skip hire", "Waste collection", "Water supply",
    ],
  },
  {
    sector: "Public services",
    activities: ["Central government service", "Fire and rescue service", "Local council", "Parish or town council", "Police and justice service", "Social security service"],
  },
  {
    sector: "Work in private homes",
    activities: ["Private household employing staff", "Nanny or au pair", "Private chef or housekeeper"],
  },
  { sector: "International organisations", activities: ["Embassy or consulate", "International organisation"] },
  { sector: "Something else", activities: ["Other business activity"] },
];

const known: ReadonlySet<string> = new Set(activityGroups.flatMap(({ activities }) => activities));

export function isActivity(text: string): boolean {
  return known.has(text);
}
