import type { Sponsor } from "@/types";

export const demoSponsors: Sponsor[] = [
  {
    id: "spn_monster",
    slug: "monster-energy",
    name: "Monster Energy",
    tagline: "Unleash the Beast across campus esports, stunt arenas, and high-octane stages.",
    industry: "Energy Drinks & Action Sports",
    description:
      "Global energy drink icon investing heavily in extreme sports, competitive gaming, college cultural fests, and underground music. Known for high-visibility black-and-neon brand activations, dedicated VIP athlete lounges, and experiential sampling zones.",
    focusCategories: ["sports", "tech", "music"],
    minAudience: 4000,
    typicalTicketSize: "₹3 L – ₹12 L",
    criteria: [
      "High youth density (ages 18–26) with verifiable attendance records.",
      "Dedicated staging for experiential sampling or interactive gaming booths.",
      "High-energy environment: esports tournaments, skate/bmx parks, or live concerts.",
      "Extensive social media reach with co-branded promo videos.",
    ],
    tags: ["Esports", "Action Sports", "Sampling", "Gaming", "Youth"],
    opportunities: [
      {
        id: "opp_monster_gaming",
        title: "Esports & Gaming Arena Partner",
        description:
          "Full sponsorship for campus gaming tournaments, LAN arenas, and live streaming stages with player rigs.",
        deliverables: [
          "Monster Gaming Zone naming rights",
          "Beverage cooler installations and can sampling",
          "Branded gaming chairs, stage backdrops, and jerseys",
          "Winner prize pool contribution (₹1.5 L – ₹5 L)",
        ],
        budgetRange: "₹3,00,000 – ₹7,00,000",
      },
      {
        id: "opp_monster_action",
        title: "Action Sports & Stunt Showcase",
        description:
          "Backing for extreme sports exhibitions, drift shows, parkour jams, and high-energy spectator acts.",
        deliverables: [
          "Monster stunt ramp branding & trackside banners",
          "Athlete appearances and autograph sessions",
          "Branded safety barriers and perimeter wraps",
          "High-definition aftermovie sponsorship",
        ],
        budgetRange: "₹5,00,000 – ₹12,00,000",
      },
      {
        id: "opp_monster_music",
        title: "Rock / Metal / EDM Stage Sponsor",
        description:
          "Sponsorship for headline high-decibel music stages during multi-day college cultural festivals.",
        deliverables: [
          "Stage wing towers co-branded with Monster claw",
          "Exclusive energy drink pouring rights",
          "Backstage artist green room setup",
        ],
        budgetRange: "₹4,00,000 – ₹8,50,000",
      },
    ],
  },
  {
    id: "spn_redbull",
    slug: "red-bull",
    name: "Red Bull",
    tagline: "Giving wiiings to student innovators, street dancers, and boundary-pushing creators.",
    industry: "Energy Drinks & Extreme Sports",
    description:
      "Pioneer in high-impact lifestyle and talent sponsorships. Red Bull backs student innovators, hip-hop & breakdance cyphers, motorsports, collegiate hackathons, and signature music experiences through the iconic Red Bull Wings Team.",
    focusCategories: ["music", "sports", "tech", "cultural"],
    minAudience: 3000,
    typicalTicketSize: "₹2.5 L – ₹15 L",
    criteria: [
      "Authentic cultural relevance — events created for and by passionate communities.",
      "Permission and designated space for Red Bull Wings Team mobile vehicle / DJ truck.",
      "High visual storytelling potential for social content and reels.",
      "Zero conflicting beverage brands inside the activation perimeter.",
    ],
    tags: ["Street Dance", "Hackathons", "Sound Clash", "Wings Team", "Culture"],
    opportunities: [
      {
        id: "opp_redbull_dance",
        title: "Street Dance & B-Boying Battle Arena",
        description:
          "Dedicated title sponsorship for 1v1 and crew dance battles, freestyle cyphers, and beatbox showdowns.",
        deliverables: [
          "Red Bull cypher circle flooring & backdrop",
          "Judging panel curation by Red Bull endorsed dancers",
          "Official DJ console setup & custom mixes",
          "Custom trophy & cash prize integration",
        ],
        budgetRange: "₹2,50,000 – ₹6,00,000",
      },
      {
        id: "opp_redbull_hack",
        title: "Midnight Fuel Partner for 36H Hackathons",
        description:
          "Powering overnight coders and builders with round-the-clock chilled energy drinks, chill-out pods, and mentor sessions.",
        deliverables: [
          "Wings Team mobile fridge drops every 6 hours",
          "Red Bull Innovation Track / problem statement prize",
          "Midnight DJ power-hour set",
          "Branded lanyard and badge sponsor",
        ],
        budgetRange: "₹2,00,000 – ₹5,00,000",
      },
      {
        id: "opp_redbull_sound",
        title: "Red Bull Sound Clash / Festival Stage",
        description:
          "High-production stage takeover featuring contrasting musical genres battling back-to-back across twin stages.",
        deliverables: [
          "Full stage naming and visual identity integration",
          "Co-branded artist merch and wristbands",
          "Exclusive VIP viewing deck",
        ],
        budgetRange: "₹6,00,000 – ₹15,00,000",
      },
    ],
  },
  {
    id: "spn_snitch",
    slug: "snitch",
    name: "SNITCH",
    tagline: "Fast-fashion wardrobe partner for college runways, cultural fests, and trendsetter summits.",
    industry: "D2C Men's Fashion & Apparel",
    description:
      "India's fastest-growing Gen-Z men's lifestyle and fashion brand. SNITCH collaborates with prestigious collegiate cultural festivals, fashion society runways, creator conventions, and youth lifestyle showcases to drive on-trend style culture.",
    focusCategories: ["cultural", "business", "music"],
    minAudience: 2500,
    typicalTicketSize: "₹1.5 L – ₹6 L",
    criteria: [
      "Audience demographic heavily skewed 18–25 years old.",
      "College fashion team competition or lifestyle exhibition component.",
      "High photogenic environment with opportunities for live lookbook captures.",
      "Influencer presence and organic social tag sharing.",
    ],
    tags: ["Fashion Runway", "Gen-Z", "Apparel", "Pop-up Store", "D2C"],
    opportunities: [
      {
        id: "opp_snitch_runway",
        title: "Official Fashion Show Wardrobe Partner",
        description:
          "Dressing collegiate runway models and showstoppers with SNITCH's latest seasonal collection and runway apparel.",
        deliverables: [
          "Complete wardrobing for finalist models (up to 30 outfits)",
          "SNITCH Runway title integration & trophy",
          "Pop-up vanity and changing booth styling lounge",
          "Exclusive discount vouchers for all attendees",
        ],
        budgetRange: "₹2,00,000 – ₹5,00,000",
      },
      {
        id: "opp_snitch_popup",
        title: "Campus Pop-up & Experience Kiosk",
        description:
          "High-footfall experiential retail pop-up booth with exclusive drop preview, photo booth, and interactive games.",
        deliverables: [
          "15x15 ft prime arena footprint with custom booth",
          "Live screen stream of visitor styling transformations",
          "Co-branded fest merchandise (hoodies/totes)",
        ],
        budgetRange: "₹1,50,000 – ₹3,50,000",
      },
      {
        id: "opp_snitch_creator",
        title: "Youth Creator & Influencer Lounge",
        description:
          "Sponsoring the backstage hospitality and media zone for visiting creators, judges, and campus ambassadors.",
        deliverables: [
          "SNITCH green-room lounge styling and photo wall",
          "Creator gifting hampers with personalized apparel",
          "Video interview backdrop branding",
        ],
        budgetRange: "₹2,50,000 – ₹6,00,000",
      },
    ],
  },
];
