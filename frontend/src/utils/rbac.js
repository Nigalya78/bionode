export const ROLES = {
  INVESTIGATOR: "CLINICAL_INVESTIGATOR",
  PARTICIPANT: "TRIAL_PARTICIPANT",
  AUDITOR: "COMPLIANCE_AUDITOR",
};

export const normalizeRole = (role) => {
  if (!role) return "";
  return String(role).toUpperCase().trim().replace(/^ROLE_/, "");
};

export const isInvestigator = (role) => {
  return normalizeRole(role) === ROLES.INVESTIGATOR;
};

export const isParticipant = (role) => {
  return normalizeRole(role) === ROLES.PARTICIPANT;
};

export const isAuditor = (role) => {
  return normalizeRole(role) === ROLES.AUDITOR;
};

export const formatRoleLabel = (role) => {
  const norm = normalizeRole(role);
  if (norm === ROLES.INVESTIGATOR) return "Clinical Investigator";
  if (norm === ROLES.PARTICIPANT) return "Trial Participant";
  if (norm === ROLES.AUDITOR) return "Compliance Auditor";
  return norm || "Researcher";
};

export const formatRoleBadge = (role) => {
  const norm = normalizeRole(role);
  if (norm === ROLES.INVESTIGATOR) return "Investigator";
  if (norm === ROLES.PARTICIPANT) return "Participant";
  if (norm === ROLES.AUDITOR) return "Auditor";
  return norm || "User";
};
