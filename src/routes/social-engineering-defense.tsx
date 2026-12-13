import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Award, CheckCircle2, CircleDashed, Download, Printer, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { lessons } from "@/lib/lessons";
import { useProgress } from "@/lib/progress";
import { socialImageMeta } from "@/lib/seo";
import {
  isLegacySocialEngineeringPass,
  isSocialEngineeringCredentialId,
  readSocialEngineeringModuleAnswers,
  SOCIAL_ENGINEERING_MODULES,
  SOCIAL_ENGINEERING_QUESTIONS,
  SOCIAL_ENGINEERING_RESULT_KEY,
  SOCIAL_ENGINEERING_SCENARIOS,
  type AssessmentResult,
  type SavedPass,
} from "@/lib/socialEngineeringAssessment";
import {
  getSocialEngineeringCredential,
  issueSocialEngineeringCredential,
} from "@/lib/socialEngineeringCredential.functions";

const TITLE = "Social Engineering Defense Pathway — Hygi";
const DESC = "Six evidence-informed lessons on phishing, verification, authentication manipulation, AI impersonation, response, and recovery.";
const NAME_KEY = "dh-social-engineering-cert-name";

const SOURCES = [
  ["CISA", "Recognize and Report Phishing", "https://www.cisa.gov/secure-our-world/recognize-and-report-phishing"],
  ["FTC", "How To Recognize and Avoid Phishing Scams", "https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams"],
  ["NIST", "Digital Identity Guidelines: Authentication and Authenticator Management", "https://pages.nist.gov/800-63-4/sp800-63b.html"],
  ["IETF", "RFC 8628, OAuth 2.0 Device Authorization Grant", "https://www.rfc-editor.org/rfc/rfc8628.html#section-5.4"],
] as const;

export const Route = createFileRoute("/social-engineering-defense")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://digitalhygiene.app/social-engineering-defense" },
      { name: "twitter:card", content: "summary" },
      ...socialImageMeta,
    ],
    links: [{ rel: "canonical", href: "https://digitalhygiene.app/social-engineering-defense" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "Course", name: "Social Engineering Defense", description: DESC, provider: { "@type": "Organization", name: "Hygi", url: "https://digitalhygiene.app" }, hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: "PT60M" } }) }],
  }),
  component: SocialEngineeringDefensePage,
});

function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

function drawCertificate(name: string, pass: SavedPass) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1130;
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  const ink = "#1d2a2a", teal = "#0f766e", gold = "#b8892b";
  context.fillStyle = "#fbfaf6";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = teal;
  context.lineWidth = 14;
  context.strokeRect(40, 40, 1520, 1050);
  context.strokeStyle = gold;
  context.lineWidth = 3;
  context.strokeRect(70, 70, 1460, 990);
  context.textAlign = "center";
  context.fillStyle = teal;
  context.font = "600 34px Georgia, serif";
  context.fillText("HYGI. DIGITAL HYGIENE", 800, 165);
  context.fillStyle = ink;
  context.font = "bold 68px Georgia, serif";
  context.fillText("Certificate of Completion", 800, 275);
  context.font = "bold 50px Georgia, serif";
  context.fillText("Social Engineering Defense", 800, 350);
  context.font = "28px Georgia, serif";
  context.fillText("This certificate recognizes", 800, 425);
  context.fillStyle = teal;
  context.font = "italic bold 66px Georgia, serif";
  context.fillText(name || "Hygi Learner", 800, 520);
  context.strokeStyle = gold;
  context.beginPath(); context.moveTo(420, 548); context.lineTo(1180, 548); context.stroke();
  context.fillStyle = ink;
  context.font = "27px Georgia, serif";
  context.fillText("for identifying, verifying, preventing, reporting, and responding to", 800, 620);
  context.fillText("technology-enabled social-engineering threats.", 800, 662);
  context.font = "bold 25px Georgia, serif";
  context.fillText("SKILLS: PHISHING · VERIFICATION · AUTHENTICATION · AI IMPERSONATION · RECOVERY", 800, 735);
  context.font = "26px Georgia, serif";
  context.fillText(`Assessment: Passed (${pass.score}/15)`, 800, 805);
  context.fillText(`Completed ${formatDate(pass.completedAt)}  ·  Renew by ${formatDate(pass.renewBy)}`, 800, 850);
  context.font = "22px Georgia, serif";
  context.fillText(`Credential ${pass.credentialId}`, 800, 910);
  context.fillStyle = gold;
  context.fillText("digitalhygiene.app/social-engineering-defense", 800, 970);
  context.fillText("Evidence & sources available on the pathway page", 800, 1010);
  return canvas;
}

function SocialEngineeringDefensePage() {
  const progress = useProgress();
  const modules = useMemo(() => SOCIAL_ENGINEERING_MODULES.map((module) => ({ ...module, lesson: lessons.find((lesson) => lesson.id === module.id) })).filter((module) => module.lesson), []);
  const completedModules = modules.filter((module) => module.lesson && (progress[module.id] ?? 0) >= module.lesson.quiz.length);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [savedPass, setSavedPass] = useState<SavedPass | null>(null);
  const [name, setName] = useState("");
  const [isIssuing, setIsIssuing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [certificateError, setCertificateError] = useState<string | null>(null);
  const [hasLegacyPass, setHasLegacyPass] = useState(false);
  const issueCredential = useServerFn(issueSocialEngineeringCredential);
  const questions = SOCIAL_ENGINEERING_QUESTIONS;

  useEffect(() => {
    let cancelled = false;
    setName(localStorage.getItem(NAME_KEY) ?? "");
    try {
      const stored = JSON.parse(localStorage.getItem(SOCIAL_ENGINEERING_RESULT_KEY) ?? "null") as SavedPass | null;
      if (isLegacySocialEngineeringPass(stored)) {
        // Keep the old record so the explanation stays until a checked credential replaces it.
        setHasLegacyPass(true);
        return;
      }
      if (!stored?.passed || !isSocialEngineeringCredentialId(stored.credentialId)) {
        localStorage.removeItem(SOCIAL_ENGINEERING_RESULT_KEY);
        return;
      }
      setIsVerifying(true);
      void getSocialEngineeringCredential({ data: { credentialId: stored.credentialId } })
        .then((credential) => {
          if (cancelled) return;
          if (credential) setSavedPass(credential);
          else localStorage.removeItem(SOCIAL_ENGINEERING_RESULT_KEY);
        })
        .catch(() => {
          if (!cancelled) setCertificateError("We could not verify the saved certificate. Please check your connection and reload.");
        })
        .finally(() => {
          if (!cancelled) setIsVerifying(false);
        });
    } catch {
      localStorage.removeItem(SOCIAL_ENGINEERING_RESULT_KEY);
    }
    return () => { cancelled = true; };
  }, []);

  const submitAssessment = async (event: FormEvent) => {
    event.preventDefault();
    const assessmentAnswers = questions.map((_, index) => answers[index] ?? -1);
    const score = questions.reduce((total, question, index) => total + (assessmentAnswers[index] === question.answer ? 1 : 0), 0);
    const criticalPassed = questions.every((question, index) => !question.critical || assessmentAnswers[index] === question.answer);
    const passed = score >= 12 && criticalPassed;
    setResult({ score, passed, criticalPassed });
    setCertificateError(null);
    if (!passed) return;

    setIsIssuing(true);
    try {
      const response = await issueCredential({
        data: {
          moduleAnswers: readSocialEngineeringModuleAnswers(),
          assessmentAnswers,
        },
      });
      if (!response.issued) {
        setCertificateError(
          response.reason === "modules"
            ? "Your assessment passed, but Hygi could not confirm all six module quizzes. Retake any module mini-quiz that predates this check, then submit the assessment again."
            : "The assessment answers did not meet the certificate requirements. Review them and try again.",
        );
        return;
      }
      localStorage.setItem(SOCIAL_ENGINEERING_RESULT_KEY, JSON.stringify(response.credential));
      window.dispatchEvent(new Event("dh-progress"));
      setSavedPass(response.credential);
      setHasLegacyPass(false);
    } catch {
      setCertificateError("We could not issue your certificate. Check your connection and submit the assessment again.");
    } finally {
      setIsIssuing(false);
    }
  };

  const download = () => {
    if (!savedPass) return;
    localStorage.setItem(NAME_KEY, name); window.dispatchEvent(new Event("dh-progress"));
    const anchor = document.createElement("a");
    anchor.href = drawCertificate(name.trim(), savedPass).toDataURL("image/png");
    anchor.download = "Hygi-Social-Engineering-Defense-Certificate.png";
    anchor.click();
  };
  const print = () => {
    if (!savedPass) return;
    localStorage.setItem(NAME_KEY, name); window.dispatchEvent(new Event("dh-progress"));
    const url = drawCertificate(name.trim(), savedPass).toDataURL("image/png");
    const popup = window.open("");
    if (!popup) return download();
    popup.document.write(`<title>Social Engineering Defense Certificate</title><img alt="Social Engineering Defense pathway completion certificate" src="${url}" style="width:100%" onload="window.print()">`);
  };

  let questionIndex = 0;
  return (
    <main id="main-content" className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary">Skills pathway · 60–90 minutes</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Social Engineering Defense</h1>
      <p className="mt-3 max-w-3xl text-muted-foreground">Learn to pause pressure, verify through a separate route, protect authentication, and recover safely. Existing lesson badges count automatically—including your Phishing Defense badge.</p>

      <section aria-labelledby="modules" className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div><h2 id="modules" className="text-2xl font-semibold tracking-tight">Six modules</h2><p className="mt-1 text-sm text-muted-foreground">{completedModules.length} of {modules.length} lesson badges earned</p></div>
          <span className="text-sm text-muted-foreground">{Math.round((completedModules.length / modules.length) * 100)}%</span>
        </div>
        <div className="mt-6 border-t border-border pt-5">
          <h3 className="text-lg font-semibold">Fake tech support</h3>
          <Link to="/lesson/$id" params={{ id: "fake-tech-support" }} className="mt-3 flex items-start gap-3 rounded-lg border border-border bg-card p-4 hover:border-primary/40">
            <span className="text-2xl" aria-hidden="true">🖥️</span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">Fake Tech Support: Before You Share Your Screen or Give Control</span><span className="mt-1 block text-sm text-muted-foreground">A real support tool doesn’t prove the person asking to use it is real.</span><span className="mt-2 block text-xs text-primary">5 minutes · Three-question mini-quiz</span></span>
            {(progress["fake-tech-support"] ?? 0) >= 3 ? <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-label="Badge earned" /> : <CircleDashed className="h-5 w-5 shrink-0 text-muted-foreground" aria-label="Take the mini-quiz" />}
          </Link>
        </div>
        <div className="mt-3 h-2 rounded-full bg-secondary" role="progressbar" aria-valuenow={completedModules.length} aria-valuemin={0} aria-valuemax={modules.length} aria-label="Module progress"><div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${(completedModules.length / modules.length) * 100}%` }} /></div>
        <ol className="mt-6 space-y-3">
          {modules.map((module, index) => {
            const earned = module.lesson && (progress[module.id] ?? 0) >= module.lesson.quiz.length;
            return <li key={module.id}><Link to="/lesson/$id" params={{ id: module.id }} className="flex items-start gap-4 rounded-lg border border-border bg-card p-4 hover:border-primary/40"><span className="w-6 shrink-0 text-sm text-muted-foreground">{index + 1}</span><span className="text-2xl" aria-hidden="true">{module.lesson?.emoji}</span><span className="min-w-0 flex-1"><span className="block font-semibold">{module.name}</span><span className="block text-sm text-muted-foreground">{module.capability}</span><span className="mt-1 block text-xs text-primary">Lesson: {module.lesson?.title}</span></span>{earned ? <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-label="Badge earned" /> : <CircleDashed className="h-5 w-5 shrink-0 text-muted-foreground" aria-label="Take the mini-quiz" />}</Link></li>;
          })}
        </ol>
        <div className="mt-6 border-t border-border pt-5">
          <h3 className="text-lg font-semibold">Text-message scams</h3>
          <Link to="/lesson/$id" params={{ id: "smishing" }} className="mt-3 flex items-start gap-3 rounded-lg border border-border bg-card p-4 hover:border-primary/40">
            <span className="text-2xl" aria-hidden="true">📩</span>
            <span className="min-w-0 flex-1"><span className="block font-semibold">Smishing: When a Scam Arrives by Text</span><span className="mt-1 block text-sm text-muted-foreground">Verify the request outside the message. If you already acted, know what to do next.</span><span className="mt-2 block text-xs text-primary">5 minutes · Three-question mini-quiz</span></span>
            {(progress.smishing ?? 0) >= 3 ? <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-label="Badge earned" /> : <CircleDashed className="h-5 w-5 shrink-0 text-muted-foreground" aria-label="Take the mini-quiz" />}
          </Link>
        </div>
      </section>

      <section aria-labelledby="assessment" className="mt-12 border-t border-border pt-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Final assessment</p>
        <h2 id="assessment" className="mt-1 text-2xl font-semibold tracking-tight">Three decisions under pressure</h2>
        <p className="mt-2 text-sm text-muted-foreground">Pass with 12 of 15 answers correct. Both device-code safety questions are mandatory. Review explanations and retry whenever you need.</p>
        <form onSubmit={submitAssessment} className="mt-6 space-y-8">
          {SOCIAL_ENGINEERING_SCENARIOS.map((scenario, scenarioIndex) => <fieldset key={scenario.title} className="rounded-lg border border-border bg-card p-5"><legend className="px-2 text-lg font-semibold">Scenario {scenarioIndex + 1}: {scenario.title}</legend><p className="mt-1 text-sm text-muted-foreground">{scenario.setup}</p><div className="mt-5 space-y-6">{scenario.questions.map((question) => { const index = questionIndex++; const selected = answers[index]; return <div key={question.prompt}><p className="font-medium">{question.prompt}{question.critical && <span className="ml-2 text-xs font-semibold text-primary">Required safety item</span>}</p><div className="mt-2 space-y-2">{question.options.map((option, optionIndex) => <label key={option} className="flex cursor-pointer items-start gap-3 rounded-md border border-border p-3 text-sm hover:bg-secondary/40"><input type="radio" name={`question-${index}`} value={optionIndex} checked={selected === optionIndex} onChange={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))} className="mt-0.5" /><span>{option}</span></label>)}</div>{result && <p className={`mt-2 text-sm ${selected === question.answer ? "text-success-strong" : "text-destructive"}`}>{selected === question.answer ? "Correct. " : `Review: ${question.options[question.answer]}. `}{question.explain}</p>}</div>; })}</div></fieldset>)}
          <div className="flex flex-wrap items-center gap-3"><Button type="submit" disabled={Object.keys(answers).length < questions.length || isIssuing}>{isIssuing ? "Checking answers…" : "Check my responses"}</Button>{result && <Button type="button" variant="outline" onClick={() => { setAnswers({}); setResult(null); setCertificateError(null); }}><RotateCcw /> Retry assessment</Button>}<span className="text-sm text-muted-foreground">{Object.keys(answers).length} of {questions.length} answered</span></div>
        </form>
        {result && <div aria-live="polite" className={`mt-6 rounded-lg border p-5 ${result.passed ? "border-primary/30 bg-primary/10" : "border-destructive/30 bg-destructive/10"}`}><h3 className="font-semibold">{result.passed ? "Passed" : "Not passed yet"} · {result.score}/15</h3><p className="mt-1 text-sm text-muted-foreground">{result.passed ? "Your scenario assessment is complete. Hygi will confirm the six module quizzes before issuing the certificate." : !result.criticalPassed ? "A required authentication-code safety answer needs review. Read the explanations above, then retry." : "Review the explanations above, then retry when ready. You need at least 12 correct answers."}</p></div>}
      </section>

      <section aria-labelledby="certificate" className="mt-12 rounded-lg border border-primary/30 bg-card p-8 text-center">
        <Award className="mx-auto h-10 w-10 text-primary" />
        <h2 id="certificate" className="mt-3 text-2xl font-semibold tracking-tight">Certificate of Completion: Social Engineering Defense</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground">Recognizes successful completion of Hygi’s evidence-informed curriculum on identifying, verifying, preventing, reporting, and responding to technology-enabled social-engineering threats.</p>
        {savedPass ? <>
          <label className="mx-auto mt-5 block max-w-sm text-left text-sm">Name on certificate<input value={name} onChange={(event) => setName(event.target.value.slice(0, 60))} placeholder="Your name" className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2" /></label>
          <p className="mt-2 text-xs text-muted-foreground">Passed {savedPass.score}/15 · Credential {savedPass.credentialId} · Renew by {formatDate(savedPass.renewBy)}. Your name stays on this device.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3"><Button onClick={download}><Download /> Download PNG</Button><Button variant="outline" onClick={print}><Printer /> Print</Button></div>
        </> : <>
          <p className="mt-4 text-sm text-muted-foreground">Complete all six lesson badges and pass the final scenario assessment to unlock this one-year certificate. {modules.length - completedModules.length} module{modules.length - completedModules.length === 1 ? "" : "s"} remaining{result?.passed ? ". Assessment passed; answer confirmation is required." : "; assessment not yet passed."}</p>
          {hasLegacyPass && <p className="mx-auto mt-4 max-w-2xl rounded-md border border-primary/30 bg-primary/10 p-4 text-left text-sm" role="status"><strong className="font-semibold">Your earlier certificate needs to be confirmed again.</strong> Hygi now checks the answers behind every certificate, and a certificate saved on this device before that change can’t be confirmed. Your lesson badges are still here. To get a new certificate, retake the six module mini-quizzes above with every answer right, then pass the final assessment.</p>}
          {(isIssuing || isVerifying) && <p className="mt-3 text-sm text-muted-foreground" role="status">{isIssuing ? "Checking your answers and issuing the credential…" : "Verifying your saved credential…"}</p>}
          {certificateError && <p className="mx-auto mt-4 max-w-2xl text-sm text-destructive" role="alert">{certificateError}</p>}
        </>}
      </section>

      <details className="mt-10 rounded-lg border border-border bg-card p-5"><summary className="cursor-pointer font-semibold">Evidence and sources</summary><p className="mt-3 text-sm text-muted-foreground">The pathway combines the focused evidence shown inside each lesson. Core references include:</p><ul className="mt-4 space-y-3">{SOURCES.map(([org, title, url]) => <li key={url} className="text-sm"><a href={url} target="_blank" rel="noreferrer" className="font-medium text-primary underline">{org}: {title}</a></li>)}</ul></details>
    </main>
  );
}
