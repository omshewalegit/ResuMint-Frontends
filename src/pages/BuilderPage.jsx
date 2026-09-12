import { useState, useRef, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Download,
  RotateCcw,
  ArrowLeft,
  Sparkles,
  FileText,
  CheckCircle2,
  LayoutTemplate,
  Save,
  Loader2,
  BarChart3,
  MessageSquare,
  X,
  CheckCircle,
  XCircle,
  Lightbulb,
  Target,
  AlertTriangle,
} from "lucide-react";
import Navbar from "../components/Navbar/Navbar";
import InputForm from "../components/InputForm/InputForm";
import ResumeForm from "../components/ResumeForm/ResumeForm";
import ResumePreviewWrapper from "../components/templates/ResumePreviewWrapper";
import TemplateSelector from "../components/templates/TemplateSelector";
import {
  generateResume,
  generateResumeForJob,
  saveResume,
  getResume,
  updateResume,
  analyzeResume,
  improveSection,
  generateInterviewQuestions,
} from "../services/api";
import "./BuilderPage.css";

const STEPS = [
  { id: "prompt", label: "Describe", icon: <Sparkles size={14} /> },
  { id: "form", label: "Review", icon: <FileText size={14} /> },
  { id: "template", label: "Template", icon: <LayoutTemplate size={14} /> },
  { id: "preview", label: "Export", icon: <CheckCircle2 size={14} /> },
];

export default function BuilderPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const resumeIdParam = searchParams.get("resumeId");

  const [step, setStep] = useState("prompt");
  const [resumeData, setResumeData] = useState(null);
  const [templateId, setTemplateId] = useState("classic");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedResumeId, setSavedResumeId] = useState(null);
  const [resumeTitle, setResumeTitle] = useState("");
  const resumeRef = useRef(null);

  // AI Feature modals
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisJD, setAnalysisJD] = useState("");

  const [showInterview, setShowInterview] = useState(false);
  const [interviewData, setInterviewData] = useState(null);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewJD, setInterviewJD] = useState("");

  const currentStepIdx = STEPS.findIndex((s) => s.id === step);

  // Load existing resume if resumeId is in URL
  useEffect(() => {
    if (resumeIdParam) {
      loadExistingResume(resumeIdParam);
    }
  }, [resumeIdParam]);

  const loadExistingResume = async (id) => {
    setIsLoading(true);
    try {
      const data = await getResume(id);
      if (data?.content) {
        let parsed;
        if (typeof data.content === "string") {
          parsed = JSON.parse(data.content);
        } else {
          parsed = data.content;
        }
        if (parsed.achievements) {
          parsed.achievements = parsed.achievements.map((a) =>
            typeof a === "string" ? { title: a, year: "", description: "" } : a,
          );
        }
        setResumeData(parsed);
        setTemplateId(data.templateId || "classic");
        setResumeTitle(data.title || "");
        setSavedResumeId(Number(id));
        setStep("form");
        toast.success("Resume loaded!");
      }
    } catch (err) {
      console.error("Failed to load resume:", err);
      toast.error("Failed to load resume");
    } finally {
      setIsLoading(false);
    }
  };

  // Button ripple effect
  useEffect(() => {
    const btns = document.querySelectorAll(".btn");
    const h = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--bx", ((e.clientX - r.left) / r.width) * 100 + "%");
      e.currentTarget.style.setProperty("--by", ((e.clientY - r.top) / r.height) * 100 + "%");
    };
    btns.forEach((b) => b.addEventListener("mousemove", h));
    return () => btns.forEach((b) => b.removeEventListener("mousemove", h));
  });

  /* ── AI Handlers ── */

  const handleGenerate = async (description) => {
    setIsLoading(true);
    const toastId = toast.loading("AI is crafting your resume…");
    try {
      const raw = await generateResume(description);
      const parsed = parseResumeResponse(raw);
      setResumeData(parsed);
      setStep("form");
      toast.success("Done! Review and edit your details.", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Generation failed. Please try again.", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateForJob = async (description, jobDescription) => {
    setIsLoading(true);
    const toastId = toast.loading("AI is tailoring your resume for this job…");
    try {
      const raw = await generateResumeForJob(description, jobDescription);
      const parsed = parseResumeResponse(raw);
      setResumeData(parsed);
      setStep("form");
      toast.success("Job-tailored resume ready! Review your details.", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Generation failed. Please try again.", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const parseResumeResponse = (raw) => {
    let parsed;
    if (typeof raw === "string") {
      const clean = raw.replace(/```json|```/gi, "").trim();
      parsed = JSON.parse(clean);
    } else {
      parsed = raw;
    }
    if (parsed.achievements) {
      parsed.achievements = parsed.achievements.map((a) =>
        typeof a === "string" ? { title: a, year: "", description: "" } : a,
      );
    }
    return parsed;
  };

  const handleFormSubmit = (editedData) => {
    setResumeData(editedData);
    setStep("template");
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  const handleSaveResume = async () => {
    if (!resumeData) return;
    setIsSaving(true);
    const title =
      resumeTitle ||
      (resumeData?.personalInformation?.fullName
        ? `${resumeData.personalInformation.fullName}'s Resume`
        : "My Resume");
    const contentStr = JSON.stringify(resumeData);
    try {
      if (savedResumeId) {
        const result = await updateResume(savedResumeId, contentStr, "Updated from builder", title, templateId);
        toast.success(`Saved! (v${result?.currentVersion || "✓"})`);
      } else {
        const result = await saveResume(title, contentStr, templateId, null, null);
        setSavedResumeId(result?.id);
        toast.success("Resume saved to your dashboard!");
      }
    } catch (err) {
      console.error("Save failed:", err);
      toast.error("Failed to save resume");
    } finally {
      setIsSaving(false);
    }
  };

  /* ── ATS Analysis ── */
  const handleAnalyze = async () => {
    if (!resumeData || !analysisJD.trim()) {
      toast.error("Please paste a job description to analyze against.");
      return;
    }
    setAnalysisLoading(true);
    try {
      const result = await analyzeResume(
        JSON.stringify(resumeData),
        analysisJD.trim(),
        savedResumeId,
      );
      setAnalysisData(result);
    } catch (err) {
      console.error("Analysis failed:", err);
      toast.error("Analysis failed. Please try again.");
    } finally {
      setAnalysisLoading(false);
    }
  };

  /* ── Interview Prep ── */
  const handleInterviewPrep = async () => {
    if (!resumeData || !interviewJD.trim()) {
      toast.error("Please paste a job description.");
      return;
    }
    setInterviewLoading(true);
    try {
      const result = await generateInterviewQuestions(
        JSON.stringify(resumeData),
        interviewJD.trim(),
        savedResumeId
      );
      let parsed = result;
      if (typeof result === "string") {
        const clean = result.replace(/```json|```/gi, "").trim();
        parsed = JSON.parse(clean);
      }
      setInterviewData(parsed);
    } catch (err) {
      console.error("Interview prep failed:", err);
      toast.error("Interview prep failed. Please try again.");
    } finally {
      setInterviewLoading(false);
    }
  };

  /* ── Section Improve (passed to ResumeForm) ── */
  const handleImproveSection = async (sectionName, sectionContent, targetRole) => {
    const toastId = toast.loading(`AI is improving ${sectionName}…`);
    try {
      const result = await improveSection(sectionName, sectionContent, targetRole || "", "");
      toast.success(`${sectionName} improved!`, { id: toastId });
      let improved = result;
      if (typeof result === "string") {
        const clean = result.replace(/```json|```/gi, "").trim();
        try { improved = JSON.parse(clean); } catch { improved = result; }
      }
      return improved;
    } catch (err) {
      console.error("Section improve failed:", err);
      toast.error("AI improvement failed.", { id: toastId });
      return null;
    }
  };

  return (
    <div className="bp-page">
      <Navbar />

      {/* Ambient effects */}
      <div className="noise-overlay" />
      <div className="ambient-orb ambient-orb-1" />
      <div className="ambient-orb ambient-orb-2" />
      <div className="ambient-grid" />
      <div className="bp-scanline" />

      <div className="bp-container">
        {/* ── Header ── */}
        <div className="bp-header">
          <div className="bp-header-label">
            <span className="bp-header-label-line" />
            Resume Builder
          </div>
          <h1 className="bp-title">
            {step === "prompt" && (<>Craft your <span className="bp-title-accent">perfect resume</span></>)}
            {step === "form" && (<>Review & <span className="bp-title-accent">perfect</span> every detail</>)}
            {step === "template" && (<>Pick your <span className="bp-title-accent">template</span></>)}
            {step === "preview" && (<>Your resume is <span className="bp-title-accent">ready</span></>)}
          </h1>
          <p className="bp-subtitle">
            {step === "prompt" && "Describe yourself and let AI do the rest."}
            {step === "form" && "Fine-tune every section before choosing a layout."}
            {step === "template" && "Choose a design that matches your style."}
            {step === "preview" && "Download, analyze, or prep for interviews."}
          </p>

          <div className="bp-stepper">
            {STEPS.map((s, i) => (
              <div key={s.id} className="bp-step-wrap">
                {i > 0 && (<div className={`bp-step-line ${i <= currentStepIdx ? "done" : ""}`} />)}
                <div className={`bp-step-item ${step === s.id ? "active" : i < currentStepIdx ? "done" : ""}`}>
                  <div className="bp-step-dot">
                    {i < currentStepIdx ? (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (s.icon)}
                  </div>
                  <span className="bp-step-label">{s.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Step 1: Prompt ── */}
        {step === "prompt" && !isLoading && (
          <div className="bp-centered bp-step-content">
            <InputForm
              onGenerate={handleGenerate}
              onGenerateForJob={handleGenerateForJob}
              isLoading={isLoading}
            />
          </div>
        )}

        {step === "prompt" && isLoading && (
          <div className="bp-centered bp-step-content" style={{ textAlign: "center", padding: "60px 0" }}>
            <Loader2 size={32} style={{ animation: "spin 1s linear infinite", color: "var(--cyan)", marginBottom: 16 }} />
            <p style={{ color: "var(--text-2)", fontSize: 14 }}>Loading resume…</p>
          </div>
        )}

        {/* ── Step 2: Edit form ── */}
        {step === "form" && resumeData && (
          <div className="bp-step-content">
            <ResumeForm
              initialData={resumeData}
              onSubmit={handleFormSubmit}
              onBack={() => setStep("prompt")}
              onImproveSection={handleImproveSection}
            />
          </div>
        )}

        {/* ── Step 3: Template picker ── */}
        {step === "template" && resumeData && (
          <div className="bp-step-content">
            <TemplateSelector
              selectedId={templateId}
              onSelect={setTemplateId}
              onContinue={() => setStep("preview")}
              onBack={() => setStep("form")}
            />
          </div>
        )}

        {/* ── Step 4: Preview + Download + Save + AI Tools ── */}
        {step === "preview" && resumeData && (
          <div className="bp-preview-page bp-step-content">
            <div className="bp-toolbar">
              <div className="bp-toolbar-left">
                <button className="bp-tool-btn" onClick={() => setStep("template")}>
                  <ArrowLeft size={13} /> Template
                </button>
                <button className="bp-tool-btn" onClick={() => setStep("form")}>
                  <ArrowLeft size={13} /> Edit
                </button>
                <button className="bp-tool-btn" onClick={() => {
                  setResumeData(null);
                  setSavedResumeId(null);
                  setResumeTitle("");
                  setStep("prompt");
                }}>
                  <RotateCcw size={13} /> Start over
                </button>
              </div>
              <div className="bp-toolbar-center">
                <span className="bp-toolbar-name">
                  {resumeData?.personalInformation?.fullName || "Resume"} · PDF Ready
                </span>
              </div>
              <div className="bp-toolbar-right">
                {/* AI Tools */}
                <button className="bp-tool-btn bp-ai-tool" onClick={() => { setShowAnalysis(true); setAnalysisData(null); }}>
                  <BarChart3 size={13} /> ATS Analysis
                </button>
                <button className="bp-tool-btn bp-ai-tool" onClick={() => { setShowInterview(true); setInterviewData(null); }}>
                  <MessageSquare size={13} /> Interview Prep
                </button>
                {/* Save */}
                <button className="bp-tool-btn bp-save-btn" onClick={handleSaveResume} disabled={isSaving}>
                  {isSaving ? (<><Loader2 size={13} className="bp-spin" /> Saving…</>) : (<><Save size={13} /> {savedResumeId ? "Update" : "Save"}</>)}
                </button>
                <button className="btn btn-primary btn-sm" onClick={handleDownloadPDF}>
                  <Download size={13} /> Download PDF
                </button>
              </div>
            </div>
            <div className="bp-preview-wrap">
              <ResumePreviewWrapper ref={resumeRef} data={resumeData} templateId={templateId} />
            </div>
          </div>
        )}
      </div>

      {/* ═══ ATS ANALYSIS MODAL ═══ */}
      {showAnalysis && (
        <div className="bp-modal-overlay" onClick={() => !analysisLoading && setShowAnalysis(false)}>
          <div className="bp-modal bp-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="bp-modal-header">
              <div className="bp-modal-title-row">
                <BarChart3 size={18} />
                <h3>ATS Resume Analysis</h3>
              </div>
              <button className="bp-modal-close" onClick={() => setShowAnalysis(false)} disabled={analysisLoading}>
                <X size={16} />
              </button>
            </div>

            {!analysisData ? (
              <div className="bp-modal-body">
                <p className="bp-modal-desc">Paste the job description below. AI will analyze your resume against it and return an ATS compatibility score, matching/missing skills, and improvement suggestions.</p>
                <textarea
                  className="bp-modal-textarea"
                  placeholder="Paste the job description here…"
                  value={analysisJD}
                  onChange={(e) => setAnalysisJD(e.target.value)}
                  rows={8}
                  disabled={analysisLoading}
                />
                <button
                  className="bp-modal-action-btn"
                  onClick={handleAnalyze}
                  disabled={analysisLoading || !analysisJD.trim()}
                >
                  {analysisLoading ? (<><Loader2 size={14} className="bp-spin" /> Analyzing…</>) : (<><BarChart3 size={14} /> Analyze Resume</>)}
                </button>
              </div>
            ) : (
              <div className="bp-modal-body bp-analysis-results">
                {/* ATS Score */}
                <div className="bp-ats-score-card">
                  <div className={`bp-ats-score-circle ${analysisData.atsScore >= 75 ? "high" : analysisData.atsScore >= 50 ? "mid" : "low"}`}>
                    <span className="bp-ats-score-value">{analysisData.atsScore ?? "—"}</span>
                    <span className="bp-ats-score-label">ATS Score</span>
                  </div>
                </div>

                {/* Overall Assessment */}
                {analysisData.overallAssessment && (
                  <div className="bp-analysis-section">
                    <h4><Target size={14} /> Overall Assessment</h4>
                    <p>{analysisData.overallAssessment}</p>
                  </div>
                )}

                {/* Matching Skills */}
                {analysisData.matchingSkills?.length > 0 && (
                  <div className="bp-analysis-section">
                    <h4><CheckCircle size={14} /> Matching Skills</h4>
                    <div className="bp-skill-tags">
                      {analysisData.matchingSkills.map((s, i) => (
                        <span key={i} className="bp-skill-tag match">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Missing Skills */}
                {analysisData.missingSkills?.length > 0 && (
                  <div className="bp-analysis-section">
                    <h4><XCircle size={14} /> Missing Skills</h4>
                    <div className="bp-skill-tags">
                      {analysisData.missingSkills.map((s, i) => (
                        <span key={i} className="bp-skill-tag missing">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                {analysisData.suggestions?.length > 0 && (
                  <div className="bp-analysis-section">
                    <h4><Lightbulb size={14} /> Suggestions</h4>
                    <ul className="bp-suggestion-list">
                      {analysisData.suggestions.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <button className="bp-modal-action-btn secondary" onClick={() => setAnalysisData(null)}>
                  Analyze Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══ INTERVIEW PREP MODAL ═══ */}
      {showInterview && (
        <div className="bp-modal-overlay" onClick={() => !interviewLoading && setShowInterview(false)}>
          <div className="bp-modal bp-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="bp-modal-header">
              <div className="bp-modal-title-row">
                <MessageSquare size={18} />
                <h3>AI Interview Preparation</h3>
              </div>
              <button className="bp-modal-close" onClick={() => setShowInterview(false)} disabled={interviewLoading}>
                <X size={16} />
              </button>
            </div>

            {!interviewData ? (
              <div className="bp-modal-body">
                <p className="bp-modal-desc">Paste the job description. AI will analyze your resume and generate likely interview questions — technical, project-based, and behavioral.</p>
                <textarea
                  className="bp-modal-textarea"
                  placeholder="Paste the job description here…"
                  value={interviewJD}
                  onChange={(e) => setInterviewJD(e.target.value)}
                  rows={8}
                  disabled={interviewLoading}
                />
                <button
                  className="bp-modal-action-btn"
                  onClick={handleInterviewPrep}
                  disabled={interviewLoading || !interviewJD.trim()}
                >
                  {interviewLoading ? (<><Loader2 size={14} className="bp-spin" /> Generating…</>) : (<><MessageSquare size={14} /> Generate Questions</>)}
                </button>
              </div>
            ) : (
              <div className="bp-modal-body bp-interview-results">
                {/* Render interview question categories */}
                {renderInterviewQuestions(interviewData)}

                <button className="bp-modal-action-btn secondary" onClick={() => setInterviewData(null)}>
                  Generate Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Helper: render interview questions from any shape ── */
function renderInterviewQuestions(data) {
  if (!data) return null;

  // If it's a flat array of strings
  if (Array.isArray(data)) {
    return (
      <div className="bp-interview-category">
        <h4>Interview Questions</h4>
        <ol className="bp-interview-list">
          {data.map((q, i) => <li key={i}>{typeof q === "string" ? q : q.question || JSON.stringify(q)}</li>)}
        </ol>
      </div>
    );
  }

  // If it's an object with categorized keys
  if (typeof data === "object") {
    const categoryLabels = {
      technicalQuestions: "🔧 Technical Questions",
      technical: "🔧 Technical Questions",
      projectQuestions: "📂 Project-Based Questions",
      project: "📂 Project-Based Questions",
      behavioralQuestions: "💬 Behavioral / HR Questions",
      behavioral: "💬 Behavioral / HR Questions",
      hrQuestions: "💬 HR Questions",
      situationalQuestions: "🎯 Situational Questions",
      situational: "🎯 Situational Questions",
    };

    const entries = Object.entries(data).filter(([, v]) => Array.isArray(v) && v.length > 0);

    if (entries.length === 0) {
      return <p style={{ color: "var(--text-3)" }}>No questions generated. Try a different job description.</p>;
    }

    return entries.map(([key, questions]) => (
      <div key={key} className="bp-interview-category">
        <h4>{categoryLabels[key] || key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())}</h4>
        <ol className="bp-interview-list">
          {questions.map((q, i) => (
            <li key={i}>{typeof q === "string" ? q : q.question || JSON.stringify(q)}</li>
          ))}
        </ol>
      </div>
    ));
  }

  return <p style={{ color: "var(--text-3)" }}>{String(data)}</p>;
}
