import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Plus,
  FileText,
  BarChart3,
  Trophy,
  Clock,
  Eye,
  Trash2,
  Sparkles,
  Calendar,
  Layers,
  AlertTriangle,
  MessageSquare,
} from "lucide-react";
import Navbar from "../components/Navbar/Navbar";
import { useAuth } from "../context/AuthContext";
import { getDashboardStats, getUserResumes, deleteResume, getLatestInterviewQuestions } from "../services/api";
import "./DashboardPage.css";

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [interviewQuestions, setInterviewQuestions] = useState(null);
  const [interviewLoading, setInterviewLoading] = useState(false);

  const firstName = user?.fullName?.split(" ")[0] || "there";

  const loadData = useCallback(async () => {
    try {
      const [statsData, resumesData] = await Promise.all([
        getDashboardStats(),
        getUserResumes(0, 50),
      ]);
      setStats(statsData);
      setResumes(resumesData?.content || []);
    } catch (err) {
      console.error("Failed to load dashboard:", err);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Mouse spotlight on cards
  useEffect(() => {
    const cards = document.querySelectorAll(".dash-card");
    const handler = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      e.currentTarget.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    };
    cards.forEach((c) => c.addEventListener("mousemove", handler));
    return () => cards.forEach((c) => c.removeEventListener("mousemove", handler));
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteResume(deleteTarget);
      toast.success("Resume deleted");
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error("Failed to delete resume");
    } finally {
      setDeleting(false);
    }
  };

  const handleViewInterviewQuestions = async (id) => {
    setShowInterviewModal(true);
    setInterviewLoading(true);
    setInterviewQuestions(null);
    try {
      const questionsStr = await getLatestInterviewQuestions(id);
      if (questionsStr) {
        setInterviewQuestions(JSON.parse(questionsStr));
      } else {
        setInterviewQuestions("EMPTY");
      }
    } catch (err) {
      toast.error("Failed to load interview questions");
      setShowInterviewModal(false);
    } finally {
      setInterviewLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  const getAtsClass = (score) => {
    if (score >= 75) return "high";
    if (score >= 50) return "mid";
    return "low";
  };

  return (
    <div className="dash-page">
      <Navbar />

      {/* Ambient effects */}
      <div className="noise-overlay" />
      <div className="ambient-orb ambient-orb-1" />
      <div className="ambient-orb ambient-orb-2" />
      <div className="ambient-grid" />

      <div className="dash-container">
        {/* ── Header ── */}
        <div className="dash-header">
          <div className="dash-header-top">
            <div>
              <h1 className="dash-greeting">
                Welcome back, <span className="dash-greeting-accent">{firstName}</span>
              </h1>
              <p className="dash-header-sub">
                Manage your resumes and track your career progress
              </p>
            </div>
            <Link to="/builder" className="dash-new-btn">
              <Plus size={15} />
              Create New Resume
            </Link>
          </div>
        </div>

        {/* ── Stats Grid ── */}
        <div className="dash-stats">
          <div className="dash-stat-card">
            <div className="dash-stat-icon"><FileText size={16} /></div>
            <div className="dash-stat-label">Total Resumes</div>
            <div className="dash-stat-value">
              {loading ? "—" : stats?.totalResumes ?? 0}
            </div>
          </div>
          <div className="dash-stat-card">
            <div className="dash-stat-icon"><BarChart3 size={16} /></div>
            <div className="dash-stat-label">Analyzed</div>
            <div className="dash-stat-value cyan">
              {loading ? "—" : stats?.analyzedResumes ?? 0}
            </div>
          </div>
          <div className="dash-stat-card">
            <div className="dash-stat-icon"><Trophy size={16} /></div>
            <div className="dash-stat-label">Best ATS Score</div>
            <div className="dash-stat-value green">
              {loading ? "—" : stats?.bestAtsScore ? `${stats.bestAtsScore}%` : "N/A"}
            </div>
          </div>
          <div className="dash-stat-card">
            <div className="dash-stat-icon"><Clock size={16} /></div>
            <div className="dash-stat-label">Last Updated</div>
            <div className="dash-stat-value" style={{ fontSize: "16px" }}>
              {loading ? "—" : stats?.latestResume ? formatDate(stats.latestResume.updatedAt) : "N/A"}
            </div>
          </div>
        </div>

        {/* ── Resume List ── */}
        <div className="dash-section-header">
          <h2 className="dash-section-title">My Resumes</h2>
          {!loading && resumes.length > 0 && (
            <span className="dash-section-badge">{resumes.length} resume{resumes.length !== 1 ? "s" : ""}</span>
          )}
        </div>

        {loading ? (
          /* Skeleton loading */
          <div className="dash-skeleton">
            {[1, 2, 3].map((i) => (
              <div key={i} className="dash-skeleton-card">
                <div className="dash-skeleton-bar w60" />
                <div className="dash-skeleton-bar w40" />
                <div className="dash-skeleton-bar w80" />
                <div className="dash-skeleton-bar w30" />
              </div>
            ))}
          </div>
        ) : resumes.length === 0 ? (
          /* Empty state */
          <div className="dash-empty">
            <div className="dash-empty-icon">
              <Sparkles size={28} />
            </div>
            <h3 className="dash-empty-title">No resumes yet</h3>
            <p className="dash-empty-desc">
              Create your first AI-powered resume in minutes. Just describe yourself and let AI do the rest.
            </p>
            <Link to="/builder" className="dash-new-btn">
              <Plus size={15} />
              Create Your First Resume
            </Link>
          </div>
        ) : (
          /* Resume cards */
          <div className="dash-resumes-grid">
            {resumes.map((resume) => (
              <div key={resume.id} className="dash-card">
                <div className="dash-card-top">
                  <div>
                    <div className="dash-card-title">{resume.title}</div>
                    {resume.targetRole && (
                      <div className="dash-card-role">{resume.targetRole}{resume.targetCompany ? ` · ${resume.targetCompany}` : ""}</div>
                    )}
                  </div>
                  <span className="dash-card-template-badge">{resume.templateId}</span>
                </div>

                <div className="dash-card-meta">
                  <span className="dash-card-meta-item">
                    <Calendar size={12} />
                    {formatDate(resume.createdAt)}
                  </span>
                  <span className="dash-card-meta-item">
                    <Layers size={12} />
                    v{resume.currentVersion}
                  </span>
                  {resume.bestAtsScore != null && (
                    <span className={`dash-card-ats ${getAtsClass(resume.bestAtsScore)}`}>
                      <BarChart3 size={11} />
                      ATS {resume.bestAtsScore}%
                    </span>
                  )}
                </div>

                <div className="dash-card-actions">
                  <button
                    className="dash-card-action primary"
                    onClick={() => handleViewInterviewQuestions(resume.id)}
                  >
                    <MessageSquare size={12} /> Prep
                  </button>
                  <button
                    className="dash-card-action primary"
                    onClick={() => navigate(`/builder?resumeId=${resume.id}`)}
                  >
                    <Eye size={12} /> Open
                  </button>
                  <button
                    className="dash-card-action danger"
                    onClick={() => setDeleteTarget(resume.id)}
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Delete Confirmation Modal ── */}
      {deleteTarget && (
        <div className="dash-modal-overlay" onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="dash-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dash-modal-icon">
              <AlertTriangle size={22} />
            </div>
            <h3>Delete Resume?</h3>
            <p>This action cannot be undone. All versions and analysis data will be permanently removed.</p>
            <div className="dash-modal-btns">
              <button
                className="dash-modal-btn"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="dash-modal-btn danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── View Interview Questions Modal ── */}
      {showInterviewModal && (
        <div className="dash-modal-overlay" onClick={() => !interviewLoading && setShowInterviewModal(false)}>
          <div className="dash-modal interview-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="dash-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="dash-modal-icon" style={{ margin: 0, padding: '10px' }}>
                  <MessageSquare size={22} />
                </div>
                <h3 style={{ margin: 0 }}>Saved Interview Questions</h3>
              </div>
              <button className="dash-modal-close" style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: '24px' }} onClick={() => setShowInterviewModal(false)} disabled={interviewLoading}>×</button>
            </div>
            
            <div className="dash-modal-body">
              {interviewLoading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}><p>Loading questions...</p></div>
              ) : interviewQuestions === "EMPTY" ? (
                <div style={{ textAlign: 'center', padding: '30px' }}>
                  <p style={{ color: "var(--text-3)" }}>You haven't generated interview questions for this resume yet.</p>
                  <p style={{ color: "var(--text-3)", fontSize: '14px', marginTop: '10px' }}>Open the builder and use the "Interview Prep" tool to generate them!</p>
                </div>
              ) : (
                <div className="bp-interview-results" style={{ textAlign: 'left' }}>
                  {renderInterviewQuestions(interviewQuestions)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Helper: render interview questions from any shape ── */
function renderInterviewQuestions(data) {
  if (!data) return null;

  if (Array.isArray(data)) {
    return (
      <div className="bp-interview-category">
        <h4>Interview Questions</h4>
        <ol className="bp-interview-list" style={{ paddingLeft: '20px' }}>
          {data.map((q, i) => <li key={i} style={{ marginBottom: '10px' }}>{typeof q === "string" ? q : q.question || JSON.stringify(q)}</li>)}
        </ol>
      </div>
    );
  }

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
      <div key={key} className="bp-interview-category" style={{ marginBottom: '25px' }}>
        <h4 style={{ color: 'var(--accent)', marginBottom: '15px' }}>{categoryLabels[key] || key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())}</h4>
        <ol className="bp-interview-list" style={{ paddingLeft: '20px' }}>
          {questions.map((q, i) => (
            <li key={i} style={{ marginBottom: '10px', lineHeight: '1.5' }}>{typeof q === "string" ? q : q.question || JSON.stringify(q)}</li>
          ))}
        </ol>
      </div>
    ));
  }

  return <p style={{ color: "var(--text-3)" }}>{String(data)}</p>;
}
