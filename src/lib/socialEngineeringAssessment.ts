import { lessons } from "./lessons";

export const SOCIAL_ENGINEERING_MODULES = [
  { id: "safe-browsing", name: "How Social Engineering Works", capability: "Recognize urgency, authority, fear, secrecy, rewards, and emotional manipulation." },
  { id: "phishing-prevention-tactics", name: "Phishing Across Channels", capability: "Spot suspicious email, text, calls, social messages, QR codes, and workplace requests." },
  { id: "phishing-case-study", name: "Verify the Person and Request", capability: "Independently verify financial, family, government, and workplace requests." },
  { id: "device-code-phishing", name: "Authentication Manipulation", capability: "Resist MFA fatigue, code theft, device-code phishing, fake support, and remote access." },
  { id: "ai-phishing", name: "AI-Enhanced Impersonation", capability: "Recognize voice cloning, deepfakes, polished AI messages, and synthetic identities." },
  { id: "incident-plan", name: "Respond, Recover and Report", capability: "Protect accounts, contact financial institutions, preserve evidence, and report incidents." },
] as const;

export type SocialEngineeringModuleId = (typeof SOCIAL_ENGINEERING_MODULES)[number]["id"];
export type Question = { prompt: string; options: string[]; answer: number; explain: string; critical?: boolean };
export type Scenario = { title: string; setup: string; questions: Question[] };
export type AssessmentResult = { score: number; passed: boolean; criticalPassed: boolean };
export type SavedPass = AssessmentResult & { credentialId: string; completedAt: string; renewBy: string };
export type ModuleAnswers = Partial<Record<SocialEngineeringModuleId, number[]>>;

export const SOCIAL_ENGINEERING_RESULT_KEY = "dh-social-engineering-assessment-v1";
export const SOCIAL_ENGINEERING_EVIDENCE_KEY = "dh-social-engineering-quiz-evidence-v1";

export const SOCIAL_ENGINEERING_SCENARIOS: Scenario[] = [
  {
    title: "A relative needs urgent money",
    setup: "A relative calls from a new number. They sound distressed, say they are stranded, and insist you send money now without telling anyone.",
    questions: [
      { prompt: "What manipulation tactic is most visible?", options: ["Urgency, fear, and secrecy", "A routine family update", "A software problem"], answer: 0, explain: "The caller combines emotional pressure, urgency, and secrecy to prevent careful verification." },
      { prompt: "What sensitive action are they requesting?", options: ["Sharing a photo", "Sending money", "Updating a calendar"], answer: 1, explain: "The requested action transfers money before the caller's identity is established." },
      { prompt: "What is the best separate verification route?", options: ["Call the relative on a saved number or contact another family member", "Ask the new caller for more personal facts", "Reply to the new number"], answer: 0, explain: "A saved number or another trusted person is independent of the channel the caller controls." },
      { prompt: "What is the safest immediate response?", options: ["Send a small test payment", "Pause, end the call, and verify independently", "Keep the caller talking while opening your bank app"], answer: 1, explain: "Pausing breaks the pressure cycle and prevents a rushed payment." },
      { prompt: "Where should an attempted money scam be reported?", options: ["Only in a family group chat", "The payment provider or bank, and the FTC at ReportFraud.ftc.gov", "Nowhere unless money was lost"], answer: 1, explain: "Reporting to the financial provider may stop a transfer; FTC reports help identify wider campaigns." },
    ],
  },
  {
    title: "“Microsoft support” sends a device code",
    setup: "A caller claiming to be Microsoft support gives you a device code. The code opens a genuine Microsoft sign-in page and the caller asks you to approve it.",
    questions: [
      { prompt: "What manipulation tactic is being used?", options: ["Fake authority and borrowed trust in a real sign-in page", "A normal password reset", "A browser update"], answer: 0, explain: "The attacker impersonates support and uses a genuine page to make an unauthorized request look safe." },
      { prompt: "What sensitive action are they requesting?", options: ["Approving their device to access your account", "Checking your internet speed", "Downloading a receipt"], answer: 0, explain: "Entering or approving the code can authorize the attacker's device, not yours.", critical: true },
      { prompt: "How should you verify the request?", options: ["Ask the caller to repeat the code", "End the call and contact support through the official app or website", "Search for the caller's number in the message"], answer: 1, explain: "Official support reached through a route you choose is independent of the caller." },
      { prompt: "What is the safest immediate response?", options: ["Never enter or approve the code; end the call", "Approve it because the page is genuine", "Approve it, then change your password"], answer: 0, explain: "A genuine page does not make an unsolicited authorization request safe.", critical: true },
      { prompt: "Where should you report the attempt?", options: ["The impersonated provider and your organization’s security team, if applicable", "Only the caller's phone carrier", "A public social-media reply"], answer: 0, explain: "The provider and workplace security team can investigate the account and campaign." },
    ],
  },
  {
    title: "A supervisor requests an unusual payment",
    setup: "A message from a legitimate-looking supervisor account asks you to urgently pay a new vendor and says they are unavailable for a call.",
    questions: [
      { prompt: "What manipulation tactic is most visible?", options: ["Authority, urgency, and discouraging verification", "A normal invoice reminder", "A password-strength test"], answer: 0, explain: "The request uses authority and time pressure while trying to block an independent check." },
      { prompt: "What sensitive action is requested?", options: ["Changing a profile image", "Sending money to new payment details", "Scheduling a meeting"], answer: 1, explain: "A new payee or changed bank details can redirect funds to an attacker." },
      { prompt: "What is the best separate verification route?", options: ["Reply to the same message", "Use a known phone number or the organization's established payment approval process", "Ask for another email"], answer: 1, explain: "Known contact details and an established approval process do not rely on the possibly compromised account." },
      { prompt: "What is the safest immediate response?", options: ["Pause the payment until the request is independently verified", "Pay half now", "Forward it to a coworker and let them decide"], answer: 0, explain: "Do not move money until both the person and changed payment details are verified." },
      { prompt: "Where should the attempt be reported?", options: ["The organization's security and finance teams through their established channels", "Only to the apparent sender", "Nowhere if the address looks legitimate"], answer: 0, explain: "Security can contain a compromised account, while finance can stop or recover a payment." },
    ],
  },
];

export const SOCIAL_ENGINEERING_QUESTIONS = SOCIAL_ENGINEERING_SCENARIOS.flatMap((scenario) => scenario.questions);
const MODULE_IDS = new Set<string>(SOCIAL_ENGINEERING_MODULES.map((module) => module.id));

export function isSocialEngineeringModule(id: string): id is SocialEngineeringModuleId {
  return MODULE_IDS.has(id);
}

/** Saves answers only after a perfect module quiz; the server still rechecks them. */
export function saveSocialEngineeringModuleAnswers(id: string, answers: number[]) {
  if (!isSocialEngineeringModule(id) || typeof window === "undefined") return;
  const evidence = readSocialEngineeringModuleAnswers();
  evidence[id] = [...answers];
  localStorage.setItem(SOCIAL_ENGINEERING_EVIDENCE_KEY, JSON.stringify(evidence));
  window.dispatchEvent(new Event("dh-progress"));
}

export function readSocialEngineeringModuleAnswers(): ModuleAnswers {
  if (typeof window === "undefined") return {};
  try {
    const parsed = JSON.parse(localStorage.getItem(SOCIAL_ENGINEERING_EVIDENCE_KEY) ?? "{}") as Record<string, unknown>;
    const evidence: ModuleAnswers = {};
    for (const module of SOCIAL_ENGINEERING_MODULES) {
      const value = parsed[module.id];
      if (Array.isArray(value) && value.every((answer) => Number.isInteger(answer))) {
        evidence[module.id] = value as number[];
      }
    }
    return evidence;
  } catch {
    return {};
  }
}

/** Authoritative scoring shared by the browser feedback and credential issuer. */
export function evaluateSocialEngineeringCredential(moduleAnswers: ModuleAnswers, assessmentAnswers: number[]) {
  const modulesPassed = SOCIAL_ENGINEERING_MODULES.every((module) => {
    const lesson = lessons.find((candidate) => candidate.id === module.id);
    const answers = moduleAnswers[module.id];
    return Boolean(
      lesson &&
      answers &&
      answers.length === lesson.quiz.length &&
      lesson.quiz.every((question, index) => answers[index] === question.answer),
    );
  });
  const score = SOCIAL_ENGINEERING_QUESTIONS.reduce(
    (total, question, index) => total + (assessmentAnswers[index] === question.answer ? 1 : 0),
    0,
  );
  const criticalPassed = SOCIAL_ENGINEERING_QUESTIONS.every(
    (question, index) => !question.critical || assessmentAnswers[index] === question.answer,
  );
  const assessmentPassed = assessmentAnswers.length === SOCIAL_ENGINEERING_QUESTIONS.length && score >= 12 && criticalPassed;
  return { score, criticalPassed, modulesPassed, assessmentPassed, passed: modulesPassed && assessmentPassed };
}

export function isSocialEngineeringCredentialId(value: unknown): value is string {
  return typeof value === "string" && /^HYGI-SE-[0-9A-F-]{36}$/.test(value);
}

/**
 * A pass saved on this device before credentials were issued from checked answers.
 * It is never proof of completion; it only tells the page to explain the re-check.
 */
export function isLegacySocialEngineeringPass(stored: unknown): boolean {
  if (typeof stored !== "object" || stored === null) return false;
  const pass = stored as { passed?: unknown; credentialId?: unknown };
  return (
    pass.passed === true &&
    typeof pass.credentialId === "string" &&
    pass.credentialId.startsWith("HYGI-SE-") &&
    !isSocialEngineeringCredentialId(pass.credentialId)
  );
}
