export type Language = "en" | "kn" | "hi";

export type LedgerCategory = "income" | "expense" | "pending";

export type ProvenanceLabel =
  | "Extracted from Document"
  | "Confirmed by Entrepreneur"
  | "User-Reported"
  | "Independently Verified";

export interface LedgerEntry {
  id: string;
  date: string;
  description: string;
  customerName: string;
  amount: number;
  category: LedgerCategory;
  confidence: number;
  provenance: ProvenanceLabel;
  sourceDoc: string;
  needsConfirmation?: boolean;
  dueDate?: string;
  paid?: boolean;
  offlinePendingSync?: boolean;
}

export interface BusinessProfile {
  ownerName: string;
  businessName: string;
  businessType: string;
  yearsOperating: number;
  location: string;
  gender: "Woman Entrepreneur" | "Male Entrepreneur" | "SHG Collective";
  categoryGroup: "General" | "OBC" | "SC/ST" | "Women SHG";
  monthlyAvgIncome: number;
  monthlyAvgExpense: number;
  existingLoansMonthlyEmi: number;
  loanPurpose: string;
  requestedAmount: number;
  consentGiven: boolean;
  phone: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  requiredFor: string;
  status: "uploaded" | "missing" | "attention";
  fileName?: string;
  issueNote?: string;
  fixInstructions: string;
  uploadedAt?: string;
}

export interface SchemeRule {
  id: string;
  name: string;
  shortName: string;
  purpose: string;
  maxLimit: string;
  eligibilityRules: string[];
  requiredDocs: string[];
  officialSourceName: string;
  officialSourceUrl: string;
  lastVerifiedDate: string;
  watcherStatus: "Verified Current" | "Update Flagged";
}

export interface SchemeEvaluation {
  schemeId: string;
  matchLevel: string;
  whyQualifies: string;
  unmetRequirements: string[];
  recommendedNextStep: string;
}

export interface AgentLogEntry {
  id: string;
  timestamp: string;
  agentName: string;
  action: string;
  requiresApproval: boolean;
  approved?: boolean;
}

export interface JourneyStage {
  step: number;
  title: string;
  completed: boolean;
  requiresExplicitConfirmation?: boolean;
}

export type WorkspaceTab =
  | "overview"
  | "khata"
  | "voice"
  | "analysis"
  | "readiness"
  | "schemes"
  | "gap-closer"
  | "recovery"
  | "loan-pack";
