import {
  calculateAvailabilityMinutes,
  calculateOverlappingAvailability,
  VIETNAM_TIMEZONE,
} from "./availability";
import type {
  AvailabilitySlot,
  Competition,
  RecommendedStudent,
  StudentProfile,
  StudentRole,
} from "../types";

export interface MatchingWeights {
  roleComplementarity: number;
  availabilityOverlap: number;
  skillComplementarity: number;
  commitmentCompatibility: number;
  goalCompatibility: number;
}

export const MATCHING_WEIGHTS: MatchingWeights = {
  roleComplementarity: 30,
  availabilityOverlap: 25,
  skillComplementarity: 20,
  commitmentCompatibility: 15,
  goalCompatibility: 10,
};

export interface MatchingEvidence {
  candidateId: string;
  role: {
    currentRole: StudentRole;
    candidateRole: StudentRole;
    requiredRoles: StudentRole[];
    candidateRoleRequired: boolean;
    roleRatio: number;
  };
  skills: {
    normalizedCurrentSkills: string[];
    normalizedCandidateSkills: string[];
    sharedSkills: string[];
    candidateOnlySkills: string[];
    normalizedRequiredSkills: string[];
    requiredSkillMatches: string[];
    skillRatio: number;
  };
  availability: {
    status: "missing" | "conflict" | "overlap";
    timezone: typeof VIETNAM_TIMEZONE;
    currentMinutes: number;
    candidateMinutes: number;
    overlapMinutes: number;
    overlapSlots: AvailabilitySlot[];
    overlapRatio: number;
  };
  commitment: {
    current: StudentProfile["commitment"];
    candidate: StudentProfile["commitment"];
    compatibility: "same" | "adjacent" | "different";
    compatibilityRatio: number;
  };
  goal: {
    current: StudentProfile["goal"];
    candidate: StudentProfile["goal"];
    compatible: boolean;
    compatibilityRatio: number;
  };
  scoreBreakdown: {
    roleComplementarity: ScoreComponentEvidence;
    availabilityOverlap: ScoreComponentEvidence;
    skillComplementarity: ScoreComponentEvidence;
    commitmentCompatibility: ScoreComponentEvidence;
    goalCompatibility: ScoreComponentEvidence;
  };
  compatibilityScore: number;
}

interface ScoreComponentEvidence {
  ratio: number;
  points: number;
  maxPoints: number;
}

export interface MatchingRecommendation extends RecommendedStudent {
  evidence: MatchingEvidence;
}

export interface MatchingOptions {
  limit?: number;
  weights?: Partial<MatchingWeights>;
}

const STUDENT_ROLES: StudentRole[] = [
  "frontend",
  "backend",
  "ai-data",
  "design",
  "product",
];

const COMMITMENT_LEVELS: StudentProfile["commitment"][] = [
  "low",
  "medium",
  "high",
];

function normalizeSkillName(skill: string): string {
  return skill.trim().toLowerCase().replace(/[\s_]+/g, "-");
}

function normalizeSkills(skills: string[]): string[] {
  return [...new Set(skills.map(normalizeSkillName).filter(Boolean))].sort();
}

function getRoleRatio(
  currentRole: StudentRole,
  candidateRole: StudentRole,
  requiredRoles: StudentRole[],
): number {
  if (requiredRoles.length === 0) {
    return candidateRole === currentRole ? 0.25 : 0.5;
  }

  const candidateRoleRequired = requiredRoles.includes(candidateRole);
  const sameRole = candidateRole === currentRole;

  if (candidateRoleRequired) {
    return sameRole ? 0.6 : 1;
  }

  return sameRole ? 0.2 : 0.4;
}

function getSkillRatio(
  currentSkills: string[],
  candidateSkills: string[],
  requiredSkills: string[],
): number {
  if (candidateSkills.length === 0) {
    return 0;
  }

  const currentSkillSet = new Set(currentSkills);
  const candidateOnlySkills = candidateSkills.filter(
    (skill) => !currentSkillSet.has(skill),
  );
  const newSkillRatio = candidateOnlySkills.length / candidateSkills.length;

  if (requiredSkills.length === 0) {
    return newSkillRatio;
  }

  const requiredSkillSet = new Set(requiredSkills);
  const requiredMatchRatio =
    candidateSkills.filter((skill) => requiredSkillSet.has(skill)).length /
    requiredSkills.length;

  return newSkillRatio * 0.6 + requiredMatchRatio * 0.4;
}

function getCommitmentEvidence(
  current: StudentProfile["commitment"],
  candidate: StudentProfile["commitment"],
): {
  compatibility: "same" | "adjacent" | "different";
  compatibilityRatio: number;
} {
  const distance = Math.abs(
    COMMITMENT_LEVELS.indexOf(current) - COMMITMENT_LEVELS.indexOf(candidate),
  );

  if (distance === 0) {
    return { compatibility: "same", compatibilityRatio: 1 };
  }

  if (distance === 1) {
    return { compatibility: "adjacent", compatibilityRatio: 2 / 3 };
  }

  return { compatibility: "different", compatibilityRatio: 1 / 3 };
}

function clampRatio(ratio: number): number {
  return Math.min(1, Math.max(0, ratio));
}

function buildScoreBreakdown(
  ratios: {
    roleComplementarity: number;
    availabilityOverlap: number;
    skillComplementarity: number;
    commitmentCompatibility: number;
    goalCompatibility: number;
  },
  weights: MatchingWeights,
): {
  scoreBreakdown: MatchingEvidence["scoreBreakdown"];
  compatibilityScore: number;
} {
  const scoreBreakdown = {
    roleComplementarity: {
      ratio: clampRatio(ratios.roleComplementarity),
      points:
        clampRatio(ratios.roleComplementarity) * weights.roleComplementarity,
      maxPoints: weights.roleComplementarity,
    },
    availabilityOverlap: {
      ratio: clampRatio(ratios.availabilityOverlap),
      points:
        clampRatio(ratios.availabilityOverlap) * weights.availabilityOverlap,
      maxPoints: weights.availabilityOverlap,
    },
    skillComplementarity: {
      ratio: clampRatio(ratios.skillComplementarity),
      points:
        clampRatio(ratios.skillComplementarity) * weights.skillComplementarity,
      maxPoints: weights.skillComplementarity,
    },
    commitmentCompatibility: {
      ratio: clampRatio(ratios.commitmentCompatibility),
      points:
        clampRatio(ratios.commitmentCompatibility) *
        weights.commitmentCompatibility,
      maxPoints: weights.commitmentCompatibility,
    },
    goalCompatibility: {
      ratio: clampRatio(ratios.goalCompatibility),
      points:
        clampRatio(ratios.goalCompatibility) * weights.goalCompatibility,
      maxPoints: weights.goalCompatibility,
    },
  };

  const totalWeight = Object.values(weights).reduce(
    (total, weight) => total + weight,
    0,
  );
  const weightedPoints = Object.values(scoreBreakdown).reduce(
    (total, component) => total + component.points,
    0,
  );

  return {
    scoreBreakdown,
    compatibilityScore:
      totalWeight > 0
        ? Math.round(clampRatio(weightedPoints / totalWeight) * 100)
        : 0,
  };
}

export function createMatchingEvidence(
  currentStudent: StudentProfile,
  candidate: StudentProfile,
  competition: Competition,
  weights: MatchingWeights = MATCHING_WEIGHTS,
): MatchingEvidence {
  const normalizedRequiredRoles = [
    ...new Set(
      competition.requiredSkills
        .map(normalizeSkillName)
        .filter((skill): skill is StudentRole =>
          STUDENT_ROLES.includes(skill as StudentRole),
        ),
    ),
  ];
  const normalizedCurrentSkills = normalizeSkills(currentStudent.skills);
  const normalizedCandidateSkills = normalizeSkills(candidate.skills);
  const normalizedRequiredSkills = normalizeSkills(competition.requiredSkills);
  const currentSkillSet = new Set(normalizedCurrentSkills);
  const sharedSkills = normalizedCandidateSkills.filter((skill) =>
    currentSkillSet.has(skill),
  );
  const candidateOnlySkills = normalizedCandidateSkills.filter(
    (skill) => !currentSkillSet.has(skill),
  );
  const requiredSkillSet = new Set(normalizedRequiredSkills);
  const requiredSkillMatches = normalizedCandidateSkills.filter((skill) =>
    requiredSkillSet.has(skill),
  );

  const roleRatio = getRoleRatio(
    currentStudent.role,
    candidate.role,
    normalizedRequiredRoles,
  );
  const skillRatio = getSkillRatio(
    normalizedCurrentSkills,
    normalizedCandidateSkills,
    normalizedRequiredSkills,
  );

  const currentAvailabilityMinutes = calculateAvailabilityMinutes(
    currentStudent.availability,
  );
  const candidateAvailabilityMinutes = calculateAvailabilityMinutes(
    candidate.availability,
  );
  const overlapSlots = calculateOverlappingAvailability(
    currentStudent,
    candidate,
  );
  const overlapMinutes = calculateAvailabilityMinutes(overlapSlots);
  let availabilityStatus: MatchingEvidence["availability"]["status"];

  if (
    currentStudent.availability.length === 0 ||
    candidate.availability.length === 0
  ) {
    availabilityStatus = "missing";
  } else if (overlapMinutes === 0) {
    availabilityStatus = "conflict";
  } else {
    availabilityStatus = "overlap";
  }

  const availabilityRatio =
    currentAvailabilityMinutes > 0
      ? clampRatio(overlapMinutes / currentAvailabilityMinutes)
      : 0;
  const commitmentEvidence = getCommitmentEvidence(
    currentStudent.commitment,
    candidate.commitment,
  );
  const goalCompatible = currentStudent.goal === candidate.goal;

  const { scoreBreakdown, compatibilityScore } = buildScoreBreakdown(
    {
      roleComplementarity: roleRatio,
      availabilityOverlap: availabilityRatio,
      skillComplementarity: skillRatio,
      commitmentCompatibility: commitmentEvidence.compatibilityRatio,
      goalCompatibility: goalCompatible ? 1 : 0,
    },
    weights,
  );

  return {
    candidateId: candidate.id,
    role: {
      currentRole: currentStudent.role,
      candidateRole: candidate.role,
      requiredRoles: normalizedRequiredRoles,
      candidateRoleRequired: normalizedRequiredRoles.includes(candidate.role),
      roleRatio,
    },
    skills: {
      normalizedCurrentSkills,
      normalizedCandidateSkills,
      sharedSkills,
      candidateOnlySkills,
      normalizedRequiredSkills,
      requiredSkillMatches,
      skillRatio,
    },
    availability: {
      status: availabilityStatus,
      timezone: VIETNAM_TIMEZONE,
      currentMinutes: currentAvailabilityMinutes,
      candidateMinutes: candidateAvailabilityMinutes,
      overlapMinutes,
      overlapSlots,
      overlapRatio: availabilityRatio,
    },
    commitment: {
      current: currentStudent.commitment,
      candidate: candidate.commitment,
      ...commitmentEvidence,
    },
    goal: {
      current: currentStudent.goal,
      candidate: candidate.goal,
      compatible: goalCompatible,
      compatibilityRatio: goalCompatible ? 1 : 0,
    },
    scoreBreakdown,
    compatibilityScore,
  };
}

function buildStrengths(evidence: MatchingEvidence): string[] {
  const strengths: string[] = [];

  if (
    evidence.role.candidateRoleRequired &&
    evidence.role.candidateRole !== evidence.role.currentRole
  ) {
    strengths.push(
      `Adds required ${evidence.role.candidateRole} role coverage.`,
    );
  }

  if (evidence.skills.requiredSkillMatches.length > 0) {
    strengths.push(
      `Matches competition-required skills: ${evidence.skills.requiredSkillMatches.join(", ")}.`,
    );
  }

  if (evidence.skills.candidateOnlySkills.length > 0) {
    strengths.push(
      `Adds skills not listed in the current profile: ${evidence.skills.candidateOnlySkills.join(", ")}.`,
    );
  }

  if (evidence.availability.status === "overlap") {
    strengths.push(
      `Has ${evidence.availability.overlapMinutes} minutes of confirmed availability overlap.`,
    );
  }

  if (evidence.commitment.compatibility === "same") {
    strengths.push(
      `Shares the ${evidence.commitment.current} commitment level.`,
    );
  }

  if (evidence.goal.compatible) {
    strengths.push(`Shares the ${evidence.goal.current} goal.`);
  }

  return strengths;
}

function buildRisks(evidence: MatchingEvidence): string[] {
  const risks: string[] = [];

  if (evidence.availability.status === "missing") {
    risks.push(
      "Availability is missing for at least one profile, so overlap is unconfirmed.",
    );
  } else if (evidence.availability.status === "conflict") {
    risks.push("No overlapping availability was found.");
  }

  if (
    evidence.role.candidateRole === evidence.role.currentRole &&
    evidence.role.candidateRoleRequired
  ) {
    risks.push(
      "The candidate has the same role as the current student, so role diversity is limited.",
    );
  }

  if (
    evidence.skills.normalizedCandidateSkills.length > 0 &&
    evidence.skills.candidateOnlySkills.length === 0
  ) {
    risks.push("The candidate adds no skills beyond the current profile.");
  }

  if (evidence.commitment.compatibility === "different") {
    risks.push("Commitment levels differ substantially.");
  }

  if (!evidence.goal.compatible) {
    risks.push("The current student and candidate have different goals.");
  }

  return risks;
}

function buildMatchingExplanation(
  candidate: StudentProfile,
  evidence: MatchingEvidence,
): string {
  const factualParts = [
    `${candidate.name} has a deterministic compatibility score of ${evidence.compatibilityScore}.`,
  ];

  if (evidence.availability.status === "overlap") {
    factualParts.push(
      `${evidence.availability.overlapMinutes} minutes of availability overlap were found.`,
    );
  } else if (evidence.availability.status === "conflict") {
    factualParts.push("No availability overlap was found.");
  } else {
    factualParts.push("Availability overlap could not be confirmed.");
  }

  if (evidence.skills.candidateOnlySkills.length > 0) {
    factualParts.push(
      `Candidate-only skills are ${evidence.skills.candidateOnlySkills.join(", ")}.`,
    );
  }

  return factualParts.join(" ");
}

function resolveWeights(weights?: Partial<MatchingWeights>): MatchingWeights {
  return {
    ...MATCHING_WEIGHTS,
    ...weights,
  };
}

export function matchStudents(
  currentStudent: StudentProfile,
  candidates: StudentProfile[],
  competition: Competition,
  options: MatchingOptions = {},
): MatchingRecommendation[] {
  const limit = Math.max(0, Math.floor(options.limit ?? 5));
  const weights = resolveWeights(options.weights);

  return candidates
    .filter((candidate) => candidate.id !== currentStudent.id)
    .map((candidate) => {
      const evidence = createMatchingEvidence(
        currentStudent,
        candidate,
        competition,
        weights,
      );

      return {
        id: candidate.id,
        name: candidate.name,
        role: candidate.role,
        skills: [...candidate.skills],
        compatibilityScore: evidence.compatibilityScore,
        strengths: buildStrengths(evidence),
        risks: buildRisks(evidence),
        matchingExplanation: buildMatchingExplanation(candidate, evidence),
        evidence,
      };
    })
    .sort((first, second) => {
      if (first.compatibilityScore !== second.compatibilityScore) {
        return second.compatibilityScore - first.compatibilityScore;
      }

      if (first.id !== second.id) {
        return first.id < second.id ? -1 : 1;
      }

      return first.name < second.name ? -1 : first.name > second.name ? 1 : 0;
    })
    .slice(0, limit);
}
