// src/components/HealthWorkspace.tsx
import React, { useRef, useState } from "react";
import {
  Activity,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Cpu,
  Eye,
  FileCode2,
  FileText,
  Github,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

type WorkspaceMode = "app" | "builder";
type BuilderTab = "preview" | "code";
type CodeFile = "bio_learnings.md" | "engine.py";

interface ReasoningStep {
  agent: "Bio-Optimizer" | "Stress-Tester" | "Safety Judge";
  status: "passed" | "adjusted" | "verified";
  note: string;
}

interface MealScan {
  id: string;
  imageUrl: string;
  title: string;
  timestamp: string;
  calories: number;
  protein: { grams: number; target: number };
  carbs: { grams: number; target: number };
  fats: { grams: number; target: number };
  micronutrients: { label: string; value: string }[];
  reasoning: ReasoningStep[];
}

interface BuilderMessage {
  id: string;
  role: "user" | "agent";
  content: string;
  timestamp: string;
}

const DAILY_SCAN_LIMIT = 10;

const INITIAL_BIO_LEARNINGS = `# Bio Learnings & Guardrails

## Active Constraints
- Knee Rehab Phase 2: Avoid high-impact axial loading and deep valgus stress.
- Glycemic Target: Keep post-prandial spike below +35 mg/dL.
- Protein Floor: >= 145g/day split across 4 feedings.

## Observed Responses
- High-leucine breakfast + 10m walk lowers mid-morning cortisol drift.
- Evening magnesium glycinate (300mg) correlates with +6 pts Recovery Score.
`;

const INITIAL_ENGINE_PY = `"""Local reasoning pipeline for meal and recovery guardrails."""
from dataclasses import dataclass
from typing import List


@dataclass
class AgentVerdict:
    agent: str
    status: str
    note: str


def evaluate_meal(calories: int, protein_g: int, carbs_g: int, knee_rehab: bool = True) -> List[AgentVerdict]:
    verdicts: List[AgentVerdict] = [
        AgentVerdict(
            agent="Bio-Optimizer",
            status="passed" if protein_g >= 30 else "adjusted",
            note=f"Protein bolus at {protein_g}g supports tissue repair for daily target.",
        ),
        AgentVerdict(
            agent="Stress-Tester",
            status="passed" if carbs_g <= 75 else "adjusted",
            note=f"Estimated glycemic load within band for {calories} kcal meal.",
        ),
        AgentVerdict(
            agent="Safety Judge",
            status="verified",
            note="No inflammatory triggers conflicting with active knee guardrail." if knee_rehab else "Standard guardrail cleared.",
        ),
    ]
    return verdicts
`;

const INITIAL_MEALS: MealScan[] = [
  {
    id: "meal-1",
    imageUrl:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80",
    title: "Grilled Salmon & Quinoa Bowl",
    timestamp: "12:42 PM",
    calories: 640,
    protein: { grams: 48, target: 60 },
    carbs: { grams: 52, target: 75 },
    fats: { grams: 24, target: 30 },
    micronutrients: [
      { label: "Omega-3", value: "2.4g" },
      { label: "Fiber", value: "9g" },
      { label: "Magnesium", value: "118mg" },
      { label: "Potassium", value: "840mg" },
    ],
    reasoning: [
      {
        agent: "Bio-Optimizer",
        status: "passed",
        note: "48g complete protein meets leucine threshold for connective tissue synthesis.",
      },
      {
        agent: "Stress-Tester",
        status: "passed",
        note: "Paired fiber + healthy lipids dampen projected glucose curve to +22 mg/dL.",
      },
      {
        agent: "Safety Judge",
        status: "verified",
        note: "High EPA/DHA ratio aligns with Knee: Protected anti-inflammatory protocol.",
      },
    ],
  },
];

interface MacroRingProps {
  label: string;
  grams: number;
  target: number;
  strokeClass: string;
}

function MacroRing({ label, grams, target, strokeClass }: MacroRingProps) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, grams / Math.max(1, target));
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative h-16 w-16">
        <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            className="text-border"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className={strokeClass}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {grams}g
          </span>
        </div>
      </div>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
    </div>
  );
}

interface MealCardProps {
  meal: MealScan;
  isExpanded: boolean;
  onToggleReasoning: () => void;
}

function MealCard({ meal, isExpanded, onToggleReasoning }: MealCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="relative h-56 w-full overflow-hidden bg-background">
        <img
          src={meal.imageUrl}
          alt={meal.title}
          className="h-full w-full object-cover"
        />
        <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full border border-border/60 bg-background/85 px-3 py-1.5 text-sm font-semibold tabular-nums text-foreground backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>{meal.calories} kcal</span>
        </div>
        <div className="absolute bottom-3 left-3 rounded-full border border-border/60 bg-background/85 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-md">
          {meal.timestamp}
        </div>
      </div>

      <div className="p-5">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-foreground">{meal.title}</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Estimated macros &amp; micronutrient profile
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-primary">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Cleared
          </span>
        </div>

        <div className="grid grid-cols-3 gap-4 border-y border-border py-4">
          <MacroRing
            label="Protein"
            grams={meal.protein.grams}
            target={meal.protein.target}
            strokeClass="text-primary"
          />
          <MacroRing
            label="Carbs"
            grams={meal.carbs.grams}
            target={meal.carbs.target}
            strokeClass="text-foreground"
          />
          <MacroRing
            label="Fats"
            grams={meal.fats.grams}
            target={meal.fats.target}
            strokeClass="text-muted-foreground"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {meal.micronutrients.map((micro) => (
            <div
              key={micro.label}
              className="rounded-xl border border-border bg-background px-3 py-2"
            >
              <div className="text-[11px] text-muted-foreground">{micro.label}</div>
              <div className="text-sm font-semibold tabular-nums text-foreground">
                {micro.value}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={onToggleReasoning}
            className="flex w-full items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-card"
            aria-expanded={isExpanded}
          >
            <span className="flex items-center gap-2">
              <Cpu className="h-3.5 w-3.5 text-primary" />
              Bio-Optimizer → Stress-Tester → Safety Judge
            </span>
            {isExpanded ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </button>

          {isExpanded && (
            <div className="mt-2 space-y-2 rounded-xl border border-border bg-background p-3">
              {meal.reasoning.map((step) => (
                <div
                  key={step.agent}
                  className="flex flex-col gap-1 border-b border-border pb-2 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground">
                      {step.agent}
                    </span>
                    <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-primary">
                      {step.status}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {step.note}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function HealthWorkspace() {
  const [mode, setMode] = useState<WorkspaceMode>("app");
  const [builderTab, setBuilderTab] = useState<BuilderTab>("preview");
  const [activeFile, setActiveFile] = useState<CodeFile>("bio_learnings.md");
  const [bioLearnings, setBioLearnings] = useState<string>(INITIAL_BIO_LEARNINGS);
  const [meals, setMeals] = useState<MealScan[]>(INITIAL_MEALS);
  const [scanCount, setScanCount] = useState<number>(INITIAL_MEALS.length);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "meal-1": false,
  });
  const [promptInput, setPromptInput] = useState<string>("");
  const [waitlistOpen, setWaitlistOpen] = useState<boolean>(false);
  const [waitlistReason, setWaitlistReason] = useState<string>(
    "Share feedback or join the waitlist for 100% Offline Pro."
  );
  const [builderMessages, setBuilderMessages] = useState<BuilderMessage[]>([
    {
      id: "msg-1",
      role: "agent",
      content:
        "Pipeline active. Daily summary cards, meal vision cards, and guardrail logs are synced with bio_learnings.md.",
      timestamp: "12:40 PM",
    },
    {
      id: "msg-2",
      role: "user",
      content: "Keep knee rehab guardrail visible on every meal card check.",
      timestamp: "12:41 PM",
    },
    {
      id: "msg-3",
      role: "agent",
      content:
        "Updated Safety Judge check in engine.py to enforce knee_rehab=True by default.",
      timestamp: "12:42 PM",
    },
  ]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const openWaitlist = (reason: string) => {
    setWaitlistReason(reason);
    setWaitlistOpen(true);
  };

  const toggleReasoning = (mealId: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [mealId]: !prev[mealId],
    }));
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (scanCount >= DAILY_SCAN_LIMIT) {
      openWaitlist(
        "Daily free quota reached (10 / 10 scans). Unlock Offline Pro ($20/mo) for unlimited local scans, or contact sales for Enterprise / Clinics."
      );
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const nextScanNumber = scanCount + 1;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newMeal: MealScan = {
      id: `meal-${Date.now()}`,
      imageUrl: objectUrl,
      title: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ") || "Scanned Meal",
      timestamp: nowLabel,
      calories: 520 + (nextScanNumber * 17) % 180,
      protein: { grams: 36 + (nextScanNumber * 3) % 18, target: 60 },
      carbs: { grams: 44 + (nextScanNumber * 5) % 28, target: 75 },
      fats: { grams: 16 + (nextScanNumber * 2) % 12, target: 30 },
      micronutrients: [
        { label: "Fiber", value: "8g" },
        { label: "Sodium", value: "420mg" },
        { label: "Potassium", value: "690mg" },
        { label: "Iron", value: "3.1mg" },
      ],
      reasoning: [
        {
          agent: "Bio-Optimizer",
          status: "passed",
          note: `Logged scan #${nextScanNumber}. Amino acid density aligns with daily recovery target.`,
        },
        {
          agent: "Stress-Tester",
          status: "passed",
          note: "Estimated glycemic load falls within stable afternoon energy window.",
        },
        {
          agent: "Safety Judge",
          status: "verified",
          note: "Cleared against Knee: Protected constraint in bio_learnings.md.",
        },
      ],
    };

    setMeals((prev) => [newMeal, ...prev]);
    setScanCount(nextScanNumber);
    setExpandedIds((prev) => ({ ...prev, [newMeal.id]: true }));
    setBuilderMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        role: "agent",
        content: `Processed meal scan ${nextScanNumber}/${DAILY_SCAN_LIMIT}: ${newMeal.title} (${newMeal.calories} kcal).`,
        timestamp: nowLabel,
      },
    ]);
  };

  const handleTriggerCamera = () => {
    if (scanCount >= DAILY_SCAN_LIMIT) {
      openWaitlist(
        "Daily free quota reached (10 / 10 scans). Unlock Offline Pro ($20/mo) for unlimited local scans, or contact sales for Enterprise / Clinics."
      );
      return;
    }
    fileInputRef.current?.click();
  };

  const handlePromptSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = promptInput.trim();
    if (!trimmed) return;

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setBuilderMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: "user",
        content: trimmed,
        timestamp: nowLabel,
      },
      {
        id: `a-${Date.now() + 1}`,
        role: "agent",
        content: "Logged note into session stream. bio_learnings.md remains active.",
        timestamp: nowLabel,
      },
    ]);
    setPromptInput("");
  };

  const renderHealthView = (compact = false) => (
    <div className={compact ? "space-y-4" : "mx-auto max-w-4xl space-y-6 pb-28"}>
      {/* Samsung Health-Style Daily Summary Bar */}
      <section aria-label="Daily summary" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Recovery Score</span>
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-3xl font-semibold tracking-tight tabular-nums text-foreground">
              88
            </span>
            <span className="text-sm font-medium tabular-nums text-muted-foreground">
              / 100
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-background">
            <div className="h-full w-[88%] rounded-full bg-primary" />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Rehab Guardrail</span>
            <ShieldCheck className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-3 text-xl font-semibold tracking-tight text-foreground">
            Knee: Protected
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Safety Judge enforcing low-inflammation &amp; joint-load rules.
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Daily Scans</span>
              <Camera className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                {scanCount}
              </span>
              <span className="text-sm font-medium tabular-nums text-muted-foreground">
                / {DAILY_SCAN_LIMIT}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              openWaitlist(
                "Unlock Offline Pro ($20/mo — 100% Offline Mode) or inquire about Enterprise / Clinics."
              )
            }
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-card"
          >
            <Lock className="h-3.5 w-3.5" />
            Unlock Offline Pro ($20/mo)
          </button>
        </div>
      </section>

      {/* Meal Photo Scan Cards */}
      <section aria-label="Meal scans" className={compact ? "space-y-4" : "grid grid-cols-1 gap-5 md:grid-cols-2"}>
        {meals.map((meal) => (
          <MealCard
            key={meal.id}
            meal={meal}
            isExpanded={Boolean(expandedIds[meal.id])}
            onToggleReasoning={() => toggleReasoning(meal.id)}
          />
        ))}
      </section>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hidden native camera/file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoUpload}
        className="hidden"
        aria-label="Upload or capture meal photo"
      />

      {/* Top Header Mode Switcher */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div
            role="tablist"
            aria-label="Workspace mode"
            className="inline-flex items-center rounded-full border border-border bg-card p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "app"}
              onClick={() => setMode("app")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === "app"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Eye className="h-3.5 w-3.5 text-primary" />
              Health &amp; Meal Vision
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "builder"}
              onClick={() => setMode("builder")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === "builder"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Code2 className="h-3.5 w-3.5 text-primary" />
              Builder &amp; Code
            </button>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-background"
            >
              <Github className="h-3.5 w-3.5" />
              AGPL-3.0
            </a>
            <button
              type="button"
              onClick={() =>
                openWaitlist("Share feedback or join the waitlist for upcoming releases.")
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-background"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Feedback / Waitlist
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {mode === "app" ? (
          renderHealthView(false)
        ) : (
          /* Lovable + Cursor Split-Screen Workspace */
          <div className="grid grid-cols-1 gap-4 pb-24 lg:grid-cols-12">
            {/* Left Pane: Conversational Stream / Logs */}
            <section className="flex h-[calc(100vh-12rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card lg:col-span-5">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Cpu className="h-4 w-4 text-primary" />
                  Session Stream &amp; Logs
                </div>
                <span className="rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground">
                  {scanCount}/{DAILY_SCAN_LIMIT} scans
                </span>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {builderMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-2xl border border-border p-3 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "ml-6 bg-background text-foreground"
                        : "mr-6 bg-background/60 text-muted-foreground"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide">
                      <span className={msg.role === "agent" ? "text-primary" : "text-foreground"}>
                        {msg.role === "agent" ? "System" : "You"}
                      </span>
                      <span className="tabular-nums text-muted-foreground">{msg.timestamp}</span>
                    </div>
                    <p>{msg.content}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handlePromptSubmit}
                className="flex items-center gap-2 border-t border-border bg-background p-3"
              >
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Append instruction or log note..."
                  className="flex-1 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  type="submit"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors hover:bg-background"
                  aria-label="Send log message"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </section>

            {/* Right Pane: Live Preview / Code Editor */}
            <section className="flex h-[calc(100vh-12rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <div className="inline-flex items-center rounded-full border border-border bg-background p-0.5">
                  <button
                    type="button"
                    onClick={() => setBuilderTab("preview")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      builderTab === "preview"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5 text-primary" />
                    Live Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuilderTab("code")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      builderTab === "code"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5 text-primary" />
                    Code Editor
                  </button>
                </div>

                {builderTab === "code" && (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveFile("bio_learnings.md")}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        activeFile === "bio_learnings.md"
                          ? "border-primary bg-background text-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      bio_learnings.md
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveFile("engine.py")}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                        activeFile === "engine.py"
                          ? "border-primary bg-background text-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <FileCode2 className="h-3.5 w-3.5" />
                      engine.py
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto bg-background p-4">
                {builderTab === "preview" ? (
                  renderHealthView(true)
                ) : activeFile === "bio_learnings.md" ? (
                  <textarea
                    value={bioLearnings}
                    onChange={(e) => setBioLearnings(e.target.value)}
                    spellCheck={false}
                    aria-label="Edit bio_learnings.md"
                    className="h-full min-h-[380px] w-full resize-none rounded-xl border border-border bg-card p-4 font-mono text-xs leading-relaxed text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                ) : (
                  <pre className="h-full min-h-[380px] overflow-x-auto rounded-xl border border-border bg-card p-4 font-mono text-xs leading-relaxed text-foreground">
                    <code>{INITIAL_ENGINE_PY}</code>
                  </pre>
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Bottom-Pinned Floating Pill Input Bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
        <div className="pointer-events-auto flex w-full max-w-xl items-center gap-2 rounded-full border border-border bg-card/90 p-2 shadow-lg backdrop-blur-md">
          <button
            type="button"
            onClick={handleTriggerCamera}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary"
          >
            <Camera className="h-4 w-4 text-primary" />
            Scan Meal
          </button>
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handlePromptSubmit(e);
              }
            }}
            placeholder="Snap a meal photo or log a note..."
            className="flex-1 bg-transparent px-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <span className="hidden pr-2 text-[11px] font-medium tabular-nums text-muted-foreground sm:inline">
            {scanCount}/{DAILY_SCAN_LIMIT}
          </span>
        </div>
      </div>

      {/* Embedded Typeform Feedback / Waitlist Modal */}
      {waitlistOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="waitlist-modal-title"
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-border p-5">
              <div>
                <h2
                  id="waitlist-modal-title"
                  className="text-base font-semibold text-foreground"
                >
                  Feedback &amp; Waitlist
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">{waitlistReason}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground">
                    $20/mo Pro — 100% Offline Mode
                  </span>
                  <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                    Enterprise / Clinics — Contact Sales
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWaitlistOpen(false)}
                className="rounded-full border border-border bg-background p-1.5 text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="h-[460px] w-full bg-background">
              <iframe
                src="https://typeform.com"
                title="Feedback and Waitlist Form"
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HealthWorkspace;

// src/routes/index.tsx
import { createFileRoute } from "@tanstack/react-router";
import { HealthWorkspace } from "../components/HealthWorkspace";

export const Route = createFileRoute("/")({
  component: HealthWorkspace,
});
