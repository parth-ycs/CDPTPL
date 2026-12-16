import type {
  ServiceHeroContent as SolutionHeroContent,
  ServiceSection as SolutionSection,
  ServiceConfig as SolutionConfig,
} from "@/components/solutions/types";

export interface SolutionChild {
  slug: string;
  groupSlug?: string;
  hero: SolutionHeroContent;
  sections: SolutionSection[];
}

export interface NavigationGroup {
  slug: string;
  title: string;
  eyebrow: string;
  tagline: string;
  description: string;
  overview: string;
  image: string;
}

export interface SBU {
  name: string;
  slug: string;
  offerings: string;
  children: SolutionChild[];
  navigationGroups?: NavigationGroup[];
  number: string;
  eyebrow: string;
  image: string;
  imageAlt: string;
  capabilities: string[];
  href: string;
}

export type SBUListItem = {
  number: string;
  title: string;
  slug: string;
  href: string;
  eyebrow: string;
  description: string;
  image: string;
  imageAlt: string;
  capabilities: string[];
};

export type SolutionRecord = SolutionChild & {
  id: string;
  sbuSlug: string;
  displayOrder: number;
};

export type SBUGroupRecord = NavigationGroup & {
  sbuSlug: string;
  displayOrder: number;
};

export type { SolutionConfig };

export function sbuHref(sbu: Pick<SBU, "slug">): string {
  return `/solutions/${sbu.slug}`;
}

export function solutionHref(sbuSlug: string, solutionSlug: string): string {
  return `/solutions/${sbuSlug}/${solutionSlug}`;
}

/** Used when the database has no SBU rows (local/dev empty DB). */
export const FALLBACK_SBUS: SBU[] = [
  {
    name: "Process Equipment & Separation",
    slug: "process-equipment-separation",
    offerings:
      "Process equipment, process technology and mass transfer systems for industrial separation.",
    number: "01",
    eyebrow: "Strategic Business Unit",
    image: "/images/solutions/sbu1/hero/image.png",
    imageAlt: "Process equipment and separation",
    capabilities: [],
    href: "/solutions/process-equipment-separation",
    children: [],
    navigationGroups: [
      {
        slug: "process-equipment",
        title: "Process Equipment",
        eyebrow: "ENGINEERED EQUIPMENT",
        tagline: "High-performance equipment for demanding process industries.",
        description:
          "Explore our range of engineered process equipment for reliable industrial applications.",
        overview:
          "Our process equipment portfolio covers critical equipment used across process industries.",
        image: "/images/solutions/sbu1/category/process-equipment.jpg",
      },
      {
        slug: "process-technology",
        title: "Process Technology",
        eyebrow: "PROCESS ENGINEERING",
        tagline: "Advanced technologies for efficient industrial processing.",
        description:
          "Process technologies developed to improve operational efficiency and production.",
        overview:
          "Process engineering covering distillation, heat transfer, evaporation and related applications.",
        image: "/images/solutions/sbu1/category/process-technology.jpg",
      },
      {
        slug: "mass-transfer",
        title: "Mass Transfer",
        eyebrow: "SEPARATION SYSTEMS",
        tagline: "Precision-engineered solutions for efficient mass transfer.",
        description:
          "Mass transfer products and internals designed to improve separation efficiency.",
        overview:
          "Structured and random packings, trays, distributors, collectors and column internals.",
        image: "/images/solutions/sbu1/category/mass-transfer.jpg",
      },
    ],
  },
  {
    name: "Process Plants & EPC",
    slug: "process-plants-and-epc",
    offerings:
      "Plant engineering, modular packages, project execution and integration.",
    number: "02",
    eyebrow: "Strategic Business Unit",
    image: "/images/solutions/sbu2/hero/image.png",
    imageAlt: "Process plants and EPC",
    capabilities: [],
    href: "/solutions/process-plants-and-epc",
    children: [
      {
        slug: "plant-engineering",
        hero: {
          name: "Plant Engineering",
          tagline: "Process Plants & EPC",
          description:
            "Multidisciplinary engineering for industrial process facilities.",
        },
        sections: [],
      },
      {
        slug: "modular-packages",
        hero: {
          name: "Modular Packages",
          tagline: "Process Plants & EPC",
          description: "Modular process packages for faster project delivery.",
        },
        sections: [],
      },
      {
        slug: "project-execution",
        hero: {
          name: "Project Execution",
          tagline: "Process Plants & EPC",
          description: "End-to-end project execution for process plants.",
        },
        sections: [],
      },
    ],
  },
  {
    name: "Green Process Technologies",
    slug: "green-process-technologies",
    offerings:
      "Ethanol derivatives, CO₂ utilisation, green chemicals and process technology development.",
    number: "03",
    eyebrow: "Strategic Business Unit",
    image: "/images/solutions/sbu3/hero/image.png",
    imageAlt: "Green process technologies",
    capabilities: [],
    href: "/solutions/green-process-technologies",
    children: [
      {
        slug: "ethanol-derivatives",
        hero: {
          name: "Ethanol Derivatives",
          tagline: "Green Process Technologies",
          description: "Process solutions for ethanol derivative value chains.",
        },
        sections: [],
      },
      {
        slug: "co2-utilisation",
        hero: {
          name: "CO₂ Utilisation",
          tagline: "Green Process Technologies",
          description: "Technologies supporting CO₂ utilisation pathways.",
        },
        sections: [],
      },
      {
        slug: "green-chemicals",
        hero: {
          name: "Green Chemicals",
          tagline: "Green Process Technologies",
          description: "Greener chemical process development and scale-up.",
        },
        sections: [],
      },
    ],
  },
  {
    name: "Membranes & Advanced Separation",
    slug: "membranes-and-advanced-separation",
    offerings: "Gas separation, pervaporation and other membrane applications.",
    number: "04",
    eyebrow: "Strategic Business Unit",
    image: "/images/solutions/sbu4/hero/image.png",
    imageAlt: "Membranes and advanced separation",
    capabilities: [],
    href: "/solutions/membranes-and-advanced-separation",
    children: [
      {
        slug: "gas-separation",
        hero: {
          name: "Gas Separation",
          tagline: "Membranes & Advanced Separation",
          description: "Membrane systems for industrial gas separation.",
        },
        sections: [],
      },
      {
        slug: "pervaporation",
        hero: {
          name: "Pervaporation",
          tagline: "Membranes & Advanced Separation",
          description: "Pervaporation solutions for selective separations.",
        },
        sections: [],
      },
    ],
  },
  {
    name: "Hydrogen & New Energy",
    slug: "hydrogen-and-new-energy",
    offerings:
      "Electrolyzers, hydrogen systems, energy transition applications and associated projects.",
    number: "05",
    eyebrow: "Strategic Business Unit",
    image: "/images/solutions/sbu5/hero/image.png",
    imageAlt: "Hydrogen and new energy",
    capabilities: [],
    href: "/solutions/hydrogen-and-new-energy",
    children: [
      {
        slug: "electrolyzers",
        hero: {
          name: "Electrolyzers",
          tagline: "Hydrogen & New Energy",
          description: "Electrolyzer systems for hydrogen generation.",
        },
        sections: [],
      },
      {
        slug: "hydrogen-systems",
        hero: {
          name: "Hydrogen Systems",
          tagline: "Hydrogen & New Energy",
          description: "Integrated hydrogen systems and related engineering.",
        },
        sections: [],
      },
    ],
  },
  {
    name: "Water & Wastewater",
    slug: "water-and-wastewater-treatment",
    offerings:
      "Industrial water treatment, UF/MBR, reuse, recycling and zero liquid discharge where supported.",
    number: "06",
    eyebrow: "Strategic Business Unit",
    image: "/images/solutions/sbu6/hero/image.png",
    imageAlt: "Water and wastewater treatment",
    capabilities: [],
    href: "/solutions/water-and-wastewater-treatment",
    children: [
      {
        slug: "uf-mbr",
        hero: {
          name: "UF / MBR",
          tagline: "Water & Wastewater",
          description: "UF and MBR treatment systems for industrial water.",
        },
        sections: [],
      },
      {
        slug: "water-reuse",
        hero: {
          name: "Water Reuse",
          tagline: "Water & Wastewater",
          description: "Reuse and recycling solutions for process water.",
        },
        sections: [],
      },
    ],
  },
];

export const sbuPageData = {
  hero: {
    heading: "Our Solutions",
    eyebrow: "Engineering a Better Future",
    description:
      "Integrated engineering capabilities and technology-driven solutions for evolving industrial challenges.",
    image: "/images/solutions/solutions-hero.jpg",
    imageAlt: "Industrial engineering and process technology",
    ctaLabel: "Explore Our Solutions",
    ctaHref: "#sbu-directory",
  },

  overview: {
    heading: {
      before: "Engineering Expertise Across",
      highlight: "Six Business Units",
      after: "",
    },
    description:
      "Our diverse capabilities bring together specialised engineering, process technologies and industrial expertise. Through six strategic business units, we develop solutions that address complex operational requirements, improve process performance and support the evolving needs of industries.",
  },

  directory: {
    eyebrow: "Our Business Units",
    heading: "Explore Our Solutions",
    description:
      "Discover our specialised capabilities and technologies across six strategic business units.",
  },
};