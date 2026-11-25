import type { QuizQ } from "./lessons";

/** Fictional, unscored practice for younger learners; no answers are saved. */
export const aiPermissionPractice = {
  title: "AI Asked for Permission. You Can Say No.",
  audience: "For younger learners and trusted adults",
  setup: "You ask an AI study helper for practice questions. It asks you to upload a photo of your school ID, give it access to your contacts, and let it send an invitation to a classmate. You only wanted help studying.",
  question: {
    q: "What would you do?",
    options: [
      "A. Give it everything it asks for so you can start studying.",
      "B. Say no, ask for practice questions without sharing personal information, and stop if the tool won’t help without those permissions.",
      "C. Let it send the invitation first and check what it said later.",
    ],
    answer: 1,
    explain: "You asked for practice questions. You didn’t agree to share your ID, open your contacts, or let the tool speak for you. If you’re unsure what a permission does, pause and ask a trusted adult, such as a caregiver, teacher, or counselor. They can help you understand the choice. Asking for help doesn’t mean you have to say yes.",
  } satisfies QuizQ,
  phrases: [
    { label: "Say no", text: "“I don’t want to share that. Can we do this without it?”" },
    { label: "Keep control", text: "“Show me a draft. I’ll decide whether to send it myself.”" },
    { label: "Stop and get help", text: "“I’m closing this for now. I want to check with someone I trust.”" },
  ],
  alreadyAllowed: "Stop the activity and ask a trusted adult to help check what access was granted and turn off anything you didn’t want. If a message or photo was already sent, tell the adult what happened. Removing permission can stop future access, but it might not take back what was already shared.",
  takeaway: "You can say no, change your mind, and still ask for help.",
  source: { org: "UNICEF", title: "Guidance on AI and Children", url: "https://www.unicef.org/innocenti/reports/policy-guidance-ai-children", note: "Child-rights and privacy principles." },
};
