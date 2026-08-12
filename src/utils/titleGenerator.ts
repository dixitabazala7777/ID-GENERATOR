const PREFIXES = [
  "0x", "Cyber", "Goa", "Shaka", "Quantum", "Hyper", "Neo", 
  "Sol", "Agentic", "Zk", "Kernel", "Aether", "Mesh", "Chai", "Vapor"
];

const SUFFIXES = [
  "BeachCoder", "Architect", "ProtocolWizard", "WaveSurfer", "ConsensusArtisan", 
  "KernelNomad", "PromptAlchemist", "ZkPirate", "DeFiSurfer", "AgentEngineer", 
  "FoundryMaster", "ByteDevotee", "FullStackShaman", "CodeMonk", "HackathonNinja"
];

export const POPULAR_ROLES = [
  "Full-Stack AI Engineer",
  "Solana & Rust Core Dev",
  "Agentic AI Specialist",
  "Zero-Knowledge Researcher",
  "Smart Contract Auditor",
  "Frontend Design Engineer",
  "DePIN & Hardware Hacker",
  "Crypto Infrastructure Lead",
  "Protocol Architect",
  "Autonomous Agent Builder"
];

export const SQUADS = [
  "AI & Autonomous Agents",
  "Solana & DeFi Track",
  "ZK & Privacy Infrastructure",
  "Full-Stack & Developer Tools",
  "DePIN & Hardware Labs"
];

export function getRandomTitle(): string {
  const pref = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
  const suff = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
  return `${pref}${suff}`;
}

export function getRandomBuilderId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `HH26-GOA-${num}`;
}
