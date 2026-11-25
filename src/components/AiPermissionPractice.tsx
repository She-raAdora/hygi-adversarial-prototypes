import { PracticeQuestion } from "@/components/PracticeQuestion";
import { aiPermissionPractice as practice } from "@/lib/aiPermissionPractice";

export function AiPermissionPractice() {
  return <section id="ai-permission-practice" aria-labelledby="ai-permission-title" className="scroll-mt-24 border-b border-border pb-8">
    <p className="text-sm font-medium text-primary">{practice.audience}</p>
    <h2 id="ai-permission-title" className="mt-1 text-xl font-semibold">{practice.title}</h2>
    <p className="mt-2 text-sm text-muted-foreground">Optional · About two minutes · Fictional Hygi teaching example</p>
    <p className="mt-3 text-muted-foreground">{practice.setup}</p>
    <PracticeQuestion question={practice.question} name="ai-permission-decision" />
    <h3 className="mt-6 font-semibold">Words you can use</h3>
    <ul className="mt-3 space-y-2 text-sm">
      {practice.phrases.map((p) => <li key={p.label}><strong>{p.label}:</strong> {p.text}</li>)}
    </ul>
    <h3 className="mt-6 font-semibold">If you already chose Allow</h3>
    <p className="mt-2 text-sm text-muted-foreground">{practice.alreadyAllowed}</p>
    <p className="mt-5 font-medium">{practice.takeaway}</p>
    <p className="mt-5 text-sm text-muted-foreground">
      <a href={practice.source.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">{practice.source.org}: {practice.source.title}<span className="sr-only"> (opens in a new tab)</span></a>
      {" — "}{practice.source.note}
    </p>
  </section>;
}
