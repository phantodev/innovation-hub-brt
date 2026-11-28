const SECTION_HEADER = /^\[\[(.+)\]\]$/;

export type RequirementContentSections = {
  sections: Record<string, string[]>;
  fallbackParagraphs: string[];
};

export function parseRequirementContent(content: string): RequirementContentSections {
  const sections: Record<string, string[]> = {};
  const fallbackParagraphs: string[] = [];
  let current: string | null = null;

  for (const raw of content.split("\n")) {
    const line = raw.trim();
    if (!line) continue;

    const header = line.match(SECTION_HEADER);
    if (header) {
      current = header[1].toUpperCase();
      sections[current] = [];
      continue;
    }

    if (current) {
      sections[current].push(line);
    } else {
      fallbackParagraphs.push(line);
    }
  }

  const hasSections = Object.keys(sections).length > 0;
  return { sections: hasSections ? sections : {}, fallbackParagraphs };
}

export function requirementIndexFromCode(code: string): number {
  const match = code.match(/(\d+)\s*$/);
  return match ? Number.parseInt(match[1], 10) : 0;
}

export type RequirementPriority = "HIGH" | "MEDIUM" | "LOW";

export function deriveRequirementPriority(code: string): RequirementPriority {
  const index = requirementIndexFromCode(code);
  if (index <= 0) return "MEDIUM";
  if (index <= 8) return "HIGH";
  if (index <= 25) return "MEDIUM";
  return "LOW";
}

const NOTE_META = /^(\d{4}-\d{2}-\d{2}T[^\s|]+)\s*\|\s*([^|]+?)\s*\|\s*(.+)$/;

export type RequirementNote = {
  text: string;
  authorUserId?: string;
  createdAt?: string;
};

export function parseRequirementNotes(lines: string[]): RequirementNote[] {
  const notes: RequirementNote[] = [];

  for (const line of lines) {
    const tagged = line.match(NOTE_META);
    if (tagged) {
      const text = tagged[3].trim();
      if (text) {
        notes.push({ createdAt: tagged[1], authorUserId: tagged[2].trim(), text });
      }
      continue;
    }

    const sentences = line
      .split(/(?<=\.)\s+(?=[\p{Lu}])/u)
      .map((part) => part.trim())
      .filter(Boolean);

    for (const text of sentences.length > 0 ? sentences : [line]) {
      notes.push({ text });
    }
  }

  return notes;
}

export const ACCEPTANCE_OWNERS = ["BUSINESS_OWNER", "ROBOT", "ARCHITECT", "PRODUCT_MANAGER"] as const;

export type AcceptanceOwner = (typeof ACCEPTANCE_OWNERS)[number];

const ACCEPTANCE_OWNER_PREFIX = /^(BUSINESS_OWNER|ROBOT|ARCHITECT|PRODUCT_MANAGER)\s*\|\s*(.+)$/;

export function parseAcceptanceCriteria(lines: string[]): Array<{ text: string; owner: AcceptanceOwner }> {
  return lines
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const tagged = line.match(ACCEPTANCE_OWNER_PREFIX);
      if (tagged) {
        return { owner: tagged[1] as AcceptanceOwner, text: tagged[2].trim() };
      }
      return { text: line, owner: ACCEPTANCE_OWNERS[index % ACCEPTANCE_OWNERS.length] };
    });
}

export type RequirementDependency = {
  code: string;
  reason?: string;
};

export function parseRequirementDependencies(lines: string[]): RequirementDependency[] {
  const seen = new Set<string>();
  const dependencies: RequirementDependency[] = [];

  for (const line of lines) {
    const codes = line.match(/RF-\d{3}/g);
    if (!codes) continue;

    const reason = line
      .replace(/RF-\d{3}/g, "")
      .replace(/^[\s,;:—-]+|[\s,;:—-]+$/g, "")
      .replace(/\.+$/g, "")
      .trim();

    for (const code of codes) {
      if (seen.has(code)) continue;
      seen.add(code);
      dependencies.push({ code, reason: reason || undefined });
    }
  }

  return dependencies;
}