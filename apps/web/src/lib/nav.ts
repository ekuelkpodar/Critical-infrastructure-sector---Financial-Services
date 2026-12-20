// The modules, organised into eight navigation groups. `n` is the module number shown in the specification table.
export type Module = { n: number; href: string; title: string; purpose: string; icon: string };
export type NavGroup = { key: string; title: string; blurb: string; modules: Module[] };

export const NAV: NavGroup[] = [
  { key: "explore", title: "Explore", blurb: "Start here: the sector at a glance, on the map and as a network of ideas.", modules: [
    { n: 1, href: "/overview", title: "National Overview", purpose: "Executive financial sector dashboard", icon: "LayoutDashboard" },
    { n: 2, href: "/ecosystem", title: "Financial Ecosystem", purpose: "Interactive structure of the sector", icon: "Network" },
    { n: 3, href: "/atlas", title: "Geographic Atlas", purpose: "State-level banking and industry statistics", icon: "Map" },
    { n: 4, href: "/graph", title: "Knowledge Graph", purpose: "Interactive semantic relationships", icon: "Share2" },
    { n: 5, href: "/cross-sector", title: "Cross-Sector Dependencies", purpose: "Connections to the other 15 sectors", icon: "Waypoints" },
  ]},
  { key: "components", title: "Sector Components", blurb: "The nine components of the Financial Services Sector.", modules: [
    { n: 6, href: "/segments/depository-institutions", title: "Banking and Depository Institutions", purpose: "Banks and savings institutions", icon: "Landmark" },
    { n: 7, href: "/segments/credit-unions", title: "Credit Unions", purpose: "Member-owned cooperative institutions", icon: "Users" },
    { n: 8, href: "/segments/insurance", title: "Insurance", purpose: "Life, property and casualty, and reinsurance", icon: "Umbrella" },
    { n: 9, href: "/segments/capital-markets", title: "Capital Markets and Securities", purpose: "Exchanges, broker-dealers and trading", icon: "CandlestickChart" },
    { n: 10, href: "/segments/investment-management", title: "Investment Management", purpose: "Funds, asset managers and advisers", icon: "Briefcase" },
    { n: 11, href: "/segments/payment-systems", title: "Payment Systems", purpose: "ACH, wires, cards and instant payments", icon: "CreditCard" },
    { n: 12, href: "/segments/financial-market-utilities", title: "Financial Market Infrastructure", purpose: "Clearing, settlement and market utilities", icon: "Server" },
    { n: 13, href: "/segments/consumer-commercial-credit", title: "Consumer and Commercial Credit", purpose: "Nonbank lenders and fintech credit", icon: "HandCoins" },
    { n: 14, href: "/segments/housing-finance", title: "Housing Finance", purpose: "Mortgages, GSEs and securitization", icon: "Home" },
  ]},
  { key: "industry", title: "Industry", blurb: "What the sector does, who takes part and the instruments it uses.", modules: [
    { n: 15, href: "/segments", title: "Sector Components Overview", purpose: "All nine components side by side", icon: "LayoutGrid" },
    { n: 16, href: "/industries", title: "Finance and Insurance Industries", purpose: "NAICS 52 taxonomy with statistics", icon: "Factory" },
    { n: 17, href: "/instruments", title: "Financial Instruments", purpose: "Encyclopedia of instruments and how they work", icon: "Coins" },
    { n: 18, href: "/institutions", title: "Institution Types", purpose: "Educational profiles of institution types", icon: "Building2" },
    { n: 19, href: "/organizations", title: "Regulators and Market Organizations", purpose: "Public organization profiles", icon: "Library" },
  ]},
  { key: "intelligence", title: "Intelligence", blurb: "Statistics, flows and the economy - each number with its source.", modules: [
    { n: 20, href: "/financial-flows", title: "Financial Flows and Transactions", purpose: "Payment journeys, value chain and transaction statistics", icon: "GitBranch" },
    { n: 21, href: "/statistics", title: "Banking Statistics", purpose: "FDIC-insured institutions, assets and deposits", icon: "BarChart3" },
    { n: 22, href: "/stability", title: "Financial Stability", purpose: "Bank failures and the Treasury market", icon: "Activity" },
    { n: 23, href: "/economy", title: "Economic Intelligence", purpose: "Employment, payroll and public finance", icon: "TrendingUp" },
    { n: 24, href: "/dependencies", title: "Critical Dependencies", purpose: "Power, telecoms, data, liquidity and more", icon: "Plug" },
  ]},
  { key: "security", title: "Security and Resilience", blurb: "How the sector protects customers, markets and operations.", modules: [
    { n: 25, href: "/technology", title: "Financial Technology Systems", purpose: "Core banking, payment and market systems", icon: "Cpu" },
    { n: 26, href: "/cyber", title: "Cyber Threat Intelligence", purpose: "Threat categories and defensive principles", icon: "ShieldAlert" },
    { n: 27, href: "/cyber-defense", title: "Cyber Defense Center", purpose: "Defensive controls by NIST CSF 2.0 function", icon: "ShieldCheck" },
    { n: 28, href: "/safeguards", title: "Prudential Safeguards", purpose: "Capital, liquidity, insurance and clearing", icon: "Scale" },
    { n: 29, href: "/physical-security", title: "Physical Security", purpose: "Protective security principles", icon: "Lock" },
    { n: 30, href: "/incidents", title: "Incident Intelligence", purpose: "Cyber, operational and market case studies", icon: "History" },
    { n: 31, href: "/regulations", title: "Regulatory Intelligence", purpose: "Laws, rules, standards and guidance", icon: "Gavel" },
    { n: 32, href: "/business-continuity", title: "Business Continuity", purpose: "Preparedness and continuity planning", icon: "Siren" },
    { n: 33, href: "/resilience", title: "Operational Resilience", purpose: "Important services, tolerances and recovery", icon: "LifeBuoy" },
  ]},
  { key: "research", title: "Research and Simulation", blurb: "Experiment with fictional systems and follow the research.", modules: [
    { n: 34, href: "/simulation", title: "Simulation Laboratory", purpose: "Synthetic financial resilience simulations", icon: "FlaskConical" },
    { n: 35, href: "/research", title: "Research Intelligence", purpose: "Papers on systemic risk, payments and security", icon: "BookOpen" },
    { n: 36, href: "/emerging-tech", title: "Emerging Technologies", purpose: "AI, instant payments, tokenization, quantum-safe", icon: "Rocket" },
  ]},
  { key: "learn", title: "Learn", blurb: "Courses, quizzes and things to share.", modules: [
    { n: 37, href: "/academy", title: "Learning Academy", purpose: "Interactive educational courses", icon: "GraduationCap" },
    { n: 38, href: "/reports", title: "Reports and Sharing", purpose: "Publish and export educational insights", icon: "FileText" },
  ]},
  { key: "data", title: "Data and Platform", blurb: "Where every number comes from, how it is reviewed and how other platforms connect.", modules: [
    { n: 39, href: "/data", title: "Data and Methodology", purpose: "Dataset sources, definitions and limitations", icon: "Database" },
    { n: 40, href: "/integrations", title: "Platform Integrations", purpose: "Contracts for the unified 16-sector platform", icon: "Blocks" },
  ]},
];

export const EXTRA_LINKS = [
  { href: "/assistant", title: "Financial Services Intelligence Assistant", purpose: "Ask questions answered from Atlas content", icon: "MessagesSquare" },
  { href: "/assessment", title: "Cyber and Resilience Maturity Self-Assessment", purpose: "Private, voluntary organisational self-assessment", icon: "ClipboardCheck" },
];

export const ALL_MODULES: Module[] = NAV.flatMap((g) => g.modules);

export function findModule(pathname: string): { group: NavGroup; module: Module } | null {
  let best: { group: NavGroup; module: Module } | null = null;
  for (const group of NAV) for (const module of group.modules) {
    if (pathname === module.href || pathname.startsWith(module.href + "/")) {
      if (!best || module.href.length > best.module.href.length) best = { group, module };
    }
  }
  return best;
}
