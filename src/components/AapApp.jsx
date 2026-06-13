import { useState, useEffect, useMemo } from "react";

import { supabase } from "@/integrations/supabase/client";
import astuLogo from "@/assets/astu-logo.png";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, AreaChart, Area } from "recharts";

const THEME = {
  primary: "#0F4C81",
  secondary: "#F5A623",
  success: "#16A34A",
  danger: "#DC2626",

  sidebar: "#0B172A",

  background: "#F4F7FB",

  card: "#FFFFFF",

  border: "#E5E7EB",

  text: "#111827",

  textSecondary: "#6B7280"
};

const ASTU_TEMPLATE = [
  {
    code: "1",
    name: "ተማሪዎች ውጤታማ እና ስነ-ምግባር የታነጹ እንዲሆኑ ማድረግ (Strategic Goal 1: Making students successful and ethically well-rounded)",
    objectives: [
      {
        code: "1.1",
        name: "ተማሪዎችን ለስኬታማ የመማር ስልት ማዘጋጀት",
        kpi: "የቅድመ ዝግጅት ሥራዎችና ተማሪዎችን የመቀበል ሥራዎች",
        unit: "ቁጥር",
        baseline: 0
      },
      {
        code: "1.2",
        name: "ተማሪዎች በማህበራዊ ህይወትና በስነ ምግባር የታነጹ እንዲሆኑ ማድረግ",
        kpi: "የስነ-ምግባር ደንብና ስነ-ስርዓት እሴቶች ማሳደግ",
        unit: "ቁጥር",
        baseline: 0
      },
      {
        code: "1.3",
        name: "በኢንፎርሜሽን ቴክኖሎጂ የታገዘ የመማር ማስተማር",
        kpi: "አዲሶቹን ተማሪዎች በኢንፎርሜሽን ቴክኖሎጂ ተጠቃሚ ለማድረግ",
        unit: "ቁጥር",
        baseline: 0
      }
    ]
  },
  {
    code: "2",
    name: "ጥራትና አግባብነት ያለው ትምህርት መስጠት (Strategic Goal 2: Delivering Quality and Relevant Education)",
    objectives: [
      {
        code: "2.1",
        name: "ጥራቱን የጠበቀ የመማር ማስተማር ስራ መስራት",
        kpi: "የተማሪዎች ውጤት ትንተና እና የላብራቶሪ አገልግሎት ማሻሻል",
        unit: "ቁጥር",
        baseline: 0
      },
      {
        code: "2.2",
        name: "ሰልጣኝ ማህበረሰብ የዕውቀት ደረጃና ክህሎት እሴቶችን ማሳደግ",
        kpi: "ተማሪዎችን በትምህርታቸው ውጤታማ ማድረግ እና እንቅስቃሴዎችን መከታተል",
        unit: "ቁጥር",
        baseline: 0
      },
      {
        code: "2.3",
        name: "ተማሪዎች በተለያዩ የበጎ ፍቃደኝነት ስራዎች ማሳተፍ",
        kpi: "ተማሪዎችን በተለያዩ የበጎ አድራጎት ማህበራት ማደራጀትና ማሳተፍ",
        unit: "ቁጥር",
        baseline: 0
      },
      {
        code: "2.4",
        name: "ተማሪዎች የክህሎት ማበልፀጊያ ስልጠናዎች ማጠናከር",
        kpi: "ተማሪዎች የክህሎት ስልጠና ማግኘት",
        unit: "ቁጥር",
        baseline: 0
      }
    ]
  }
];

const ROLES = {
  SYSTEM_ADMIN: "system_admin", DEPT_HEAD: "dept_head", COLLEGE_DEAN: "college_dean",
  ACADEMIC_VP: "academic_vp", ADMIN_UNIT: "admin_unit", CENTRAL_DEAN: "central_dean",
  ADMIN_VP: "admin_vp", RESEARCH_UNIT: "research_unit", RESEARCH_DIRECTOR: "research_director",
  RESEARCH_VP: "research_vp", STRATEGIC_EXEC: "strategic_exec",
};
const ROLE_LABELS = {
  system_admin: "System Admin", dept_head: "Department Head", college_dean: "College Dean",
  academic_vp: "Academic VP Dean", admin_unit: "Admin Unit", central_dean: "Central Dean",
  admin_vp: "Admin VP Dean", research_unit: "Research Unit", research_director: "Research Director",
  research_vp: "Research VP Dean", strategic_exec: "Strategic Executive",
};
const WINGS = {
  academic: {
    label: "Academic",
    full: "Academic Wing",
    hex: "#2563EB",
    bg: "#EFF6FF",
    text: "#1D4ED8"
  },

  admin: {
    label: "Admin",
    full: "Administration Wing",
    hex: "#D97706",
    bg: "#FFF7ED",
    text: "#B45309"
  },

  research: {
    label: "Research",
    full: "Research Wing",
    hex: "#059669",
    bg: "#ECFDF5",
    text: "#047857"
  }
};
const QUARTERS = [
  { id: "q1", label: "Quarter 1", short: "Q1", months: ["Hamle", "Nehase", "Meskerem"], period: "Jul–Sep" },
  { id: "q2", label: "Quarter 2", short: "Q2", months: ["Tikimt", "Hidar", "Tahsas"], period: "Oct–Dec" },
  { id: "q3", label: "Quarter 3", short: "Q3", months: ["Tir", "Yekatit", "Megabit"], period: "Jan–Mar" },
  { id: "q4", label: "Quarter 4", short: "Q4", months: ["Miazia", "Ginbot", "Sene"], period: "Apr–Jun" },
];
const STATUS = {
  draft: { label: "Draft", bg: "#F1EFE8", text: "#5F5E5A", dot: "#888780" },
  submitted: { label: "Submitted", bg: "#FAEEDA", text: "#633806", dot: "#854F0B" },
  reviewed: { label: "Under review", bg: "#E6F1FB", text: "#0C447C", dot: "#185FA5" },
  approved: { label: "Approved", bg: "#EAF3DE", text: "#27500A", dot: "#3B6D11" },
  rejected: { label: "Needs revision", bg: "#FCEBEB", text: "#791F1F", dot: "#A32D2D" },
};
const FISCAL_YEAR = "2019 E.C. (2026/27)";

// No sample data — everything below is loaded from Lovable Cloud.


function canSubmit(role) {
  return [ROLES.DEPT_HEAD, ROLES.ADMIN_UNIT, ROLES.RESEARCH_UNIT].includes(role);
}
function canReview(role, wing) {
  if (wing === "academic") return [ROLES.COLLEGE_DEAN, ROLES.ACADEMIC_VP, ROLES.STRATEGIC_EXEC].includes(role);
  if (wing === "admin") return [ROLES.CENTRAL_DEAN, ROLES.ADMIN_VP, ROLES.STRATEGIC_EXEC].includes(role);
  if (wing === "research") return [ROLES.RESEARCH_DIRECTOR, ROLES.RESEARCH_VP, ROLES.STRATEGIC_EXEC].includes(role);
  return role === ROLES.STRATEGIC_EXEC;
}
function getVisiblePlans(plans, user, orgUnits = []) {
  const r = user.role;
  if ([ROLES.SYSTEM_ADMIN, ROLES.STRATEGIC_EXEC].includes(r)) return plans;
  
  if (r === ROLES.ACADEMIC_VP) return plans.filter(p => p.wing === "academic" && p.status !== "draft");
  if (r === ROLES.ADMIN_VP) return plans.filter(p => p.wing === "admin" && p.status !== "draft");
  if (r === ROLES.RESEARCH_VP) return plans.filter(p => p.wing === "research" && p.status !== "draft");

  if ([ROLES.COLLEGE_DEAN, ROLES.CENTRAL_DEAN, ROLES.RESEARCH_DIRECTOR].includes(r)) {
    const parentUnit = orgUnits.find(u => u.name === user.unit);
    if (!parentUnit) {
      return plans.filter(p => p.unitName === user.unit);
    }
    
    const getChildUnitNames = (parentId) => {
      const children = orgUnits.filter(u => u.parent_id === parentId);
      let names = children.map(c => c.name);
      children.forEach(c => {
        names = [...names, ...getChildUnitNames(c.id)];
      });
      return names;
    };
    
    const allowedNames = getChildUnitNames(parentUnit.id);
    return plans.filter(p => p.unitName === user.unit || (allowedNames.includes(p.unitName) && p.status !== "draft"));
  }

  if ([ROLES.DEPT_HEAD, ROLES.ADMIN_UNIT, ROLES.RESEARCH_UNIT].includes(r)) {
    return plans.filter(p => p.unitName === user.unit);
  }

  return plans.filter(p => p.userId === user.id);
}

const wingAvatar = (wing) => {
  if (!wing) return { bg: "#EEEDFE", text: "#3C3489" };
  if (wing === "academic") return { bg: WINGS.academic.bg, text: WINGS.academic.text };
  if (wing === "admin") return { bg: WINGS.admin.bg, text: WINGS.admin.text };
  return { bg: WINGS.research.bg, text: WINGS.research.text };
};

function Av({ initials, size = 34, wing }) {
  const c = wingAvatar(wing);
  return <div style={{ width: size, height: size, borderRadius: "50%", background: c.bg, color: c.text, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.33, fontWeight: 500, flexShrink: 0, letterSpacing: "-0.02em" }}>{initials}</div>;
}
function Pill({ label, bg, text, dot }) {
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 500, padding: "3px 8px", borderRadius: 99, background: bg, color: text, whiteSpace: "nowrap" }}>
    {dot && <span style={{ width: 5, height: 5, borderRadius: "50%", background: dot, flexShrink: 0 }} />}
    {label}
  </span>;
}
function WingPill({ wing }) {
  if (!wing) return null;
  const w = WINGS[wing];
  return <span style={{ fontSize: 11, fontWeight: 500, padding: "2px 8px", borderRadius: 99, background: w.bg, color: w.text }}>{w.label}</span>;
}
function StatusPill({ status }) {
  const s = STATUS[status] || STATUS.draft;
  return <Pill label={s.label} bg={s.bg} text={s.text} dot={s.dot} />;
}

function ProgressBar({ value, max, color = "#185FA5", height = 4 }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return <div style={{ height, background: "var(--color-background-secondary)", borderRadius: 99, overflow: "hidden", width: "100%" }}>
    <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 99, transition: "width 0.3s" }} />
  </div>;
}

function SectionLabel({ children }) {
  return <div style={{ fontSize: 10, fontWeight: 500, letterSpacing: "0.08em", color: "var(--color-text-secondary)", textTransform: "uppercase", marginBottom: 8 }}>{children}</div>;
}

function Card({ children, style = {}, onClick }) {
  return <div onClick={onClick} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1rem 1.25rem", ...style }}>{children}</div>;
}

function Divider({ style = {} }) {
  return <div style={{ borderTop: "0.5px solid var(--color-border-tertiary)", ...style }} />;
}

function PlanProgressRing({ activities }) {
  const total = activities.reduce((s, a) => s + a.target, 0);
  const done = activities.reduce((s, a) => s + (a.m1 + a.m2 + a.m3), 0);
  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  const r = 18, circ = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: 44, height: 44, flexShrink: 0 }}>
      <svg width={44} height={44} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={22} cy={22} r={r} fill="none" stroke="var(--color-background-secondary)" strokeWidth={4} />
        <circle cx={22} cy={22} r={r} fill="none" stroke="#185FA5" strokeWidth={4}
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct / 100)} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 500, color: "var(--color-text-primary)" }}>{pct}%</div>
    </div>
  );
}

function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3200); return () => clearTimeout(t); }, []);
  const bg = type === "danger" ? "#FCEBEB" : type === "warning" ? "#FAEEDA" : "#EAF3DE";
  const color = type === "danger" ? "#791F1F" : type === "warning" ? "#633806" : "#27500A";
  const icon = type === "danger" ? "ti-alert-triangle" : type === "warning" ? "ti-alert-circle" : "ti-circle-check";
  return <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", alignItems: "center", gap: 10, padding: "12px 18px", borderRadius: "var(--border-radius-lg)", background: bg, color, border: `0.5px solid ${color}33`, fontSize: 13, fontWeight: 500, maxWidth: 340, animation: "slideUp 0.2s ease" }}>
    <i className={`ti ${icon}`} aria-hidden style={{ fontSize: 16, flexShrink: 0 }} />{msg}
    <style>{`@keyframes slideUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
  </div>;
}

import AuthForm from "./AuthForm.jsx";
import { createUserByAdmin, updateUserByAdmin, deleteUserByAdmin, returnSubmittedPlan, returnSubmittedReport } from "@/lib/admin.functions";
import { batchApproveKPIs } from "@/lib/batchApprove";

const ORG_KINDS = {
  college: { label: "College", icon: "building-bank" },
  department: { label: "Department", icon: "school" },
  unit: { label: "Unit", icon: "users-group" },
  office: { label: "Office", icon: "building" },
  other: { label: "Other", icon: "category" },
};

const todayISO = () => new Date().toISOString().slice(0, 10);

function findProgram(programs, id) {
  return (programs || []).find(p => p.id === id);
}
function findGoal(programs, id) {
  for (const p of (programs || [])) {
    const g = p.goals?.find(x => x.id === id);
    if (g) return g;
  }
  return null;
}
function findObjective(programs, id) {
  for (const p of (programs || [])) {
    for (const g of (p.goals || [])) {
      const o = g.objectives?.find(x => x.id === id);
      if (o) return o;
    }
  }
  return null;
}
function findKeyActivity(programs, id) {
  for (const p of (programs || [])) {
    for (const g of (p.goals || [])) {
      for (const o of (g.objectives || [])) {
        const ka = o.keyActivities?.find(x => x.id === id);
        if (ka) return ka;
      }
    }
  }
  return null;
}

function buildHierarchy(programsRows, goalsRows, objectivesRows, keyActivitiesRows, kpisRows) {
  const kpisGrouped = {};
  (kpisRows || []).forEach(k => {
    kpisGrouped[k.key_activity_id] = kpisGrouped[k.key_activity_id] || [];
    kpisGrouped[k.key_activity_id].push({
      id: k.id, code: k.code, name: k.name, unit: k.unit, baseline: Number(k.baseline), position: k.position, executingBodies: k.executing_bodies || []
    });
  });
  for (const k in kpisGrouped) {
    kpisGrouped[k].sort((a, b) => (a.position - b.position) || a.code.localeCompare(b.code));
  }

  const kaGrouped = {};
  (keyActivitiesRows || []).forEach(ka => {
    kaGrouped[ka.objective_id] = kaGrouped[ka.objective_id] || [];
    kaGrouped[ka.objective_id].push({
      id: ka.id, code: ka.code, name: ka.name, position: ka.position, kpis: kpisGrouped[ka.id] || []
    });
  });
  for (const k in kaGrouped) {
    kaGrouped[k].sort((a, b) => (a.position - b.position) || a.code.localeCompare(b.code));
  }

  const objGrouped = {};
  (objectivesRows || []).forEach(o => {
    objGrouped[o.goal_id] = objGrouped[o.goal_id] || [];
    objGrouped[o.goal_id].push({
      id: o.id, code: o.code, name: o.name, position: o.position, keyActivities: kaGrouped[o.id] || []
    });
  });
  for (const k in objGrouped) {
    objGrouped[k].sort((a, b) => (a.position - b.position) || a.code.localeCompare(b.code));
  }

  const goalsGrouped = {};
  (goalsRows || []).forEach(g => {
    goalsGrouped[g.program_id] = goalsGrouped[g.program_id] || [];
    goalsGrouped[g.program_id].push({
      id: g.id, code: g.code, name: g.name, position: g.position, objectives: objGrouped[g.id] || []
    });
  });
  for (const k in goalsGrouped) {
    goalsGrouped[k].sort((a, b) => (a.position - b.position) || a.code.localeCompare(b.code));
  }

  return (programsRows || [])
    .slice()
    .sort((a, b) => (a.position - b.position) || a.code.localeCompare(b.code))
    .map(p => ({
      id: p.id, code: p.code, name: p.name, position: p.position, goals: goalsGrouped[p.id] || []
    }));
}

function getFilteredGoals(goals, user) {
  if (!user) return [];
  if ([ROLES.SYSTEM_ADMIN, ROLES.STRATEGIC_EXEC].includes(user.role)) {
    return goals;
  }
  const wingAmharic = user.wing === "academic" ? "አካ/ጉ/ም/ፕ" :
    user.wing === "admin" ? "አስ/ል/ም/ፕ" :
      user.wing === "research" ? "ም.ቴ.ሽ.ም.ፕ" : null;
  if (!wingAmharic) return [];

  return (goals || []).map(program => {
    const filteredGoals = (program.goals || []).map(goal => {
      const filteredObjs = (goal.objectives || []).map(obj => {
        const filteredKas = (obj.keyActivities || []).map(ka => {
          const filteredKpis = (ka.kpis || []).filter(kp => kp.executingBodies?.includes(wingAmharic));
          return { ...ka, kpis: filteredKpis };
        }).filter(ka => ka.kpis.length > 0);
        return { ...obj, keyActivities: filteredKas };
      }).filter(obj => obj.keyActivities.length > 0);
      return { ...goal, objectives: filteredObjs };
    }).filter(goal => goal.objectives.length > 0);
    return { ...program, goals: filteredGoals };
  }).filter(program => program.goals.length > 0);
}

function buildPlans(planRows, actRows, commentRows) {
  return (planRows || []).map(p => ({
    id: p.id, userId: p.user_id, unitName: p.unit_name, wing: p.wing,
    fiscalYear: p.fiscal_year, quarter: p.quarter,
    programId: p.program_id,
    goalId: p.goal_id,
    objectiveId: p.objective_id,
    keyActivityId: p.key_activity_id,
    annualTarget: Number(p.annual_target || 0),
    status: p.status, submittedAt: p.submitted_at,
    reportStatus: p.report_status || 'draft',
    reportSubmittedAt: p.report_submitted_at,
    activities: (actRows || []).filter(a => a.plan_id === p.id)
      .sort((a, b) => a.position - b.position)
      .map(a => ({ id: a.id, name: a.name, target: Number(a.target || 0), targetM1: Number(a.target_m1 || 0), targetM2: Number(a.target_m2 || 0), targetM3: Number(a.target_m3 || 0), m1: Number(a.m1 || 0), m2: Number(a.m2 || 0), m3: Number(a.m3 || 0), responsible: a.responsible, kpiId: a.kpi_id })),
    comments: (commentRows || []).filter(c => c.plan_id === p.id)
      .map(c => ({ by: c.author_name, text: c.text, at: (c.created_at || "").slice(0, 10) })),
  }));
}

function buildUsers(profileRows, roleRows) {
  const roleMap = new Map();
  (roleRows || []).forEach(r => roleMap.set(r.user_id, r.role));
  return (profileRows || []).map(p => ({
    id: p.id, name: p.name, role: roleMap.get(p.id) || "dept_head",
    wing: p.wing, unit: p.unit, avatar: p.avatar, email: p.email,
  }));
}

export default function App() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(null);

  const [users, setUsers] = useState([]);
  const [goals, setGoals] = useState([]);
  const filteredGoals = getFilteredGoals(goals, user);
  const [plans, setPlans] = useState([]);
  const [orgUnits, setOrgUnits] = useState([]);
  const [fiscalYears, setFiscalYears] = useState([]);

  const [view, setView] = useState("dashboard");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const notify = (msg, type = "success") => setToast({ msg, type });

  // Auth: get current session + subscribe
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function loadAll() {
    const [prog, g, o, ka, kpi, p, a, c, pr, ur, ou, fy] = await Promise.all([
      supabase.from("programs").select("*"),
      supabase.from("goals").select("*"),
      supabase.from("objectives").select("*"),
      supabase.from("key_activities").select("*"),
      supabase.from("kpis").select("*"),
      supabase.from("plans").select("*").order("created_at", { ascending: true }),
      supabase.from("activities").select("*"),
      supabase.from("plan_comments").select("*").order("created_at", { ascending: true }),
      supabase.from("profiles").select("*"),
      supabase.from("user_roles").select("*"),
      supabase.from("org_units").select("*").order("position", { ascending: true }),
      supabase.from("fiscal_years").select("*").order("created_at", { ascending: true }),
    ]);
    setGoals(buildHierarchy(prog.data, g.data, o.data, ka.data, kpi.data));
    setPlans(buildPlans(p.data, a.data, c.data));
    setUsers(buildUsers(pr.data, ur.data));
    setOrgUnits(ou.data || []);
    setFiscalYears(fy.data || []);
  }

  // Initial + post-signin load
  useEffect(() => {
    if (!session) { setUser(null); setUsers([]); setGoals([]); setPlans([]); setOrgUnits([]); setFiscalYears([]); return; }
    loadAll();
  }, [session?.user?.id]);

  // Resolve current user from loaded users
  useEffect(() => {
    if (!session) return;
    const u = users.find(x => x.id === session.user.id);
    if (u) setUser(u);
  }, [session, users]);

  if (!authReady) return null;
  if (!session) return <AuthForm />;
  if (!user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-secondary)", fontSize: 13 }}>
        Loading your profile…
      </div>
    );
  }

  const visible = getVisiblePlans(plans, user, orgUnits);
  const myPlans = plans.filter(p => p.userId === user.id);
  const pendingQ = visible.filter(p => p.status === "submitted" && canReview(user.role, p.wing));
  const pendingReportsQ = visible.filter(p => p.reportStatus === "submitted" && canReview(user.role, p.wing));

  async function patchPlan(id, patch) {
    setPlans(prev => prev.map(p => p.id === id ? { ...p, ...patch } : p));
    const dbPatch = {};
    if ("status" in patch) dbPatch.status = patch.status;
    if ("submittedAt" in patch) dbPatch.submitted_at = patch.submittedAt;
    const { error } = await supabase.from("plans").update(dbPatch).eq("id", id);
    if (error) { notify(error.message, "warning"); await loadAll(); }
  }
  async function submitPlan(id) { await patchPlan(id, { status: "submitted", submittedAt: todayISO() }); notify("Plan submitted for review"); await loadAll(); }
  async function approvePlan(ids) {
    const idArray = Array.isArray(ids) ? ids : [ids];
    try {
      await batchApproveKPIs({ kpiIds: idArray });
      notify(idArray.length > 1 ? "Goal approved successfully" : "Plan approved");
    } catch (e) {
      for (const id of idArray) {
        await patchPlan(id, { status: "approved" });
      }
      notify(idArray.length > 1 ? "Goal approved successfully" : "Plan approved");
    }
    await loadAll();
  }
  async function forwardPlan(ids) {
    const idArray = Array.isArray(ids) ? ids : [ids];
    for (const id of idArray) {
      await patchPlan(id, { status: "reviewed" });
    }
    notify(idArray.length > 1 ? "Plans forwarded to next level" : "Plan forwarded to next level");
    await loadAll();
  }
  async function rejectPlan(ids, comment) {
    const idArray = Array.isArray(ids) ? ids : [ids];
    if (user.role === ROLES.SYSTEM_ADMIN) {
      try {
        for (const id of idArray) {
          await returnSubmittedPlan({ data: { planId: id, comment } });
        }
        notify(idArray.length > 1 ? "Plans returned for revision" : "Plan returned for revision", "warning");
        await loadAll();
        return;
      } catch (e) {
        notify(e.message || "Failed to return plan(s)", "warning");
      }
    }
    for (const id of idArray) {
      setPlans(prev => prev.map(p => p.id === id ? {
        ...p, status: "rejected",
        comments: [...(p.comments || []), { by: user.name, text: comment, at: todayISO() }],
      } : p));
      const { error: e1 } = await supabase.from("plans").update({ status: "rejected" }).eq("id", id);
      const { error: e2 } = await supabase.from("plan_comments").insert({
        plan_id: id, author_id: user.id, author_name: user.name, text: comment,
      });
      if (e1 || e2) { notify((e1 || e2).message, "warning"); }
    }
    notify(idArray.length > 1 ? "Plans returned for revision" : "Plan returned for revision", "warning");
    await loadAll();
  }

  async function resetPlan(ids, comment) {
    const idArray = Array.isArray(ids) ? ids : [ids];
    try {
      for (const id of idArray) {
        await returnSubmittedPlan({ data: { planId: id, comment } });
      }
      notify(idArray.length > 1 ? "Plans reset to draft successfully" : "Plan reset to draft", "warning");
    } catch (e) {
      notify(e.message || "Failed to reset plan(s)", "warning");
    }
    await loadAll();
  }

  async function patchReport(id, patch) {
    setPlans(prev => prev.map(p => p.id === id ? { ...p, ...patch } : p));
    const dbPatch = {};
    if ("reportStatus" in patch) dbPatch.report_status = patch.reportStatus;
    if ("reportSubmittedAt" in patch) dbPatch.report_submitted_at = patch.reportSubmittedAt;
    const { error } = await supabase.from("plans").update(dbPatch).eq("id", id);
    if (error) { notify(error.message, "warning"); await loadAll(); }
  }

  async function approveReport(ids) {
    const idArray = Array.isArray(ids) ? ids : [ids];
    for (const id of idArray) {
      await patchReport(id, { reportStatus: "approved" });
    }
    notify(idArray.length > 1 ? "Reports approved successfully" : "Report approved");
    await loadAll();
  }

  async function rejectReport(id, comment) {
    if (user.role === ROLES.SYSTEM_ADMIN) {
      try {
        await returnSubmittedReport({ data: { planId: id, comment } });
        notify("Report returned for revision", "warning");
        await loadAll();
        return;
      } catch (e) {
        notify(e.message || "Failed to return report", "warning");
      }
    }
    setPlans(prev => prev.map(p => p.id === id ? {
      ...p, reportStatus: "rejected",
      comments: [...(p.comments || []), { by: user.name, text: comment, at: todayISO() }],
    } : p));
    const { error: e1 } = await supabase.from("plans").update({ report_status: "rejected" }).eq("id", id);
    const { error: e2 } = await supabase.from("plan_comments").insert({
      plan_id: id, author_id: user.id, author_name: user.name, text: comment,
    });
    if (e1 || e2) { notify((e1 || e2).message, "warning"); await loadAll(); }
    else notify("Report returned for revision", "warning");
  }

  async function resetReport(ids, comment) {
    const idArray = Array.isArray(ids) ? ids : [ids];
    try {
      for (const id of idArray) {
        await returnSubmittedReport({ data: { planId: id, comment } });
      }
      notify(idArray.length > 1 ? "Reports reset to draft successfully" : "Report reset to draft", "warning");
    } catch (e) {
      notify(e.message || "Failed to reset report(s)", "warning");
    }
    await loadAll();
  }

  async function saveQuarterlyReport(sheetValues, selectedFy, selectedQuarter, targetStatus) {
    try {
      for (const [kpiId, kVal] of Object.entries(sheetValues)) {
        const plan = plans.find(p => p.unitName === user.unit && p.fiscalYear === selectedFy && p.quarter === selectedQuarter && p.activities?.some(a => a.kpiId === kpiId));
        if (!plan) continue;
        const activity = plan.activities.find(a => a.kpiId === kpiId);
        if (!activity) continue;

        const val1 = Number(kVal.m1) || 0;
        const val2 = Number(kVal.m2) || 0;
        const val3 = Number(kVal.m3) || 0;

        const { error } = await supabase
          .from("activities")
          .update({ m1: val1, m2: val2, m3: val3 })
          .eq("id", activity.id);
        if (error) throw error;
      }

      const unitQuarterPlans = plans.filter(p => p.unitName === user.unit && p.fiscalYear === selectedFy && p.quarter === selectedQuarter);
      for (const p of unitQuarterPlans) {
        const dbPatch = { report_status: targetStatus };
        if (targetStatus === "submitted") {
          dbPatch.report_submitted_at = new Date().toISOString();
        }
        await supabase.from("plans").update(dbPatch).eq("id", p.id);
      }

      notify(targetStatus === "submitted" ? "Quarterly report submitted successfully" : "Quarterly report saved as draft");
      await loadAll();
    } catch (e) {
      notify(e.message || "Failed to save quarterly report", "warning");
    }
  }

  async function saveAnnualPlan(sheetValues, selectedFy, targetStatus) {
    const kpiAncestors = {};
    goals.forEach(p => {
      (p.goals || []).forEach(g => {
        (g.objectives || []).forEach(o => {
          (o.keyActivities || []).forEach(ka => {
            (ka.kpis || []).forEach(k => {
              kpiAncestors[k.id] = {
                programId: p.id,
                goalId: g.id,
                objectiveId: o.id,
                keyActivityId: ka.id,
                kpi: k
              };
            });
          });
        });
      });
    });

    const groups = {};
    
    Object.entries(sheetValues).forEach(([kpiId, kVal]) => {
      const ancestor = kpiAncestors[kpiId];
      if (!ancestor) return;
      
      const { keyActivityId, programId, goalId, objectiveId, kpi } = ancestor;
      
      ["q1", "q2", "q3", "q4"].forEach(quarter => {
        const targetM1 = Number(kVal[`${quarter}_m1`]) || 0;
        const targetM2 = Number(kVal[`${quarter}_m2`]) || 0;
        const targetM3 = Number(kVal[`${quarter}_m3`]) || 0;
        const target = targetM1 + targetM2 + targetM3;
        const hasData = target > 0;
        
        if (hasData || kVal.responsible) {
          const groupKey = `${quarter}_${keyActivityId}`;
          if (!groups[groupKey]) {
            groups[groupKey] = {
              quarter,
              keyActivityId,
              programId,
              goalId,
              objectiveId,
              activities: []
            };
          }
          groups[groupKey].activities.push({
            kpiId,
            name: kpi.name,
            target,
            targetM1,
            targetM2,
            targetM3,
            m1: 0,
            m2: 0,
            m3: 0,
            responsible: kVal.responsible || user.unit || ""
          });
        }
      });
    });

    try {
      const { data: existingPlansData, error: getPlansErr } = await supabase
        .from("plans")
        .select("id, quarter, key_activity_id, status")
        .eq("unit_name", user.unit)
        .eq("fiscal_year", selectedFy);
      
      if (getPlansErr) throw getPlansErr;

      const keyActivityIdsInTemplate = new Set(Object.values(kpiAncestors).map(a => a.keyActivityId));
      
      for (const quarter of ["q1", "q2", "q3", "q4"]) {
        for (const kaId of keyActivityIdsInTemplate) {
          const groupKey = `${quarter}_${kaId}`;
          const group = groups[groupKey];
          
          const existingPlan = (existingPlansData || []).find(p => p.quarter === quarter && p.key_activity_id === kaId);
          
          if (existingPlan && !["draft", "rejected"].includes(existingPlan.status)) {
            continue;
          }

          if (!group) {
            if (existingPlan) {
              const { error: delActErr } = await supabase.from("activities").delete().eq("plan_id", existingPlan.id);
              if (delActErr) throw delActErr;
              const { error: delPlanErr } = await supabase.from("plans").delete().eq("id", existingPlan.id);
              if (delPlanErr) throw delPlanErr;
            }
            continue;
          }

          const totalQuarterTarget = group.activities.reduce((s, a) => s + a.target, 0);
          let planId = existingPlan?.id;
          const status = targetStatus;

          if (existingPlan) {
            const { error: derr } = await supabase.from("activities").delete().eq("plan_id", planId);
            if (derr) throw derr;

            if (group.activities.length > 0) {
              const rowsToInsert = group.activities.map((a, i) => ({
                plan_id: planId,
                name: a.name,
                target: a.target,
                target_m1: a.targetM1,
                target_m2: a.targetM2,
                target_m3: a.targetM3,
                m1: a.m1,
                m2: a.m2,
                m3: a.m3,
                responsible: a.responsible,
                position: i,
                kpi_id: a.kpiId
              }));
              const { error: aerr } = await supabase.from("activities").insert(rowsToInsert);
              if (aerr) throw aerr;
            }

            const { error: uerr } = await supabase
              .from("plans")
              .update({
                status,
                annual_target: totalQuarterTarget,
                submitted_at: status === "submitted" ? todayISO() : null
              })
              .eq("id", planId);
            if (uerr) throw uerr;
          } else {
            const { data: inserted, error: ierr } = await supabase
              .from("plans")
              .insert({
                user_id: user.id,
                unit_name: user.unit,
                wing: user.wing,
                fiscal_year: selectedFy,
                quarter,
                program_id: group.programId,
                goal_id: group.goalId,
                objective_id: group.objectiveId,
                key_activity_id: group.keyActivityId,
                annual_target: totalQuarterTarget,
                status: "draft",
                submitted_at: null
              })
              .select("*")
              .single();
            if (ierr) throw ierr;
            planId = inserted.id;

            if (group.activities.length > 0) {
              const rowsToInsert = group.activities.map((a, i) => ({
                plan_id: planId,
                name: a.name,
                target: a.target,
                target_m1: a.targetM1,
                target_m2: a.targetM2,
                target_m3: a.targetM3,
                m1: a.m1,
                m2: a.m2,
                m3: a.m3,
                responsible: a.responsible,
                position: i,
                kpi_id: a.kpiId
              }));
              const { error: aerr } = await supabase.from("activities").insert(rowsToInsert);
              if (aerr) throw aerr;
            }

            if (status !== "draft") {
              const { error: uerr } = await supabase
                .from("plans")
                .update({
                  status,
                  submitted_at: status === "submitted" ? todayISO() : null
                })
                .eq("id", planId);
              if (uerr) throw uerr;
            }
          }
        }
      }

      notify(`Plans saved successfully as ${targetStatus}`);
      await loadAll();
    } catch (err) {
      notify(err.message || "Failed to save plan", "warning");
    }
  }

  async function generateConsolidatedPlan(targetUnitName, selectedFy, quarter) {
    try {
      let childNames = [];
      let requiredStatus = ["approved", "reviewed"];

      if ([ROLES.COLLEGE_DEAN, ROLES.CENTRAL_DEAN, ROLES.RESEARCH_DIRECTOR].includes(user.role)) {
        // College Dean -> Consolidate child departments under their college
        const parentUnit = orgUnits.find(u => u.name === targetUnitName);
        if (!parentUnit) throw new Error("College unit not found");

        const getChildUnitNames = (parentId) => {
          const children = orgUnits.filter(u => u.parent_id === parentId);
          let names = children.map(c => c.name);
          children.forEach(c => {
            names = [...names, ...getChildUnitNames(c.id)];
          });
          return names;
        };
        childNames = getChildUnitNames(parentUnit.id);
        if (childNames.length === 0) {
          throw new Error("No child departments found under this college");
        }
      } else if ([ROLES.ACADEMIC_VP, ROLES.ADMIN_VP, ROLES.RESEARCH_VP].includes(user.role)) {
        // VP -> Consolidate colleges/offices in their wing
        const wingMap = {
          [ROLES.ACADEMIC_VP]: "academic",
          [ROLES.ADMIN_VP]: "admin",
          [ROLES.RESEARCH_VP]: "research"
        };
        const activeWing = wingMap[user.role];
        childNames = orgUnits.filter(u => (!u.parent_id || u.kind === "college" || u.kind === "office") && u.wing === activeWing).map(u => u.name);
        if (childNames.length === 0) {
          throw new Error("No colleges or offices found under this wing");
        }
      } else if (user.role === ROLES.STRATEGIC_EXEC) {
        // Strategic Exec -> Consolidate wing plans
        const vpUsers = users.filter(u => [ROLES.ACADEMIC_VP, ROLES.ADMIN_VP, ROLES.RESEARCH_VP].includes(u.role));
        childNames = vpUsers.map(u => u.unit);
        requiredStatus = ["approved"]; // Strictly requires approved wing plans
        if (childNames.length === 0) {
          throw new Error("No wing plans found to consolidate");
        }
      } else {
        throw new Error("You do not have permission to consolidate plans");
      }

      // Filter child plans that match the required status
      const childPlans = plans.filter(p => 
        childNames.includes(p.unitName) && 
        p.fiscalYear === selectedFy && 
        p.quarter === quarter && 
        requiredStatus.includes(p.status)
      );

      if (childPlans.length === 0) {
        throw new Error("No approved plans found from child units to consolidate.");
      }

      const groups = {};
      childPlans.forEach(plan => {
        const kaId = plan.keyActivityId;
        if (!groups[kaId]) {
          groups[kaId] = {
            programId: plan.programId,
            goalId: plan.goalId,
            objectiveId: plan.objectiveId,
            keyActivityId: kaId,
            activities: []
          };
        }
        
        (plan.activities || []).forEach(act => {
          const existingAct = groups[kaId].activities.find(a => (a.kpiId && a.kpiId === act.kpiId) || (!a.kpiId && !act.kpiId && a.name === act.name));
          if (existingAct) {
            existingAct.target += act.target;
            existingAct.targetM1 += act.targetM1 || 0;
            existingAct.targetM2 += act.targetM2 || 0;
            existingAct.targetM3 += act.targetM3 || 0;
            existingAct.m1 += act.m1;
            existingAct.m2 += act.m2;
            existingAct.m3 += act.m3;
          } else {
            groups[kaId].activities.push({
              kpiId: act.kpiId,
              name: act.name,
              target: act.target,
              targetM1: act.targetM1 || 0,
              targetM2: act.targetM2 || 0,
              targetM3: act.targetM3 || 0,
              m1: act.m1,
              m2: act.m2,
              m3: act.m3,
              responsible: act.responsible || ""
            });
          }
        });
      });

      const { data: existingPlans, error: getPlansErr } = await supabase
        .from("plans")
        .select("id, key_activity_id")
        .eq("unit_name", targetUnitName)
        .eq("fiscal_year", selectedFy)
        .eq("quarter", quarter);

      if (getPlansErr) throw getPlansErr;

      const targetStatus = (user.role === ROLES.STRATEGIC_EXEC) ? "approved" : "submitted";

      for (const [kaId, group] of Object.entries(groups)) {
        const totalQuarterTarget = group.activities.reduce((s, a) => s + a.target, 0);
        const existingPlan = (existingPlans || []).find(p => p.key_activity_id === kaId);
        let planId = existingPlan?.id;

        if (existingPlan) {
          const { error: derr } = await supabase.from("activities").delete().eq("plan_id", planId);
          if (derr) throw derr;

          if (group.activities.length > 0) {
            const rowsToInsert = group.activities.map((a, i) => ({
              plan_id: planId,
              name: a.name,
              target: a.target,
              target_m1: a.targetM1 || 0,
              target_m2: a.targetM2 || 0,
              target_m3: a.targetM3 || 0,
              m1: a.m1,
              m2: a.m2,
              m3: a.m3,
              responsible: a.responsible || targetUnitName,
              position: i,
              kpi_id: a.kpiId
            }));
            const { error: aerr } = await supabase.from("activities").insert(rowsToInsert);
            if (aerr) throw aerr;
          }

          const { error: uerr } = await supabase
            .from("plans")
            .update({
              status: targetStatus,
              annual_target: totalQuarterTarget,
              submitted_at: todayISO()
            })
            .eq("id", planId);
          if (uerr) throw uerr;
        } else {
          const { data: inserted, error: ierr } = await supabase
            .from("plans")
            .insert({
              user_id: user.id,
              unit_name: targetUnitName,
              wing: user.wing,
              fiscal_year: selectedFy,
              quarter,
              program_id: group.programId,
              goal_id: group.goalId,
              objective_id: group.objectiveId,
              key_activity_id: group.keyActivityId,
              annual_target: totalQuarterTarget,
              status: "draft",
              submitted_at: null
            })
            .select("*")
            .single();
          if (ierr) throw ierr;
          planId = inserted.id;

          if (group.activities.length > 0) {
            const rowsToInsert = group.activities.map((a, i) => ({
              plan_id: planId,
              name: a.name,
              target: a.target,
              target_m1: a.targetM1 || 0,
              target_m2: a.targetM2 || 0,
              target_m3: a.targetM3 || 0,
              m1: a.m1,
              m2: a.m2,
              m3: a.m3,
              responsible: a.responsible || targetUnitName,
              position: i,
              kpi_id: a.kpiId
            }));
            const { error: aerr } = await supabase.from("activities").insert(rowsToInsert);
            if (aerr) throw aerr;
          }

          if (targetStatus !== "draft") {
            const { error: uerr } = await supabase
              .from("plans")
              .update({
                status: targetStatus,
                submitted_at: todayISO()
              })
              .eq("id", planId);
            if (uerr) throw uerr;
          }
        }
      }

      notify(`Consolidated plan for ${targetUnitName} generated successfully!`);
      await loadAll();
    } catch (err) {
      notify(err.message || "Failed to generate consolidated plan", "warning");
    }
  }

  async function addPlan(plan) {
    const { data: inserted, error } = await supabase.from("plans").insert({
      user_id: user.id, unit_name: user.unit || "", wing: user.wing,
      fiscal_year: plan.fiscalYear, quarter: plan.quarter,
      program_id: plan.programId || null,
      goal_id: plan.goalId || null,
      objective_id: plan.objectiveId || null,
      key_activity_id: plan.keyActivityId || null,
      annual_target: plan.annualTarget || 0, status: "draft",
    }).select("*").single();
    if (error || !inserted) { notify(error?.message || "Failed to save plan", "warning"); return; }
    if (plan.activities?.length) {
      const rows = plan.activities.map((a, i) => ({
        plan_id: inserted.id, name: a.name, target: a.target,
        m1: a.m1, m2: a.m2, m3: a.m3, responsible: a.responsible, position: i,
        kpi_id: a.kpiId || null,
      }));
      const { error: aerr } = await supabase.from("activities").insert(rows);
      if (aerr) { notify(aerr.message, "warning"); }
    }
    notify("Plan saved as draft");
    await loadAll();
  }

  async function addProgram(name) {
    const code = String(goals.length + 1);
    const { error } = await supabase.from("programs").insert({ code, name, position: goals.length });
    if (error) { notify(error.message, "warning"); return; }
    notify("Program added");
    await loadAll();
  }
  async function updateProgram(id, name) {
    const { error } = await supabase.from("programs").update({ name }).eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Program updated");
    await loadAll();
  }
  async function deleteProgram(id) {
    const { error } = await supabase.from("programs").delete().eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Program deleted");
    await loadAll();
  }

  async function addGoal(programId, name) {
    const p = findProgram(goals, programId);
    if (!p) return;
    const code = `${p.code}.${p.goals.length + 1}`;
    const { error } = await supabase.from("goals").insert({ program_id: programId, code, name, position: p.goals.length });
    if (error) { notify(error.message, "warning"); return; }
    notify("Goal added");
    await loadAll();
  }
  async function updateGoal(id, name) {
    const { error } = await supabase.from("goals").update({ name }).eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Goal updated");
    await loadAll();
  }
  async function deleteGoal(id) {
    const { error } = await supabase.from("goals").delete().eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Goal deleted");
    await loadAll();
  }

  async function addObjective(goalId, name) {
    const g = findGoal(goals, goalId);
    if (!g) return;
    const code = `${g.code}.${g.objectives.length + 1}`;
    const { error } = await supabase.from("objectives").insert({ goal_id: goalId, code, name, position: g.objectives.length });
    if (error) { notify(error.message, "warning"); return; }
    notify("Objective added");
    await loadAll();
  }
  async function updateObjective(id, name) {
    const { error } = await supabase.from("objectives").update({ name }).eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Objective updated");
    await loadAll();
  }
  async function deleteObjective(id) {
    const { error } = await supabase.from("objectives").delete().eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Objective deleted");
    await loadAll();
  }

  async function addKeyActivity(objectiveId, name) {
    const o = findObjective(goals, objectiveId);
    if (!o) return;
    const code = `${o.code}.${o.keyActivities.length + 1}`;
    const { error } = await supabase.from("key_activities").insert({ objective_id: objectiveId, code, name, position: o.keyActivities.length });
    if (error) { notify(error.message, "warning"); return; }
    notify("Key Activity added");
    await loadAll();
  }
  async function updateKeyActivity(id, name) {
    const { error } = await supabase.from("key_activities").update({ name }).eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Key Activity updated");
    await loadAll();
  }
  async function deleteKeyActivity(id) {
    const { error } = await supabase.from("key_activities").delete().eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Key Activity deleted");
    await loadAll();
  }

  async function addKpi(keyActivityId, fields) {
    const ka = findKeyActivity(goals, keyActivityId);
    if (!ka) return;
    const code = `${ka.code}.${ka.kpis.length + 1}`;
    const { error } = await supabase.from("kpis").insert({
      key_activity_id: keyActivityId, code, name: fields.name,
      unit: fields.unit || "Number",
      baseline: Number(fields.baseline) || 0,
      position: ka.kpis.length,
      executing_bodies: fields.executingBodies || []
    });
    if (error) { notify(error.message, "warning"); return; }
    notify("KPI added");
    await loadAll();
  }
  async function updateKpi(id, fields) {
    const { error } = await supabase.from("kpis").update({
      name: fields.name,
      unit: fields.unit || "Number",
      baseline: Number(fields.baseline) || 0,
      executing_bodies: fields.executingBodies || []
    }).eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("KPI updated");
    await loadAll();
  }
  async function deleteKpi(id) {
    const { error } = await supabase.from("kpis").delete().eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("KPI deleted");
    await loadAll();
  }

  async function addFiscalYear(name) {
    const { error } = await supabase.from("fiscal_years").insert({ name, is_active: false });
    if (error) { notify(error.message, "warning"); return; }
    notify("Fiscal Year added");
    await loadAll();
  }
  async function editFiscalYear(id, name) {
    const { error } = await supabase.from("fiscal_years").update({ name }).eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Fiscal Year updated");
    await loadAll();
  }
  async function deleteFiscalYear(id) {
    const { error } = await supabase.from("fiscal_years").delete().eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Fiscal Year deleted");
    await loadAll();
  }
  async function toggleFiscalYearActive(id, active) {
    if (active) {
      await supabase.from("fiscal_years").update({ is_active: false }).neq("id", id);
    }
    const { error } = await supabase.from("fiscal_years").update({ is_active: active }).eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify(active ? "Fiscal Year activated" : "Fiscal Year deactivated");
    await loadAll();
  }

  async function seedAstuTemplate() {
    try {
      for (let i = 0; i < ASTU_TEMPLATE.length; i++) {
        const p = ASTU_TEMPLATE[i];
        const { data: prgData, error: prgErr } = await supabase
          .from("programs")
          .insert({ code: p.code, name: p.name, position: i })
          .select()
          .single();
        if (prgErr) throw prgErr;

        if (p.goals) {
          for (let j = 0; j < p.goals.length; j++) {
            const g = p.goals[j];
            const { data: golData, error: golErr } = await supabase
              .from("goals")
              .insert({ program_id: prgData.id, code: g.code, name: g.name, position: j })
              .select()
              .single();
            if (golErr) throw golErr;

            if (g.objectives) {
              for (let k = 0; k < g.objectives.length; k++) {
                const o = g.objectives[k];
                const { data: objData, error: objErr } = await supabase
                  .from("objectives")
                  .insert({ goal_id: golData.id, code: o.code, name: o.name, position: k })
                  .select()
                  .single();
                if (objErr) throw objErr;

                if (o.keyActivities) {
                  for (let l = 0; l < o.keyActivities.length; l++) {
                    const ka = o.keyActivities[l];
                    const { data: kaData, error: kaErr } = await supabase
                      .from("key_activities")
                      .insert({ objective_id: objData.id, code: ka.code, name: ka.name, position: l })
                      .select()
                      .single();
                    if (kaErr) throw kaErr;

                    if (ka.kpis) {
                      const kpiInserts = ka.kpis.map((kp, kpIdx) => ({
                        key_activity_id: kaData.id,
                        code: kp.code,
                        name: kp.name,
                        unit: kp.unit,
                        baseline: kp.baseline,
                        position: kpIdx
                      }));
                      const { error: kpiErr } = await supabase.from("kpis").insert(kpiInserts);
                      if (kpiErr) throw kpiErr;
                    }
                  }
                }
              }
            }
          }
        }
      }
      notify("ASTU 5-Level Template Seeded Successfully");
      await loadAll();
    } catch (e) {
      notify(e.message || "Failed to seed template", "warning");
    }
  }

  async function addUser(fields) {
    try {
      await createUserByAdmin({ data: fields });
      notify(`User created. Default password: ${fields.password}`);
      await loadAll();
    } catch (e) {
      notify(e?.message || "Failed to create user", "warning");
    }
  }

  async function editUser(fields) {
    try {
      await updateUserByAdmin({ data: fields });
      notify("User updated");
      await loadAll();
    } catch (e) {
      notify(e?.message || "Failed to update user", "warning");
    }
  }

  async function removeUser(id) {
    try {
      await deleteUserByAdmin({ data: { id } });
      notify("User removed");
      await loadAll();
    } catch (e) {
      notify(e?.message || "Failed to remove user", "warning");
    }
  }

  async function addOrgUnit(fields) {
    const { error } = await supabase.from("org_units").insert({
      name: fields.name, code: fields.code || "", kind: fields.kind,
      wing: fields.wing || null, parent_id: fields.parentId || null,
      position: orgUnits.length,
    });
    if (error) { notify(error.message, "warning"); return; }
    notify("Organizational unit added");
    await loadAll();
  }
  async function editOrgUnit(id, fields) {
    const { error } = await supabase.from("org_units").update({
      name: fields.name, code: fields.code || "", kind: fields.kind,
      wing: fields.wing || null, parent_id: fields.parentId || null,
    }).eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Updated");
    await loadAll();
  }
  async function removeOrgUnit(id) {
    const { error } = await supabase.from("org_units").delete().eq("id", id);
    if (error) { notify(error.message, "warning"); return; }
    notify("Removed");
    await loadAll();
  }

  async function signOut() {
    setMenuOpen(false);
    await supabase.auth.signOut();
  }

  const activeFiscalYearName = fiscalYears.find(fy => fy.is_active)?.name || FISCAL_YEAR;

  const navItems = [
    { id: "dashboard", icon: "layout-dashboard", label: "Dashboard" },
    ...(canSubmit(user.role) ? [
      { id: "myplans", icon: "clipboard-list", label: "Annual Plan", badge: myPlans.filter(p => p.status === "rejected").length || 0 },
      { id: "myreports", icon: "file-text", label: "Quarterly Report", badge: myPlans.filter(p => p.reportStatus === "rejected").length || 0 }
    ] : []),
    ...(!canSubmit(user.role) ? [
      { id: "review", icon: "eye", label: "Review Plans", badge: pendingQ.length },
      { id: "review_reports", icon: "file-check", label: "Review Reports", badge: pendingReportsQ.length }
    ] : []),
    { id: "reports", icon: "chart-bar", label: "Consolidated Reports" },
    ...([ROLES.SYSTEM_ADMIN, ROLES.STRATEGIC_EXEC].includes(user.role) ? [
      { id: "goals", icon: "target", label: "Goals & objectives" },
    ] : []),
    ...(user.role === ROLES.SYSTEM_ADMIN ? [
      { id: "organization", icon: "sitemap", label: "Organization" },
      { id: "users", icon: "users", label: "Users" },
      { id: "fiscalyears", icon: "calendar", label: "Fiscal Years" },
    ] : []),
  ];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        fontFamily: "'Inter', sans-serif",
        background: "#F4F7FB",
        color: "#111827"
      }}
    >
      <aside
        style={{
          width: sidebarOpen ? 270 : 0,
          minWidth: sidebarOpen ? 270 : 0,
          overflow: "hidden",
          transition: "all 0.3s ease",
          background:
            "linear-gradient(180deg,#071524 0%,#0B172A 40%,#132238 100%)",
          color: "#ffffff",
          borderRight: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "4px 0 25px rgba(0,0,0,.15)",
        }}
      >
        <div style={{
          padding: "24px 20px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          borderBottom: "1px solid rgba(255,255,255,.08)"
        }}>
          <img src={astuLogo} alt="ASTU Logo" style={{ width: 42, height: 42, objectFit: "contain", borderRadius: 4, flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 500, lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Activity Plan</div>
            <div style={{ fontSize: 10, color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>{"Adama Science and Technology University"}</div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: "10px 8px", overflowY: "auto" }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setView(item.id)} style={{
              display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "8px 10px",
              background: view === item.id ? "rgba(255,255,255,0.12)" : "transparent",
              color: view === item.id ? "#FFFFFF" : "#CBD5E1",
              border: "none", cursor: "pointer", borderRadius: "var(--border-radius-md)", marginBottom: 2,
              fontSize: 13, fontWeight: view === item.id ? 500 : 400, textAlign: "left"
            }}>
              <i className={`ti ti-${item.icon}`} style={{ fontSize: 16, flexShrink: 0 }} aria-hidden />
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge > 0 && <span style={{ fontSize: 10, background: "#E24B4A", color: "#fff", padding: "1px 6px", borderRadius: 99, fontWeight: 500 }}>{item.badge}</span>}
            </button>
          ))}
        </nav>

        <Divider />
        <div style={{ padding: "12px 10px", position: "relative" }}>
          <button onClick={() => setMenuOpen(v => !v)} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", background: "none", border: "none", cursor: "pointer", padding: "6px 4px", borderRadius: "var(--border-radius-md)" }}>
            <Av initials={user.avatar} size={30} wing={user.wing} />
            <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
              <div style={{ fontSize: 12, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
              <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{ROLE_LABELS[user.role]}</div>
            </div>
            <i className="ti ti-dots" style={{ fontSize: 14, color: "var(--color-text-secondary)", flexShrink: 0 }} aria-hidden />
          </button>
          {menuOpen && (
            <div style={{ position: "absolute", bottom: 54, left: 10, right: 10, background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", boxShadow: "0 4px 14px rgba(0,0,0,0.08)", padding: 6, zIndex: 100 }}>
              <button onClick={signOut} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "7px 8px", background: "none", border: "none", cursor: "pointer", borderRadius: "var(--border-radius-md)", fontSize: 12, textAlign: "left", color: "var(--color-text-primary)" }}>
                <i className="ti ti-logout" style={{ fontSize: 14 }} aria-hidden /> Sign out
              </button>
            </div>
          )}
        </div>
      </aside>

      <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <div
          style={{ height: 70, background: "#ffffff", borderBottom: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,.04)", display: "flex", alignItems: "center", padding: "0 20px", gap: 12, flexShrink: 0 }}>
          <button onClick={() => setSidebarOpen(v => !v)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", padding: 4, borderRadius: "var(--border-radius-md)", display: "flex" }}>
            <i className="ti ti-menu-2" style={{ fontSize: 18 }} aria-hidden />
          </button>
          <div style={{ fontSize: 14, fontWeight: 500, flex: 1 }}>{navItems.find(n => n.id === view)?.label || ""}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {user.wing && <WingPill wing={user.wing} />}
            <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{user.unit}</span>
          </div>
        </div>

        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: ["myplans", "myreports", "review", "review_reports", "reports"].includes(view) ? "12px 16px" : "24px 24px"
        }}>
          {view === "dashboard" && <DashboardView plans={plans} visible={visible} goals={goals} user={user} pendingQ={pendingQ} pendingReportsQ={pendingReportsQ} setView={setView} />}
          {view === "myplans" && (
            <AnnualPlanSheet
              goals={filteredGoals}
              plans={plans}
              user={user}
              fiscalYears={fiscalYears}
              onSave={saveAnnualPlan}
            />
          )}
          {view === "myreports" && (
            <QuarterlyReportSheet
              goals={filteredGoals}
              plans={plans}
              user={user}
              fiscalYears={fiscalYears}
              onSave={saveQuarterlyReport}
            />
          )}
          {view === "review" && (
            <ReviewView
              type="plans"
              plans={plans}
              goals={goals}
              user={user}
              users={users}
              fiscalYears={fiscalYears}
              orgUnits={orgUnits}
              onGenerateCollegePlan={generateConsolidatedPlan}
              onApprove={approvePlan}
              onReject={rejectPlan}
              onForward={forwardPlan}
              onReset={resetPlan}
              onSelect={p => setModal({ type: "planDetail", plan: p })}
            />
          )}
          {view === "review_reports" && (
            <ReviewView
              type="reports"
              plans={plans}
              goals={goals}
              user={user}
              users={users}
              fiscalYears={fiscalYears}
              orgUnits={orgUnits}
              onApprove={approveReport}
              onReject={rejectReport}
              onReset={resetReport}
              onSelect={p => setModal({ type: "planDetail", plan: p })}
            />
          )}
          {view === "reports" && <ReportsView plans={visible} goals={goals} user={user} fiscalYears={fiscalYears} orgUnits={orgUnits} />}
          {view === "goals" && [ROLES.SYSTEM_ADMIN, ROLES.STRATEGIC_EXEC].includes(user.role) && (
            <GoalsView
              goals={goals}
              user={user}
              activeFiscalYearName={activeFiscalYearName}
              onAddProgram={addProgram}
              onUpdateProgram={updateProgram}
              onDeleteProgram={deleteProgram}
              onAddGoal={addGoal}
              onUpdateGoal={updateGoal}
              onDeleteGoal={deleteGoal}
              onAddObjective={addObjective}
              onUpdateObjective={updateObjective}
              onDeleteObjective={deleteObjective}
              onAddKeyActivity={addKeyActivity}
              onUpdateKeyActivity={updateKeyActivity}
              onDeleteKeyActivity={deleteKeyActivity}
              onAddKpi={addKpi}
              onUpdateKpi={updateKpi}
              onDeleteKpi={deleteKpi}
              onSeedTemplate={seedAstuTemplate}
            />
          )}
          {view === "organization" && user.role === ROLES.SYSTEM_ADMIN && <OrgView orgUnits={orgUnits} onAdd={addOrgUnit} onEdit={editOrgUnit} onRemove={removeOrgUnit} />}
          {view === "users" && user.role === ROLES.SYSTEM_ADMIN && <UsersView users={users} orgUnits={orgUnits} currentUserId={user.id} onAddUser={addUser} onEditUser={editUser} onRemoveUser={removeUser} />}
          {view === "fiscalyears" && user.role === ROLES.SYSTEM_ADMIN && (
            <FiscalYearsView
              fiscalYears={fiscalYears}
              onAdd={addFiscalYear}
              onEdit={editFiscalYear}
              onDelete={deleteFiscalYear}
              onToggleActive={toggleFiscalYearActive}
            />
          )}
        </div>
      </main>

      {modal?.type === "planDetail" && (
        <PlanDetailModal plan={plans.find(p => p.id === modal.plan.id) || modal.plan} goals={goals} user={user} onClose={() => setModal(null)}
          onSubmit={id => { submitPlan(id); setModal(null); }}
          onApprove={id => { approvePlan(id); setModal(null); }}
          onForward={id => { forwardPlan(id); setModal(null); }}
          onReject={(id, c) => { rejectPlan(id, c); setModal(null); }}
          onReset={(id, c) => { resetPlan(id, c); setModal(null); }} />
      )}
      {modal?.type === "newPlan" && (
        <PlanFormModal user={user} goals={filteredGoals} fiscalYears={fiscalYears} onClose={() => setModal(null)} onSave={p => { addPlan(p); setModal(null); }} />
      )}
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}
    </div>
  );
}


/* ─── Dashboard ─── */
function DashboardView({ plans, visible, goals, user, pendingQ, pendingReportsQ = [], setView }) {
  const byStatus = visible.reduce((a, p) => { a[p.status] = (a[p.status] || 0) + 1; return a; }, {});
  const byWing = ["academic", "admin", "research"]
    .filter(w => !user.wing || user.wing === w)
    .map(w => ({ wing: w, count: visible.filter(p => p.wing === w).length }));
  const totalActs = visible.reduce((s, p) => s + (p.activities?.length || 0), 0);
  const approved = byStatus.approved || 0;
  const total = visible.length || 1;

  return (
    <div style={{ maxWidth: 1200, width: "100%" }}>
      {/* Welcome strip */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{
          fontSize: "28px",
          fontWeight: 700,
          marginBottom: "8px"
        }}>
          Welcome back,
          {user.name.split(" ")[0]}
        </h2>
        <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: 13 }}>{user.unit} · {ROLE_LABELS[user.role]} · Fiscal year {FISCAL_YEAR}</p>
      </div>

      {/* Stat row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 10, marginBottom: 20 }}>
        {[
          { label: "Total plans", value: visible.length, icon: "clipboard-list" },
          { label: "Pending review", value: pendingQ.length, icon: "clock", color: "#854F0B", bg: "#FAEEDA" },
          { label: "Approved", value: approved, icon: "circle-check", color: "#27500A", bg: "#EAF3DE" },
          { label: "Total activities", value: totalActs, icon: "list-check" },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg || "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "14px 14px 12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
              <i className={`ti ti-${s.icon}`} style={{ fontSize: 14, color: s.color || "var(--color-text-secondary)" }} aria-hidden />
              <span style={{ fontSize: 11, color: s.color || "var(--color-text-secondary)" }}>{s.label}</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 500, color: s.color || "var(--color-text-primary)", lineHeight: 1 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: !user.wing ? "1fr 1fr" : "1fr", gap: 16, marginBottom: 16 }}>
        {/* Status pipeline */}
        <Card>
          <SectionLabel>Plan status pipeline</SectionLabel>
          {Object.entries(STATUS).map(([k, s]) => {
            const n = byStatus[k] || 0;
            const pct = Math.round((n / total) * 100);
            return (
              <div key={k} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
                    <span style={{ fontSize: 12 }}>{s.label}</span>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 500 }}>{n}</span>
                </div>
                <ProgressBar value={n} max={total} color={s.dot} height={3} />
              </div>
            );
          })}
        </Card>

        {/* Wing breakdown */}
        {!user.wing && (
          <Card>
            <SectionLabel>Plans by wing</SectionLabel>
            {byWing.map(({ wing, count }) => {
              const w = WINGS[wing];
              const pct = count;
              return (
                <div key={wing} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: w.text }}>{w.full}</span>
                    <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{count} plans</span>
                  </div>
                  <ProgressBar value={count} max={visible.length || 1} color={w.hex} height={5} />
                  <div style={{ display: "flex", gap: 6, marginTop: 5 }}>
                    {[["submitted", "Submitted"], ["approved", "Approved"], ["rejected", "Needs revision"]].map(([st, lb]) => {
                      const n2 = visible.filter(p => p.wing === wing && p.status === st).length;
                      if (!n2) return null;
                      const s2 = STATUS[st];
                      return <span key={st} style={{ fontSize: 10, padding: "2px 6px", borderRadius: 99, background: s2.bg, color: s2.text }}>{n2} {lb.toLowerCase()}</span>;
                    })}
                  </div>
                </div>
              );
            })}
          </Card>
        )}
      </div>

      {/* Approval flow */}
      <Card style={{ marginBottom: 16 }}>
        <SectionLabel>Approval workflow{!user.wing ? "s" : ""}</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: !user.wing ? "1fr 1fr 1fr" : "1fr", gap: 12 }}>
          {[
            { wing: "academic", steps: ["Department", "College Dean", "Academic VP", "Strategic Exec"] },
            { wing: "admin", steps: ["Admin Unit", "Central Dean", "Admin VP", "Strategic Exec"] },
            { wing: "research", steps: ["Research Unit", "Director", "Research VP", "Strategic Exec"] },
          ].filter(x => !user.wing || user.wing === x.wing).map(({ wing, steps }) => {
            const w = WINGS[wing];
            return (
              <div key={wing} style={{ background: w.bg + "44", borderRadius: "var(--border-radius-md)", padding: "10px 12px", border: `0.5px solid ${w.text}22` }}>
                <div style={{ fontSize: 11, fontWeight: 500, color: w.text, marginBottom: 8 }}>{w.full}</div>
                {steps.map((s, i) => (
                  <div key={s} style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: i < steps.length - 1 ? 2 : 0 }}>
                    <div style={{ width: 20, height: 20, borderRadius: "50%", background: i === steps.length - 1 ? "#EEEDFE" : w.bg, border: `0.5px solid ${w.text}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 500, color: i === steps.length - 1 ? "#3C3489" : w.text, flexShrink: 0 }}>{i + 1}</div>
                    <span style={{ fontSize: 11, color: i === steps.length - 1 ? "var(--color-text-primary)" : "var(--color-text-secondary)" }}>{s}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Quarterly periods */}
      <Card>
        <SectionLabel>Quarterly reporting periods</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
          {QUARTERS.map(q => (
            <div key={q.id} style={{ textAlign: "center", padding: "10px 8px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)" }}>
              <div style={{ fontSize: 18, fontWeight: 500, color: "#185FA5" }}>{q.short}</div>
              <div style={{ fontSize: 11, color: "var(--color-text-secondary)", margin: "2px 0 4px" }}>{q.period}</div>
              <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{q.months.join(" · ")}</div>
            </div>
          ))}
        </div>
      </Card>

      {pendingQ.length > 0 && (
        <div style={{ marginTop: 14, padding: "12px 16px", background: "#FAEEDA", borderRadius: "var(--border-radius-lg)", display: "flex", alignItems: "center", justifyContent: "space-between", border: "0.5px solid #EF9F2744" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <i className="ti ti-alert-circle" style={{ color: "#854F0B", fontSize: 18 }} aria-hidden />
            <span style={{ fontSize: 13, color: "#633806", fontWeight: 500 }}>{pendingQ.length} plan{pendingQ.length > 1 ? "s" : ""} awaiting your review</span>
          </div>
          <button onClick={() => setView("review")} style={{ fontSize: 12, padding: "6px 12px", border: "0.5px solid #854F0B44", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#633806", fontWeight: 500 }}>Review now →</button>
        </div>
      )}

      {pendingReportsQ.length > 0 && (
        <div style={{ marginTop: 14, padding: "12px 16px", background: "#F3E8FF", borderRadius: "var(--border-radius-lg)", display: "flex", alignItems: "center", justifyContent: "space-between", border: "0.5px solid #C084FC44" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <i className="ti ti-alert-circle" style={{ color: "#6B21A8", fontSize: 18 }} aria-hidden />
            <span style={{ fontSize: 13, color: "#581C87", fontWeight: 500 }}>{pendingReportsQ.length} report{pendingReportsQ.length > 1 ? "s" : ""} awaiting your review</span>
          </div>
          <button onClick={() => setView("review_reports")} style={{ fontSize: 12, padding: "6px 12px", border: "0.5px solid #6B21A844", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#581C87", fontWeight: 500 }}>Review now →</button>
        </div>
      )}
    </div>
  );
}

/* ─── Plans list ─── */
function PlansView({ plans, goals, user, onSubmit, onSelect }) {
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? plans : plans.filter(p => p.status === filter);
  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["all", "draft", "submitted", "reviewed", "approved", "rejected"].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ fontSize: 11, padding: "5px 12px", borderRadius: 99, border: "0.5px solid var(--color-border-secondary)", background: filter === s ? "var(--color-background-secondary)" : "none", cursor: "pointer", fontWeight: filter === s ? 500 : 400, color: filter === s ? "var(--color-text-primary)" : "var(--color-text-secondary)" }}>
            {s === "all" ? "All plans" : (STATUS[s]?.label || s)} <span style={{ opacity: 0.6 }}>({s === "all" ? plans.length : plans.filter(p => p.status === s).length})</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card style={{ textAlign: "center", padding: "3rem" }}>
          <i className="ti ti-clipboard" style={{ fontSize: 36, color: "var(--color-text-secondary)", display: "block", marginBottom: 12 }} aria-hidden />
          <div style={{ color: "var(--color-text-secondary)", fontSize: 14 }}>No plans in this status.</div>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map(p => <PlanCard key={p.id} plan={p} goals={goals} user={user} onSubmit={onSubmit} onSelect={onSelect} />)}
        </div>
      )}
    </div>
  );
}

function PlanCard({ plan, goals, user, onSubmit, onSelect }) {
  const goal = findGoal(goals, plan.goalId);
  const obj = findObjective(goals, plan.objectiveId);
  const q = QUARTERS.find(q => q.id === plan.quarter);
  const totalTarget = plan.activities?.reduce((s, a) => s + a.target, 0) || 0;
  const totalDone = plan.activities?.reduce((s, a) => s + (a.m1 + a.m2 + a.m3), 0) || 0;
  const pct = totalTarget > 0 ? Math.min(100, Math.round((totalDone / totalTarget) * 100)) : 0;

  return (
    <Card style={{ cursor: "pointer", transition: "border-color 0.15s" }} onClick={() => onSelect(plan)}>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <PlanProgressRing activities={plan.activities || []} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5, flexWrap: "wrap" }}>
            <WingPill wing={plan.wing} />
            <span style={{ fontSize: 11, color: "var(--color-text-secondary)", background: "var(--color-background-secondary)", padding: "2px 8px", borderRadius: 99 }}>{q?.short} · {q?.period}</span>
            <StatusPill status={plan.status} />
            {plan.comments?.length > 0 && <span style={{ fontSize: 10, color: "#791F1F", background: "#FCEBEB", padding: "2px 7px", borderRadius: 99 }}>{plan.comments.length} note{plan.comments.length > 1 ? "s" : ""}</span>}
          </div>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>{plan.unitName}</div>
          <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 1 }}>Goal {goal?.code}: {goal?.name}</div>
          {obj && <div style={{ fontSize: 11, color: "var(--color-text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>→ {obj.code}: {obj.name}</div>}
          <div style={{ marginTop: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 3 }}>
              <span>{plan.activities?.length || 0} activities · target: {totalTarget}, achieved: {totalDone}</span>
              <span style={{ fontWeight: 500 }}>{pct}%</span>
            </div>
            <ProgressBar value={totalDone} max={totalTarget || 1} color={plan.wing ? WINGS[plan.wing]?.hex : "#185FA5"} height={3} />
          </div>
        </div>
        {plan.status === "draft" && plan.userId === user.id && (
          <button onClick={e => { e.stopPropagation(); onSubmit(plan.id); }} style={{ fontSize: 11, padding: "6px 12px", border: "0.5px solid #185FA5", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#185FA5", fontWeight: 500, whiteSpace: "nowrap", flexShrink: 0 }}>
            Submit →
          </button>
        )}
      </div>
    </Card>
  );
}

/* ─── Review queue ─── */
function ReviewView({ type = "plans", plans, goals, user, users, fiscalYears, orgUnits, onApprove, onReject, onForward, onGenerateCollegePlan, onReset }) {
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectNote, setRejectNote] = useState("");
  const [activeTab, setActiveTab] = useState("table");

  const activeFy = fiscalYears?.find(fy => fy.is_active)?.name || fiscalYears?.[0]?.name || "2019 E.C.";
  const [selectedFy, setSelectedFy] = useState(activeFy);
  const [selectedQuarter, setSelectedQuarter] = useState("q1");

  const reviewableUnits = useMemo(() => {
    if (!user) return [];
    
    if ([ROLES.SYSTEM_ADMIN, ROLES.STRATEGIC_EXEC].includes(user.role)) {
      return orgUnits;
    }

    if ([ROLES.ACADEMIC_VP, ROLES.ADMIN_VP, ROLES.RESEARCH_VP].includes(user.role)) {
      // VPs review colleges / main offices in their wing
      const wingMap = {
        [ROLES.ACADEMIC_VP]: "academic",
        [ROLES.ADMIN_VP]: "admin",
        [ROLES.RESEARCH_VP]: "research"
      };
      const activeWing = wingMap[user.role];
      return orgUnits.filter(u => (!u.parent_id || u.kind === "college" || u.kind === "office") && u.wing === activeWing);
    }

    if ([ROLES.COLLEGE_DEAN, ROLES.CENTRAL_DEAN, ROLES.RESEARCH_DIRECTOR].includes(user.role)) {
      // Deans review child departments under their college
      const parent = orgUnits.find(u => u.name === user.unit);
      if (!parent) return [];
      return orgUnits.filter(u => u.parent_id === parent.id);
    }

    return [];
  }, [user, orgUnits]);

  const [selectedUnitName, setSelectedUnitName] = useState("");

  useEffect(() => {
    if (reviewableUnits.length > 0) {
      setSelectedUnitName(reviewableUnits[0].name);
    }
  }, [reviewableUnits]);

  // Roles & Consolidation Logic
  const isDean = [ROLES.COLLEGE_DEAN, ROLES.CENTRAL_DEAN, ROLES.RESEARCH_DIRECTOR].includes(user.role);
  const isVP = [ROLES.ACADEMIC_VP, ROLES.ADMIN_VP, ROLES.RESEARCH_VP].includes(user.role);
  const isStrategic = user.role === ROLES.STRATEGIC_EXEC;
  const isSystemAdmin = user.role === ROLES.SYSTEM_ADMIN;
  const isConsolidator = isDean || isVP || isStrategic;
  const showChecklistTab = isConsolidator || isSystemAdmin;
  
  const subUnitStatuses = useMemo(() => {
    if (!isConsolidator && !isSystemAdmin) return [];
    
    let targets = [];
    if (isSystemAdmin) {
      targets = reviewableUnits;
    } else if (isDean) {
      targets = reviewableUnits;
    } else if (isVP) {
      targets = reviewableUnits;
    } else if (isStrategic) {
      const vpUsers = users.filter(u => [ROLES.ACADEMIC_VP, ROLES.ADMIN_VP, ROLES.RESEARCH_VP].includes(u.role));
      targets = vpUsers.map(vp => ({ id: vp.id, name: vp.unit }));
    }

    return targets.map(unit => {
      const unitPlans = plans.filter(p => 
        p.unitName === unit.name && 
        p.fiscalYear === selectedFy && 
        (type === "reports" ? p.quarter === selectedQuarter : true) &&
        (type !== "reports" || (p.activities || []).some(a => a.target > 0))
      );
      const allYearPlans = plans.filter(p => 
        p.unitName === unit.name && 
        p.fiscalYear === selectedFy && 
        (type !== "reports" || (p.activities || []).some(a => a.target > 0))
      );
      const hasResettable = allYearPlans.some(p => {
        const s = type === "reports" ? p.reportStatus : p.status;
        return s && s !== "draft";
      });
      let overallStatus = "no_plan";
      if (unitPlans.length > 0) {
        const statuses = unitPlans.map(p => type === "reports" ? p.reportStatus : p.status);
        if (statuses.includes("rejected")) overallStatus = "rejected";
        else if (statuses.includes("draft")) overallStatus = "draft";
        else if (statuses.includes("submitted")) overallStatus = "submitted";
        else if (statuses.includes("reviewed")) overallStatus = "reviewed";
        else if (statuses.includes("approved")) overallStatus = "approved";
      }
      return { 
        unitName: unit.name, 
        status: overallStatus, 
        plansCount: unitPlans.length,
        planIds: unitPlans.map(p => p.id),
        allYearPlanIds: allYearPlans.map(p => p.id),
        hasResettable
      };
    });
  }, [isConsolidator, isSystemAdmin, isDean, isVP, isStrategic, reviewableUnits, plans, selectedFy, selectedQuarter, users, type]);

  // Check if own consolidated plan has been generated/submitted/approved
  const myConsolidatedStatus = useMemo(() => {
    if (!user.unit) return "no_plan";
    const myPlans = plans.filter(p => 
      p.unitName === user.unit && 
      p.fiscalYear === selectedFy && 
      (type === "reports" ? p.quarter === selectedQuarter : true) &&
      (type !== "reports" || (p.activities || []).some(a => a.target > 0))
    );
    if (myPlans.length === 0) return "not_generated";
    const statuses = myPlans.map(p => type === "reports" ? p.reportStatus : p.status);
    if (statuses.includes("rejected")) return "rejected";
    if (statuses.includes("draft")) return "draft";
    if (statuses.includes("submitted")) return "submitted";
    if (statuses.includes("reviewed")) return "reviewed";
    return "approved";
  }, [user.unit, plans, selectedFy, selectedQuarter, type]);

  const allApproved = subUnitStatuses.length > 0 && subUnitStatuses.every(u => {
    if (isStrategic) return u.status === "approved";
    return u.status === "approved" || u.status === "reviewed";
  });

  const buttonDisabled = !allApproved || ["submitted", "approved"].includes(myConsolidatedStatus);

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
      {/* Top selectors */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label style={{ fontSize: 11, fontWeight: 500, color: "var(--color-text-secondary)" }}>Select Unit to Review</label>
          <select value={selectedUnitName} onChange={e => setSelectedUnitName(e.target.value)} style={{ fontSize: 12, padding: "6px 10px", borderRadius: 4, border: "0.5px solid var(--color-border-secondary)" }}>
            {reviewableUnits.map(u => <option key={u.id} value={u.name}>{u.name}</option>)}
            {reviewableUnits.length === 0 && <option value="">No reviewable units</option>}
          </select>
        </div>

        {type === "reports" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 11, fontWeight: 500, color: "var(--color-text-secondary)" }}>Select Quarter</label>
            <select value={selectedQuarter} onChange={e => setSelectedQuarter(e.target.value)} style={{ fontSize: 12, padding: "6px 10px", borderRadius: 4, border: "0.5px solid var(--color-border-secondary)" }}>
              {QUARTERS.map(q => <option key={q.id} value={q.id}>{q.label}</option>)}
            </select>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label style={{ fontSize: 11, fontWeight: 500, color: "var(--color-text-secondary)" }}>Select Fiscal Year</label>
          <select value={selectedFy} onChange={e => setSelectedFy(e.target.value)} style={{ fontSize: 12, padding: "6px 10px", borderRadius: 4, border: "0.5px solid var(--color-border-secondary)" }}>
            {(fiscalYears || []).map(fy => <option key={fy.id} value={fy.name}>{fy.name}</option>)}
          </select>
        </div>
      </div>


      {/* Tabs */}
      <div style={{ display: "flex", gap: 16, borderBottom: "0.5px solid var(--color-border-tertiary)", marginBottom: 20 }}>
        <button onClick={() => setActiveTab("table")} style={{
          padding: "8px 12px", background: "none", border: "none", borderBottom: activeTab === "table" ? "2px solid #185FA5" : "none",
          fontWeight: activeTab === "table" ? 600 : 400, color: activeTab === "table" ? "#185FA5" : "var(--color-text-secondary)", cursor: "pointer", fontSize: 13
        }}>Table Review</button>
        
        {showChecklistTab && (
          <button onClick={() => setActiveTab("consolidation")} style={{
            padding: "8px 12px", background: "none", border: "none", borderBottom: activeTab === "consolidation" ? "2px solid #185FA5" : "none",
            fontWeight: activeTab === "consolidation" ? 600 : 400, color: activeTab === "consolidation" ? "#185FA5" : "var(--color-text-secondary)", cursor: "pointer", fontSize: 13
          }}>
            {type === "reports" 
              ? (isSystemAdmin ? "Unit Reports Status Checklist" : "Subordinate Checklist")
              : (isSystemAdmin ? "Unit Plans Status Checklist" : (isStrategic ? "University Consolidation" : (isVP ? "Wing Consolidation" : "College Consolidation")))}
          </button>
        )}
      </div>

      {activeTab === "table" && (
        <div style={{ width: "100%" }}>
          {selectedUnitName ? (
            type === "reports" ? (
              <QuarterlyReportSheet
                goals={goals}
                plans={plans}
                user={user}
                fiscalYears={fiscalYears}
                isReadOnly={true}
                isReviewMode={true}
                reviewUnit={selectedUnitName}
                reviewQuarter={selectedQuarter}
                onApprove={onApprove}
                onReject={id => { setRejectTarget(id); setRejectNote(""); }}
                onReset={onReset}
              />
            ) : (
              <AnnualPlanSheet
                goals={goals}
                plans={plans}
                user={user}
                fiscalYears={fiscalYears}
                isReadOnly={true}
                isReviewMode={true}
                reviewUnit={selectedUnitName}
                reviewQuarter={selectedQuarter}
                onApprove={onApprove}
                onReject={id => { setRejectTarget(id); setRejectNote(""); }}
                onForward={onForward}
                onReset={onReset}
              />
            )
          ) : (
            <Card style={{ textAlign: "center", padding: "3rem" }}>
              <div style={{ color: "var(--color-text-secondary)", fontSize: 14 }}>No unit selected for review.</div>
            </Card>
          )}
        </div>
      )}

      {activeTab === "consolidation" && showChecklistTab && (
        <div style={{ maxWidth: 700 }}>
          {type !== "reports" && isConsolidator && (
            <Card style={{ marginBottom: 16 }}>
              <SectionLabel>
                {isStrategic ? "University Plan Consolidation" : (isVP ? "Wing Plan Consolidation" : "College Plan Consolidation")}
              </SectionLabel>
              <div style={{ display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "space-between", padding: "10px 4px" }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>Consolidating Unit: {user.unit}</div>
                  <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 2 }}>
                    Fiscal Year: {selectedFy} · Quarter: {QUARTERS.find(q => q.id === selectedQuarter)?.label}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)" }}>Submission Status:</span>
                  {myConsolidatedStatus === "not_generated" ? (
                    <span style={{ fontSize: 11, background: "var(--color-background-secondary)", color: "var(--color-text-secondary)", padding: "3px 8px", borderRadius: 99, fontWeight: 500 }}>Not Consolidated</span>
                  ) : (
                    <StatusPill status={myConsolidatedStatus} />
                  )}
                </div>
              </div>
              
              <Divider style={{ margin: "14px 0" }} />
              
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  onClick={() => onGenerateCollegePlan(user.unit, selectedFy, selectedQuarter)}
                  disabled={buttonDisabled}
                  style={{
                    padding: "8px 16px",
                    fontSize: 12,
                    fontWeight: 500,
                    background: buttonDisabled ? "var(--color-background-secondary)" : "#185FA5",
                    color: buttonDisabled ? "var(--color-text-secondary)" : "#fff",
                    border: "none",
                    borderRadius: "var(--border-radius-md)",
                    cursor: buttonDisabled ? "not-allowed" : "pointer"
                  }}
                >
                  {!allApproved 
                    ? "Generate Consolidated Plan (waiting for all child units to be approved)" 
                    : (isStrategic 
                        ? "Generate University Plan" 
                        : (isVP 
                            ? "Generate & Submit Wing Plan" 
                            : "Generate & Submit College Plan"))}
                </button>
              </div>
            </Card>
          )}

          <Card>
            <SectionLabel>
              {type === "reports" 
                ? (isSystemAdmin ? "Unit Report Checklist" : (isStrategic ? "Wings Report Checklist" : (isVP ? "Colleges/Offices Report Checklist" : "Child Departments Report Checklist")))
                : (isSystemAdmin ? "Unit Plan Checklist" : (isStrategic ? "Wings Plan Checklist" : (isVP ? "Colleges/Offices Plan Checklist" : "Child Departments Plan Checklist")))}
            </SectionLabel>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ background: "var(--color-background-secondary)" }}>
                    <th style={{ textAlign: "left", padding: "8px 10px", color: "var(--color-text-secondary)", fontWeight: 500 }}>Unit Name</th>
                    <th style={{ textAlign: "center", padding: "8px 10px", color: "var(--color-text-secondary)", fontWeight: 500, width: 100 }}>{type === "reports" ? "Reports Loaded" : "Plans Loaded"}</th>
                    <th style={{ textAlign: "left", padding: "8px 10px", color: "var(--color-text-secondary)", fontWeight: 500, width: 140 }}>Review Status</th>
                    {isSystemAdmin && <th style={{ textAlign: "center", padding: "8px 10px", color: "var(--color-text-secondary)", fontWeight: 500, width: 120 }}>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {subUnitStatuses.map(item => (
                    <tr key={item.unitName} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                      <td style={{ padding: "8px 10px", fontWeight: 500 }}>{item.unitName}</td>
                      <td style={{ padding: "8px 10px", textAlign: "center", color: "var(--color-text-secondary)" }}>{item.plansCount}</td>
                      <td style={{ padding: "8px 10px" }}>
                        {item.status === "no_plan" ? (
                          <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{type === "reports" ? "— No reports —" : "— No plans —"}</span>
                        ) : (
                          <StatusPill status={item.status} />
                        )}
                      </td>
                      {isSystemAdmin && (
                        <td style={{ padding: "8px 10px", textAlign: "center" }}>
                          {item.hasResettable && (
                            <button
                              onClick={() => {
                                const confirmReset = window.confirm(`Are you sure you want to reset the entire ${type === "reports" ? "report" : "plan"} (all quarters) of "${item.unitName}" to draft?`);
                                if (confirmReset) {
                                  const comment = window.prompt("Optional: Enter reset reason/comment:");
                                  if (comment !== null) {
                                    onReset(item.allYearPlanIds, comment.trim() || undefined);
                                  }
                                }
                              }}
                              style={{
                                padding: "4px 8px",
                                fontSize: "10.5px",
                                background: "#D97706",
                                color: "#fff",
                                border: "none",
                                borderRadius: "4px",
                                cursor: "pointer",
                                fontWeight: 500
                              }}
                            >
                              Reset to Draft
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {rejectTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setRejectTarget(null)}>
          <div style={{ background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)", border: "0.5px solid var(--color-border-tertiary)", padding: "1.5rem", width: "100%", maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Return for revision</div>
            <textarea value={rejectNote} onChange={e => setRejectNote(e.target.value)} placeholder="Explain what needs to be revised…" rows={4} style={{ width: "100%", fontSize: 13, padding: "8px 10px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", resize: "vertical", boxSizing: "border-box" }} />
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
              <button onClick={() => setRejectTarget(null)} style={{ fontSize: 12, padding: "7px 14px", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer" }}>Cancel</button>
              <button onClick={() => { if (rejectNote.trim()) { onReject(rejectTarget, rejectNote.trim()); setRejectTarget(null); } }} style={{ fontSize: 12, padding: "7px 14px", border: "0.5px solid #A32D2D", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#791F1F", fontWeight: 500 }}>{type === "reports" ? "Return report" : "Return plan"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Reports ─── */
function consolidatePlans(plansList, orgUnits) {
  const consolidatedMap = {};
  const submittedPlans = (plansList || []).filter(p => ["submitted", "reviewed", "approved"].includes(p.status));

  submittedPlans.forEach(plan => {
    const unitObj = orgUnits.find(u => u.name === plan.unitName);
    const parentObj = unitObj && unitObj.parent_id ? orgUnits.find(p => p.id === unitObj.parent_id) : null;

    const targetUnitName = parentObj ? parentObj.name : plan.unitName;
    const targetUnitWing = parentObj ? parentObj.wing : plan.wing;

    const key = `${targetUnitName}|${plan.fiscalYear}|${plan.quarter}|${plan.programId || ""}|${plan.goalId || ""}|${plan.objectiveId || ""}|${plan.keyActivityId || ""}`;

    if (!consolidatedMap[key]) {
      consolidatedMap[key] = {
        id: `consolidated-${key}`,
        unitName: targetUnitName,
        wing: targetUnitWing,
        fiscalYear: plan.fiscalYear,
        quarter: plan.quarter,
        programId: plan.programId,
        goalId: plan.goalId,
        objectiveId: plan.objectiveId,
        keyActivityId: plan.keyActivityId,
        status: plan.status,
        activities: []
      };
    }

    const group = consolidatedMap[key];

    (plan.activities || []).forEach(act => {
      const existingAct = group.activities.find(a => (a.kpiId && a.kpiId === act.kpiId) || (!a.kpiId && !act.kpiId && a.name === act.name));
      if (existingAct) {
        existingAct.target += act.target;
        existingAct.m1 += act.m1;
        existingAct.m2 += act.m2;
        existingAct.m3 += act.m3;
        if (act.responsible && !existingAct.responsible.includes(act.responsible)) {
          existingAct.responsible = `${existingAct.responsible}, ${act.responsible}`;
        }
      } else {
        group.activities.push({
          id: act.id,
          kpiId: act.kpiId,
          name: act.name,
          target: act.target,
          m1: act.m1,
          m2: act.m2,
          m3: act.m3,
          responsible: act.responsible
        });
      }
    });

    // Status consolidation:
    const statuses = submittedPlans.filter(p => {
      const pUnit = orgUnits.find(u => u.name === p.unitName);
      const pParent = pUnit && pUnit.parent_id ? orgUnits.find(parent => parent.id === pUnit.parent_id) : null;
      const pTargetName = pParent ? pParent.name : p.unitName;
      return pTargetName === targetUnitName && p.quarter === plan.quarter && p.fiscalYear === plan.fiscalYear && p.keyActivityId === plan.keyActivityId;
    }).map(p => p.status);

    if (statuses.includes("draft")) group.status = "draft";
    else if (statuses.includes("rejected")) group.status = "rejected";
    else if (statuses.includes("submitted")) group.status = "submitted";
    else if (statuses.includes("reviewed")) group.status = "reviewed";
    else group.status = "approved";
  });

  return Object.values(consolidatedMap);
}

function ReportsView({ plans, goals, user, fiscalYears, orgUnits }) {
  const isDeptLevel = [ROLES.DEPT_HEAD, ROLES.ADMIN_UNIT, ROLES.RESEARCH_UNIT].includes(user.role);
  const [activeTab, setActiveTab] = useState("sheet");
  const [fw, setFw] = useState(user.wing || "all");
  const [fq, setFq] = useState("all");
  const [fs, setFs] = useState("all");
  const activeFy = fiscalYears?.find(fy => fy.is_active)?.name || "all";
  const [ffy, setFfy] = useState(activeFy);
  const [consolidate, setConsolidate] = useState(!isDeptLevel);

  const parentUnits = useMemo(() => {
    return (orgUnits || []).filter(u => !u.parent_id || u.kind === "college" || u.kind === "office" || u.kind === "other");
  }, [orgUnits]);

  const [selectedParentUnitName, setSelectedParentUnitName] = useState(user.unit || (parentUnits[0]?.name || ""));

  useEffect(() => {
    const active = fiscalYears?.find(fy => fy.is_active)?.name;
    if (active) {
      setFfy(active);
    }
  }, [fiscalYears]);

  useEffect(() => {
    if (user.unit) {
      setSelectedParentUnitName(user.unit);
    } else if (parentUnits.length > 0 && !selectedParentUnitName) {
      setSelectedParentUnitName(parentUnits[0].name);
    }
  }, [user.unit, parentUnits]);

  const filtered = plans.filter(p =>
    (fw === "all" || p.wing === fw) &&
    (fq === "all" || p.quarter === fq) &&
    (fs === "all" || p.status === fs) &&
    (ffy === "all" || p.fiscalYear === ffy)
  );

  const processedPlans = (consolidate && !isDeptLevel) ? consolidatePlans(filtered, orgUnits || []) : filtered;
  const totalActs = processedPlans.reduce((s, p) => s + (p.activities?.length || 0), 0);
  const totalTarget = processedPlans.reduce((s, p) => s + (p.activities?.reduce((ss, a) => ss + a.target, 0) || 0), 0);
  const totalDone = processedPlans.reduce((s, p) => s + (p.activities?.reduce((ss, a) => ss + (a.m1 + a.m2 + a.m3), 0) || 0), 0);

  const isVpOrHigher = [ROLES.SYSTEM_ADMIN, ROLES.STRATEGIC_EXEC, ROLES.ACADEMIC_VP, ROLES.ADMIN_VP, ROLES.RESEARCH_VP].includes(user.role);

  // Chart data calculations
  const wingData = useMemo(() => {
    return Object.entries(WINGS).map(([key, w]) => {
      const wingPlans = filtered.filter(p => p.wing === key);
      const target = wingPlans.reduce((sum, p) => sum + (p.activities?.reduce((ss, a) => ss + a.target, 0) || 0), 0);
      const achieved = wingPlans.reduce((sum, p) => sum + (p.activities?.reduce((ss, a) => ss + (a.m1 + a.m2 + a.m3), 0) || 0), 0);
      return { name: w.label, target, achieved };
    });
  }, [filtered]);

  const quarterData = useMemo(() => {
    return QUARTERS.map(q => {
      const qPlans = filtered.filter(p => p.quarter === q.id);
      const target = qPlans.reduce((sum, p) => sum + (p.activities?.reduce((ss, a) => ss + a.target, 0) || 0), 0);
      const achieved = qPlans.reduce((sum, p) => sum + (p.activities?.reduce((ss, a) => ss + (a.m1 + a.m2 + a.m3), 0) || 0), 0);
      return { name: q.short, target, achieved };
    });
  }, [filtered]);

  const statusData = useMemo(() => {
    return Object.entries(STATUS).map(([key, s]) => {
      const count = filtered.filter(p => p.status === key).length;
      return { name: s.label, value: count, color: s.dot };
    }).filter(d => d.value > 0);
  }, [filtered]);

  const unitPerformanceData = useMemo(() => {
    const unitDataMap = {};
    filtered.forEach(p => {
      const tgt = p.activities?.reduce((ss, a) => ss + a.target, 0) || 0;
      const ach = p.activities?.reduce((ss, a) => ss + (a.m1 + a.m2 + a.m3), 0) || 0;
      if (!unitDataMap[p.unitName]) {
        unitDataMap[p.unitName] = { name: p.unitName, target: 0, achieved: 0 };
      }
      unitDataMap[p.unitName].target += tgt;
      unitDataMap[p.unitName].achieved += ach;
    });
    return Object.values(unitDataMap).map(u => {
      const rate = u.target > 0 ? Math.round((u.achieved / u.target) * 100) : 0;
      return { ...u, rate };
    }).sort((a, b) => b.rate - a.rate).slice(0, 8);
  }, [filtered]);

  const goalPerformanceData = useMemo(() => {
    const goalDataMap = {};
    filtered.forEach(p => {
      const g = findGoal(goals, p.goalId);
      const name = g ? `Goal ${g.code}` : "Unknown Goal";
      const tgt = p.activities?.reduce((ss, a) => ss + a.target, 0) || 0;
      const ach = p.activities?.reduce((ss, a) => ss + (a.m1 + a.m2 + a.m3), 0) || 0;
      if (!goalDataMap[p.goalId]) {
        goalDataMap[p.goalId] = { name, target: 0, achieved: 0 };
      }
      goalDataMap[p.goalId].target += tgt;
      goalDataMap[p.goalId].achieved += ach;
    });
    return Object.values(goalDataMap).map(g => {
      const rate = g.target > 0 ? Math.round((g.achieved / g.target) * 100) : 0;
      return { ...g, rate };
    }).sort((a, b) => b.rate - a.rate);
  }, [filtered, goals]);

  return (
    <div style={{ width: "100%" }}>
      {/* View Toggle */}
      <div style={{ display: "flex", gap: 16, borderBottom: "0.5px solid var(--color-border-tertiary)", marginBottom: 20 }}>
        <button onClick={() => setActiveTab("sheet")} style={{
          padding: "8px 12px", background: "none", border: "none", borderBottom: activeTab === "sheet" ? "2px solid #185FA5" : "none",
          fontWeight: activeTab === "sheet" ? 600 : 400, color: activeTab === "sheet" ? "#185FA5" : "var(--color-text-secondary)", cursor: "pointer", fontSize: 13
        }}>{isDeptLevel ? "Annual Plan Sheet" : "Annual Consolidated Sheet"}</button>
        <button onClick={() => setActiveTab("analytics")} style={{
          padding: "8px 12px", background: "none", border: "none", borderBottom: activeTab === "analytics" ? "2px solid #185FA5" : "none",
          fontWeight: activeTab === "analytics" ? 600 : 400, color: activeTab === "analytics" ? "#185FA5" : "var(--color-text-secondary)", cursor: "pointer", fontSize: 13
        }}>Graphical Analytics</button>
      </div>

      {activeTab === "analytics" && (
        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
          <select value={ffy} onChange={e => setFfy(e.target.value)} style={{ fontSize: 12, padding: "6px 10px" }}>
            <option value="all">All fiscal years</option>
            {(fiscalYears || []).map(fy => <option key={fy.id} value={fy.name}>{fy.name}</option>)}
          </select>
          {!user.wing && (
            <select value={fw} onChange={e => setFw(e.target.value)} style={{ fontSize: 12, padding: "6px 10px" }}>
              <option value="all">All wings</option>
              {Object.entries(WINGS).map(([k, v]) => <option key={k} value={k}>{v.full}</option>)}
            </select>
          )}
          <select value={fq} onChange={e => setFq(e.target.value)} style={{ fontSize: 12, padding: "6px 10px" }}>
            <option value="all">All quarters</option>
            {QUARTERS.map(q => <option key={q.id} value={q.id}>{q.label} ({q.period})</option>)}
          </select>
          <select value={fs} onChange={e => setFs(e.target.value)} style={{ fontSize: 12, padding: "6px 10px" }}>
            <option value="all">All statuses</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      )}

      {activeTab === "sheet" && (
        <>
          {isVpOrHigher && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 500 }}>Select Unit to View:</label>
              <select value={selectedParentUnitName} onChange={e => setSelectedParentUnitName(e.target.value)} style={{ fontSize: 12, padding: "5px 10px", borderRadius: 4, border: "0.5px solid var(--color-border-secondary)" }}>
                {parentUnits.map(u => <option key={u.id} value={u.name}>{u.name} ({ORG_KINDS[u.kind]?.label || u.kind})</option>)}
              </select>
            </div>
          )}
          {!isVpOrHigher && (
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 16, color: "var(--color-text-secondary)" }}>
              Viewing Consolidated Sheet for: <strong>{selectedParentUnitName}</strong>
            </div>
          )}

                      <AnnualPlanSheet
              goals={goals}
              plans={isDeptLevel ? filtered : consolidatePlans(plans, orgUnits)}
              user={{ ...user, unit: selectedParentUnitName }}
              fiscalYears={fiscalYears}
              isReadOnly={true}
            />
        </>
      )}

      {activeTab === "analytics" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {/* Chart 1: Wing breakdown */}
            <Card style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.02)", border: "1px solid var(--color-border-secondary)" }}>
              <SectionLabel>Wing Performance (Target vs Achieved)</SectionLabel>
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={wingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.6)" />
                    <XAxis dataKey="name" stroke="var(--color-text-secondary)" fontSize={11} />
                    <YAxis stroke="var(--color-text-secondary)" fontSize={11} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, background: "#ffffff", border: "1px solid var(--color-border-secondary)", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="target" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Target" />
                    <Bar dataKey="achieved" fill="#10B981" radius={[4, 4, 0, 0]} name="Achieved" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Chart 2: Quarterly Trend */}
            <Card style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.02)", border: "1px solid var(--color-border-secondary)" }}>
              <SectionLabel>Quarterly Achievement Trend</SectionLabel>
              <div style={{ width: "100%", height: 260 }}>
                <ResponsiveContainer>
                  <AreaChart data={quarterData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorAchieved" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.6)" />
                    <XAxis dataKey="name" stroke="var(--color-text-secondary)" fontSize={11} />
                    <YAxis stroke="var(--color-text-secondary)" fontSize={11} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, background: "#ffffff", border: "1px solid var(--color-border-secondary)", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="target" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorTarget)" name="Target" />
                    <Area type="monotone" dataKey="achieved" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorAchieved)" name="Achieved" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {/* Chart 3: Plan Status Breakdown */}
            <Card style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.02)", border: "1px solid var(--color-border-secondary)" }}>
              <SectionLabel>Plan Status Distribution</SectionLabel>
              <div style={{ width: "100%", height: 260, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {statusData.length === 0 ? (
                  <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>No data available</div>
                ) : (
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={4} dataKey="value">
                        {statusData.map((entry, index) => {
                          const statusColors = {
                            draft: "#94A3B8",
                            submitted: "#F59E0B",
                            reviewed: "#3B82F6",
                            approved: "#10B981",
                            rejected: "#EF4444"
                          };
                          const key = Object.keys(STATUS).find(k => STATUS[k].label === entry.name) || "draft";
                          return (
                            <Cell key={`cell-${index}`} fill={statusColors[key] || entry.color} />
                          );
                        })}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, background: "#ffffff", border: "1px solid var(--color-border-secondary)", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            {/* Chart 4: Leaderboard (Colleges) / Goal Performance (Dept Level) */}
            <Card style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.02)", border: "1px solid var(--color-border-secondary)" }}>
              <SectionLabel>{isDeptLevel ? "Performance by Strategic Goal (%)" : "Top Performing Units by Achievement Rate (%)"}</SectionLabel>
              <div style={{ width: "100%", height: 260 }}>
                {((isDeptLevel ? goalPerformanceData : unitPerformanceData) || []).length === 0 ? (
                  <div style={{ fontSize: 12, color: "var(--color-text-secondary)", display: "flex", height: "100%", alignItems: "center", justifyContent: "center" }}>No data available</div>
                ) : (
                  <ResponsiveContainer>
                    <BarChart data={isDeptLevel ? goalPerformanceData : unitPerformanceData} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.6)" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} stroke="var(--color-text-secondary)" fontSize={11} />
                      <YAxis dataKey="name" type="category" stroke="var(--color-text-secondary)" fontSize={10} width={100} />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, background: "#ffffff", border: "1px solid var(--color-border-secondary)", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }} />
                      <Bar dataKey="rate" fill="#8B5CF6" radius={[0, 4, 4, 0]} name="Achievement %" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Goals management ─── */
function GoalsView({
  goals,
  user,
  activeFiscalYearName,
  onAddProgram,
  onUpdateProgram,
  onDeleteProgram,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onAddObjective,
  onUpdateObjective,
  onDeleteObjective,
  onAddKeyActivity,
  onUpdateKeyActivity,
  onDeleteKeyActivity,
  onAddKpi,
  onUpdateKpi,
  onDeleteKpi,
  onSeedTemplate
}) {
  const [activeTab, setActiveTab] = useState("builder");
  const [expanded, setExpanded] = useState({});

  // Create states
  const [newPrgName, setNewPrgName] = useState("");
  const [newNames, setNewNames] = useState({}); // Stores names for goals, objectives, key activities keyed by parent id
  const [newKpiFields, setNewKpiFields] = useState({}); // Stores {name, unit, baseline} keyed by key_activity_id

  // Edit states
  const [editingPrgId, setEditingPrgId] = useState(null);
  const [editingPrgName, setEditingPrgName] = useState("");

  const [editingGoalId, setEditingGoalId] = useState(null);
  const [editingGoalName, setEditingGoalName] = useState("");

  const [editingObjId, setEditingObjId] = useState(null);
  const [editingObjName, setEditingObjName] = useState("");

  const [editingKaId, setEditingKaId] = useState(null);
  const [editingKaName, setEditingKaName] = useState("");

  const [editingKpiId, setEditingKpiId] = useState(null);
  const [editingKpiFields, setEditingKpiFields] = useState({ name: "", unit: "ቁጥር", baseline: 0 });

  const toggleExpand = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  function handleAddProgram() {
    if (!newPrgName.trim()) return;
    onAddProgram(newPrgName.trim());
    setNewPrgName("");
  }

  function handleAddGoal(programId) {
    const name = newNames[programId];
    if (!name?.trim()) return;
    onAddGoal(programId, name.trim());
    setNewNames(prev => ({ ...prev, [programId]: "" }));
  }

  function handleAddObjective(goalId) {
    const name = newNames[goalId];
    if (!name?.trim()) return;
    onAddObjective(goalId, name.trim());
    setNewNames(prev => ({ ...prev, [goalId]: "" }));
  }

  function handleAddKeyActivity(objectiveId) {
    const name = newNames[objectiveId];
    if (!name?.trim()) return;
    onAddKeyActivity(objectiveId, name.trim());
    setNewNames(prev => ({ ...prev, [objectiveId]: "" }));
  }

  function handleAddKpi(keyActivityId) {
    const fields = newKpiFields[keyActivityId];
    if (!fields?.name?.trim()) return;
    onAddKpi(keyActivityId, {
      name: fields.name.trim(),
      unit: fields.unit || "ቁጥር",
      baseline: Number(fields.baseline) || 0,
      executingBodies: fields.executingBodies || []
    });
    setNewKpiFields(prev => ({ ...prev, [keyActivityId]: {} }));
  }

  return (
    <div style={{ maxWidth: "100%" }}>
      {/* Tab controls */}
      <div style={{ display: "flex", gap: 16, borderBottom: "0.5px solid var(--color-border-tertiary)", marginBottom: 20 }}>
        <button onClick={() => setActiveTab("builder")} style={{
          padding: "8px 12px", background: "none", border: "none", borderBottom: activeTab === "builder" ? "2px solid #185FA5" : "none",
          fontWeight: activeTab === "builder" ? 600 : 400, color: activeTab === "builder" ? "#185FA5" : "var(--color-text-secondary)", cursor: "pointer", fontSize: 13
        }}>Hierarchical Template Builder</button>
        <button onClick={() => setActiveTab("table")} style={{
          padding: "8px 12px", background: "none", border: "none", borderBottom: activeTab === "table" ? "2px solid #185FA5" : "none",
          fontWeight: activeTab === "table" ? 600 : 400, color: activeTab === "table" ? "#185FA5" : "var(--color-text-secondary)", cursor: "pointer", fontSize: 13
        }}>Tabular Template Preview (ASTU Layout)</button>
      </div>

      {activeTab === "builder" && (
        <div style={{ maxWidth: 850 }}>
          {goals.length === 0 && (
            <Card style={{ textAlign: "center", padding: "2rem", marginBottom: 16, border: "1px dashed var(--color-border-secondary)" }}>
              <i className="ti ti-target" style={{ fontSize: 32, color: "var(--color-text-secondary)", marginBottom: 10, display: "block" }} />
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4, color: "var(--color-text-primary)" }}>No Working Template Found</div>
              <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 16px" }}>
                Generate the skeleton structure by seeding the ASTU 2019 Plan Template.
              </p>
              <button onClick={onSeedTemplate} style={{ fontSize: 12, padding: "8px 16px", background: "#185FA5", color: "#fff", border: "none", borderRadius: "var(--border-radius-md)", cursor: "pointer", fontWeight: 500 }}>
                Seed ASTU 2019 Plan Template
              </button>
            </Card>
          )}

          {/* Program Form */}
          <Card style={{ marginBottom: 16 }}>
            <SectionLabel>Add New Program (Level 1)</SectionLabel>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <input value={newPrgName} onChange={e => setNewPrgName(e.target.value)} placeholder="Program name (e.g. መማርና ማስተማር)…" onKeyDown={e => e.key === "Enter" && handleAddProgram()} style={{ flex: 1, fontSize: 13, minWidth: 250 }} />
              <button onClick={handleAddProgram} style={{ fontSize: 13, padding: "7px 16px", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", fontWeight: 500 }}>Add Program</button>
              <button onClick={() => { if (confirm("Seed ASTU 5-level planning template?")) onSeedTemplate(); }} style={{ fontSize: 13, padding: "7px 16px", border: "0.5px solid #185FA5", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#185FA5", fontWeight: 500 }}>Seed ASTU Template</button>
            </div>
          </Card>

          {/* Hierarchy Editor tree */}
          {goals.map(program => (
            <Card key={program.id} style={{ marginBottom: 12, borderLeft: "4px solid #185FA5" }}>
              {/* LEVEL 1: PROGRAM */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "between", width: "100%" }}>
                {editingPrgId === program.id ? (
                  <div style={{ display: "flex", gap: 8, flex: 1, alignItems: "center" }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>Edit Program {program.code}:</span>
                    <input value={editingPrgName} onChange={e => setEditingPrgName(e.target.value)} style={{ flex: 1, fontSize: 13, padding: "4px 8px" }} />
                    <button onClick={() => { onUpdateProgram(program.id, editingPrgName.trim()); setEditingPrgId(null); }} style={{ fontSize: 11, padding: "4px 8px", background: "#185FA5", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Save</button>
                    <button onClick={() => setEditingPrgId(null)} style={{ fontSize: 11, padding: "4px 8px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 4, background: "none", cursor: "pointer" }}>Cancel</button>
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
                    <div style={{ width: 24, height: 24, borderRadius: 6, background: "#E6F1FB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: "#185FA5" }}>{program.code}</div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-primary)" }}>{program.name}</span>

                    <div style={{ display: "flex", gap: 2, marginLeft: 10 }}>
                      <button onClick={() => { setEditingPrgId(program.id); setEditingPrgName(program.name); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#185FA5", padding: 4 }} title="Edit Program"><i className="ti ti-edit" style={{ fontSize: 13 }} /></button>
                      <button onClick={() => { if (confirm("Delete this Program and all nested Goals?")) onDeleteProgram(program.id); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#A32D2D", padding: 4 }} title="Delete Program"><i className="ti ti-trash" style={{ fontSize: 13 }} /></button>
                    </div>
                  </div>
                )}
                <button onClick={() => toggleExpand(program.id)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, padding: "4px 8px" }}>
                  <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{program.goals?.length || 0} goals</span>
                  <i className={`ti ti-chevron-${expanded[program.id] ? "up" : "down"}`} style={{ fontSize: 14, color: "var(--color-text-secondary)" }} />
                </button>
              </div>

              {/* LEVEL 2: GOALS UNDER PROGRAM */}
              {expanded[program.id] && (
                <div style={{ paddingLeft: 20, marginTop: 12, borderLeft: "1px dashed var(--color-border-secondary)" }}>
                  {program.goals?.map(goal => (
                    <div key={goal.id} style={{ marginBottom: 12, padding: "6px 8px", background: "var(--color-background-secondary)33", borderRadius: "var(--border-radius-md)", borderLeft: "3px solid #FEF08A" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "between" }}>
                        {editingGoalId === goal.id ? (
                          <div style={{ display: "flex", gap: 8, flex: 1, alignItems: "center" }}>
                            <span style={{ fontSize: 11, fontWeight: 600 }}>Edit Goal {goal.code}:</span>
                            <input value={editingGoalName} onChange={e => setEditingGoalName(e.target.value)} style={{ flex: 1, fontSize: 12, padding: "4px 8px" }} />
                            <button onClick={() => { onUpdateGoal(goal.id, editingGoalName.trim()); setEditingGoalId(null); }} style={{ fontSize: 10, padding: "3px 6px", background: "#185FA5", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Save</button>
                            <button onClick={() => setEditingGoalId(null)} style={{ fontSize: 10, padding: "3px 6px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 4, background: "none", cursor: "pointer" }}>Cancel</button>
                          </div>
                        ) : (
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
                            <div style={{ width: 22, height: 22, borderRadius: 5, background: "#FEF9C3", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 600, color: "#854F0B" }}>{goal.code}</div>
                            <span style={{ fontSize: 12, fontWeight: 500 }}>{goal.name}</span>

                            <div style={{ display: "flex", gap: 2 }}>
                              <button onClick={() => { setEditingGoalId(goal.id); setEditingGoalName(goal.name); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#185FA5", padding: 3 }} title="Edit Goal"><i className="ti ti-edit" style={{ fontSize: 12 }} /></button>
                              <button onClick={() => { if (confirm("Delete this Goal?")) onDeleteGoal(goal.id); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#A32D2D", padding: 3 }} title="Delete Goal"><i className="ti ti-trash" style={{ fontSize: 12 }} /></button>
                            </div>
                          </div>
                        )}
                        <button onClick={() => toggleExpand(goal.id)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                          <span style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{goal.objectives?.length || 0} objectives</span>
                          <i className={`ti ti-chevron-${expanded[goal.id] ? "up" : "down"}`} style={{ fontSize: 13, color: "var(--color-text-secondary)" }} />
                        </button>
                      </div>

                      {/* LEVEL 3: OBJECTIVES UNDER GOAL */}
                      {expanded[goal.id] && (
                        <div style={{ paddingLeft: 20, marginTop: 8, borderLeft: "1px dashed var(--color-border-secondary)" }}>
                          {goal.objectives?.map(obj => (
                            <div key={obj.id} style={{ marginBottom: 10, padding: "5px 6px", background: "var(--color-background-secondary)55", borderRadius: 4, borderLeft: "3px solid #DCFCE7" }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "between" }}>
                                {editingObjId === obj.id ? (
                                  <div style={{ display: "flex", gap: 8, flex: 1, alignItems: "center" }}>
                                    <span style={{ fontSize: 11, fontWeight: 600 }}>Edit Obj {obj.code}:</span>
                                    <input value={editingObjName} onChange={e => setEditingObjName(e.target.value)} style={{ flex: 1, fontSize: 12, padding: "3px 6px" }} />
                                    <button onClick={() => { onUpdateObjective(obj.id, editingObjName.trim()); setEditingObjId(null); }} style={{ fontSize: 10, padding: "3px 6px", background: "#185FA5", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>Save</button>
                                    <button onClick={() => setEditingObjId(null)} style={{ fontSize: 10, padding: "3px 6px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 4, background: "none", cursor: "pointer" }}>Cancel</button>
                                  </div>
                                ) : (
                                  <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
                                    <div style={{ width: 20, height: 20, borderRadius: 4, background: "#DCFCE7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 600, color: "#14532D" }}>{obj.code}</div>
                                    <span style={{ fontSize: 12, fontWeight: 500 }}>{obj.name}</span>

                                    <div style={{ display: "flex", gap: 2 }}>
                                      <button onClick={() => { setEditingObjId(obj.id); setEditingObjName(obj.name); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#185FA5", padding: 2 }} title="Edit Objective"><i className="ti ti-edit" style={{ fontSize: 11 }} /></button>
                                      <button onClick={() => { if (confirm("Delete this Objective?")) onDeleteObjective(obj.id); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#A32D2D", padding: 2 }} title="Delete Objective"><i className="ti ti-trash" style={{ fontSize: 11 }} /></button>
                                    </div>
                                  </div>
                                )}
                                <button onClick={() => toggleExpand(obj.id)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                                  <span style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{obj.keyActivities?.length || 0} Key Activities (ዋ.ተ)</span>
                                  <i className={`ti ti-chevron-${expanded[obj.id] ? "up" : "down"}`} style={{ fontSize: 12, color: "var(--color-text-secondary)" }} />
                                </button>
                              </div>

                              {/* LEVEL 4: KEY ACTIVITIES UNDER OBJECTIVE */}
                              {expanded[obj.id] && (
                                <div style={{ paddingLeft: 20, marginTop: 8, borderLeft: "1px dashed var(--color-border-secondary)" }}>
                                  {obj.keyActivities?.map(ka => (
                                    <div key={ka.id} style={{ marginBottom: 8, padding: "4px 6px", background: "var(--color-background-secondary)88", borderRadius: 4, borderLeft: "3px solid #EFF6FF" }}>
                                      <div style={{ display: "flex", alignItems: "center", justifyContent: "between" }}>
                                        {editingKaId === ka.id ? (
                                          <div style={{ display: "flex", gap: 8, flex: 1, alignItems: "center" }}>
                                            <span style={{ fontSize: 10, fontWeight: 600 }}>Edit ዋ.ተ {ka.code}:</span>
                                            <input value={editingKaName} onChange={e => setEditingKaName(e.target.value)} style={{ flex: 1, fontSize: 11, padding: "2px 4px" }} />
                                            <button onClick={() => { onUpdateKeyActivity(ka.id, editingKaName.trim()); setEditingKaId(null); }} style={{ fontSize: 9, padding: "2px 4px", background: "#185FA5", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer" }}>Save</button>
                                            <button onClick={() => setEditingKaId(null)} style={{ fontSize: 9, padding: "2px 4px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 3, background: "none", cursor: "pointer" }}>Cancel</button>
                                          </div>
                                        ) : (
                                          <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1 }}>
                                            <div style={{ fontSize: 10, fontWeight: 600, color: "#1E3A8A" }}>ዋ.ተ {ka.code}:</div>
                                            <span style={{ fontSize: 11, fontWeight: 500 }}>{ka.name}</span>

                                            <div style={{ display: "flex", gap: 1 }}>
                                              <button onClick={() => { setEditingKaId(ka.id); setEditingKaName(ka.name); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#185FA5", padding: 2 }} title="Edit Key Activity"><i className="ti ti-edit" style={{ fontSize: 10 }} /></button>
                                              <button onClick={() => { if (confirm("Delete this Key Activity?")) onDeleteKeyActivity(ka.id); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#A32D2D", padding: 2 }} title="Delete Key Activity"><i className="ti ti-trash" style={{ fontSize: 10 }} /></button>
                                            </div>
                                          </div>
                                        )}
                                        <button onClick={() => toggleExpand(ka.id)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                                          <span style={{ fontSize: 9, color: "var(--color-text-secondary)" }}>{ka.kpis?.length || 0} KPIs</span>
                                          <i className={`ti ti-chevron-${expanded[ka.id] ? "up" : "down"}`} style={{ fontSize: 11, color: "var(--color-text-secondary)" }} />
                                        </button>
                                      </div>

                                      {/* LEVEL 5: KPIs UNDER KEY ACTIVITY */}
                                      {expanded[ka.id] && (
                                        <div style={{ paddingLeft: 16, marginTop: 6, borderLeft: "1px dashed var(--color-border-secondary)" }}>
                                          {ka.kpis?.map(kp => (
                                            <div key={kp.id} style={{ display: "flex", gap: 8, padding: "4px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", alignItems: "flex-start", fontSize: 11 }}>
                                              {editingKpiId === kp.id ? (
                                                <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%", padding: 6, background: "var(--color-background-secondary)", borderRadius: 4 }}>
                                                  <div style={{ fontSize: 10, fontWeight: 600 }}>Edit KPI {kp.code}</div>
                                                  <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr", gap: 4 }}>
                                                    <input value={editingKpiFields.name} onChange={e => setEditingKpiFields(p => ({ ...p, name: e.target.value }))} placeholder="KPI Name" style={{ fontSize: 10 }} />
                                                    <select value={editingKpiFields.unit || "በቁጥር"} onChange={e => setEditingKpiFields(p => ({ ...p, unit: e.target.value }))} style={{ fontSize: 10 }}>
                                                      <option value="በቁጥር">በቁጥር</option>
                                                      <option value="በመቶኛ">በመቶኛ</option>
                                                      <option value="በዙር">በዙር</option>
                                                    </select>
                                                    <input type="number" value={editingKpiFields.baseline} onChange={e => setEditingKpiFields(p => ({ ...p, baseline: e.target.value }))} placeholder="Baseline" style={{ fontSize: 10 }} />
                                                  </div>
                                                  {/* Executing bodies checkboxes */}
                                                  <div style={{ display: "flex", gap: 10, marginTop: 4, alignItems: "center" }}>
                                                    <span style={{ fontSize: 10, fontWeight: 500 }}>አስፈጻሚ አካል:</span>
                                                    {["አካ/ጉ/ም/ፕ", "አስ/ል/ም/ፕ", "ም.ቴ.ሽ.ም.ፕ"].map(body => {
                                                      const isChecked = editingKpiFields.executingBodies?.includes(body);
                                                      return (
                                                        <label key={body} style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 10, cursor: "pointer" }}>
                                                          <input
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            onChange={e => {
                                                              const next = e.target.checked
                                                                ? [...(editingKpiFields.executingBodies || []), body]
                                                                : (editingKpiFields.executingBodies || []).filter(b => b !== body);
                                                              setEditingKpiFields(p => ({ ...p, executingBodies: next }));
                                                            }}
                                                          />
                                                          {body}
                                                        </label>
                                                      );
                                                    })}
                                                  </div>
                                                  <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                                                    <button onClick={() => { onUpdateKpi(kp.id, editingKpiFields); setEditingKpiId(null); }} style={{ fontSize: 9, padding: "2px 6px", background: "#185FA5", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer" }}>Save</button>
                                                    <button onClick={() => setEditingKpiId(null)} style={{ fontSize: 9, padding: "2px 6px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 3, background: "none", cursor: "pointer" }}>Cancel</button>
                                                  </div>
                                                </div>
                                              ) : (
                                                <>
                                                  <div style={{ color: "var(--color-text-secondary)", fontWeight: 500, minWidth: 60 }}>{kp.code}</div>
                                                  <div style={{ flex: 1 }}>
                                                    {kp.name}{" "}
                                                    <span style={{ color: "var(--color-text-secondary)", fontSize: 10 }}>
                                                      (Unit: {kp.unit} · Baseline: {kp.baseline}
                                                      {kp.executingBodies && kp.executingBodies.length > 0 && ` · አስፈጻሚ: ${kp.executingBodies.join(", ")}`})
                                                    </span>
                                                  </div>
                                                  <div style={{ display: "flex", gap: 2 }}>
                                                    <button onClick={() => { setEditingKpiId(kp.id); setEditingKpiFields({ name: kp.name, unit: kp.unit, baseline: kp.baseline, executingBodies: kp.executingBodies || [] }); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#185FA5", padding: 2 }} title="Edit KPI"><i className="ti ti-edit" style={{ fontSize: 10 }} /></button>
                                                    <button onClick={() => { if (confirm("Delete this KPI?")) onDeleteKpi(kp.id); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#A32D2D", padding: 2 }} title="Delete KPI"><i className="ti ti-trash" style={{ fontSize: 10 }} /></button>
                                                  </div>
                                                </>
                                              )}
                                            </div>
                                          ))}

                                          {/* Add KPI form */}
                                          <div style={{ marginTop: 6, padding: 8, background: "var(--color-background-secondary)55", borderRadius: 4 }}>
                                            <div style={{ fontSize: 10, fontWeight: 500, marginBottom: 4 }}>Add KPI under {ka.code}</div>
                                            <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr", gap: 4, marginBottom: 4 }}>
                                              <input value={newKpiFields[ka.id]?.name || ""} onChange={e => setNewKpiFields(p => ({ ...p, [ka.id]: { ...p[ka.id], name: e.target.value } }))} placeholder="KPI / Detail Objective name…" style={{ fontSize: 10 }} />
                                              <select value={newKpiFields[ka.id]?.unit || "በቁጥር"} onChange={e => setNewKpiFields(p => ({ ...p, [ka.id]: { ...p[ka.id], unit: e.target.value } }))} style={{ fontSize: 10 }}>
                                                <option value="በቁጥር">በቁጥር</option>
                                                <option value="በመቶኛ">በመቶኛ</option>
                                                <option value="በዙር">በዙር</option>
                                              </select>
                                              <input type="number" value={newKpiFields[ka.id]?.baseline || ""} onChange={e => setNewKpiFields(p => ({ ...p, [ka.id]: { ...p[ka.id], baseline: e.target.value } }))} placeholder="Baseline" style={{ fontSize: 10 }} />
                                            </div>
                                            {/* Executing bodies checkboxes for adding */}
                                            <div style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "center" }}>
                                              <span style={{ fontSize: 10, fontWeight: 500 }}>አስፈጻሚ አካል:</span>
                                              {["አካ/ጉ/ም/ፕ", "አስ/ል/ም/ፕ", "ም.ቴ.ሽ.ም.ፕ"].map(body => {
                                                const currentList = newKpiFields[ka.id]?.executingBodies || [];
                                                const isChecked = currentList.includes(body);
                                                return (
                                                  <label key={body} style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 10, cursor: "pointer" }}>
                                                    <input
                                                      type="checkbox"
                                                      checked={isChecked}
                                                      onChange={e => {
                                                        const next = e.target.checked
                                                          ? [...currentList, body]
                                                          : currentList.filter(b => b !== body);
                                                        setNewKpiFields(p => ({
                                                          ...p,
                                                          [ka.id]: {
                                                            ...(p[ka.id] || {}),
                                                            executingBodies: next
                                                          }
                                                        }));
                                                      }}
                                                    />
                                                    {body}
                                                  </label>
                                                );
                                              })}
                                            </div>
                                            <button onClick={() => handleAddKpi(ka.id)} style={{ fontSize: 9, padding: "3px 8px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: 3, cursor: "pointer" }}>Add KPI</button>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  ))}

                                  {/* Add Key Activity Form */}
                                  <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                                    <input value={newNames[obj.id] || ""} onChange={e => setNewNames(p => ({ ...p, [obj.id]: e.target.value }))} placeholder="Key Activity (ዋ.ተ) name…" style={{ fontSize: 10, flex: 1 }} />
                                    <button onClick={() => handleAddKeyActivity(obj.id)} style={{ fontSize: 10, padding: "4px 8px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: 3, cursor: "pointer" }}>Add ዋ.ተ</button>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}

                          {/* Add Objective Form */}
                          <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                            <input value={newNames[goal.id] || ""} onChange={e => setNewNames(p => ({ ...p, [goal.id]: e.target.value }))} placeholder="Objective (ዓላማ) name…" style={{ fontSize: 11, flex: 1 }} />
                            <button onClick={() => handleAddObjective(goal.id)} style={{ fontSize: 10, padding: "4px 10px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: 4, cursor: "pointer" }}>Add Objective</button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Add Goal Form */}
                  <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                    <input value={newNames[program.id] || ""} onChange={e => setNewNames(p => ({ ...p, [program.id]: e.target.value }))} placeholder="Goal name…" style={{ fontSize: 11, flex: 1 }} />
                    <button onClick={() => handleAddGoal(program.id)} style={{ fontSize: 10, padding: "4px 12px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: 4, cursor: "pointer" }}>Add Goal</button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {activeTab === "table" && (
        <Card style={{ padding: "1.5rem", width: "100%", overflowX: "auto" }}>
          {/* Metadata sheet headers matching the ASTU spreadsheet */}
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 8px" }}>Adama Science and Technology University</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, maxWidth: 600, margin: "0 auto", fontSize: 12, textAlign: "left" }}>
              {/* Auto-fill and conditionally render College & Department based on user role */}
              {[ROLES.COLLEGE_DEAN, ROLES.DEPT_HEAD].includes(user?.role) && (
                <div>
                  <strong>College:</strong> {user.role === ROLES.COLLEGE_DEAN ? user.unit : "____________________________________"}
                </div>
              )}
              {user?.role === ROLES.DEPT_HEAD && (
                <div>
                  <strong>Department/Unit:</strong> {user.unit}
                </div>
              )}
              {user?.wing && (
                <div><strong>Wing:</strong> {WINGS[user.wing]?.full || user.wing}</div>
              )}
              <div><strong>Annual Activity Plan for:</strong> {activeFiscalYearName}</div>
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, minWidth: 1200, border: "1px solid var(--color-border-secondary)" }}>
              <thead>
                {/* 1st row of headers */}
                <tr style={{ background: "#E0F2FE", borderBottom: "1.5px solid #0284C7" }}>
                  <th rowSpan={2} style={{ border: "1px solid #BDE0FE", padding: "6px 8px", textAlign: "left", width: 100 }}>ስትራቴጂክ ዓላማ</th>
                  <th rowSpan={2} style={{ border: "1px solid #BDE0FE", padding: "6px 8px", textAlign: "left", width: 250 }}>ቁልፍ የውጤት አመላካች (KPI)</th>
                  <th rowSpan={2} style={{ border: "1px solid #BDE0FE", padding: "6px 4px", textAlign: "center", width: 60 }}>መለኪያ</th>
                  <th rowSpan={2} style={{ border: "1px solid #BDE0FE", padding: "6px 4px", textAlign: "center", width: 60 }}>መነሻ</th>
                  <th rowSpan={2} style={{ border: "1px solid #BDE0FE", padding: "6px 4px", textAlign: "center", width: 70 }}>የ2019 ዕቅድ</th>
                  <th colSpan={4} style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center" }}>የ1ኛ ሩብ ዓመት ዕቅድ</th>
                  <th colSpan={4} style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center" }}>የ2ኛ ሩብ ዓመት ዕቅድ</th>
                  <th colSpan={4} style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center" }}>የ3ኛ ሩብ ዓመት ዕቅድ</th>
                  <th colSpan={4} style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center" }}>የ4ኛ ሩብ ዓመት ዕቅድ</th>
                  <th rowSpan={2} style={{ border: "1px solid #BDE0FE", padding: "6px 8px", textAlign: "left", width: 100 }}>አስፈጻሚ አካል</th>
                </tr>
                {/* 2nd row of headers */}
                <tr style={{ background: "#E0F2FE", borderBottom: "1.5px solid #0284C7" }}>
                  {/* Q1 */}
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>ሐምሌ</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>ነሐሴ</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>መስከረም</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontWeight: 600 }}>ድምር</th>
                  {/* Q2 */}
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>ጥቅምት</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>ህዳር</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>ታኅሣሥ</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontWeight: 600 }}>ድምር</th>
                  {/* Q3 */}
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>ጥር</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>የካቲት</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>መጋቢት</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontWeight: 600 }}>ድምር</th>
                  {/* Q4 */}
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>ሚያዝያ</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>ግንቦት</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontSize: 9 }}>ሰኔ</th>
                  <th style={{ border: "1px solid #BDE0FE", padding: "4px 2px", textAlign: "center", fontWeight: 600 }}>ድምር</th>
                </tr>
              </thead>
              <tbody>
                {goals.length === 0 ? (
                  <tr>
                    <td colSpan={22} style={{ padding: "2rem", textAlign: "center", color: "var(--color-text-secondary)" }}>
                      No items in template. Go to Hierarchical Builder to add or seed items.
                    </td>
                  </tr>
                ) : (
                  goals.flatMap(program => {
                    const programRow = (
                      <tr key={`p-${program.id}`} style={{ background: "#7DD3FC", fontWeight: 600 }}>
                        <td colSpan={22} style={{ border: "1px solid #93C5FD", padding: "8px 12px", color: "var(--color-text-primary)" }}>ፕሮግራም:- {program.name}</td>
                      </tr>
                    );

                    const goalRows = program.goals?.flatMap((goal, gIdx) => {
                      const goalRow = (
                        <tr key={`g-${goal.id}`} style={{ background: "#FED7AA", fontWeight: 600 }}>
                          <td colSpan={22} style={{ border: "1px solid #FDBA74", padding: "8px 12px", color: "#854F0B" }}>ግብ {gIdx + 1}: {goal.name}</td>
                        </tr>
                      );

                      const objectiveRows = goal.objectives?.flatMap(obj => {
                        const objRow = (
                          <tr key={`o-${obj.id}`} style={{ background: "#86EFAC", fontWeight: 600 }}>
                            <td style={{ border: "1px solid #4ADE80", padding: "8px 12px", color: "#14532D" }}>{obj.code}.</td>
                            <td style={{ border: "1px solid #4ADE80", padding: "8px 12px", color: "#14532D" }}>{obj.name}</td>
                            {Array.from({ length: 20 }).map((_, idx) => (
                              <td key={idx} style={{ border: "1px solid #4ADE80", background: "#86EFAC" }}></td>
                            ))}
                          </tr>
                        );

                        const kaRows = obj.keyActivities?.flatMap(ka => {
                          const kaRow = (
                            <tr key={`ka-row-${ka.id}`} style={{ background: "#BFDBFE", fontWeight: 600 }}>
                              <td style={{ border: "1px solid #93C5FD", padding: "8px 12px", background: "#BFDBFE" }}></td>
                              <td style={{ border: "1px solid #93C5FD", padding: "8px 12px", color: "#1E3A8A" }}>ዋ.ተ {ka.name}</td>
                              {Array.from({ length: 20 }).map((_, idx) => (
                                <td key={idx} style={{ border: "1px solid #93C5FD", background: "#BFDBFE" }}></td>
                              ))}
                            </tr>
                          );

                          const kpiRows = ka.kpis?.map(kp => (
                            <tr key={`kpi-row-${kp.id}`} style={{ borderBottom: "1px solid #E2E8F0" }}>
                              <td style={{ border: "1px solid #E2E8F0", padding: "6px 8px" }}></td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "6px 8px" }}>{kp.name}</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "6px 4px", textAlign: "center" }}>{kp.unit}</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "6px 4px", textAlign: "center" }}>{kp.baseline}</td>
                              {/* Target */}
                              <td style={{ border: "1px solid #E2E8F0", padding: "6px 4px", textAlign: "center" }}>—</td>
                              {/* Q1 */}
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center", fontWeight: 600 }}>—</td>
                              {/* Q2 */}
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center", fontWeight: 600 }}>—</td>
                              {/* Q3 */}
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center", fontWeight: 600 }}>—</td>
                              {/* Q4 */}
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center" }}>—</td>
                              <td style={{ border: "1px solid #E2E8F0", padding: "4px 2px", textAlign: "center", fontWeight: 600 }}>—</td>
                              {/* Executing Body */}
                              <td style={{ border: "1px solid #E2E8F0", padding: "6px 8px" }}>{kp.executingBodies?.join(", ") || "—"}</td>
                            </tr>
                          )) || [];

                          return [kaRow, ...kpiRows];
                        }) || [];

                        return [objRow, ...kaRows];
                      }) || [];

                      return [goalRow, ...objectiveRows];
                    }) || [];

                    return [programRow, ...goalRows];
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

/* ─── Users ─── */
function UsersView({ users, orgUnits, currentUserId, onAddUser, onEditUser, onRemoveUser }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null); // user being edited
  const empty = { email: "", password: "", name: "", role: ROLES.DEPT_HEAD, wing: "academic", unit: "" };
  const [f, setF] = useState(empty);
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));

  const wingless = new Set([ROLES.SYSTEM_ADMIN, ROLES.STRATEGIC_EXEC]);
  const needsWing = !wingless.has(f.role);

  // Units filtered to the wing chosen (or wingless ones)
  const wingUnits = (orgUnits || []).filter(u => (needsWing ? (u.wing === f.wing || !u.wing) : !u.wing));

  async function submit(e) {
    e.preventDefault();
    if (!f.name) return;
    setBusy(true);
    try {
      if (editing) {
        await onEditUser({
          id: editing.id,
          email: f.email.trim() || undefined,
          name: f.name.trim(),
          role: f.role,
          wing: needsWing ? f.wing : null,
          unit: f.unit.trim(),
          avatar: f.name.trim().slice(0, 2).toUpperCase(),
          password: f.password || undefined,
        });
      } else {
        if (!f.email || !f.password) return;
        if (f.password.length < 8) { alert("Password must be at least 8 characters."); return; }
        await onAddUser({
          email: f.email.trim(),
          password: f.password,
          name: f.name.trim(),
          role: f.role,
          wing: needsWing ? f.wing : null,
          unit: f.unit.trim(),
          avatar: f.name.trim().slice(0, 2).toUpperCase(),
        });
      }
      setF(empty);
      setEditing(null);
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  function startEdit(u) {
    setEditing(u);
    setF({ email: u.email || "", password: "", name: u.name || "", role: u.role || ROLES.DEPT_HEAD, wing: u.wing || "academic", unit: u.unit || "" });
    setOpen(true);
  }
  function startAdd() {
    setEditing(null);
    setF(empty);
    setOpen(true);
  }
  function cancel() {
    setEditing(null); setF(empty); setOpen(false);
  }

  const inputSty = { width: "100%", padding: "8px 10px", fontSize: 13, border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontFamily: "inherit" };
  const labelSty = { fontSize: 11, color: "var(--color-text-secondary)", fontWeight: 500, display: "block", marginBottom: 4 };

  return (
    <div style={{ maxWidth: 760 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{users.length} user{users.length === 1 ? "" : "s"}</div>
        <button
          onClick={open ? cancel : startAdd}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 12px", fontSize: 12, fontWeight: 500, background: open ? "var(--color-background-secondary)" : "#185FA5", color: open ? "var(--color-text-primary)" : "#fff", border: "none", borderRadius: "var(--border-radius-md)", cursor: "pointer" }}
        >
          <i className={`ti ti-${open ? "x" : "plus"}`} aria-hidden />
          {open ? "Cancel" : "Add user"}
        </button>
      </div>

      {open && (
        <form onSubmit={submit} style={{ marginBottom: 24, padding: 16, border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", background: "var(--color-background-primary)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ gridColumn: "1 / -1", fontSize: 13, fontWeight: 500 }}>{editing ? `Edit user — ${editing.name}` : "Create user"}</div>

          <div>
            <label style={labelSty}>Full name</label>
            <input style={inputSty} value={f.name} onChange={e => set("name", e.target.value)} required maxLength={120} />
          </div>
          <div>
            <label style={labelSty}>Email</label>
            <input style={inputSty} type="email" value={f.email} onChange={e => set("email", e.target.value)} required maxLength={255} />
          </div>

          <div>
            <label style={labelSty}>{editing ? "Reset password (optional)" : "Default password"}</label>
            <input style={inputSty} type="text" value={f.password} onChange={e => set("password", e.target.value)} required={!editing} minLength={editing ? 0 : 8} maxLength={72} placeholder={editing ? "Leave blank to keep" : "Min 8 characters"} />
          </div>
          <div>
            <label style={labelSty}>Role</label>
            <select style={inputSty} value={f.role} onChange={e => set("role", e.target.value)}>
              {Object.entries(ROLE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelSty}>Wing</label>
            <select style={{ ...inputSty, opacity: needsWing ? 1 : 0.5 }} value={needsWing ? f.wing : ""} disabled={!needsWing} onChange={e => { set("wing", e.target.value); set("unit", ""); }}>
              {Object.entries(WINGS).map(([k, w]) => (
                <option key={k} value={k}>{w.full}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelSty}>Unit / Department / Office</label>
            {wingUnits.length > 0 ? (
              <select style={inputSty} value={wingUnits.some(u => u.name === f.unit) ? f.unit : "__custom__"} onChange={e => { if (e.target.value !== "__custom__") set("unit", e.target.value); else set("unit", ""); }}>
                <option value="">— None —</option>
                {wingUnits.map(u => (
                  <option key={u.id} value={u.name}>{u.name} {u.code ? `(${u.code})` : ""} · {ORG_KINDS[u.kind]?.label || u.kind}</option>
                ))}
                <option value="__custom__">Other (type below)…</option>
              </select>
            ) : (
              <input style={inputSty} value={f.unit} onChange={e => set("unit", e.target.value)} maxLength={160} placeholder="No units defined — add in Organization" />
            )}
            {wingUnits.length > 0 && !wingUnits.some(u => u.name === f.unit) && (
              <input style={{ ...inputSty, marginTop: 6 }} value={f.unit} onChange={e => set("unit", e.target.value)} maxLength={160} placeholder="Custom unit name" />
            )}
          </div>

          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
            <button type="button" onClick={cancel} style={{ padding: "7px 14px", fontSize: 12, fontWeight: 500, background: "transparent", color: "var(--color-text-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", cursor: "pointer" }}>Cancel</button>
            <button type="submit" disabled={busy} style={{ padding: "7px 14px", fontSize: 12, fontWeight: 500, background: "#185FA5", color: "#fff", border: "none", borderRadius: "var(--border-radius-md)", cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.6 : 1 }}>
              {busy ? (editing ? "Saving…" : "Creating…") : (editing ? "Save changes" : "Create user")}
            </button>
          </div>
        </form>
      )}

      {Object.entries(WINGS).map(([k, w]) => (
        <div key={k} style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div style={{ width: 3, height: 16, background: w.hex, borderRadius: 99 }} />
            <span style={{ fontSize: 13, fontWeight: 500 }}>{w.full}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {users.filter(u => u.wing === k).map(u => <UserRow key={u.id} user={u} isSelf={u.id === currentUserId} onEdit={() => startEdit(u)} onRemove={() => { if (confirm(`Remove ${u.name}? This cannot be undone.`)) onRemoveUser(u.id); }} />)}
          </div>
        </div>
      ))}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <div style={{ width: 3, height: 16, background: "#534AB7", borderRadius: 99 }} />
          <span style={{ fontSize: 13, fontWeight: 500 }}>Cross-wing roles</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {users.filter(u => !u.wing).map(u => <UserRow key={u.id} user={u} isSelf={u.id === currentUserId} onEdit={() => startEdit(u)} onRemove={() => { if (confirm(`Remove ${u.name}? This cannot be undone.`)) onRemoveUser(u.id); }} />)}
        </div>
      </div>
    </div>
  );
}
function UserRow({ user, isSelf, onEdit, onRemove }) {
  return (
    <Card style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px" }}>
      <Av initials={user.avatar} size={34} wing={user.wing} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{user.name} {isSelf && <span style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>(you)</span>}</div>
        <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>
          {user.unit ? `${user.unit} · ` : ""}{user.email || "—"}
        </div>
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
        <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 99, background: "var(--color-background-secondary)", color: "var(--color-text-secondary)" }}>{ROLE_LABELS[user.role]}</span>
        {user.wing && <WingPill wing={user.wing} />}
        {onEdit && (
          <button onClick={onEdit} title="Edit" style={{ background: "none", border: "0.5px solid var(--color-border-tertiary)", padding: "4px 7px", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "var(--color-text-secondary)" }}>
            <i className="ti ti-pencil" style={{ fontSize: 13 }} aria-hidden />
          </button>
        )}
        {onRemove && !isSelf && (
          <button onClick={onRemove} title="Remove" style={{ background: "none", border: "0.5px solid var(--color-border-tertiary)", padding: "4px 7px", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "#A33" }}>
            <i className="ti ti-trash" style={{ fontSize: 13 }} aria-hidden />
          </button>
        )}
      </div>
    </Card>
  );
}

/* ─── Annual KPI Planning Sheet (Inline 4-quarter spreadsheet) ─── */
function AnnualPlanSheet({ 
  goals, plans, user, fiscalYears, onSave, isReadOnly = false,
  isReviewMode = false, reviewUnit = "", reviewQuarter = "q1",
  onApprove, onReject, onForward, onReset
}) {
  const activeFy = fiscalYears?.find(fy => fy.is_active)?.name || fiscalYears?.[0]?.name || "2019 E.C.";
  const [selectedFiscalYear, setSelectedFiscalYear] = useState(activeFy);
  const [values, setValues] = useState({});
  const [statuses, setStatuses] = useState({ q1: "draft", q2: "draft", q3: "draft", q4: "draft" });
  const [busy, setBusy] = useState(false);

  const sValues = Object.values(statuses);
  const overallPlanStatus = sValues.includes("rejected") ? "rejected" :
                            sValues.includes("draft") ? "draft" :
                            sValues.includes("submitted") ? "submitted" :
                            sValues.includes("reviewed") ? "reviewed" :
                            sValues.includes("approved") ? "approved" : "draft";

  useEffect(() => {
    const nextValues = {};
    const nextStatuses = { q1: "draft", q2: "draft", q3: "draft", q4: "draft" };

    const targetUnit = isReviewMode ? reviewUnit : user.unit;
    const unitPlans = plans.filter(p => p.unitName === targetUnit && p.fiscalYear === selectedFiscalYear);
    
    unitPlans.forEach(p => {
      if (["q1", "q2", "q3", "q4"].includes(p.quarter)) {
        nextStatuses[p.quarter] = p.status;
      }
    });
    setStatuses(nextStatuses);

    const extractKpis = (nodes) => {
      let list = [];
      nodes.forEach(p => {
        (p.goals || []).forEach(g => {
          (g.objectives || []).forEach(o => {
            (o.keyActivities || []).forEach(ka => {
              (ka.kpis || []).forEach(k => {
                list.push(k);
              });
            });
          });
        });
      });
      return list;
    };

    const templateKpis = extractKpis(goals);

    templateKpis.forEach(k => {
      const q1Plan = unitPlans.find(p => p.quarter === "q1");
      const q2Plan = unitPlans.find(p => p.quarter === "q2");
      const q3Plan = unitPlans.find(p => p.quarter === "q3");
      const q4Plan = unitPlans.find(p => p.quarter === "q4");

      const q1Act = q1Plan?.activities?.find(a => a.kpiId === k.id);
      const q2Act = q2Plan?.activities?.find(a => a.kpiId === k.id);
      const q3Act = q3Plan?.activities?.find(a => a.kpiId === k.id);
      const q4Act = q4Plan?.activities?.find(a => a.kpiId === k.id);

      nextValues[k.id] = {
        q1_m1: q1Act ? q1Act.targetM1 : "",
        q1_m2: q1Act ? q1Act.targetM2 : "",
        q1_m3: q1Act ? q1Act.targetM3 : "",
        q2_m1: q2Act ? q2Act.targetM1 : "",
        q2_m2: q2Act ? q2Act.targetM2 : "",
        q2_m3: q2Act ? q2Act.targetM3 : "",
        q3_m1: q3Act ? q3Act.targetM1 : "",
        q3_m2: q3Act ? q3Act.targetM2 : "",
        q3_m3: q3Act ? q3Act.targetM3 : "",
        q4_m1: q4Act ? q4Act.targetM1 : "",
        q4_m2: q4Act ? q4Act.targetM2 : "",
        q4_m3: q4Act ? q4Act.targetM3 : "",
        responsible: q1Act?.responsible || q2Act?.responsible || q3Act?.responsible || q4Act?.responsible || targetUnit || ""
      };
    });

    setValues(nextValues);
  }, [goals, plans, selectedFiscalYear, user.unit, isReviewMode, reviewUnit]);

  const handleChange = (kpiId, field, val) => {
    setValues(prev => ({
      ...prev,
      [kpiId]: {
        ...prev[kpiId],
        [field]: val === "" ? "" : Number(val)
      }
    }));
  };

  const handleRespChange = (kpiId, val) => {
    setValues(prev => ({
      ...prev,
      [kpiId]: {
        ...prev[kpiId],
        responsible: val
      }
    }));
  };

  const getKpiSums = (kpiId) => {
    const kVal = values[kpiId] || {};
    const q1_1 = Number(kVal.q1_m1) || 0;
    const q1_2 = Number(kVal.q1_m2) || 0;
    const q1_3 = Number(kVal.q1_m3) || 0;
    const q1Total = q1_1 + q1_2 + q1_3;

    const q2_1 = Number(kVal.q2_m1) || 0;
    const q2_2 = Number(kVal.q2_m2) || 0;
    const q2_3 = Number(kVal.q2_m3) || 0;
    const q2Total = q2_1 + q2_2 + q2_3;

    const q3_1 = Number(kVal.q3_m1) || 0;
    const q3_2 = Number(kVal.q3_m2) || 0;
    const q3_3 = Number(kVal.q3_m3) || 0;
    const q3Total = q3_1 + q3_2 + q3_3;

    const q4_1 = Number(kVal.q4_m1) || 0;
    const q4_2 = Number(kVal.q4_m2) || 0;
    const q4_3 = Number(kVal.q4_m3) || 0;
    const q4Total = q4_1 + q4_2 + q4_3;

    const annualTotal = q1Total + q2Total + q3Total + q4Total;
    return { q1Total, q2Total, q3Total, q4Total, annualTotal, q1_1, q1_2, q1_3, q2_1, q2_2, q2_3, q3_1, q3_2, q3_3, q4_1, q4_2, q4_3 };
  };

  const handleSaveClick = async (status) => {
    setBusy(true);
    try {
      await onSave(values, selectedFiscalYear, status);
    } finally {
      setBusy(false);
    }
  };

  const isQuarterEditable = (quarter) => {
    if (isReadOnly || isReviewMode) return false;
    const status = statuses[quarter];
    return !status || ["draft", "rejected"].includes(status);
  };

  const cellInputStyle = (quarter) => ({
    width: "70px",
    padding: "4px 6px",
    fontSize: "11px",
    textAlign: "center",
    border: isQuarterEditable(quarter) ? "0.5px solid var(--color-border-secondary)" : "none",
    borderRadius: "4px",
    background: isQuarterEditable(quarter) ? "#ffffff" : "#F1F5F9",
    color: isQuarterEditable(quarter) ? "#111827" : "var(--color-text-secondary)"
  });

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label style={{ fontSize: 13, fontWeight: 500 }}>Select Fiscal Year:</label>
          <select value={selectedFiscalYear} onChange={e => setSelectedFiscalYear(e.target.value)} style={{ fontSize: 12, padding: "5px 10px", borderRadius: 4, border: "0.5px solid var(--color-border-secondary)" }}>
            {(fiscalYears || []).map(fy => <option key={fy.id} value={fy.name}>{fy.name}</option>)}
          </select>
        </div>
        
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)" }}>Plan Status:</div>
          <StatusPill status={overallPlanStatus} />
        </div>
      </div>

      <div className="spreadsheet-container">
        {goals.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "var(--color-text-secondary)" }}>
            No goals template available.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="spreadsheet-table">
              <thead>
                <tr>
                  <th rowSpan={2} style={{ width: 70 }}>ስትራቴጂክ ዓላማ</th>
                  <th rowSpan={2} style={{ minWidth: 320 }}>ቁልፍ የውጤት አመላካች (KPI)</th>
                  <th rowSpan={2} style={{ width: 70, textAlign: "center" }}>መለኪያ</th>
                  <th rowSpan={2} style={{ width: 70, textAlign: "center" }}>መነሻ</th>
                  <th rowSpan={2} style={{ width: 90, textAlign: "center" }}>የዓመት ዕቅድ</th>
                  
                  <th colSpan={4} style={{ textAlign: "center", borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>Q1 (Quarter 1)</th>
                  <th colSpan={4} style={{ textAlign: "center", borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>Q2 (Quarter 2)</th>
                  <th colSpan={4} style={{ textAlign: "center", borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>Q3 (Quarter 3)</th>
                  <th colSpan={4} style={{ textAlign: "center", borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>Q4 (Quarter 4)</th>
                  
                  <th rowSpan={2} style={{ width: 140 }}>አስፈጻሚ አካል</th>
                  {isReviewMode && <th rowSpan={2} style={{ width: 160, textAlign: "center" }}>እርምጃ (Action)</th>}
                </tr>
                <tr>
                  {/* Q1 Months */}
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>ሐምሌ</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>ነሐሴ</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>መስከረም</th>
                  <th style={{ width: 75, textAlign: "center", fontSize: "10px", fontWeight: "bold", background: "#0B3C66" }}>Total</th>
                  
                  {/* Q2 Months */}
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>ጥቅምት</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>ህዳር</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>ታኅሣሥ</th>
                  <th style={{ width: 75, textAlign: "center", fontSize: "10px", fontWeight: "bold", background: "#0B3C66" }}>Total</th>
                  
                  {/* Q3 Months */}
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>ጥር</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>የካቲት</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>መጋቢት</th>
                  <th style={{ width: 75, textAlign: "center", fontSize: "10px", fontWeight: "bold", background: "#0B3C66" }}>Total</th>
                  
                  {/* Q4 Months */}
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>ሚያዝያ</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>ግንቦት</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>ሰኔ</th>
                  <th style={{ width: 75, textAlign: "center", fontSize: "10px", fontWeight: "bold", background: "#0B3C66" }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {goals.flatMap(program => {
                  const programRow = (
                    <tr key={`p-${program.id}`} style={{ background: "#F8FAFC", fontWeight: 700, borderLeft: "4px solid #0F4C81" }}>
                      <td colSpan={isReviewMode ? 23 : 22} style={{ padding: "10px 12px", color: "#0F4C81", fontSize: "13px" }}>ፕሮግራም:- {program.name}</td>
                    </tr>
                  );

                  const goalRows = (program.goals || []).flatMap((goal, gIdx) => {
                    const goalPlans = isReviewMode ? plans.filter(p => 
                      p.unitName === reviewUnit && 
                      p.fiscalYear === selectedFiscalYear && 
                      p.goalId === goal.id &&
                      ["submitted", "reviewed"].includes(p.status)
                    ) : [];

                    const resettableGoalPlans = isReviewMode && user.role === "system_admin" ? plans.filter(p => 
                      p.unitName === reviewUnit && 
                      p.fiscalYear === selectedFiscalYear && 
                      p.goalId === goal.id &&
                      ["submitted", "reviewed", "approved"].includes(p.status)
                    ) : [];

                    const goalRow = (
                      <tr key={`g-${goal.id}`} style={{ background: "#F8FAFC", fontWeight: 700, borderLeft: "4px solid #F5A623" }}>
                        <td colSpan={isReviewMode ? 23 : 22} style={{ padding: "10px 12px", color: "#1E293B", fontSize: "12px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span>ግብ {gIdx + 1}: {goal.name}</span>
                            <div style={{ display: "flex", gap: 8 }}>
                              {isReviewMode && goalPlans.length > 0 && (
                                <button
                                  onClick={() => onApprove(goalPlans.map(p => p.id))}
                                  style={{
                                    padding: "4px 10px",
                                    fontSize: "11px",
                                    background: "#16A34A",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    fontWeight: 500,
                                    marginLeft: 12
                                  }}
                                >
                                  Approve Goal ({goalPlans.length} plans)
                                </button>
                              )}
                              {isReviewMode && resettableGoalPlans.length > 0 && user.role === "system_admin" && (
                                <button
                                  onClick={() => {
                                    const confirmReset = window.confirm(`Are you sure you want to reset all ${resettableGoalPlans.length} plans under this goal to draft?`);
                                    if (confirmReset) {
                                      const note = window.prompt("Optional: Enter reset reason/comment:");
                                      if (note !== null) {
                                        onReset(resettableGoalPlans.map(p => p.id), note.trim() || undefined);
                                      }
                                    }
                                  }}
                                  style={{
                                    padding: "4px 10px",
                                    fontSize: "11px",
                                    background: "#D97706",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    fontWeight: 500,
                                    marginLeft: 12
                                  }}
                                >
                                  Reset Goal ({resettableGoalPlans.length} plans)
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );

                    const objectiveRows = (goal.objectives || []).flatMap(obj => {
                      const objRow = (
                        <tr key={`o-${obj.id}`} style={{ background: "#FFFFFF", fontWeight: 600, borderLeft: "4px solid #10B981" }}>
                          <td style={{ padding: "8px 12px", color: "#334155", fontSize: "11.5px" }}>{obj.code}.</td>
                          <td style={{ padding: "8px 12px", color: "#334155", fontSize: "11.5px" }}>{obj.name}</td>
                          {Array.from({ length: isReviewMode ? 21 : 20 }).map((_, idx) => (
                            <td key={idx} style={{ background: "#FFFFFF" }}></td>
                          ))}
                        </tr>
                      );

                      const kaRows = (obj.keyActivities || []).flatMap(ka => {
                        const kaRow = (
                          <tr key={`ka-row-${ka.id}`} style={{ background: "#FFFFFF", fontWeight: 600, borderLeft: "4px solid #8B5CF6" }}>
                            <td style={{ padding: "8px 12px", background: "#FFFFFF" }}></td>
                            <td style={{ padding: "8px 12px", color: "#475569", fontSize: "11px", fontStyle: "italic" }}>ዋ.ተ {ka.name}</td>
                            {Array.from({ length: isReviewMode ? 21 : 20 }).map((_, idx) => (
                              <td key={idx} style={{ background: "#FFFFFF" }}></td>
                            ))}
                          </tr>
                        );

                        const kpiRows = (ka.kpis || []).map(kp => {
                          const sums = getKpiSums(kp.id);
                          return (
                            <tr key={`kpi-row-${kp.id}`}>
                              <td></td>
                              <td style={{ fontWeight: 500 }}>{kp.name}</td>
                              <td style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>{kp.unit}</td>
                              <td style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>{kp.baseline}</td>
                              {/* Annual Target */}
                              <td style={{ textAlign: "center", fontWeight: "bold", background: "#F8FAFC" }}>{sums.annualTotal}</td>
                              
                              {/* Q1 Month 1 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q1_m1 ?? ""} disabled={!isQuarterEditable("q1")} onChange={e => handleChange(kp.id, "q1_m1", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q1 Month 2 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q1_m2 ?? ""} disabled={!isQuarterEditable("q1")} onChange={e => handleChange(kp.id, "q1_m2", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q1 Month 3 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q1_m3 ?? ""} disabled={!isQuarterEditable("q1")} onChange={e => handleChange(kp.id, "q1_m3", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q1 Total */}
                              <td style={{ textAlign: "center", fontWeight: "bold", background: "#F8FAFC" }}>{sums.q1Total}</td>
                              
                              {/* Q2 Month 1 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q2_m1 ?? ""} disabled={!isQuarterEditable("q2")} onChange={e => handleChange(kp.id, "q2_m1", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q2 Month 2 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q2_m2 ?? ""} disabled={!isQuarterEditable("q2")} onChange={e => handleChange(kp.id, "q2_m2", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q2 Month 3 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q2_m3 ?? ""} disabled={!isQuarterEditable("q2")} onChange={e => handleChange(kp.id, "q2_m3", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q2 Total */}
                              <td style={{ textAlign: "center", fontWeight: "bold", background: "#F8FAFC" }}>{sums.q2Total}</td>
                              
                              {/* Q3 Month 1 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q3_m1 ?? ""} disabled={!isQuarterEditable("q3")} onChange={e => handleChange(kp.id, "q3_m1", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q3 Month 2 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q3_m2 ?? ""} disabled={!isQuarterEditable("q3")} onChange={e => handleChange(kp.id, "q3_m2", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q3 Month 3 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q3_m3 ?? ""} disabled={!isQuarterEditable("q3")} onChange={e => handleChange(kp.id, "q3_m3", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q3 Total */}
                              <td style={{ textAlign: "center", fontWeight: "bold", background: "#F8FAFC" }}>{sums.q3Total}</td>
                              
                              {/* Q4 Month 1 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q4_m1 ?? ""} disabled={!isQuarterEditable("q4")} onChange={e => handleChange(kp.id, "q4_m1", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q4 Month 2 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q4_m2 ?? ""} disabled={!isQuarterEditable("q4")} onChange={e => handleChange(kp.id, "q4_m2", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q4 Month 3 Target */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.q4_m3 ?? ""} disabled={!isQuarterEditable("q4")} onChange={e => handleChange(kp.id, "q4_m3", e.target.value)} className="spreadsheet-input" />
                              </td>
                              {/* Q4 Total */}
                              <td style={{ textAlign: "center", fontWeight: "bold", background: "#F8FAFC" }}>{sums.q4Total}</td>

                              {/* Responsible Unit */}
                              <td className="cell-padding-0">
                                {!isReadOnly && !isReviewMode && ["q1", "q2", "q3", "q4"].some(q => isQuarterEditable(q)) ? (
                                  <input type="text" value={values[kp.id]?.responsible ?? ""} onChange={e => handleRespChange(kp.id, e.target.value)} className="spreadsheet-input spreadsheet-input-left" />
                                ) : (
                                  <span style={{ fontSize: "11px", color: "var(--color-text-secondary)", padding: "6px 8px", display: "block" }}>{values[kp.id]?.responsible || "—"}</span>
                                )}
                              </td>

                              {/* Action Column for Reviewers */}
                              {isReviewMode && (
                                <td style={{ border: "1px solid #E2E8F0", padding: "4px 6px", textAlign: "center" }}>
                                  {(() => {
                                    const kaPlans = plans.filter(p => p.unitName === reviewUnit && p.fiscalYear === selectedFiscalYear && p.keyActivityId === ka.id);
                                    const isKpiPlanned = kaPlans.some(p => (p.activities || []).some(act => act.kpiId === kp.id));
                                    if (!isKpiPlanned) return <span style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>Not planned</span>;

                                    const planStatuses = kaPlans.map(p => p.status);
                                    let overallStatus = "draft";
                                    if (planStatuses.every(s => s === "approved")) {
                                      overallStatus = "approved";
                                    } else if (planStatuses.includes("rejected")) {
                                      overallStatus = "rejected";
                                    } else if (planStatuses.includes("draft")) {
                                      overallStatus = "draft";
                                    } else if (planStatuses.includes("submitted")) {
                                      overallStatus = "submitted";
                                    } else if (planStatuses.includes("reviewed")) {
                                      overallStatus = "reviewed";
                                    } else {
                                      overallStatus = planStatuses[0] || "draft";
                                    }

                                    const isSystemAdmin = user.role === "system_admin";
                                    const showReset = isSystemAdmin && ["submitted", "reviewed", "approved"].includes(overallStatus);
                                    const planIds = kaPlans.map(p => p.id);

                                    if (["submitted", "reviewed"].includes(overallStatus)) {
                                      return (
                                        <div style={{ display: "flex", gap: 4, justifyContent: "center", alignItems: "center" }}>
                                          {!isSystemAdmin && (
                                            <>
                                              <button
                                                onClick={() => onApprove(planIds)}
                                                style={{
                                                  padding: "3px 8px",
                                                  fontSize: "10px",
                                                  background: "#16A34A",
                                                  color: "#fff",
                                                  border: "none",
                                                  borderRadius: "4px",
                                                  cursor: "pointer",
                                                  fontWeight: 500
                                                }}
                                              >
                                                Approve
                                              </button>
                                              <button
                                                onClick={() => onReject(planIds)}
                                                style={{
                                                  padding: "3px 8px",
                                                  fontSize: "10px",
                                                  background: "#DC2626",
                                                  color: "#fff",
                                                  border: "none",
                                                  borderRadius: "4px",
                                                  cursor: "pointer",
                                                  fontWeight: 500
                                                }}
                                              >
                                                Return
                                              </button>
                                              {onForward && (
                                                <button
                                                  onClick={() => onForward(planIds)}
                                                  style={{
                                                    padding: "3px 8px",
                                                    fontSize: "10px",
                                                    background: "#2563EB",
                                                    color: "#fff",
                                                    border: "none",
                                                    borderRadius: "4px",
                                                    cursor: "pointer",
                                                    fontWeight: 500
                                                  }}
                                                >
                                                  Forward
                                                </button>
                                              )}
                                            </>
                                          )}
                                          {showReset && (
                                            <button
                                              onClick={() => {
                                                const note = window.prompt("Optional: Enter reset reason/comment:");
                                                if (note !== null) {
                                                  onReset(planIds, note.trim() || undefined);
                                                }
                                              }}
                                              style={{
                                                padding: "3px 8px",
                                                fontSize: "10px",
                                                background: "#D97706",
                                                color: "#fff",
                                                border: "none",
                                                borderRadius: "4px",
                                                cursor: "pointer",
                                                fontWeight: 500
                                              }}
                                            >
                                              Reset
                                            </button>
                                          )}
                                        </div>
                                      );
                                    }

                                    if (overallStatus === "approved" && showReset) {
                                      return (
                                        <div style={{ display: "flex", gap: 6, justifyContent: "center", alignItems: "center" }}>
                                          <StatusPill status={overallStatus} />
                                          <button
                                            onClick={() => {
                                              const note = window.prompt("Optional: Enter reset reason/comment:");
                                              if (note !== null) {
                                                onReset(planIds, note.trim() || undefined);
                                              }
                                            }}
                                            style={{
                                              padding: "3px 8px",
                                              fontSize: "10px",
                                              background: "#D97706",
                                              color: "#fff",
                                              border: "none",
                                              borderRadius: "4px",
                                              cursor: "pointer",
                                              fontWeight: 500
                                            }}
                                          >
                                            Reset
                                          </button>
                                        </div>
                                      );
                                    }

                                    return <StatusPill status={overallStatus} />;
                                  })()}
                                </td>
                              )}
                            </tr>
                          );
                        });

                        return [kaRow, ...kpiRows];
                      });

                      return [objRow, ...kaRows];
                    });

                    return [goalRow, ...objectiveRows];
                  });

                  return [programRow, ...goalRows];
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!isReadOnly && ["q1", "q2", "q3", "q4"].some(q => isQuarterEditable(q)) && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 16 }}>
          <button
            onClick={() => handleSaveClick("draft")}
            disabled={busy}
            style={{
              padding: "8px 16px",
              fontSize: "12px",
              fontWeight: 500,
              background: "none",
              border: "0.5px solid var(--color-border-secondary)",
              borderRadius: "var(--border-radius-md)",
              cursor: busy ? "not-allowed" : "pointer"
            }}
          >
            Save Draft
          </button>
          <button
            onClick={() => handleSaveClick("submitted")}
            disabled={busy}
            style={{
              padding: "8px 18px",
              fontSize: "12px",
              fontWeight: 500,
              background: "#16A34A",
              color: "#fff",
              border: "none",
              borderRadius: "var(--border-radius-md)",
              cursor: busy ? "not-allowed" : "pointer"
            }}
          >
            Submit Plan for Review
          </button>
        </div>
      )}
    </div>
  );
}

/* ─── Organization (units / departments / colleges / offices) ─── */
function OrgTreeNode({ unit, allUnits, onEdit, onRemove, depth = 0 }) {
  const children = allUnits.filter(u => u.parent_id === unit.id);
  const parent = unit.parent_id ? allUnits.find(x => x.id === unit.parent_id) : null;

  return (
    <div style={{
      marginLeft: depth > 0 ? 20 : 0,
      marginTop: 4,
      borderLeft: depth > 0 ? "1.5px dashed var(--color-border-secondary)" : "none",
      paddingLeft: depth > 0 ? 12 : 0,
      display: "flex",
      flexDirection: "column",
      gap: 4
    }}>
      <Card style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", background: "var(--color-background-primary)" }}>
        <div style={{ width: 28, height: 28, borderRadius: 6, background: "var(--color-background-secondary)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-secondary)" }}>
          <i className={`ti ti-${ORG_KINDS[unit.kind]?.icon || "category"}`} style={{ fontSize: 14 }} aria-hidden />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 500 }}>
            {unit.name} {unit.code && <span style={{ fontSize: 10, color: "var(--color-text-tertiary)" }}>· {unit.code}</span>}
          </div>
          <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>
            {ORG_KINDS[unit.kind]?.label || unit.kind}
            {parent && ` · under ${parent.name}`}
          </div>
        </div>
        <button onClick={() => onEdit(unit)} title="Edit" style={{ background: "none", border: "0.5px solid var(--color-border-tertiary)", padding: "3px 6px", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "var(--color-text-secondary)" }}>
          <i className="ti ti-pencil" style={{ fontSize: 12 }} aria-hidden />
        </button>
        <button onClick={() => { if (confirm(`Remove "${unit.name}"?`)) onRemove(unit.id); }} title="Remove" style={{ background: "none", border: "0.5px solid var(--color-border-tertiary)", padding: "3px 6px", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "#A33" }}>
          <i className="ti ti-trash" style={{ fontSize: 12 }} aria-hidden />
        </button>
      </Card>
      {children.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 8 }}>
          {children.map(child => (
            <OrgTreeNode
              key={child.id}
              unit={child}
              allUnits={allUnits}
              onEdit={onEdit}
              onRemove={onRemove}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OrgView({ orgUnits, onAdd, onEdit, onRemove }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const empty = { name: "", code: "", kind: "department", wing: "academic", parentId: "" };
  const [f, setF] = useState(empty);
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const [busy, setBusy] = useState(false);

  function startAdd() { setEditing(null); setF(empty); setOpen(true); }
  function startEdit(u) {
    setEditing(u);
    setF({ name: u.name || "", code: u.code || "", kind: u.kind || "unit", wing: u.wing || "", parentId: u.parent_id || "" });
    setOpen(true);
  }
  function cancel() { setEditing(null); setF(empty); setOpen(false); }

  async function submit(e) {
    e.preventDefault();
    if (!f.name.trim()) return;
    setBusy(true);
    try {
      const payload = { name: f.name.trim(), code: f.code.trim(), kind: f.kind, wing: f.wing || null, parentId: f.parentId || null };
      if (editing) await onEdit(editing.id, payload);
      else await onAdd(payload);
      setF(empty); setEditing(null); setOpen(false);
    } finally { setBusy(false); }
  }

  const inputSty = { width: "100%", padding: "8px 10px", fontSize: 13, border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontFamily: "inherit" };
  const labelSty = { fontSize: 11, color: "var(--color-text-secondary)", fontWeight: 500, display: "block", marginBottom: 4 };

  const grouped = [
    ...Object.entries(WINGS).map(([k, w]) => ({ key: k, label: w.full, color: w.hex, members: orgUnits.filter(u => u.wing === k) })),
    { key: "none", label: "University-wide / No wing", color: "#534AB7", members: orgUnits.filter(u => !u.wing) },
  ];

  return (
    <div style={{ maxWidth: 760 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
          {orgUnits.length} entr{orgUnits.length === 1 ? "y" : "ies"} · Colleges, departments, units & offices
        </div>
        <button onClick={open ? cancel : startAdd} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 12px", fontSize: 12, fontWeight: 500, background: open ? "var(--color-background-secondary)" : "#185FA5", color: open ? "var(--color-text-primary)" : "#fff", border: "none", borderRadius: "var(--border-radius-md)", cursor: "pointer" }}>
          <i className={`ti ti-${open ? "x" : "plus"}`} aria-hidden />
          {open ? "Cancel" : "Add entry"}
        </button>
      </div>

      {open && (
        <form onSubmit={submit} style={{ marginBottom: 24, padding: 16, border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", background: "var(--color-background-primary)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ gridColumn: "1 / -1", fontSize: 13, fontWeight: 500 }}>{editing ? `Edit ${editing.name}` : "New organizational entry"}</div>

          <div style={{ gridColumn: "1 / -1" }}>
            <label style={labelSty}>Name</label>
            <input style={inputSty} value={f.name} onChange={e => set("name", e.target.value)} required maxLength={160} placeholder="e.g. College of Engineering" />
          </div>
          <div>
            <label style={labelSty}>Short code (optional)</label>
            <input style={inputSty} value={f.code} onChange={e => set("code", e.target.value)} maxLength={20} placeholder="e.g. COE" />
          </div>
          <div>
            <label style={labelSty}>Kind</label>
            <select style={inputSty} value={f.kind} onChange={e => set("kind", e.target.value)}>
              {Object.entries(ORG_KINDS).map(([k, v]) => (<option key={k} value={k}>{v.label}</option>))}
            </select>
          </div>
          <div>
            <label style={labelSty}>Wing</label>
            <select style={inputSty} value={f.wing} onChange={e => set("wing", e.target.value)}>
              <option value="">University-wide</option>
              {Object.entries(WINGS).map(([k, w]) => (<option key={k} value={k}>{w.full}</option>))}
            </select>
          </div>
          <div>
            <label style={labelSty}>Parent (optional)</label>
            <select style={inputSty} value={f.parentId} onChange={e => set("parentId", e.target.value)}>
              <option value="">— None —</option>
              {orgUnits.filter(u => !editing || u.id !== editing.id).map(u => (
                <option key={u.id} value={u.id}>{u.name} · {ORG_KINDS[u.kind]?.label || u.kind}</option>
              ))}
            </select>
          </div>

          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
            <button type="button" onClick={cancel} style={{ padding: "7px 14px", fontSize: 12, fontWeight: 500, background: "transparent", color: "var(--color-text-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", cursor: "pointer" }}>Cancel</button>
            <button type="submit" disabled={busy} style={{ padding: "7px 14px", fontSize: 12, fontWeight: 500, background: "#185FA5", color: "#fff", border: "none", borderRadius: "var(--border-radius-md)", cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.6 : 1 }}>{busy ? "Saving…" : (editing ? "Save" : "Create")}</button>
          </div>
        </form>
      )}

      {grouped.map(g => {
        const roots = g.members.filter(u => !u.parent_id || !orgUnits.some(p => p.id === u.parent_id));
        return (
          <div key={g.key} style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <div style={{ width: 3, height: 16, background: g.color, borderRadius: 99 }} />
              <span style={{ fontSize: 13, fontWeight: 500 }}>{g.label}</span>
              <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>· {g.members.length}</span>
            </div>
            {g.members.length === 0 ? (
              <div style={{ fontSize: 12, color: "var(--color-text-tertiary)", padding: "8px 12px", border: "0.5px dashed var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)" }}>No entries.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {roots.map(u => (
                  <OrgTreeNode
                    key={u.id}
                    unit={u}
                    allUnits={orgUnits}
                    onEdit={startEdit}
                    onRemove={onRemove}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Fiscal Years View (Admin only) ─── */
function FiscalYearsView({ fiscalYears, onAdd, onEdit, onDelete, onToggleActive }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  function startAdd() {
    setEditing(null);
    setName("");
    setOpen(true);
  }

  function startEdit(fy) {
    setEditing(fy);
    setName(fy.name);
    setOpen(true);
  }

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      if (editing) {
        await onEdit(editing.id, name.trim());
      } else {
        await onAdd(name.trim());
      }
      setName("");
      setEditing(null);
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>Fiscal Years</h3>
          <p style={{ fontSize: 11, color: "var(--color-text-secondary)", margin: "2px 0 0" }}>Set and configure fiscal years for plans and reports.</p>
        </div>
        <button onClick={startAdd} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, padding: "6px 12px", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", fontWeight: 500 }}>
          <i className="ti ti-plus" style={{ fontSize: 13 }} /> Add Year
        </button>
      </div>

      <Card style={{ padding: "1rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {fiscalYears.map(fy => (
            <div key={fy.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 8 }}>
                  {fy.name}
                  {fy.is_active && (
                    <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 99, background: "#EAF3DE", color: "#27500A", fontWeight: 500 }}>Active</span>
                  )}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <button onClick={() => onToggleActive(fy.id, !fy.is_active)} style={{ fontSize: 11, padding: "4px 8px", background: fy.is_active ? "#F1F5F9" : "#185FA5", color: fy.is_active ? "var(--color-text-primary)" : "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontWeight: 500 }}>
                  {fy.is_active ? "Deactivate" : "Activate"}
                </button>
                <button onClick={() => startEdit(fy)} style={{ background: "none", border: "0.5px solid var(--color-border-tertiary)", padding: "4px 7px", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "var(--color-text-secondary)" }} title="Edit">
                  <i className="ti ti-pencil" style={{ fontSize: 13 }} />
                </button>
                <button onClick={() => { if (confirm(`Delete fiscal year "${fy.name}"?`)) onDelete(fy.id); }} style={{ background: "none", border: "0.5px solid var(--color-border-tertiary)", padding: "4px 7px", borderRadius: "var(--border-radius-md)", cursor: "pointer", color: "#A33" }} title="Delete">
                  <i className="ti ti-trash" style={{ fontSize: 13 }} />
                </button>
              </div>
            </div>
          ))}
          {fiscalYears.length === 0 && (
            <div style={{ padding: "1.5rem", textAlign: "center", color: "var(--color-text-secondary)", fontSize: 12 }}>No fiscal years configured. Add one to get started.</div>
          )}
        </div>
      </Card>

      {open && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 450, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setOpen(false)}>
          <div style={{ background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)", border: "0.5px solid var(--color-border-tertiary)", width: "100%", maxWidth: 360, padding: "1.25rem" }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{editing ? "Edit Fiscal Year" : "Add Fiscal Year"}</div>
              <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: "var(--color-text-secondary)" }}><i className="ti ti-x" /></button>
            </div>
            <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: 11, color: "var(--color-text-secondary)", fontWeight: 500, display: "block", marginBottom: 4 }}>Fiscal Year Name</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. 2019 E.C. (2026/27)" style={{ width: "100%", padding: "8px 10px", fontSize: 13, border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-md)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontFamily: "inherit" }} required />
              </div>
              <div style={{ display: "flex", gap: 6, justifyContent: "flex-end", marginTop: 8 }}>
                <button type="button" onClick={() => setOpen(false)} style={{ fontSize: 12, padding: "6px 12px", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer" }}>Cancel</button>
                <button type="submit" disabled={busy} style={{ fontSize: 12, padding: "6px 14px", border: "none", borderRadius: "var(--border-radius-md)", background: "#185FA5", color: "#fff", fontWeight: 500, cursor: "pointer" }}>
                  {busy ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── User picker modal ─── */
function UserPickerModal({ users, current, onSelect, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 400, display: "flex", alignItems: "flex-end", justifyContent: "flex-start", padding: "0 0 0 0" }} onClick={onClose}>
      <div style={{ background: "var(--color-background-primary)", borderTop: "0.5px solid var(--color-border-tertiary)", borderRight: "0.5px solid var(--color-border-tertiary)", width: 260, maxHeight: "80vh", overflowY: "auto", borderTopRightRadius: 16, padding: "1rem 0.75rem" }} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 12, padding: "0 4px" }}>Switch user (demo)</div>
        {[...Object.entries(WINGS).map(([k, w]) => ({ key: k, label: w.full, members: users.filter(u => u.wing === k) })),
        { key: "cross", label: "Cross-wing", members: users.filter(u => !u.wing) }].map(group => (
          <div key={group.key} style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 10, color: "var(--color-text-secondary)", fontWeight: 500, letterSpacing: "0.06em", padding: "2px 6px 4px", textTransform: "uppercase" }}>{group.label}</div>
            {group.members.map(u => (
              <button key={u.id} onClick={() => onSelect(u)} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "7px 6px", background: current.id === u.id ? "var(--color-background-secondary)" : "transparent", border: "none", cursor: "pointer", borderRadius: "var(--border-radius-md)", marginBottom: 1, textAlign: "left" }}>
                <Av initials={u.avatar} size={28} wing={u.wing} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-primary)" }}>{u.name}</div>
                  <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{ROLE_LABELS[u.role]}</div>
                </div>
                {current.id === u.id && <i className="ti ti-check" style={{ fontSize: 13, color: "#3B6D11", marginLeft: "auto" }} aria-hidden />}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Plan detail modal ─── */
function PlanDetailModal({ plan, goals, user, onClose, onSubmit, onApprove, onForward, onReject, onReset }) {
  const program = goals.find(p => p.id === plan.programId);
  const goal = findGoal(goals, plan.goalId);
  const obj = findObjective(goals, plan.objectiveId);
  const ka = findKeyActivity(goals, plan.keyActivityId);
  const q = QUARTERS.find(q => q.id === plan.quarter);
  const [note, setNote] = useState("");
  const [showReturn, setShowReturn] = useState(false);

  const STATUS_STEPS = ["draft", "submitted", "reviewed", "approved"];
  const curStep = STATUS_STEPS.indexOf(plan.status);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 300, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "2rem 1rem", overflowY: "auto" }} onClick={onClose}>
      <div style={{ background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)", border: "0.5px solid var(--color-border-tertiary)", width: "100%", maxWidth: 660, padding: "1.5rem" }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 6 }}>{plan.unitName}</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <WingPill wing={plan.wing} />
              <span style={{ fontSize: 11, background: "var(--color-background-secondary)", color: "var(--color-text-secondary)", padding: "2px 8px", borderRadius: 99 }}>{q?.label} · {q?.period}</span>
              <StatusPill status={plan.status} />
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "var(--color-text-secondary)", padding: 4 }}><i className="ti ti-x" aria-hidden /></button>
        </div>

        {/* Progress stepper */}
        {plan.status !== "rejected" && (
          <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 16, padding: "10px 0" }}>
            {STATUS_STEPS.map((st, i) => {
              const done = i <= curStep;
              const active = i === curStep;
              return (
                <div key={st} style={{ display: "flex", alignItems: "center", flex: i < STATUS_STEPS.length - 1 ? 1 : "auto" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                    <div style={{ width: 22, height: 22, borderRadius: "50%", background: done ? "#185FA5" : "var(--color-background-secondary)", border: `1.5px solid ${done ? "#185FA5" : "var(--color-border-tertiary)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {done && i < curStep ? <i className="ti ti-check" style={{ fontSize: 11, color: "#fff" }} aria-hidden /> : <span style={{ fontSize: 9, fontWeight: 500, color: done ? "#fff" : "var(--color-text-secondary)" }}>{i + 1}</span>}
                    </div>
                    <span style={{ fontSize: 9, color: active ? "#185FA5" : "var(--color-text-secondary)", fontWeight: active ? 500 : 400, whiteSpace: "nowrap" }}>{STATUS[st]?.label}</span>
                  </div>
                  {i < STATUS_STEPS.length - 1 && <div style={{ flex: 1, height: 1.5, background: i < curStep ? "#185FA5" : "var(--color-border-tertiary)", margin: "0 4px", marginBottom: 14 }} />}
                </div>
              );
            })}
          </div>
        )}

        {/* Goal / objective */}
        <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "10px 12px", marginBottom: 14 }}>
          {program && <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 3 }}><strong>Program {program.code}:</strong> {program.name}</div>}
          {goal && <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 3 }}><strong>Goal {goal.code}:</strong> {goal.name}</div>}
          {obj && <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 3 }}><strong>Objective {obj.code}:</strong> {obj.name}</div>}
          {ka && <div style={{ fontSize: 12, fontWeight: 500, marginTop: 6 }}><strong>Key Activity {ka.code}:</strong> {ka.name}</div>}
          {plan.annualTarget > 0 && <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 4 }}><strong>Annual target for objective:</strong> {plan.annualTarget}</div>}
        </div>

        {/* Activities table */}
        <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 8 }}>Activities — {q?.label} ({q?.period})</div>
        <div style={{ overflowX: "auto", marginBottom: 14 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, tableLayout: "fixed" }}>
            <colgroup><col style={{ width: "36%" }} /><col style={{ width: "9%" }} /><col style={{ width: "11%" }} /><col style={{ width: "11%" }} /><col style={{ width: "11%" }} /><col style={{ width: "10%" }} /><col style={{ width: "12%" }} /></colgroup>
            <thead>
              <tr style={{ background: "var(--color-background-secondary)" }}>
                <th style={{ textAlign: "left", padding: "6px 8px", fontWeight: 500, color: "var(--color-text-secondary)", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>Activity</th>
                <th style={{ padding: "6px 6px", fontWeight: 500, color: "var(--color-text-secondary)", borderBottom: "0.5px solid var(--color-border-tertiary)", textAlign: "center" }}>Target</th>
                {q?.months.map(m => <th key={m} style={{ padding: "6px 6px", fontWeight: 500, color: "var(--color-text-secondary)", borderBottom: "0.5px solid var(--color-border-tertiary)", textAlign: "center" }}>{m}</th>)}
                <th style={{ padding: "6px 6px", fontWeight: 500, color: "var(--color-text-secondary)", borderBottom: "0.5px solid var(--color-border-tertiary)", textAlign: "center" }}>Sum</th>
                <th style={{ padding: "6px 8px", fontWeight: 500, color: "var(--color-text-secondary)", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>Responsible</th>
              </tr>
            </thead>
            <tbody>
              {(plan.activities || []).map(a => {
                const sum = a.m1 + a.m2 + a.m3;
                const pct = a.target > 0 ? Math.min(100, Math.round((sum / a.target) * 100)) : 0;
                const kp = ka?.kpis?.find(k => k.id === a.kpiId);
                return (
                  <tr key={a.id} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    <td style={{ padding: "7px 8px" }}>
                      <div style={{ fontWeight: 500 }}>{a.name}</div>
                      {kp && (
                        <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>
                          Unit: {kp.unit} · Baseline: {kp.baseline}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: "7px 6px", textAlign: "center", fontWeight: 500 }}>{a.target}</td>
                    <td style={{ padding: "7px 6px", textAlign: "center", color: "var(--color-text-secondary)" }}>{a.m1}</td>
                    <td style={{ padding: "7px 6px", textAlign: "center", color: "var(--color-text-secondary)" }}>{a.m2}</td>
                    <td style={{ padding: "7px 6px", textAlign: "center", color: "var(--color-text-secondary)" }}>{a.m3}</td>
                    <td style={{ padding: "7px 6px", textAlign: "center" }}>
                      <span style={{ fontSize: 10, fontWeight: 500, color: pct >= 100 ? "#27500A" : pct >= 50 ? "#633806" : "var(--color-text-secondary)" }}>{sum} <span style={{ opacity: 0.7 }}>({pct}%)</span></span>
                    </td>
                    <td style={{ padding: "7px 8px", color: "var(--color-text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.responsible}</td>
                  </tr>
                );
              })}
              {(!plan.activities || plan.activities.length === 0) && <tr><td colSpan={7} style={{ padding: "1.5rem", textAlign: "center", color: "var(--color-text-secondary)" }}>No activities</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Comments */}
        {plan.comments?.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 8 }}>Revision notes</div>
            {plan.comments.map((c, i) => (
              <div key={i} style={{ padding: "8px 12px", background: "#FCEBEB", borderRadius: "var(--border-radius-md)", marginBottom: 6, borderLeft: "3px solid #A32D2D", borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}>
                <div style={{ fontSize: 11, color: "#791F1F", fontWeight: 500, marginBottom: 3 }}>{c.by} · {c.at}</div>
                <div style={{ fontSize: 12, color: "var(--color-text-primary)" }}>{c.text}</div>
              </div>
            ))}
          </div>
        )}

        {/* Return inline */}
        {showReturn && (
          <div style={{ marginBottom: 14, padding: "12px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)" }}>
            <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Explain what needs to be revised…" rows={3} style={{ width: "100%", fontSize: 12, borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", padding: "8px 10px", resize: "vertical", boxSizing: "border-box" }} />
          </div>
        )}

        {/* Actions */}
        <Divider style={{ marginBottom: 12 }} />
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
          {plan.status === "draft" && plan.userId === user.id && (
            <button onClick={() => onSubmit(plan.id)} style={{ fontSize: 12, padding: "7px 16px", border: "0.5px solid #185FA5", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#185FA5", fontWeight: 500 }}>Submit for review</button>
          )}
          {plan.status === "submitted" && canReview(user.role, plan.wing) && (<>
            <button onClick={() => onForward(plan.id)} style={{ fontSize: 12, padding: "7px 14px", border: "0.5px solid #185FA5", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#185FA5" }}>Forward ↑</button>
            <button onClick={() => onApprove(plan.id)} style={{ fontSize: 12, padding: "7px 14px", border: "0.5px solid #3B6D11", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#27500A", fontWeight: 500 }}>Approve</button>
            {!showReturn
              ? <button onClick={() => setShowReturn(true)} style={{ fontSize: 12, padding: "7px 14px", border: "0.5px solid #A32D2D", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#791F1F" }}>Return for revision</button>
              : <button onClick={() => { if (note.trim()) { onReject(plan.id, note.trim()); } }} style={{ fontSize: 12, padding: "7px 14px", border: "0.5px solid #A32D2D", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#791F1F", fontWeight: 500 }}>Send return</button>
            }
          </>)}
          {user.role === ROLES.SYSTEM_ADMIN && ["submitted", "reviewed", "approved"].includes(plan.status) && (<>
            {!showReturn
              ? <button onClick={() => setShowReturn(true)} style={{ fontSize: 12, padding: "7px 14px", border: "0.5px solid #D97706", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#B45309", fontWeight: 500 }}>Reset to Draft</button>
              : <button onClick={() => onReset(plan.id, note.trim() || undefined)} style={{ fontSize: 12, padding: "7px 14px", border: "0.5px solid #D97706", borderRadius: "var(--border-radius-md)", background: "#D97706", cursor: "pointer", color: "#fff", fontWeight: 500 }}>Confirm Reset</button>
            }
          </>)}
          <button onClick={onClose} style={{ fontSize: 12, padding: "7px 14px", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer" }}>Close</button>
        </div>
      </div>
    </div>
  );
}

/* ─── New plan form ─── */
function PlanFormModal({ user, goals, fiscalYears, onClose, onSave }) {
  const [programId, setProgramId] = useState("");
  const [goalId, setGoalId] = useState("");
  const [objId, setObjId] = useState("");
  const [keyActivityId, setKeyActivityId] = useState("");
  const [quarter, setQ] = useState("q1");
  const [annualTarget, setAT] = useState("");
  const [fiscalYear, setFiscalYear] = useState("");
  const [acts, setActs] = useState([]);

  // Initialize values when goals are loaded
  useEffect(() => {
    if (goals && goals.length > 0) {
      const prog = goals[0];
      setProgramId(prog.id || "");

      const firstGoal = prog.goals?.[0];
      setGoalId(firstGoal?.id || "");

      const firstObj = firstGoal?.objectives?.[0];
      setObjId(firstObj?.id || "");

      const firstKa = firstObj?.keyActivities?.[0];
      setKeyActivityId(firstKa?.id || "");
    }
    const activeFy = fiscalYears?.find(fy => fy.is_active)?.name || fiscalYears?.[0]?.name || "2019 E.C.";
    setFiscalYear(activeFy);
  }, [goals, fiscalYears]);

  const selProgram = goals.find(p => p.id === programId);
  const selGoal = selProgram?.goals?.find(g => g.id === goalId);
  const selObjective = selGoal?.objectives?.find(o => o.id === objId);
  const selKeyActivity = selObjective?.keyActivities?.find(ka => ka.id === keyActivityId);
  const selQ = QUARTERS.find(q => q.id === quarter);

  const handleProgramChange = (progId) => {
    setProgramId(progId);
    const prog = goals.find(p => p.id === progId);
    const firstGoal = prog?.goals?.[0];
    setGoalId(firstGoal?.id || "");

    const firstObj = firstGoal?.objectives?.[0];
    setObjId(firstObj?.id || "");

    const firstKa = firstObj?.keyActivities?.[0];
    setKeyActivityId(firstKa?.id || "");
  };

  const handleGoalChange = (gId) => {
    setGoalId(gId);
    const g = selProgram?.goals?.find(x => x.id === gId);
    const firstObj = g?.objectives?.[0];
    setObjId(firstObj?.id || "");

    const firstKa = firstObj?.keyActivities?.[0];
    setKeyActivityId(firstKa?.id || "");
  };

  const handleObjectiveChange = (oId) => {
    setObjId(oId);
    const o = selGoal?.objectives?.find(x => x.id === oId);
    const firstKa = o?.keyActivities?.[0];
    setKeyActivityId(firstKa?.id || "");
  };

  const handleKeyActivityChange = (kaId) => {
    setKeyActivityId(kaId);
  };

  // Pre-populate activities when key activity changes
  useEffect(() => {
    if (!keyActivityId) {
      setActs([]);
      return;
    }
    const ka = findKeyActivity(goals, keyActivityId);
    if (ka && ka.kpis && ka.kpis.length > 0) {
      setActs(ka.kpis.map(kp => ({
        id: kp.id,
        kpiId: kp.id,
        name: kp.name,
        unit: kp.unit,
        baseline: kp.baseline,
        target: "",
        m1: "",
        m2: "",
        m3: "",
        responsible: user.unit || ""
      })));
    } else {
      setActs([]);
    }
  }, [keyActivityId, goals, user.unit]);

  const addAct = () => setActs(p => [...p, { id: `a${Date.now()}`, name: "", target: "", m1: "", m2: "", m3: "", responsible: user.unit || "", kpiId: null, unit: "ቁጥር", baseline: 0 }]);
  const updAct = (id, f, v) => setActs(p => p.map(a => a.id === id ? { ...a, [f]: v } : a));
  const removeAct = id => setActs(p => p.filter(a => a.id !== id));

  function save() {
    onSave({
      id: `plan${Date.now()}`,
      userId: user.id,
      unitName: user.unit,
      wing: user.wing,
      fiscalYear,
      quarter,
      programId,
      goalId,
      objectiveId: objId,
      keyActivityId,
      annualTarget: Number(annualTarget) || 0,
      activities: acts.map(a => ({
        ...a,
        target: Number(a.target) || 0,
        m1: Number(a.m1) || 0,
        m2: Number(a.m2) || 0,
        m3: Number(a.m3) || 0,
        kpiId: a.kpiId || null
      })),
      status: "draft",
      submittedAt: null,
      comments: []
    });
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 300, display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "2rem 1rem", overflowY: "auto" }} onClick={onClose}>
      <div style={{ background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)", border: "0.5px solid var(--color-border-tertiary)", width: "100%", maxWidth: 660, padding: "1.5rem" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 15, fontWeight: 500 }}>New quarterly activity plan</div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "var(--color-text-secondary)" }}><i className="ti ti-x" aria-hidden /></button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: 12 }}>
          <div>
            <label style={{ fontSize: 11, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>Fiscal Year</label>
            <select value={fiscalYear} onChange={e => setFiscalYear(e.target.value)} style={{ width: "100%", fontSize: 12, padding: "5px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }}>
              {(fiscalYears || []).map(fy => <option key={fy.id} value={fy.name}>{fy.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 11, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>Quarter</label>
            <select value={quarter} onChange={e => setQ(e.target.value)} style={{ width: "100%", fontSize: 12, padding: "5px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }}>
              {QUARTERS.map(q => <option key={q.id} value={q.id}>{q.label} ({q.period})</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 11, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>Annual target for objective</label>
            <input value={annualTarget} onChange={e => setAT(e.target.value)} type="number" placeholder="e.g. 2100" style={{ width: "100%", fontSize: 12, boxSizing: "border-box", padding: "5px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }} />
          </div>

          <div style={{ gridColumn: "span 3" }}>
            <label style={{ fontSize: 11, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>Program (ፕሮግራም)</label>
            <select value={programId} onChange={e => handleProgramChange(e.target.value)} style={{ width: "100%", fontSize: 12, padding: "5px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }}>
              {goals.map(p => <option key={p.id} value={p.id}>{p.code}. {p.name}</option>)}
            </select>
          </div>

          <div style={{ gridColumn: "span 3" }}>
            <label style={{ fontSize: 11, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>Strategic Goal (ግብ)</label>
            <select value={goalId} onChange={e => handleGoalChange(e.target.value)} style={{ width: "100%", fontSize: 12, padding: "5px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }}>
              {(selProgram?.goals || []).map(g => <option key={g.id} value={g.id}>{g.code} {g.name}</option>)}
            </select>
          </div>

          <div style={{ gridColumn: "span 3" }}>
            <label style={{ fontSize: 11, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>Strategic Objective (ዓላማ)</label>
            <select value={objId} onChange={e => handleObjectiveChange(e.target.value)} style={{ width: "100%", fontSize: 12, padding: "5px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }}>
              {(selGoal?.objectives || []).map(o => <option key={o.id} value={o.id}>{o.code} {o.name}</option>)}
            </select>
          </div>

          <div style={{ gridColumn: "span 3" }}>
            <label style={{ fontSize: 11, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>Key Activity (ዋና ተግባር - ዋ.ተ)</label>
            <select value={keyActivityId} onChange={e => handleKeyActivityChange(e.target.value)} style={{ width: "100%", fontSize: 12, padding: "5px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }}>
              {(selObjective?.keyActivities || []).map(ka => <option key={ka.id} value={ka.id}>{ka.code} {ka.name}</option>)}
            </select>
          </div>
        </div>

        <Divider style={{ margin: "12px 0" }} />
        <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 10 }}>Activities for {selQ?.label}</div>
        <div style={{ overflowX: "auto", marginBottom: 10 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "4px 6px", color: "var(--color-text-secondary)", fontWeight: 500, minWidth: 160 }}>Activity / KPI</th>
                <th style={{ padding: "4px 6px", color: "var(--color-text-secondary)", fontWeight: 500, width: 55, textAlign: "center" }}>Target</th>
                {(selQ?.months || []).map(m => <th key={m} style={{ padding: "4px 6px", color: "var(--color-text-secondary)", fontWeight: 500, width: 60, textAlign: "center" }}>{m}</th>)}
                <th style={{ padding: "4px 6px", color: "var(--color-text-secondary)", fontWeight: 500, minWidth: 90 }}>Responsible</th>
                <th style={{ width: 20 }}></th>
              </tr>
            </thead>
            <tbody>
              {acts.map(a => (
                <tr key={a.id}>
                  <td style={{ padding: "3px 4px" }}>
                    {a.kpiId ? (
                      <div style={{ padding: "4px 6px" }}>
                        <div style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>{a.name}</div>
                        <div style={{ fontSize: 10, color: "var(--color-text-secondary)", marginTop: 2 }}>
                          Unit: {a.unit} · Baseline: {a.baseline}
                        </div>
                      </div>
                    ) : (
                      <input value={a.name} onChange={e => updAct(a.id, "name", e.target.value)} placeholder="Activity name…" style={{ width: "100%", fontSize: 11, padding: "4px 6px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }} />
                    )}
                  </td>
                  <td style={{ padding: "3px 4px" }}><input value={a.target} onChange={e => updAct(a.id, "target", e.target.value)} type="number" placeholder="0" style={{ width: "100%", fontSize: 11, textAlign: "center", padding: "4px 6px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }} /></td>
                  <td style={{ padding: "3px 4px" }}><input value={a.m1} onChange={e => updAct(a.id, "m1", e.target.value)} type="number" placeholder="0" style={{ width: "100%", fontSize: 11, textAlign: "center", padding: "4px 6px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }} /></td>
                  <td style={{ padding: "3px 4px" }}><input value={a.m2} onChange={e => updAct(a.id, "m2", e.target.value)} type="number" placeholder="0" style={{ width: "100%", fontSize: 11, textAlign: "center", padding: "4px 6px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }} /></td>
                  <td style={{ padding: "3px 4px" }}><input value={a.m3} onChange={e => updAct(a.id, "m3", e.target.value)} type="number" placeholder="0" style={{ width: "100%", fontSize: 11, textAlign: "center", padding: "4px 6px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }} /></td>
                  <td style={{ padding: "3px 4px" }}><input value={a.responsible} onChange={e => updAct(a.id, "responsible", e.target.value)} placeholder="Unit…" style={{ width: "100%", fontSize: 11, padding: "4px 6px", borderRadius: "4px", border: "0.5px solid var(--color-border-secondary)" }} /></td>
                  <td style={{ padding: "3px 2px" }}>
                    {!a.kpiId && (
                      <button onClick={() => removeAct(a.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", padding: 2 }}><i className="ti ti-x" style={{ fontSize: 13 }} aria-hidden /></button>
                    )}
                  </td>
                </tr>
              ))}
              {acts.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "12px", color: "var(--color-text-secondary)" }}>
                    No KPIs predefined for this key activity. Click "Add activity" to add a custom one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <button onClick={addAct} style={{ fontSize: 11, padding: "5px 10px", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, marginBottom: 16 }}>
          <i className="ti ti-plus" style={{ fontSize: 13 }} aria-hidden /> Add activity
        </button>

        <Divider />
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", paddingTop: 12 }}>
          <button onClick={onClose} style={{ fontSize: 12, padding: "7px 16px", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer" }}>Cancel</button>
          <button onClick={save} style={{ fontSize: 12, padding: "7px 18px", border: "0.5px solid #185FA5", borderRadius: "var(--border-radius-md)", background: "none", cursor: "pointer", color: "#185FA5", fontWeight: 500 }}>Save as draft</button>
        </div>
      </div>
    </div>
  );
}

const QUARTER_MONTHS = {
  q1: ["ሐምሌ", "ነሐሴ", "መስከረም"],
  q2: ["ጥቅምት", "ህዳር", "ታኅሣሥ"],
  q3: ["ጥር", "የካቲት", "መጋቢት"],
  q4: ["ሚያዝያ", "ግንቦት", "ሰኔ"]
};

function filterPlannedHierarchy(nodes, plannedIds) {
  return (nodes || []).map(p => {
    const filteredGoals = (p.goals || []).map(g => {
      const filteredObjs = (g.objectives || []).map(o => {
        const filteredKas = (o.keyActivities || []).map(ka => {
          const filteredKpis = (ka.kpis || []).filter(k => plannedIds.has(k.id));
          return { ...ka, kpis: filteredKpis };
        }).filter(ka => ka.kpis.length > 0);
        return { ...o, keyActivities: filteredKas };
      }).filter(o => o.keyActivities.length > 0);
      return { ...g, objectives: filteredObjs };
    }).filter(g => g.objectives.length > 0);
    return { ...p, goals: filteredGoals };
  }).filter(p => p.goals.length > 0);
}

/* ─── Quarterly Achievement Reporting Sheet ─── */
function QuarterlyReportSheet({
  goals, plans, user, fiscalYears, onSave, isReadOnly = false,
  isReviewMode = false, reviewUnit = "", reviewQuarter = "q1",
  onApprove, onReject, onReset
}) {
  const activeFy = fiscalYears?.find(fy => fy.is_active)?.name || fiscalYears?.[0]?.name || "2019 E.C.";
  const [selectedFiscalYear, setSelectedFiscalYear] = useState(activeFy);
  const [selectedQuarter, setSelectedQuarter] = useState(isReviewMode ? reviewQuarter : "q1");
  const [values, setValues] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isReviewMode) {
      setSelectedQuarter(reviewQuarter);
    }
  }, [isReviewMode, reviewQuarter]);

  const targetUnit = isReviewMode ? reviewUnit : user.unit;
  const unitQuarterPlans = useMemo(() => {
    return plans.filter(p => 
      p.unitName === targetUnit && 
      p.fiscalYear === selectedFiscalYear && 
      p.quarter === selectedQuarter &&
      (p.activities || []).some(a => a.target > 0)
    );
  }, [plans, targetUnit, selectedFiscalYear, selectedQuarter]);

  const hasApprovedPlan = useMemo(() => {
    return unitQuarterPlans.length > 0 && unitQuarterPlans.every(p => p.status === "approved");
  }, [unitQuarterPlans]);

  const reportStatus = useMemo(() => {
    return unitQuarterPlans[0]?.reportStatus || "draft";
  }, [unitQuarterPlans]);

  const templateKpis = useMemo(() => {
    const extractKpis = (nodes) => {
      let list = [];
      nodes.forEach(p => {
        (p.goals || []).forEach(g => {
          (g.objectives || []).forEach(o => {
            (o.keyActivities || []).forEach(ka => {
              (ka.kpis || []).forEach(k => {
                list.push({ ...k, keyActivityId: ka.id });
              });
            });
          });
        });
      });
      return list;
    };
    return extractKpis(goals);
  }, [goals]);

  const filteredGoals = goals;

  useEffect(() => {
    const nextValues = {};
    templateKpis.forEach(k => {
      const plan = unitQuarterPlans.find(p => p.keyActivityId === k.keyActivityId);
      const act = plan?.activities?.find(a => a.kpiId === k.id);
      nextValues[k.id] = {
        m1: act ? act.m1 : "",
        m2: act ? act.m2 : "",
        m3: act ? act.m3 : "",
        targetM1: act ? act.targetM1 : 0,
        targetM2: act ? act.targetM2 : 0,
        targetM3: act ? act.targetM3 : 0,
        target: act ? act.target : 0,
        responsible: act?.responsible || targetUnit || ""
      };
    });
    setValues(nextValues);
  }, [templateKpis, unitQuarterPlans, targetUnit]);

  const handleChange = (kpiId, field, val) => {
    setValues(prev => ({
      ...prev,
      [kpiId]: {
        ...prev[kpiId],
        [field]: val === "" ? "" : Number(val)
      }
    }));
  };

  const getReportSums = (kpiId) => {
    const kVal = values[kpiId] || {};
    const m1 = Number(kVal.m1) || 0;
    const m2 = Number(kVal.m2) || 0;
    const m3 = Number(kVal.m3) || 0;
    const actualTotal = m1 + m2 + m3;
    const targetM1 = Number(kVal.targetM1) || 0;
    const targetM2 = Number(kVal.targetM2) || 0;
    const targetM3 = Number(kVal.targetM3) || 0;
    const targetTotal = targetM1 + targetM2 + targetM3;
    const pct = targetTotal > 0 ? Math.min(100, Math.round((actualTotal / targetTotal) * 100)) : 0;
    return { m1, m2, m3, actualTotal, targetM1, targetM2, targetM3, targetTotal, pct };
  };

  const handleSaveClick = async (status) => {
    setBusy(true);
    try {
      await onSave(values, selectedFiscalYear, selectedQuarter, status);
    } finally {
      setBusy(false);
    }
  };

  const isReportEditable = !isReadOnly && !isReviewMode && (!reportStatus || ["draft", "rejected"].includes(reportStatus)) && hasApprovedPlan;

  const cellInputStyle = {
    width: "70px",
    padding: "4px 6px",
    fontSize: "11px",
    textAlign: "center",
    border: isReportEditable ? "0.5px solid var(--color-border-secondary)" : "none",
    borderRadius: "4px",
    background: isReportEditable ? "#ffffff" : "#F1F5F9",
    color: isReportEditable ? "#111827" : "var(--color-text-secondary)"
  };

  const mLabels = QUARTER_MONTHS[selectedQuarter] || ["Month 1", "Month 2", "Month 3"];

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
      {!hasApprovedPlan && !isReviewMode && (
        <div style={{
          padding: "12px 16px",
          background: "#FFFBEB",
          border: "1px solid #FCD34D",
          borderRadius: "8px",
          color: "#B45309",
          fontSize: "12.5px",
          fontWeight: 500,
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          gap: 8
        }}>
          <i className="ti ti-alert-triangle" style={{ fontSize: 18, color: "#D97706" }} />
          <span>
            {unitQuarterPlans.length > 0 
              ? "የዓመት ዕቅዱ ገና አልጸደቀም። ሪፖርት ማዘጋጀት/ማቅረብ የሚቻለው የዓመት ዕቅዱ ሲጸድቅ ብቻ ነው። (The annual plan for this quarter has not been approved yet. Reporting is only enabled once the annual plan is approved.)"
              : "ለዚህ ሩብ ዓመት የጸደቀ የዕቅድ ዒላማ አልተገኘም። (No approved annual plan targets found for this quarter. Reporting is only enabled for quarters with approved plan targets.)"
            }
          </span>
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <label style={{ fontSize: 13, fontWeight: 500 }}>Fiscal Year:</label>
            <select value={selectedFiscalYear} onChange={e => setSelectedFiscalYear(e.target.value)} style={{ fontSize: 12, padding: "5px 10px", borderRadius: 4, border: "0.5px solid var(--color-border-secondary)" }}>
              {(fiscalYears || []).map(fy => <option key={fy.id} value={fy.name}>{fy.name}</option>)}
            </select>
          </div>
          {!isReviewMode && (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <label style={{ fontSize: 13, fontWeight: 500 }}>Quarter:</label>
              <select value={selectedQuarter} onChange={e => setSelectedQuarter(e.target.value)} style={{ fontSize: 12, padding: "5px 10px", borderRadius: 4, border: "0.5px solid var(--color-border-secondary)" }}>
                {QUARTERS.map(q => <option key={q.id} value={q.id}>{q.label}</option>)}
              </select>
            </div>
          )}
        </div>
        
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)" }}>Report Status:</div>
          <StatusPill status={reportStatus} />
        </div>
      </div>

      <div className="spreadsheet-container">
        {filteredGoals.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "var(--color-text-secondary)" }}>
            No KPIs are planned for this quarter ({selectedQuarter.toUpperCase()}).
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="spreadsheet-table">
              <thead>
                <tr>
                  <th rowSpan={2} style={{ width: 70 }}>ስትራቴጂክ ዓላማ</th>
                  <th rowSpan={2} style={{ minWidth: 320 }}>ቁልፍ የውጤት አመላካች (KPI)</th>
                  <th rowSpan={2} style={{ width: 70, textAlign: "center" }}>መለኪያ</th>
                  
                  <th colSpan={2} style={{ textAlign: "center", borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>{mLabels[0]}</th>
                  <th colSpan={2} style={{ textAlign: "center", borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>{mLabels[1]}</th>
                  <th colSpan={2} style={{ textAlign: "center", borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>{mLabels[2]}</th>
                  
                  <th colSpan={2} style={{ textAlign: "center", borderBottom: "1px solid rgba(255, 255, 255, 0.12)", background: "#0B3C66" }}>Quarter Total</th>
                  
                  <th rowSpan={2} style={{ width: 90, textAlign: "center" }}>Performance</th>
                  <th rowSpan={2} style={{ width: 140 }}>አስፈጻሚ አካል</th>
                  {isReviewMode && <th rowSpan={2} style={{ width: 160, textAlign: "center" }}>እርምጃ (Action)</th>}
                </tr>
                <tr>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>Target</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>Actual</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>Target</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>Actual</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>Target</th>
                  <th style={{ width: 65, textAlign: "center", fontSize: "10px" }}>Actual</th>
                  <th style={{ width: 70, textAlign: "center", fontSize: "10px", fontWeight: "bold", background: "#0B3C66" }}>Target</th>
                  <th style={{ width: 70, textAlign: "center", fontSize: "10px", fontWeight: "bold", background: "#0B3C66" }}>Actual</th>
                </tr>
              </thead>
              <tbody>
                {filteredGoals.flatMap(program => {
                  const programRow = (
                    <tr key={`p-${program.id}`} style={{ background: "#F8FAFC", fontWeight: 700, borderLeft: "4px solid #0F4C81" }}>
                      <td colSpan={isReviewMode ? 14 : 13} style={{ padding: "10px 12px", color: "#0F4C81", fontSize: "13px" }}>ፕሮግራም:- {program.name}</td>
                    </tr>
                  );

                  const goalRows = (program.goals || []).flatMap((goal, gIdx) => {
                    const goalPlans = isReviewMode ? unitQuarterPlans.filter(p => p.goalId === goal.id && p.reportStatus === "submitted") : [];
                    const resettableGoalPlans = isReviewMode && user.role === "system_admin" ? unitQuarterPlans.filter(p => p.goalId === goal.id && ["submitted", "reviewed", "approved"].includes(p.reportStatus)) : [];

                    const goalRow = (
                      <tr key={`g-${goal.id}`} style={{ background: "#F8FAFC", fontWeight: 700, borderLeft: "4px solid #F5A623" }}>
                        <td colSpan={isReviewMode ? 14 : 13} style={{ padding: "10px 12px", color: "#1E293B", fontSize: "12px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span>ግብ {gIdx + 1}: {goal.name}</span>
                            <div style={{ display: "flex", gap: 8 }}>
                              {isReviewMode && goalPlans.length > 0 && (
                                <button
                                  onClick={() => onApprove(goalPlans.map(p => p.id))}
                                  style={{
                                    padding: "4px 10px",
                                    fontSize: "11px",
                                    background: "#16A34A",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    fontWeight: 500
                                  }}
                                >
                                  Approve Goal Reports ({goalPlans.length})
                                </button>
                              )}
                              {isReviewMode && resettableGoalPlans.length > 0 && user.role === "system_admin" && (
                                <button
                                  onClick={() => {
                                    const confirmReset = window.confirm(`Are you sure you want to reset all ${resettableGoalPlans.length} quarterly reports under this goal to draft?`);
                                    if (confirmReset) {
                                      const note = window.prompt("Optional: Enter reset reason/comment:");
                                      if (note !== null) {
                                        onReset(resettableGoalPlans.map(p => p.id), note.trim() || undefined);
                                      }
                                    }
                                  }}
                                  style={{
                                    padding: "4px 10px",
                                    fontSize: "11px",
                                    background: "#D97706",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    fontWeight: 500
                                  }}
                                >
                                  Reset Goal Reports ({resettableGoalPlans.length})
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );

                    const objectiveRows = (goal.objectives || []).flatMap(obj => {
                      const objRow = (
                        <tr key={`o-${obj.id}`} style={{ background: "#FFFFFF", fontWeight: 600, borderLeft: "4px solid #10B981" }}>
                          <td style={{ padding: "8px 12px", color: "#334155", fontSize: "11.5px" }}>{obj.code}.</td>
                          <td style={{ padding: "8px 12px", color: "#334155", fontSize: "11.5px" }}>{obj.name}</td>
                          {Array.from({ length: isReviewMode ? 12 : 11 }).map((_, idx) => (
                            <td key={idx} style={{ background: "#FFFFFF" }}></td>
                          ))}
                        </tr>
                      );

                      const kaRows = (obj.keyActivities || []).flatMap(ka => {
                        const kaRow = (
                          <tr key={`ka-row-${ka.id}`} style={{ background: "#FFFFFF", fontWeight: 600, borderLeft: "4px solid #8B5CF6" }}>
                            <td style={{ padding: "8px 12px", background: "#FFFFFF" }}></td>
                            <td style={{ padding: "8px 12px", color: "#475569", fontSize: "11px", fontStyle: "italic" }}>ዋ.ተ {ka.name}</td>
                            {Array.from({ length: isReviewMode ? 12 : 11 }).map((_, idx) => (
                              <td key={idx} style={{ background: "#FFFFFF" }}></td>
                            ))}
                          </tr>
                        );

                        const kpiRows = (ka.kpis || []).map(kp => {
                          const sums = getReportSums(kp.id);
                          return (
                            <tr key={`kpi-row-${kp.id}`}>
                              <td></td>
                              <td style={{ fontWeight: 500 }}>{kp.name}</td>
                              <td style={{ textAlign: "center", color: "var(--color-text-secondary)" }}>{kp.unit}</td>
                              
                              {/* Month 1 Target */}
                              <td style={{ textAlign: "center", background: "#F8FAFC", color: "var(--color-text-secondary)", fontWeight: "500" }}>
                                {sums.targetM1}
                              </td>
                              {/* Month 1 Actual */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.m1 ?? ""} disabled={!isReportEditable || sums.targetM1 === 0} onChange={e => handleChange(kp.id, "m1", e.target.value)} className="spreadsheet-input" />
                              </td>
                              
                              {/* Month 2 Target */}
                              <td style={{ textAlign: "center", background: "#F8FAFC", color: "var(--color-text-secondary)", fontWeight: "500" }}>
                                {sums.targetM2}
                              </td>
                              {/* Month 2 Actual */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.m2 ?? ""} disabled={!isReportEditable || sums.targetM2 === 0} onChange={e => handleChange(kp.id, "m2", e.target.value)} className="spreadsheet-input" />
                              </td>
                              
                              {/* Month 3 Target */}
                              <td style={{ textAlign: "center", background: "#F8FAFC", color: "var(--color-text-secondary)", fontWeight: "500" }}>
                                {sums.targetM3}
                              </td>
                              {/* Month 3 Actual */}
                              <td className="cell-padding-0">
                                <input type="number" min="0" value={values[kp.id]?.m3 ?? ""} disabled={!isReportEditable || sums.targetM3 === 0} onChange={e => handleChange(kp.id, "m3", e.target.value)} className="spreadsheet-input" />
                              </td>

                              {/* Quarter Total Target */}
                              <td style={{ textAlign: "center", fontWeight: "bold", background: "#F1F5F9" }}>
                                {sums.targetTotal}
                              </td>
                              {/* Quarter Total Actual */}
                              <td style={{ textAlign: "center", fontWeight: "bold", background: "#F1F5F9" }}>
                                {sums.actualTotal}
                              </td>

                              {/* Performance Rate */}
                              <td style={{ textAlign: "center" }}>
                                <span style={{ fontWeight: 600, color: sums.pct >= 100 ? "#15803D" : sums.pct >= 50 ? "#B45309" : "#DC2626" }}>{sums.pct}%</span>
                              </td>

                              {/* Responsible Unit */}
                              <td style={{ color: "var(--color-text-secondary)" }}>
                                {values[kp.id]?.responsible || "—"}
                              </td>

                              {/* Action Column for Reviewers */}
                              {isReviewMode && (
                                <td style={{ border: "1px solid #E9D5FF", padding: "4px 6px", textAlign: "center" }}>
                                  {(() => {
                                    const plan = unitQuarterPlans.find(p => p.keyActivityId === ka.id);
                                    if (!plan) return <span style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>Not submitted</span>;
                                    
                                    const isSystemAdmin = user.role === "system_admin";
                                    const showReset = isSystemAdmin && ["submitted", "reviewed", "approved"].includes(plan.reportStatus);

                                    if (plan.reportStatus === "submitted" || plan.reportStatus === "reviewed") {
                                      return (
                                        <div style={{ display: "flex", gap: 4, justifyContent: "center", alignItems: "center" }}>
                                          {!isSystemAdmin && (
                                            <>
                                              <button onClick={() => onApprove(plan.id)} style={{ padding: "3px 8px", fontSize: "10px", background: "#16A34A", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: 500 }}>Approve</button>
                                              <button onClick={() => onReject(plan.id)} style={{ padding: "3px 8px", fontSize: "10px", background: "#DC2626", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: 500 }}>Return</button>
                                            </>
                                          )}
                                          {showReset && (
                                            <button
                                              onClick={() => {
                                                const note = window.prompt("Optional: Enter reset reason/comment:");
                                                if (note !== null) {
                                                  onReset(plan.id, note.trim() || undefined);
                                                }
                                              }}
                                              style={{ padding: "3px 8px", fontSize: "10px", background: "#D97706", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: 500 }}
                                            >
                                              Reset
                                            </button>
                                          )}
                                        </div>
                                      );
                                    }

                                    if (plan.reportStatus === "approved" && showReset) {
                                      return (
                                        <div style={{ display: "flex", gap: 6, justifyContent: "center", alignItems: "center" }}>
                                          <StatusPill status={plan.reportStatus} />
                                          <button
                                            onClick={() => {
                                              const note = window.prompt("Optional: Enter reset reason/comment:");
                                              if (note !== null) {
                                                onReset(plan.id, note.trim() || undefined);
                                              }
                                            }}
                                            style={{ padding: "3px 8px", fontSize: "10px", background: "#D97706", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: 500 }}
                                          >
                                            Reset
                                          </button>
                                        </div>
                                      );
                                    }

                                    return <StatusPill status={plan.reportStatus} />;
                                  })()}
                                </td>
                              )}
                            </tr>
                          );
                        });

                        return [kaRow, ...kpiRows];
                      });

                      return [objRow, ...kaRows];
                    });

                    return [goalRow, ...objectiveRows];
                  });

                  return [programRow, ...goalRows];
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isReportEditable && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 16 }}>
          <button
            onClick={() => handleSaveClick("draft")}
            disabled={busy}
            style={{
              padding: "8px 16px",
              fontSize: "12px",
              fontWeight: 500,
              background: "none",
              border: "0.5px solid var(--color-border-secondary)",
              borderRadius: "var(--border-radius-md)",
              cursor: busy ? "not-allowed" : "pointer"
            }}
          >
            Save Draft
          </button>
          <button
            onClick={() => handleSaveClick("submitted")}
            disabled={busy}
            style={{
              padding: "8px 18px",
              fontSize: "12px",
              fontWeight: 500,
              background: "#8B5CF6",
              color: "#fff",
              border: "none",
              borderRadius: "var(--border-radius-md)",
              cursor: busy ? "not-allowed" : "pointer"
            }}
          >
            Submit Report for Review
          </button>
        </div>
      )}
    </div>
  );
}
