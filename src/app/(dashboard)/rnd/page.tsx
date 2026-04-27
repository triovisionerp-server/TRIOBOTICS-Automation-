'use client';

// ═══════════════════════════════════════════════════════════════════════════════
// R&D COMMAND CENTER — Composite Manufacturing Intelligence Platform
// ═══════════════════════════════════════════════════════════════════════════════
// TRIOBOTICS · Composite ERP System
// Premium Dashboard: Molecular Particle Canvas, 3D Spring Cards,
// Animated Counters, Real-Time Firebase Sync, Full CRUD
// ═══════════════════════════════════════════════════════════════════════════════

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useSpring,
} from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  Atom, FlaskConical, Package, Palette, Calculator, Truck, QrCode,
  Layers, Target, TrendingUp, Activity, Clock, Plus, X, Edit3, Trash2,
  Search, Loader2, ArrowUpRight, ArrowDownRight, Sparkles, AlertTriangle,
  CheckCircle, User, Beaker, Microscope, FileText, Zap, ChevronRight,
} from 'lucide-react';

// R&D Types
import {
  type RndProject, type RndExperiment, type RndStoreMaterial,
  type RndStoreTransaction, type PigmentRecipe, type PigmentBatch,
  type MaterialLabel, type SqmCalculation, type IndentRequest,
  type DeliveryChallan, type CalculatedMaterial,
  MATERIAL_NORMS, MECHANICAL_TARGETS, MANPOWER_NORM, RESIN_GLASS_RATIOS,
  RND_COLLECTIONS,
} from '@/types/rnd';

// R&D Firebase Services
import {
  subscribeRndProjects, addRndProject, updateRndProject, deleteRndProject,
  subscribeRndExperiments, addRndExperiment, updateRndExperiment, deleteRndExperiment,
  subscribeRndStore, addRndStoreMaterial, deleteRndStoreMaterial,
  subscribeRndTransactions, recordStoreTransaction,
  subscribeRndPigmentRecipes, addPigmentRecipe, deletePigmentRecipe,
  subscribeRndPigmentBatches, addPigmentBatch,
  subscribeRndLabels, addMaterialLabel,
  subscribeRndCalculations, saveRndCalculation,
  subscribeRndIndents, addIndentRequest,
  subscribeRndDCs, addDeliveryChallan,
  generateCode,
} from '@/lib/services/rndService';

// ═══════════════════════════════════════════════════════════════════════════════
// MOLECULAR PARTICLE FIELD — Canvas with mouse-reactive molecular network
// ═══════════════════════════════════════════════════════════════════════════════
const MolecularField: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const particlesRef = useRef<{
    x: number; y: number; vx: number; vy: number;
    size: number; hue: number; pulse: number; pulseSpeed: number;
  }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Create molecular particles — cyan/blue/indigo hues for R&D aesthetic
    const count = Math.min(85, Math.floor((window.innerWidth * window.innerHeight) / 16000));
    particlesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      size: Math.random() * 2 + 0.8,
      hue: 175 + Math.random() * 50, // cyan → blue
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.008 + Math.random() * 0.02,
    }));

    const handleMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouse);

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;
      const mouse = mouseRef.current;

      for (const p of particles) {
        p.pulse += p.pulseSpeed;

        // Mouse attraction with soft falloff
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 220 && dist > 0) {
          const force = ((220 - dist) / 220) * 0.012;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }

        // Velocity + damping
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.992;
        p.vy *= 0.992;

        // Wrap
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Draw particle with pulsing glow
        const alpha = 0.25 + Math.sin(p.pulse) * 0.12;
        const size = p.size + Math.sin(p.pulse) * 0.4;

        // Outer glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 65%, 55%, ${alpha * 0.08})`;
        ctx.fill();

        // Core particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 70%, 60%, ${alpha})`;
        ctx.fill();
      }

      // Molecular connections — bonds between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const ddx = particles[i].x - particles[j].x;
          const ddy = particles[i].y - particles[j].y;
          const d = Math.sqrt(ddx * ddx + ddy * ddy);
          if (d < 140) {
            const alpha = (1 - d / 140) * 0.1;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `hsla(190, 50%, 45%, ${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ opacity: 0.55 }}
    />
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// FLOATING ORB — Animated blur background decoration
// ═══════════════════════════════════════════════════════════════════════════════
const FloatingOrb: React.FC<{
  delay: number; size: number; color: string; x: string; y: string;
}> = ({ delay, size, color, x, y }) => (
  <motion.div
    className={`fixed rounded-full ${color} blur-3xl pointer-events-none z-0`}
    style={{ width: size, height: size, left: x, top: y }}
    animate={{
      x: [0, 30, -25, 40, -15, 0],
      y: [0, -40, 25, -35, 30, 0],
      scale: [1, 1.08, 0.94, 1.06, 0.97, 1],
      opacity: [0.5, 0.65, 0.35, 0.7, 0.45, 0.5],
    }}
    transition={{
      duration: 14 + delay * 2,
      repeat: Infinity,
      ease: 'easeInOut',
      delay,
    }}
  />
);

// ═══════════════════════════════════════════════════════════════════════════════
// HOOKS — Animated Counter, Live Time, Typing Effect
// ═══════════════════════════════════════════════════════════════════════════════
const useAnimatedCounter = (target: number, duration = 1200) => {
  const [value, setValue] = useState(0);
  const prevRef = useRef(0);

  useEffect(() => {
    const start = prevRef.current;
    prevRef.current = target;
    if (target === start) return;

    const t0 = performance.now();
    let animId: number;
    const step = (now: number) => {
      const progress = Math.min((now - t0) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      setValue(Math.round(start + (target - start) * ease));
      if (progress < 1) animId = requestAnimationFrame(step);
    };
    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [target, duration]);

  return value;
};

const useLiveTime = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
};

const useTypingEffect = (texts: string[], speed = 60) => {
  const [display, setDisplay] = useState('');
  const [textIdx, setTextIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = texts[textIdx];
    if (!current) return;
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIdx + 1));
        if (charIdx + 1 >= current.length) {
          setTimeout(() => setDeleting(true), 2000);
        } else {
          setCharIdx((c) => c + 1);
        }
      } else {
        setDisplay(current.slice(0, charIdx));
        if (charIdx === 0) {
          setDeleting(false);
          setTextIdx((textIdx + 1) % texts.length);
        } else {
          setCharIdx((c) => c - 1);
        }
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, textIdx, texts, speed]);

  return display;
};

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════
const CHART_TOOLTIP: React.CSSProperties = {
  backgroundColor: 'rgba(9,9,11,0.95)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '12px',
  padding: '10px 14px',
  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
};

const TABS = [
  { id: 'command', label: 'Command Center', icon: Atom, grad: 'from-cyan-500 to-blue-600' },
  { id: 'projects', label: 'Projects', icon: Layers, grad: 'from-violet-500 to-purple-600' },
  { id: 'trials', label: 'Trials & Testing', icon: FlaskConical, grad: 'from-emerald-500 to-teal-600' },
  { id: 'store', label: 'Internal Store', icon: Package, grad: 'from-amber-500 to-orange-600' },
  { id: 'pigment', label: 'Pigment Lab', icon: Palette, grad: 'from-pink-500 to-rose-600' },
  { id: 'calculator', label: 'Material Calc', icon: Calculator, grad: 'from-blue-500 to-indigo-600' },
  { id: 'dc', label: 'DC & Indent', icon: Truck, grad: 'from-teal-500 to-cyan-600' },
  { id: 'labels', label: 'Labels & Scan', icon: QrCode, grad: 'from-fuchsia-500 to-pink-600' },
] as const;

type TabId = (typeof TABS)[number]['id'];

const STATUS_CLS: Record<string, string> = {
  Active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  'In Progress': 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  Completed: 'bg-green-500/15 text-green-400 border-green-500/30',
  'On Hold': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  'On-Hold': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  Cancelled: 'bg-red-500/15 text-red-400 border-red-500/30',
  Planning: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  Review: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  Pending: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30',
  Running: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  Planned: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  Failed: 'bg-red-500/15 text-red-400 border-red-500/30',
  Passed: 'bg-green-500/15 text-green-400 border-green-500/30',
  Draft: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30',
  Submitted: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  Approved: 'bg-green-500/15 text-green-400 border-green-500/30',
  Fulfilled: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Generated: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  Dispatched: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  Delivered: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
};

const PRIO_DOT: Record<string, string> = {
  Critical: 'bg-red-500', High: 'bg-orange-500', Medium: 'bg-blue-500', Low: 'bg-zinc-500',
};

const TAGLINES = [
  'Advancing Composite Innovation',
  'Engineering Tomorrow\'s Materials',
  'Where Science Meets Manufacturing',
  'Pushing FRP Boundaries',
  'Precision · Performance · Progress',
];

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL SHELL — Reusable glassmorphic modal wrapper
// ═══════════════════════════════════════════════════════════════════════════════
const ModalShell: React.FC<{
  show: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon: React.ElementType;
  gradient: string;
  children: React.ReactNode;
}> = ({ show, onClose, title, subtitle, icon: Icon, gradient, children }) => (
  <AnimatePresence>
    {show && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.92, y: 24, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.92, y: 24, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl"
        >
          <div className={`h-[2px] bg-gradient-to-r ${gradient}`} />
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{title}</h3>
                  {subtitle && <p className="text-xs text-zinc-500">{subtitle}</p>}
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 text-zinc-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>
            {children}
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// ═══════════════════════════════════════════════════════════════════════════════
// FORM INPUT HELPERS
// ═══════════════════════════════════════════════════════════════════════════════
const inputCls =
  'w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm placeholder:text-zinc-600 focus:border-blue-500/40 focus:ring-2 focus:ring-blue-500/10 outline-none transition-all';
const selectCls =
  'w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm focus:border-blue-500/40 outline-none transition-all appearance-none';
const labelCls = 'block text-xs text-zinc-400 mb-1.5';

// ═══════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT — RndDashboard
// ═══════════════════════════════════════════════════════════════════════════════
export default function RndDashboard() {
  // ─── Tab ───
  const [activeTab, setActiveTab] = useState<TabId>('command');

  // ─── Data ───
  const [projects, setProjects] = useState<RndProject[]>([]);
  const [experiments, setExperiments] = useState<RndExperiment[]>([]);
  const [storeMats, setStoreMats] = useState<RndStoreMaterial[]>([]);
  const [transactions, setTransactions] = useState<RndStoreTransaction[]>([]);
  const [recipes, setRecipes] = useState<PigmentRecipe[]>([]);
  const [batches, setBatches] = useState<PigmentBatch[]>([]);
  const [labels, setLabels] = useState<MaterialLabel[]>([]);
  const [calcs, setCalcs] = useState<SqmCalculation[]>([]);
  const [indents, setIndents] = useState<IndentRequest[]>([]);
  const [dcs, setDcs] = useState<DeliveryChallan[]>([]);

  // ─── UI ───
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const updateForm = (k: string, v: string) => setFormData((p) => ({ ...p, [k]: v }));
  const resetForm = (init?: Record<string, string>) => setFormData(init || {});

  // ─── Modals ───
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showExpModal, setShowExpModal] = useState(false);
  const [showMatModal, setShowMatModal] = useState(false);
  const [showTxnModal, setShowTxnModal] = useState(false);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showIndentModal, setShowIndentModal] = useState(false);
  const [showDCModal, setShowDCModal] = useState(false);
  const [showLabelModal, setShowLabelModal] = useState(false);
  const [editingProject, setEditingProject] = useState<RndProject | null>(null);

  // ─── Premium Hooks ───
  const time = useLiveTime();
  const typedTagline = useTypingEffect(TAGLINES, 65);

  // ─── Animated Stat Counters ───
  const cntProjects = useAnimatedCounter(projects.length);
  const cntActiveTrials = useAnimatedCounter(
    experiments.filter((e) => e.status === 'Running' || e.status === 'In Progress').length,
  );
  const cntStoreItems = useAnimatedCounter(storeMats.length);
  const cntLowStock = useAnimatedCounter(storeMats.filter((m) => m.currentStock <= m.minStock).length);
  const cntRecipes = useAnimatedCounter(recipes.length);
  const cntAvgProgress = useAnimatedCounter(
    projects.length > 0
      ? Math.round(projects.reduce((s, p) => s + (p.progress || 0), 0) / projects.length)
      : 0,
  );

  // ─── 3D Card Tilt (for hero card) ───
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useTransform(my, [-200, 200], [4, -4]);
  const ry = useTransform(mx, [-200, 200], [-4, 4]);
  const srx = useSpring(rx, { stiffness: 150, damping: 30 });
  const sry = useSpring(ry, { stiffness: 150, damping: 30 });

  // ─── Firebase Subscriptions ───
  useEffect(() => {
    const unsubs = [
      subscribeRndProjects(setProjects),
      subscribeRndExperiments(setExperiments),
      subscribeRndStore(setStoreMats),
      subscribeRndTransactions(setTransactions),
      subscribeRndPigmentRecipes(setRecipes),
      subscribeRndPigmentBatches(setBatches),
      subscribeRndLabels(setLabels),
      subscribeRndCalculations(setCalcs),
      subscribeRndIndents(setIndents),
      subscribeRndDCs(setDcs),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  // ─── Analytics ───
  const analytics = useMemo(() => {
    const active = projects.filter((p) => p.status === 'Active' || p.status === 'In Progress');
    const completed = projects.filter((p) => p.status === 'Completed');
    const totalBudget = projects.reduce((s, p) => s + (p.budget || 0), 0);
    const totalSpent = projects.reduce((s, p) => s + (p.spent || 0), 0);
    const budgetUtil = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
    const avgRoi =
      projects.length > 0
        ? Math.round(projects.reduce((s, p) => s + (p.roi || 0), 0) / projects.length)
        : 0;

    const statusCounts = [
      { name: 'Active', value: active.length, color: '#10b981' },
      { name: 'Completed', value: completed.length, color: '#22d3ee' },
      { name: 'On Hold', value: projects.filter((p) => p.status === 'On Hold' || p.status === 'On-Hold').length, color: '#f59e0b' },
      { name: 'Planning', value: projects.filter((p) => p.status === 'Planning').length, color: '#8b5cf6' },
      { name: 'Review', value: projects.filter((p) => p.status === 'Review').length, color: '#06b6d4' },
    ].filter((s) => s.value > 0);

    const passedExps = experiments.filter((e) => e.success === true).length;
    const failedExps = experiments.filter((e) => e.success === false).length;
    const pendingExps = experiments.filter((e) => e.success === null).length;
    const stockVal = storeMats.reduce((s, m) => s + m.currentStock * m.unitPrice, 0);
    const lowItems = storeMats.filter((m) => m.currentStock <= m.minStock);

    return { active: active.length, completed: completed.length, totalBudget, totalSpent, budgetUtil, avgRoi, statusCounts, passedExps, failedExps, pendingExps, stockVal, lowItems };
  }, [projects, experiments, storeMats]);

  // ─── CRUD Handlers ───
  const handleSaveProject = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        if (editingProject) {
          await updateRndProject(editingProject.id, {
            name: formData.name || editingProject.name,
            type: (formData.type as RndProject['type']) || editingProject.type,
            compositeType: (formData.compositeType as RndProject['compositeType']) || editingProject.compositeType,
            lead: formData.lead || editingProject.lead,
            team: formData.team ? formData.team.split(',').map((t) => t.trim()) : editingProject.team,
            priority: (formData.priority as RndProject['priority']) || editingProject.priority,
            deadline: formData.deadline || editingProject.deadline,
            budget: parseFloat(formData.budget) || editingProject.budget,
            description: formData.description || editingProject.description,
            milestones: parseInt(formData.milestones) || editingProject.milestones,
            targetProduct: formData.targetProduct || editingProject.targetProduct,
            impact: (formData.impact as RndProject['impact']) || editingProject.impact,
          });
        } else {
          const code = await generateCode('RND', RND_COLLECTIONS.PROJECTS);
          await addRndProject({
            name: formData.name || '',
            code,
            type: (formData.type as RndProject['type']) || 'Research',
            compositeType: (formData.compositeType as RndProject['compositeType']) || 'GFRP',
            lead: formData.lead || '',
            team: formData.team ? formData.team.split(',').map((t) => t.trim()) : [],
            progress: 0,
            status: 'Planning',
            phase: 'Concept',
            priority: (formData.priority as RndProject['priority']) || 'Medium',
            deadline: formData.deadline || new Date().toISOString().slice(0, 10),
            budget: parseFloat(formData.budget) || 0,
            spent: 0,
            roi: 0,
            impact: (formData.impact as RndProject['impact']) || 'Medium',
            description: formData.description || '',
            milestones: parseInt(formData.milestones) || 5,
            completedMilestones: 0,
            targetProduct: formData.targetProduct || '',
            moldReference: formData.moldReference || '',
            tags: formData.tags ? formData.tags.split(',').map((t) => t.trim()) : [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
        setShowProjectModal(false);
        setEditingProject(null);
        resetForm();
      } catch (err) {
        console.error('Save project:', err);
      } finally {
        setSaving(false);
      }
    },
    [formData, editingProject],
  );

  const handleSaveExperiment = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        const code = await generateCode('EXP', RND_COLLECTIONS.EXPERIMENTS);
        await addRndExperiment({
          name: formData.name || '',
          experimentCode: code,
          projectId: formData.projectId || '',
          projectCode: formData.projectCode || '',
          status: 'Planned',
          startDate: formData.startDate || new Date().toISOString().slice(0, 10),
          researcher: formData.researcher || '',
          hypothesis: formData.hypothesis || '',
          success: null,
          layupSequence: formData.layupSequence || '',
          resinSystem: formData.resinSystem || '',
          fiberType: formData.fiberType || '',
          cureTemp: parseFloat(formData.cureTemp) || undefined,
          cureTime: parseFloat(formData.cureTime) || undefined,
          fiberVolumeFraction: parseFloat(formData.fvf) || undefined,
          createdAt: new Date().toISOString(),
        });
        setShowExpModal(false);
        resetForm();
      } catch (err) {
        console.error('Save experiment:', err);
      } finally {
        setSaving(false);
      }
    },
    [formData],
  );

  const handleSaveMaterial = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        const code = await generateCode('RND-MAT', RND_COLLECTIONS.STORE_MATERIALS);
        await addRndStoreMaterial({
          code,
          name: formData.name || '',
          category: (formData.category as RndStoreMaterial['category']) || 'Raw Material',
          unit: (formData.unit as RndStoreMaterial['unit']) || 'Kg',
          currentStock: parseFloat(formData.currentStock) || 0,
          minStock: parseFloat(formData.minStock) || 0,
          maxStock: parseFloat(formData.maxStock) || 9999,
          location: formData.location || '',
          supplier: formData.supplier || '',
          unitPrice: parseFloat(formData.unitPrice) || 0,
          batchNumber: formData.batchNumber || '',
          storageTemp: formData.storageTemp || '',
          msdsAvailable: formData.msds === 'yes',
          lastUpdated: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        });
        setShowMatModal(false);
        resetForm();
      } catch (err) {
        console.error('Save material:', err);
      } finally {
        setSaving(false);
      }
    },
    [formData],
  );

  const handleSaveTxn = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        const mat = storeMats.find((m) => m.id === formData.materialId);
        if (!mat) throw new Error('Material not found');
        await recordStoreTransaction({
          materialId: formData.materialId,
          materialName: mat.name,
          materialCode: mat.code,
          type: (formData.type as RndStoreTransaction['type']) || 'OUT',
          quantity: parseFloat(formData.quantity) || 0,
          previousStock: mat.currentStock,
          newStock: 0,
          reason: formData.reason || '',
          projectCode: formData.projectCode || '',
          issuedTo: formData.issuedTo || '',
          issuedBy: formData.issuedBy || 'R&D Admin',
          date: formData.date || new Date().toISOString().slice(0, 10),
          createdAt: new Date().toISOString(),
        });
        setShowTxnModal(false);
        resetForm();
      } catch (err) {
        console.error('Save txn:', err);
      } finally {
        setSaving(false);
      }
    },
    [formData, storeMats],
  );

  const handleSaveRecipe = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        const code = await generateCode('PIG-RCP', RND_COLLECTIONS.PIGMENT_RECIPES);
        await addPigmentRecipe({
          name: formData.name || '',
          code,
          colorCode: formData.colorCode || '#888888',
          ralCode: formData.ralCode || '',
          ingredients: [],
          totalWeight: parseFloat(formData.totalWeight) || 0,
          viscosityTarget: parseFloat(formData.viscosity) || undefined,
          notes: formData.notes || '',
          createdBy: formData.createdBy || 'R&D Admin',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        setShowRecipeModal(false);
        resetForm();
      } catch (err) {
        console.error('Save recipe:', err);
      } finally {
        setSaving(false);
      }
    },
    [formData],
  );

  const handleSaveBatch = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        const code = await generateCode('PB', RND_COLLECTIONS.PIGMENT_BATCHES);
        await addPigmentBatch({
          recipeId: formData.recipeId || '',
          recipeName: recipes.find((r) => r.id === formData.recipeId)?.name || '',
          batchNumber: code,
          quantity: parseFloat(formData.quantity) || 0,
          status: 'Mixing',
          mixedBy: formData.mixedBy || '',
          mixedDate: formData.mixedDate || new Date().toISOString().slice(0, 10),
          projectCode: formData.projectCode || '',
          colorMatch: null,
          createdAt: new Date().toISOString(),
        });
        setShowBatchModal(false);
        resetForm();
      } catch (err) {
        console.error('Save batch:', err);
      } finally {
        setSaving(false);
      }
    },
    [formData, recipes],
  );

  const handleSaveIndent = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        const code = await generateCode('RND-IND', RND_COLLECTIONS.INDENT_REQUESTS);
        await addIndentRequest({
          indentNumber: code,
          requestedBy: formData.requestedBy || '',
          department: 'R&D',
          projectCode: formData.projectCode || '',
          projectName: formData.projectName || '',
          items: [],
          totalEstimatedCost: parseFloat(formData.estimatedCost) || 0,
          priority: (formData.priority as IndentRequest['priority']) || 'Medium',
          requiredDate: formData.requiredDate || new Date().toISOString().slice(0, 10),
          status: 'Draft',
          remarks: formData.remarks || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        setShowIndentModal(false);
        resetForm();
      } catch (err) {
        console.error('Save indent:', err);
      } finally {
        setSaving(false);
      }
    },
    [formData],
  );

  const handleSaveDC = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        const code = await generateCode('RND-DC', RND_COLLECTIONS.DELIVERY_CHALLANS);
        await addDeliveryChallan({
          dcNumber: code,
          date: formData.date || new Date().toISOString().slice(0, 10),
          from: formData.from || 'R&D Internal Store',
          to: formData.to || '',
          items: [],
          totalItems: 0,
          totalWeight: parseFloat(formData.totalWeight) || 0,
          transportMode: formData.transportMode || 'Hand Carry',
          vehicleNumber: formData.vehicleNumber || '',
          status: 'Draft',
          preparedBy: formData.preparedBy || 'R&D Admin',
          remarks: formData.remarks || '',
          createdAt: new Date().toISOString(),
        });
        setShowDCModal(false);
        resetForm();
      } catch (err) {
        console.error('Save DC:', err);
      } finally {
        setSaving(false);
      }
    },
    [formData],
  );

  const handleSaveLabel = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        const code = await generateCode('RND-LBL', RND_COLLECTIONS.LABELS);
        const mat = storeMats.find((m) => m.id === formData.materialId);
        await addMaterialLabel({
          labelCode: code,
          materialId: formData.materialId || '',
          materialName: mat?.name || formData.materialName || '',
          materialCode: mat?.code || '',
          batchNumber: formData.batchNumber || '',
          quantity: parseFloat(formData.quantity) || 0,
          unit: formData.unit || 'Kg',
          printedDate: new Date().toISOString().slice(0, 10),
          status: 'Active',
          printedBy: formData.printedBy || 'R&D Admin',
          scannedHistory: [],
          createdAt: new Date().toISOString(),
        });
        setShowLabelModal(false);
        resetForm();
      } catch (err) {
        console.error('Save label:', err);
      } finally {
        setSaving(false);
      }
    },
    [formData, storeMats],
  );

  // ─── Delete handlers ───
  const delProject = useCallback(async (id: string) => {
    if (!confirm('Delete this project permanently?')) return;
    try { await deleteRndProject(id); } catch (err) { console.error(err); }
  }, []);

  const delExperiment = useCallback(async (id: string) => {
    if (!confirm('Delete this experiment?')) return;
    try { await deleteRndExperiment(id); } catch (err) { console.error(err); }
  }, []);

  // ─── Filtered Data ───
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const ms = !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.code?.toLowerCase().includes(search.toLowerCase()) || p.targetProduct?.toLowerCase().includes(search.toLowerCase());
      const mf = filterStatus === 'all' || p.status === filterStatus;
      return ms && mf;
    });
  }, [projects, search, filterStatus]);

  const filteredExps = useMemo(() => {
    return experiments.filter((e) => !search || e.name?.toLowerCase().includes(search.toLowerCase()) || e.projectCode?.toLowerCase().includes(search.toLowerCase()));
  }, [experiments, search]);

  // ─── SQM Calculator ───
  const [calcArea, setCalcArea] = useState('');
  const [calcLayers, setCalcLayers] = useState('3');
  const [calcSurface, setCalcSurface] = useState<'Flat' | 'Curved' | 'Complex'>('Flat');
  const [calcResults, setCalcResults] = useState<CalculatedMaterial[]>([]);

  const runCalc = useCallback(() => {
    const area = parseFloat(calcArea) || 0;
    const layers = parseInt(calcLayers) || 1;
    const mult = calcSurface === 'Flat' ? 1 : calcSurface === 'Curved' ? 1.15 : 1.3;
    const effArea = area * mult;

    const results: CalculatedMaterial[] = MATERIAL_NORMS.map((n) => {
      const baseQty = Math.round(n.consumption * effArea * layers * 100) / 100;
      const wastageQty = Math.round(baseQty * (n.wastagePercent / 100) * 100) / 100;
      const totalQty = Math.round((baseQty + wastageQty) * 100) / 100;
      const stock = storeMats.find((m) => m.code === n.code || m.name.toLowerCase().includes(n.material.toLowerCase().split(' ')[0]));
      const inStock = stock?.currentStock || 0;
      const unitPrice = stock?.unitPrice || 0;
      return {
        material: n.material, code: n.code, baseQty, wastageQty, totalQty,
        unit: n.unit, unitPrice, totalCost: Math.round(totalQty * unitPrice * 100) / 100,
        inStock, shortfall: Math.max(0, totalQty - inStock),
      };
    });
    setCalcResults(results);
  }, [calcArea, calcLayers, calcSurface, storeMats]);

  // ─── Motion Variants ───
  const containerV = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
  const itemV = { hidden: { opacity: 0, y: 20, scale: 0.96 }, visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 200, damping: 20 } } };

  // ─── Save Button Component ───
  const SaveBtn: React.FC<{ disabled?: boolean }> = ({ disabled }) => (
    <motion.button
      type="submit"
      disabled={saving || disabled}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-medium text-sm shadow-lg shadow-blue-600/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all relative overflow-hidden"
    >
      {saving ? (
        <span className="flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" /> Saving...
        </span>
      ) : (
        'Save'
      )}
      {saving && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
      )}
    </motion.button>
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans relative overflow-hidden">
      {/* ── Background Layer ─────────────────────────────────────── */}
      <MolecularField />
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:4rem_4rem] z-0 pointer-events-none" />
      <FloatingOrb delay={0} size={450} color="bg-cyan-600/8" x="5%" y="8%" />
      <FloatingOrb delay={2} size={350} color="bg-blue-600/8" x="72%" y="52%" />
      <FloatingOrb delay={4} size={280} color="bg-purple-600/6" x="50%" y="3%" />
      <FloatingOrb delay={6} size={400} color="bg-indigo-600/6" x="12%" y="62%" />

      {/* ── Main Content ─────────────────────────────────────────── */}
      <div className="relative z-10 pb-20 px-4 lg:px-6">

        {/* ══════════════ HEADER ══════════════ */}
        <motion.header
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="pt-6 pb-4"
        >
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div className="flex items-center gap-4">
              {/* Spinning ring logo */}
              <motion.div
                whileHover={{ scale: 1.06, rotate: [0, -3, 3, 0] }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="relative"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                  className="absolute -inset-1.5 rounded-2xl border border-dashed border-cyan-500/20"
                />
                <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-600/25">
                  <Atom className="w-7 h-7 text-white" />
                </div>
              </motion.div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extralight tracking-tight">
                  <span className="bg-gradient-to-r from-cyan-300 via-blue-300 to-indigo-300 bg-clip-text text-transparent font-light">
                    R&D Command Center
                  </span>
                </h1>
                <div className="h-5 flex items-center mt-0.5">
                  <span className="text-zinc-500 text-sm font-light">
                    {typedTagline}
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="inline-block w-[2px] h-3.5 bg-cyan-400 ml-0.5 align-middle"
                    />
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Live Clock */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-zinc-400 text-xs font-mono tabular-nums">
                  {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
              {/* Live Sync */}
              <motion.div
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-emerald-400 text-xs font-medium">Live Sync</span>
              </motion.div>
            </div>
          </div>
        </motion.header>

        {/* ══════════════ STAT CARDS ══════════════ */}
        <motion.div
          variants={containerV}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6"
        >
          {[
            { label: 'Total Projects', value: cntProjects, icon: Layers, grad: 'from-violet-500 to-purple-600', trend: '+12%', up: true },
            { label: 'Active Trials', value: cntActiveTrials, icon: FlaskConical, grad: 'from-emerald-500 to-teal-600', trend: '+8%', up: true },
            { label: 'Store Items', value: cntStoreItems, icon: Package, grad: 'from-amber-500 to-orange-600' },
            { label: 'Low Stock', value: cntLowStock, icon: AlertTriangle, grad: 'from-red-500 to-rose-600', trend: cntLowStock > 0 ? 'Alert' : 'OK', up: false },
            { label: 'Pigment Recipes', value: cntRecipes, icon: Palette, grad: 'from-pink-500 to-rose-600' },
            { label: 'Avg Progress', value: cntAvgProgress, icon: Target, grad: 'from-cyan-500 to-blue-600', suffix: '%' },
          ].map((s) => (
            <motion.div
              key={s.label}
              variants={itemV}
              whileHover={{ y: -4, transition: { type: 'spring', stiffness: 400 } }}
              className="relative group"
            >
              <div className="relative backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-4 overflow-hidden transition-all duration-300 group-hover:border-white/[0.15] group-hover:bg-white/[0.06]">
                <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${s.grad} opacity-50 group-hover:opacity-100 transition-opacity`} />
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${s.grad} flex items-center justify-center shadow-lg`}>
                    <s.icon className="w-4 h-4 text-white" />
                  </div>
                  {s.trend && (
                    <span className={`text-[10px] font-medium flex items-center gap-0.5 ${s.up ? 'text-emerald-400' : 'text-red-400'}`}>
                      {s.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {s.trend}
                    </span>
                  )}
                </div>
                <p className="text-2xl font-bold text-white tabular-nums">{s.value}{s.suffix || ''}</p>
                <p className="text-[11px] text-zinc-500 mt-0.5 font-medium">{s.label}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* ══════════════ TAB BAR (Premium layoutId sliding indicator) ══════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-1 overflow-x-auto pb-1 mb-6"
        >
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-xl">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setSearch(''); setFilterStatus('all'); }}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors duration-200 ${active ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  {active && (
                    <motion.div
                      layoutId="rndTabBg"
                      className={`absolute inset-0 rounded-xl bg-gradient-to-r ${tab.grad} shadow-lg`}
                      style={{ opacity: 0.9 }}
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <tab.icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ══════════════ TAB CONTENT ══════════════ */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >

            {/* ═══════════════ COMMAND CENTER ═══════════════ */}
            {activeTab === 'command' && (
              <div className="space-y-6">
                {/* Row 1 — Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Project Status Donut */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left - r.width / 2); my.set(e.clientY - r.top - r.height / 2); }}
                    onMouseLeave={() => { mx.set(0); my.set(0); }}
                    className="relative"
                  >
                    <motion.div
                      style={{ rotateX: srx, rotateY: sry, transformPerspective: 1200 }}
                      className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6 overflow-hidden"
                    >
                      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">Project Status</h3>
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div className="h-56">
                        {analytics.statusCounts.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <defs>
                                {analytics.statusCounts.map((s, i) => (
                                  <linearGradient key={i} id={`pg${i}`} x1="0" y1="0" x2="1" y2="1">
                                    <stop offset="0%" stopColor={s.color} stopOpacity={1} />
                                    <stop offset="100%" stopColor={s.color} stopOpacity={0.55} />
                                  </linearGradient>
                                ))}
                              </defs>
                              <Pie data={analytics.statusCounts} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                                {analytics.statusCounts.map((_, i) => <Cell key={i} fill={`url(#pg${i})`} />)}
                              </Pie>
                              <Tooltip contentStyle={CHART_TOOLTIP} />
                              <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', color: '#a1a1aa' }} />
                            </PieChart>
                          </ResponsiveContainer>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-zinc-600">
                            <Atom className="w-10 h-10 mb-3 opacity-30" />
                            <p className="text-sm">No project data yet</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </motion.div>

                  {/* Trial Results */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6 overflow-hidden">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">Trial Results</h3>
                      <FlaskConical className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                          { name: 'Passed', count: analytics.passedExps, fill: '#10b981' },
                          { name: 'Failed', count: analytics.failedExps, fill: '#ef4444' },
                          { name: 'Pending', count: analytics.pendingExps, fill: '#6366f1' },
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                          <XAxis dataKey="name" stroke="#52525b" tick={{ fontSize: 11 }} />
                          <YAxis stroke="#52525b" tick={{ fontSize: 11 }} allowDecimals={false} />
                          <Tooltip contentStyle={CHART_TOOLTIP} />
                          <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                            {[{ f: '#10b981' }, { f: '#ef4444' }, { f: '#6366f1' }].map((e, i) => <Cell key={i} fill={e.f} />)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  {/* Budget & ROI */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6 overflow-hidden">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">Budget & ROI</h3>
                      <TrendingUp className="w-4 h-4 text-blue-400" />
                    </div>
                    <div className="space-y-5 mt-2">
                      <div>
                        <div className="flex justify-between text-xs mb-2">
                          <span className="text-zinc-500">Budget Utilization</span>
                          <span className="text-white font-bold">{analytics.budgetUtil}%</span>
                        </div>
                        <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(analytics.budgetUtil, 100)}%` }}
                            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.5 }}
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-white/[0.03] rounded-xl border border-white/[0.06]">
                          <p className="text-xs text-zinc-500 mb-1">Total Budget</p>
                          <p className="text-lg font-bold text-white">₹{(analytics.totalBudget / 100000).toFixed(1)}L</p>
                        </div>
                        <div className="p-3 bg-white/[0.03] rounded-xl border border-white/[0.06]">
                          <p className="text-xs text-zinc-500 mb-1">Avg ROI</p>
                          <p className="text-lg font-bold text-cyan-400">{analytics.avgRoi}%</p>
                        </div>
                      </div>
                      <div className="p-3 bg-white/[0.03] rounded-xl border border-white/[0.06]">
                        <p className="text-xs text-zinc-500 mb-1">Store Inventory Value</p>
                        <p className="text-lg font-bold text-amber-400">₹{analytics.stockVal.toLocaleString()}</p>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Row 2 — Resin:Glass + Quick Actions + Low Stock */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Resin:Glass Ratios */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6">
                    <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider mb-4">Resin : Glass Ratios</h3>
                    <div className="space-y-3">
                      {RESIN_GLASS_RATIOS.map((r) => (
                        <div key={r.process}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-zinc-400">{r.process}</span>
                            <span className="text-zinc-500">{r.resinPercent}:{r.glassPercent}</span>
                          </div>
                          <div className="flex h-2 rounded-full overflow-hidden">
                            <div className="bg-gradient-to-r from-amber-500 to-amber-600" style={{ width: `${r.resinPercent}%` }} />
                            <div className="bg-gradient-to-r from-cyan-500 to-cyan-600" style={{ width: `${r.glassPercent}%` }} />
                          </div>
                        </div>
                      ))}
                      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/[0.06]">
                        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500" /><span className="text-[10px] text-zinc-500">Resin</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-cyan-500" /><span className="text-[10px] text-zinc-500">Glass</span></div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Quick Actions */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6">
                    <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'New Project', icon: Plus, grad: 'from-violet-500 to-purple-600', fn: () => { resetForm(); setEditingProject(null); setShowProjectModal(true); } },
                        { label: 'New Trial', icon: FlaskConical, grad: 'from-emerald-500 to-teal-600', fn: () => { resetForm(); setShowExpModal(true); } },
                        { label: 'Issue Material', icon: Package, grad: 'from-amber-500 to-orange-600', fn: () => { resetForm(); setShowTxnModal(true); } },
                        { label: 'Mix Pigment', icon: Palette, grad: 'from-pink-500 to-rose-600', fn: () => { resetForm(); setShowBatchModal(true); } },
                        { label: 'Calculator', icon: Calculator, grad: 'from-blue-500 to-indigo-600', fn: () => setActiveTab('calculator') },
                        { label: 'Generate DC', icon: Truck, grad: 'from-teal-500 to-cyan-600', fn: () => { resetForm(); setShowDCModal(true); } },
                      ].map((a) => (
                        <motion.button
                          key={a.label}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={a.fn}
                          className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.12] transition-all"
                        >
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${a.grad} flex items-center justify-center`}>
                            <a.icon className="w-4 h-4 text-white" />
                          </div>
                          <span className="text-xs font-medium text-zinc-300">{a.label}</span>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>

                  {/* Low Stock Alerts */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">Low Stock Alerts</h3>
                      <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 text-[10px] font-bold">{analytics.lowItems.length}</span>
                    </div>
                    <div className="space-y-2 max-h-[240px] overflow-y-auto">
                      {analytics.lowItems.length > 0 ? analytics.lowItems.slice(0, 8).map((m) => (
                        <div key={m.id} className="flex items-center justify-between p-2.5 rounded-xl bg-red-500/[0.04] border border-red-500/10">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                            <div>
                              <p className="text-xs font-medium text-zinc-300">{m.name}</p>
                              <p className="text-[10px] text-zinc-600">{m.code}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold text-red-400">{m.currentStock} {m.unit}</p>
                            <p className="text-[10px] text-zinc-600">Min: {m.minStock}</p>
                          </div>
                        </div>
                      )) : (
                        <div className="text-center py-8 text-zinc-600">
                          <CheckCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
                          <p className="text-xs">All stock levels healthy</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>

                {/* Row 3 — ASTM + Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* ASTM Targets */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Microscope className="w-4 h-4 text-cyan-400" />
                      <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">ASTM Testing Standards</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {MECHANICAL_TARGETS.map((t) => (
                        <div key={t.type} className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                          <p className="text-[10px] text-cyan-400 font-mono">{t.standard}</p>
                          <p className="text-xs font-medium text-zinc-300 mt-0.5">{t.type}</p>
                          <p className="text-[10px] text-zinc-600 mt-0.5">{t.minValue}–{t.maxValue} {t.unit}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Recent Transactions */}
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">Recent Activity</h3>
                      <Activity className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="space-y-2 max-h-[260px] overflow-y-auto">
                      {transactions.slice(0, 10).map((t) => (
                        <div key={t.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${t.type === 'IN' ? 'bg-emerald-500/20 text-emerald-400' : t.type === 'OUT' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
                              {t.type}
                            </div>
                            <div>
                              <p className="text-xs font-medium text-zinc-300">{t.materialName}</p>
                              <p className="text-[10px] text-zinc-600">{t.reason}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`text-xs font-bold ${t.type === 'IN' || t.type === 'RETURN' ? 'text-emerald-400' : 'text-red-400'}`}>
                              {t.type === 'IN' || t.type === 'RETURN' ? '+' : '-'}{t.quantity}
                            </p>
                            <p className="text-[10px] text-zinc-600">{t.date}</p>
                          </div>
                        </div>
                      ))}
                      {transactions.length === 0 && (
                        <div className="text-center py-8 text-zinc-600">
                          <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
                          <p className="text-xs">No transactions yet</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              </div>
            )}

            {/* ═══════════════ PROJECTS ═══════════════ */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    {['all', 'Active', 'In Progress', 'Completed', 'Planning', 'On Hold'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setFilterStatus(f)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterStatus === f ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/25' : 'bg-white/[0.04] text-zinc-500 hover:text-white hover:bg-white/[0.08] border border-white/[0.06]'}`}
                      >
                        {f === 'all' ? 'All' : f}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                      <input
                        type="text"
                        placeholder="Search projects..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 pr-4 py-2 w-56 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white placeholder:text-zinc-600 focus:border-violet-500/40 focus:ring-2 focus:ring-violet-500/10 outline-none transition-all"
                      />
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => { resetForm(); setEditingProject(null); setShowProjectModal(true); }}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl text-sm font-medium shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-shadow"
                    >
                      <Plus className="w-4 h-4" /> New Project
                    </motion.button>
                  </div>
                </div>

                {/* Project Card Grid */}
                <motion.div variants={containerV} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredProjects.map((p) => (
                    <motion.div key={p.id} variants={itemV} whileHover={{ y: -6, transition: { type: 'spring', stiffness: 400 } }} className="group relative">
                      <div className="relative backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-5 overflow-hidden transition-all duration-300 group-hover:border-white/[0.15] group-hover:bg-white/[0.06]">
                        <div className={`absolute top-0 left-0 w-1 h-full ${PRIO_DOT[p.priority] || 'bg-zinc-600'}`} />
                        {/* Header */}
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="text-xs font-mono text-cyan-400 mb-0.5">{p.code}</p>
                            <h4 className="text-sm font-semibold text-white leading-tight">{p.name}</h4>
                            {p.targetProduct && <p className="text-[10px] text-zinc-500 mt-0.5">{p.targetProduct}</p>}
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${STATUS_CLS[p.status] || 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30'}`}>
                            {p.status}
                          </span>
                        </div>

                        {/* Progress Ring + Details */}
                        <div className="flex items-center gap-4 mb-4">
                          <div className="relative w-14 h-14">
                            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                              <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                              <motion.circle
                                cx="28" cy="28" r="24" fill="none"
                                stroke="url(#prGrd)"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray={150.8}
                                initial={{ strokeDashoffset: 150.8 }}
                                animate={{ strokeDashoffset: 150.8 - (150.8 * (p.progress || 0)) / 100 }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                              />
                              <defs>
                                <linearGradient id="prGrd" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#8b5cf6" />
                                  <stop offset="100%" stopColor="#06b6d4" />
                                </linearGradient>
                              </defs>
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-xs font-bold text-white">{p.progress || 0}%</span>
                            </div>
                          </div>
                          <div className="flex-1 space-y-1.5">
                            <div className="flex justify-between text-[10px]"><span className="text-zinc-500">Phase</span><span className="text-zinc-300">{p.phase}</span></div>
                            <div className="flex justify-between text-[10px]"><span className="text-zinc-500">Type</span><span className="text-zinc-300">{p.type}</span></div>
                            <div className="flex justify-between text-[10px]"><span className="text-zinc-500">Composite</span><span className="text-cyan-400 font-mono">{p.compositeType || 'N/A'}</span></div>
                          </div>
                        </div>

                        {/* Milestones */}
                        <div className="mb-3">
                          <div className="flex justify-between text-[10px] mb-1">
                            <span className="text-zinc-500">Milestones</span>
                            <span className="text-zinc-400">{p.completedMilestones || 0}/{p.milestones || 0}</span>
                          </div>
                          <div className="flex gap-0.5">
                            {Array.from({ length: p.milestones || 5 }).map((_, i) => (
                              <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i < (p.completedMilestones || 0) ? 'bg-gradient-to-r from-violet-500 to-cyan-400' : 'bg-zinc-800'}`} />
                            ))}
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                          <div className="flex items-center gap-1.5">
                            <User className="w-3 h-3 text-zinc-600" />
                            <span className="text-[10px] text-zinc-500">{p.lead || 'Unassigned'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                              onClick={() => { resetForm({ name: p.name, type: p.type, compositeType: p.compositeType || '', lead: p.lead, team: p.team?.join(', ') || '', priority: p.priority, deadline: p.deadline, budget: String(p.budget || ''), description: p.description, milestones: String(p.milestones || ''), targetProduct: p.targetProduct || '', impact: p.impact || '' }); setEditingProject(p); setShowProjectModal(true); }}
                              className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-500 hover:text-blue-400 transition-colors"
                            ><Edit3 className="w-3 h-3" /></motion.button>
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                              onClick={() => delProject(p.id)}
                              className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-500 hover:text-red-400 transition-colors"
                            ><Trash2 className="w-3 h-3" /></motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {filteredProjects.length === 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-full flex flex-col items-center py-20">
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}>
                        <Atom className="w-16 h-16 text-zinc-800" />
                      </motion.div>
                      <p className="text-zinc-600 mt-4 text-sm">No projects found</p>
                      <button onClick={() => { resetForm(); setShowProjectModal(true); setFilterStatus('all'); setSearch(''); }} className="mt-3 px-4 py-2 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl text-sm">Create First Project</button>
                    </motion.div>
                  )}
                </motion.div>
              </div>
            )}

            {/* ═══════════════ TRIALS & TESTING ═══════════════ */}
            {activeTab === 'trials' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                    <input type="text" placeholder="Search trials..." value={search} onChange={(e) => setSearch(e.target.value)}
                      className="pl-9 pr-4 py-2 w-56 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white placeholder:text-zinc-600 outline-none focus:border-emerald-500/40 transition-all" />
                  </div>
                  <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => { resetForm(); setShowExpModal(true); }}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-sm font-medium shadow-lg shadow-emerald-500/25"
                  ><Plus className="w-4 h-4" /> New Trial</motion.button>
                </div>

                <motion.div variants={containerV} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredExps.map((exp) => (
                    <motion.div key={exp.id} variants={itemV} whileHover={{ y: -4 }} className="group">
                      <div className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-5 transition-all group-hover:border-white/[0.15] group-hover:bg-white/[0.06]">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <p className="text-xs font-mono text-emerald-400">{exp.experimentCode || exp.projectCode}</p>
                            <h4 className="text-sm font-semibold text-white mt-0.5">{exp.name}</h4>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${STATUS_CLS[exp.status] || ''}`}>{exp.status}</span>
                        </div>

                        {/* Composites Params Grid */}
                        <div className="grid grid-cols-2 gap-2 mb-3">
                          {exp.resinSystem && (
                            <div className="p-2 bg-white/[0.02] rounded-lg border border-white/[0.04]">
                              <p className="text-[9px] text-zinc-600 uppercase">Resin</p>
                              <p className="text-[11px] text-zinc-300 font-medium">{exp.resinSystem}</p>
                            </div>
                          )}
                          {exp.fiberType && (
                            <div className="p-2 bg-white/[0.02] rounded-lg border border-white/[0.04]">
                              <p className="text-[9px] text-zinc-600 uppercase">Fiber</p>
                              <p className="text-[11px] text-zinc-300 font-medium">{exp.fiberType}</p>
                            </div>
                          )}
                          {exp.layupSequence && (
                            <div className="p-2 bg-white/[0.02] rounded-lg border border-white/[0.04]">
                              <p className="text-[9px] text-zinc-600 uppercase">Layup</p>
                              <p className="text-[11px] text-cyan-400 font-mono">{exp.layupSequence}</p>
                            </div>
                          )}
                          {exp.cureTemp && (
                            <div className="p-2 bg-white/[0.02] rounded-lg border border-white/[0.04]">
                              <p className="text-[9px] text-zinc-600 uppercase">Cure</p>
                              <p className="text-[11px] text-zinc-300 font-medium">{exp.cureTemp}°C / {exp.cureTime || '?'}h</p>
                            </div>
                          )}
                        </div>

                        {exp.hypothesis && <p className="text-[11px] text-zinc-500 mb-3 line-clamp-2 italic">&ldquo;{exp.hypothesis}&rdquo;</p>}

                        <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                          <div className="flex items-center gap-1.5">
                            <User className="w-3 h-3 text-zinc-600" />
                            <span className="text-[10px] text-zinc-500">{exp.researcher}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {exp.success !== null && (
                              <span className={`text-[10px] font-bold ${exp.success ? 'text-emerald-400' : 'text-red-400'}`}>
                                {exp.success ? 'PASSED' : 'FAILED'}
                              </span>
                            )}
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                              onClick={() => delExperiment(exp.id)}
                              className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-500 hover:text-red-400 transition-colors"
                            ><Trash2 className="w-3 h-3" /></motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {filteredExps.length === 0 && (
                    <div className="col-span-full flex flex-col items-center py-20">
                      <FlaskConical className="w-16 h-16 text-zinc-800 mb-4" />
                      <p className="text-zinc-600 text-sm">No trials found</p>
                      <button onClick={() => { resetForm(); setShowExpModal(true); }} className="mt-3 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-sm">Start First Trial</button>
                    </div>
                  )}
                </motion.div>
              </div>
            )}

            {/* ═══════════════ INTERNAL STORE ═══════════════ */}
            {activeTab === 'store' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                    <input type="text" placeholder="Search materials..." value={search} onChange={(e) => setSearch(e.target.value)}
                      className="pl-9 pr-4 py-2 w-64 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white placeholder:text-zinc-600 outline-none focus:border-amber-500/40 transition-all" />
                  </div>
                  <div className="flex gap-2">
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => { resetForm(); setShowTxnModal(true); }}
                      className="flex items-center gap-2 px-4 py-2 bg-white/[0.06] border border-white/[0.1] text-white rounded-xl text-sm font-medium hover:bg-white/[0.1] transition-all"
                    ><ArrowUpRight className="w-4 h-4" /> Record Transaction</motion.button>
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => { resetForm(); setShowMatModal(true); }}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl text-sm font-medium shadow-lg shadow-amber-500/25"
                    ><Plus className="w-4 h-4" /> Add Material</motion.button>
                  </div>
                </div>

                {/* Table */}
                <div className="backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/[0.06]">
                          {['Code', 'Material', 'Category', 'Stock', 'Min', 'Unit', 'Location', 'Price', 'Status', ''].map((h) => (
                            <th key={h} className="px-4 py-3 text-left text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {storeMats
                          .filter((m) => !search || m.name.toLowerCase().includes(search.toLowerCase()) || m.code.toLowerCase().includes(search.toLowerCase()))
                          .map((m) => {
                            const low = m.currentStock <= m.minStock;
                            return (
                              <motion.tr key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                className={`border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors ${low ? 'bg-red-500/[0.03]' : ''}`}
                              >
                                <td className="px-4 py-3 text-xs font-mono text-cyan-400">{m.code}</td>
                                <td className="px-4 py-3 text-xs text-white font-medium">{m.name}</td>
                                <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-[10px] text-zinc-400">{m.category}</span></td>
                                <td className={`px-4 py-3 text-xs font-bold ${low ? 'text-red-400' : 'text-emerald-400'}`}>{m.currentStock}</td>
                                <td className="px-4 py-3 text-xs text-zinc-500">{m.minStock}</td>
                                <td className="px-4 py-3 text-xs text-zinc-500">{m.unit}</td>
                                <td className="px-4 py-3 text-xs text-zinc-500">{m.location}</td>
                                <td className="px-4 py-3 text-xs text-zinc-400">₹{m.unitPrice}</td>
                                <td className="px-4 py-3">
                                  {low ? <span className="flex items-center gap-1 text-[10px] text-red-400"><AlertTriangle className="w-3 h-3" /> Low</span>
                                    : <span className="flex items-center gap-1 text-[10px] text-emerald-400"><CheckCircle className="w-3 h-3" /> OK</span>}
                                </td>
                                <td className="px-4 py-3">
                                  <button onClick={() => { if (confirm('Delete?')) deleteRndStoreMaterial(m.id); }} className="p-1 rounded hover:bg-white/10 text-zinc-600 hover:text-red-400 transition-colors"><Trash2 className="w-3 h-3" /></button>
                                </td>
                              </motion.tr>
                            );
                          })}
                      </tbody>
                    </table>
                    {storeMats.length === 0 && (
                      <div className="text-center py-16 text-zinc-600">
                        <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">No materials in store</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Transaction Log */}
                <div className="backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6">
                  <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider mb-4">Transaction Log</h3>
                  <div className="space-y-2">
                    {transactions.slice(0, 15).map((t) => (
                      <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold ${t.type === 'IN' ? 'bg-emerald-500/20 text-emerald-400' : t.type === 'OUT' ? 'bg-red-500/20 text-red-400' : t.type === 'RETURN' ? 'bg-blue-500/20 text-blue-400' : 'bg-amber-500/20 text-amber-400'}`}>
                            {t.type}
                          </div>
                          <div>
                            <p className="text-xs font-medium text-white">{t.materialName}</p>
                            <p className="text-[10px] text-zinc-600">{t.reason} · {t.issuedBy}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-xs font-bold ${t.type === 'IN' || t.type === 'RETURN' ? 'text-emerald-400' : 'text-red-400'}`}>
                            {t.type === 'IN' || t.type === 'RETURN' ? '+' : '-'}{t.quantity}
                          </p>
                          <p className="text-[10px] text-zinc-600">{t.previousStock} → {t.newStock}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════════ PIGMENT LAB ═══════════════ */}
            {activeTab === 'pigment' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-light"><span className="bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent font-medium">Pigment Mixing Lab</span></h2>
                  <div className="flex gap-2">
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => { resetForm(); setShowBatchModal(true); }}
                      className="flex items-center gap-2 px-4 py-2 bg-white/[0.06] border border-white/[0.1] text-white rounded-xl text-sm hover:bg-white/[0.1] transition-all"
                    ><Beaker className="w-4 h-4" /> Mix Batch</motion.button>
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => { resetForm(); setShowRecipeModal(true); }}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-600 text-white rounded-xl text-sm font-medium shadow-lg shadow-pink-500/25"
                    ><Plus className="w-4 h-4" /> New Recipe</motion.button>
                  </div>
                </div>

                <motion.div variants={containerV} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recipes.map((r) => (
                    <motion.div key={r.id} variants={itemV} whileHover={{ y: -4 }} className="group">
                      <div className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-5 transition-all group-hover:border-white/[0.15]">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl border-2 border-white/20 shadow-lg" style={{ backgroundColor: r.colorCode || '#888' }} />
                            <div>
                              <h4 className="text-sm font-semibold text-white">{r.name}</h4>
                              <p className="text-[10px] text-zinc-500 font-mono">{r.code}{r.ralCode ? ` · ${r.ralCode}` : ''}</p>
                            </div>
                          </div>
                          <button onClick={() => { if (confirm('Delete?')) deletePigmentRecipe(r.id); }} className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-600 hover:text-red-400 transition-colors"><Trash2 className="w-3 h-3" /></button>
                        </div>
                        <div className="space-y-1.5 mb-3">
                          {r.ingredients?.slice(0, 4).map((ing, i) => (
                            <div key={i} className="flex items-center justify-between text-[11px]">
                              <span className="text-zinc-400">{ing.name}</span>
                              <span className="text-zinc-500">{ing.quantity}g ({ing.percentage}%)</span>
                            </div>
                          ))}
                          {(r.ingredients?.length || 0) > 4 && <p className="text-[10px] text-zinc-600">+{r.ingredients!.length - 4} more</p>}
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-[10px] text-zinc-500">
                          <span>Total: {r.totalWeight}g</span>
                          {r.viscosityTarget && <span>Target: {r.viscosityTarget} cP</span>}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {recipes.length === 0 && (
                    <div className="col-span-full flex flex-col items-center py-20">
                      <Palette className="w-16 h-16 text-zinc-800 mb-4" />
                      <p className="text-zinc-600 text-sm">No recipes created</p>
                      <button onClick={() => { resetForm(); setShowRecipeModal(true); }} className="mt-3 px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-600 text-white rounded-xl text-sm">Create First Recipe</button>
                    </div>
                  )}
                </motion.div>

                {batches.length > 0 && (
                  <div className="backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6">
                    <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider mb-4">Batch Pipeline</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                      {batches.slice(0, 8).map((b) => (
                        <div key={b.id} className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-xs font-mono text-pink-400">{b.batchNumber}</p>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-medium ${b.status === 'Ready' ? 'bg-emerald-500/20 text-emerald-400' : b.status === 'Mixing' ? 'bg-blue-500/20 text-blue-400' : b.status === 'Curing' ? 'bg-amber-500/20 text-amber-400' : 'bg-zinc-500/20 text-zinc-400'}`}>{b.status}</span>
                          </div>
                          <p className="text-xs text-zinc-300">{b.recipeName}</p>
                          <p className="text-[10px] text-zinc-600">{b.quantity}g · {b.mixedBy}</p>
                          {b.colorMatch !== null && (
                            <p className={`text-[10px] mt-1 ${b.colorMatch ? 'text-emerald-400' : 'text-red-400'}`}>
                              Color Match: {b.colorMatch ? 'Pass' : 'Fail'}{b.deltaE ? ` (ΔE: ${b.deltaE})` : ''}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════ MATERIAL CALCULATOR ═══════════════ */}
            {activeTab === 'calculator' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Input Panel */}
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1 backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-6 sticky top-6">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center"><Calculator className="w-5 h-5 text-white" /></div>
                      <div><h3 className="text-sm font-semibold text-white">Per-SQM Calculator</h3><p className="text-[10px] text-zinc-500">Material consumption estimator</p></div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className={labelCls}>Surface Area (sqm)</label>
                        <input type="number" value={calcArea} onChange={(e) => setCalcArea(e.target.value)} placeholder="e.g. 25" className={inputCls} />
                      </div>
                      <div>
                        <label className={labelCls}>Number of Layers</label>
                        <input type="number" value={calcLayers} onChange={(e) => setCalcLayers(e.target.value)} className={inputCls} />
                      </div>
                      <div>
                        <label className={labelCls}>Surface Type</label>
                        <div className="grid grid-cols-3 gap-2">
                          {(['Flat', 'Curved', 'Complex'] as const).map((s) => (
                            <button key={s} onClick={() => setCalcSurface(s)} className={`py-2 rounded-lg text-xs font-medium transition-all ${calcSurface === s ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg' : 'bg-white/[0.04] text-zinc-500 border border-white/[0.06] hover:text-white'}`}>{s}</button>
                          ))}
                        </div>
                      </div>
                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={runCalc} disabled={!calcArea}
                        className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium text-sm shadow-lg shadow-blue-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >Calculate Requirements</motion.button>
                      <div className="pt-4 border-t border-white/[0.06]">
                        <p className="text-[10px] text-zinc-600 mb-2">Norm: {MANPOWER_NORM.sqmPerPerson} sqm/person/day ({MANPOWER_NORM.hoursPerDay}h)</p>
                        {calcArea && (
                          <p className="text-xs text-zinc-400">
                            Workers: <span className="text-white font-bold">{Math.ceil((parseFloat(calcArea) || 0) / MANPOWER_NORM.sqmPerPerson)}</span>
                            {' · '}Hours: <span className="text-white font-bold">{Math.ceil(((parseFloat(calcArea) || 0) / MANPOWER_NORM.sqmPerPerson) * MANPOWER_NORM.hoursPerDay)}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>

                  {/* Results */}
                  <div className="lg:col-span-2">
                    {calcResults.length > 0 ? (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-2xl overflow-hidden">
                        <div className="p-4 border-b border-white/[0.06] flex justify-between items-center">
                          <h3 className="text-sm font-semibold text-white">Material Requirements</h3>
                          <p className="text-xs text-zinc-500">Total Cost: <span className="text-white font-bold">₹{calcResults.reduce((s, r) => s + r.totalCost, 0).toLocaleString()}</span></p>
                        </div>
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-white/[0.06]">
                              {['Material', 'Base', 'Waste', 'Total', 'Unit', 'Stock', 'Short', 'Cost'].map((h) => (
                                <th key={h} className="px-4 py-2.5 text-left text-[10px] text-zinc-500 uppercase tracking-wider">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {calcResults.map((r, i) => (
                              <tr key={i} className={`border-b border-white/[0.04] ${r.shortfall > 0 ? 'bg-red-500/[0.03]' : ''}`}>
                                <td className="px-4 py-2.5 text-xs text-white">{r.material}</td>
                                <td className="px-4 py-2.5 text-xs text-zinc-400">{r.baseQty}</td>
                                <td className="px-4 py-2.5 text-xs text-amber-400">{r.wastageQty}</td>
                                <td className="px-4 py-2.5 text-xs text-white font-bold">{r.totalQty}</td>
                                <td className="px-4 py-2.5 text-xs text-zinc-500">{r.unit}</td>
                                <td className="px-4 py-2.5 text-xs text-zinc-400">{r.inStock}</td>
                                <td className={`px-4 py-2.5 text-xs font-bold ${r.shortfall > 0 ? 'text-red-400' : 'text-emerald-400'}`}>{r.shortfall > 0 ? `-${r.shortfall}` : '✓'}</td>
                                <td className="px-4 py-2.5 text-xs text-zinc-400">₹{r.totalCost.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </motion.div>
                    ) : (
                      <div className="backdrop-blur-xl bg-white/[0.03] border border-white/[0.08] rounded-2xl flex flex-col items-center justify-center py-20">
                        <Calculator className="w-16 h-16 text-zinc-800 mb-4" />
                        <p className="text-zinc-600 text-sm">Enter values and click Calculate</p>
                        <p className="text-zinc-700 text-xs mt-1">Based on {MATERIAL_NORMS.length} material standards</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════════ DC & INDENT ═══════════════ */}
            {activeTab === 'dc' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Indents */}
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">Indent Requests</h3>
                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        onClick={() => { resetForm(); setShowIndentModal(true); }}
                        className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-xl text-xs font-medium"
                      ><Plus className="w-3 h-3" /> New Indent</motion.button>
                    </div>
                    <div className="space-y-3">
                      {indents.map((ind) => (
                        <motion.div key={ind.id} whileHover={{ x: 2 }} className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-xl p-4 hover:border-white/[0.12] transition-all">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="text-xs font-mono text-teal-400">{ind.indentNumber}</p>
                              <p className="text-xs text-zinc-400 mt-0.5">{ind.projectName || 'General'}</p>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${STATUS_CLS[ind.status] || 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30'}`}>{ind.status}</span>
                          </div>
                          <div className="flex justify-between text-[10px] text-zinc-500">
                            <span>{ind.items?.length || 0} items · ₹{ind.totalEstimatedCost?.toLocaleString() || 0}</span>
                            <span>{ind.requestedBy}</span>
                          </div>
                        </motion.div>
                      ))}
                      {indents.length === 0 && (
                        <div className="text-center py-12 text-zinc-600">
                          <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                          <p className="text-xs">No indent requests</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* DCs */}
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">Delivery Challans</h3>
                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        onClick={() => { resetForm(); setShowDCModal(true); }}
                        className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-xl text-xs font-medium"
                      ><Plus className="w-3 h-3" /> New DC</motion.button>
                    </div>
                    <div className="space-y-3">
                      {dcs.map((dc) => (
                        <motion.div key={dc.id} whileHover={{ x: 2 }} className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-xl p-4 hover:border-white/[0.12] transition-all">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="text-xs font-mono text-cyan-400">{dc.dcNumber}</p>
                              <p className="text-xs text-zinc-400 mt-0.5">{dc.from} → {dc.to}</p>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${dc.status === 'Delivered' ? 'bg-emerald-500/20 text-emerald-400' : dc.status === 'Dispatched' ? 'bg-blue-500/20 text-blue-400' : 'bg-zinc-500/20 text-zinc-400'}`}>{dc.status}</span>
                          </div>
                          <div className="flex justify-between text-[10px] text-zinc-500">
                            <span>{dc.totalItems} items · {dc.totalWeight}kg</span>
                            <span>{dc.date}</span>
                          </div>
                        </motion.div>
                      ))}
                      {dcs.length === 0 && (
                        <div className="text-center py-12 text-zinc-600">
                          <Truck className="w-10 h-10 mx-auto mb-2 opacity-30" />
                          <p className="text-xs">No delivery challans</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════════ LABELS & SCAN ═══════════════ */}
            {activeTab === 'labels' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-light"><span className="bg-gradient-to-r from-fuchsia-400 to-pink-400 bg-clip-text text-transparent font-medium">Material Labels</span></h2>
                  <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => { resetForm(); setShowLabelModal(true); }}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-fuchsia-500 to-pink-600 text-white rounded-xl text-sm font-medium shadow-lg shadow-fuchsia-500/25"
                  ><Plus className="w-4 h-4" /> Generate Label</motion.button>
                </div>

                <motion.div variants={containerV} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {labels.map((l) => (
                    <motion.div key={l.id} variants={itemV} whileHover={{ y: -4 }} className="group">
                      <div className="backdrop-blur-xl bg-white/[0.04] border border-white/[0.08] rounded-2xl p-5 transition-all group-hover:border-white/[0.15]">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="text-xs font-mono text-fuchsia-400">{l.labelCode}</p>
                            <h4 className="text-sm font-semibold text-white mt-0.5">{l.materialName}</h4>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${l.status === 'Active' ? 'bg-emerald-500/20 text-emerald-400' : l.status === 'Used' ? 'bg-blue-500/20 text-blue-400' : 'bg-zinc-500/20 text-zinc-400'}`}>{l.status}</span>
                        </div>

                        <div className="w-full aspect-square max-w-[120px] mx-auto mb-4 bg-gradient-to-br from-white/10 to-white/5 rounded-xl border border-white/[0.06] flex flex-col items-center justify-center gap-2">
                          <QrCode className="w-10 h-10 text-zinc-500" />
                          <p className="text-[9px] text-zinc-600 font-mono">{l.labelCode}</p>
                        </div>

                        <div className="space-y-1.5 text-[11px]">
                          <div className="flex justify-between"><span className="text-zinc-500">Material</span><span className="text-zinc-300">{l.materialCode}</span></div>
                          <div className="flex justify-between"><span className="text-zinc-500">Quantity</span><span className="text-zinc-300">{l.quantity} {l.unit}</span></div>
                          {l.batchNumber && <div className="flex justify-between"><span className="text-zinc-500">Batch</span><span className="text-zinc-300">{l.batchNumber}</span></div>}
                          <div className="flex justify-between"><span className="text-zinc-500">Printed</span><span className="text-zinc-300">{l.printedDate}</span></div>
                        </div>

                        {l.scannedHistory?.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-white/[0.06]">
                            <p className="text-[10px] text-zinc-500 mb-1.5">Scan History ({l.scannedHistory.length})</p>
                            {l.scannedHistory.slice(0, 3).map((sc, i) => (
                              <div key={i} className="flex items-center gap-2 text-[10px] py-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-400" />
                                <span className="text-zinc-400">{sc.action}</span>
                                <span className="text-zinc-600">by {sc.scannedBy}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {labels.length === 0 && (
                    <div className="col-span-full flex flex-col items-center py-20">
                      <QrCode className="w-16 h-16 text-zinc-800 mb-4" />
                      <p className="text-zinc-600 text-sm">No labels generated</p>
                      <button onClick={() => { resetForm(); setShowLabelModal(true); }} className="mt-3 px-4 py-2 bg-gradient-to-r from-fuchsia-500 to-pink-600 text-white rounded-xl text-sm">Generate First Label</button>
                    </div>
                  )}
                </motion.div>
              </div>
            )}

          </motion.div>
        </AnimatePresence>

        {/* ═══════════════════════════════════════════════════════════════
            MODALS
        ═══════════════════════════════════════════════════════════════ */}

        {/* ── Add/Edit Project ─────────────── */}
        <ModalShell show={showProjectModal} onClose={() => { setShowProjectModal(false); setEditingProject(null); resetForm(); }}
          title={editingProject ? 'Edit Project' : 'New R&D Project'}
          subtitle="Composite manufacturing research project"
          icon={Layers} gradient="from-violet-500 to-purple-600"
        >
          <form onSubmit={handleSaveProject} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Project Name *</label><input required value={formData.name || ''} onChange={(e) => updateForm('name', e.target.value)} className={inputCls} placeholder="e.g. Bus Body Panel R&D" /></div>
              <div><label className={labelCls}>Type</label><select value={formData.type || 'Research'} onChange={(e) => updateForm('type', e.target.value)} className={selectCls}><option className="bg-zinc-900" value="Research">Research</option><option className="bg-zinc-900" value="Development">Development</option><option className="bg-zinc-900" value="Prototype">Prototype</option><option className="bg-zinc-900" value="Improvement">Improvement</option><option className="bg-zinc-900" value="Testing">Testing</option><option className="bg-zinc-900" value="New Product">New Product</option><option className="bg-zinc-900" value="Process Optimization">Process Optimization</option></select></div>
              <div><label className={labelCls}>Composite Type</label><select value={formData.compositeType || 'GFRP'} onChange={(e) => updateForm('compositeType', e.target.value)} className={selectCls}><option className="bg-zinc-900" value="GFRP">GFRP</option><option className="bg-zinc-900" value="CFRP">CFRP</option><option className="bg-zinc-900" value="Hybrid">Hybrid</option><option className="bg-zinc-900" value="Sandwich">Sandwich</option><option className="bg-zinc-900" value="Hand Layup">Hand Layup</option><option className="bg-zinc-900" value="RTM">RTM</option><option className="bg-zinc-900" value="Filament Winding">Filament Winding</option><option className="bg-zinc-900" value="Pultrusion">Pultrusion</option></select></div>
              <div><label className={labelCls}>Lead</label><input value={formData.lead || ''} onChange={(e) => updateForm('lead', e.target.value)} className={inputCls} placeholder="Project lead" /></div>
              <div><label className={labelCls}>Team (comma-separated)</label><input value={formData.team || ''} onChange={(e) => updateForm('team', e.target.value)} className={inputCls} placeholder="Name1, Name2" /></div>
              <div><label className={labelCls}>Priority</label><select value={formData.priority || 'Medium'} onChange={(e) => updateForm('priority', e.target.value)} className={selectCls}><option className="bg-zinc-900" value="Critical">Critical</option><option className="bg-zinc-900" value="High">High</option><option className="bg-zinc-900" value="Medium">Medium</option><option className="bg-zinc-900" value="Low">Low</option></select></div>
              <div><label className={labelCls}>Deadline</label><input type="date" value={formData.deadline || ''} onChange={(e) => updateForm('deadline', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Budget (₹)</label><input type="number" value={formData.budget || ''} onChange={(e) => updateForm('budget', e.target.value)} className={inputCls} placeholder="0" /></div>
              <div><label className={labelCls}>Milestones</label><input type="number" value={formData.milestones || ''} onChange={(e) => updateForm('milestones', e.target.value)} className={inputCls} placeholder="5" /></div>
              <div><label className={labelCls}>Impact</label><select value={formData.impact || 'Medium'} onChange={(e) => updateForm('impact', e.target.value)} className={selectCls}><option className="bg-zinc-900" value="High">High</option><option className="bg-zinc-900" value="Medium">Medium</option><option className="bg-zinc-900" value="Low">Low</option></select></div>
              <div className="col-span-2"><label className={labelCls}>Target Product</label><input value={formData.targetProduct || ''} onChange={(e) => updateForm('targetProduct', e.target.value)} className={inputCls} placeholder="e.g. Water Tank, Bus Body" /></div>
            </div>
            <div><label className={labelCls}>Description</label><textarea value={formData.description || ''} onChange={(e) => updateForm('description', e.target.value)} rows={3} className={inputCls + ' resize-none'} placeholder="Project description..." /></div>
            <SaveBtn />
          </form>
        </ModalShell>

        {/* ── Add Experiment ─────────────── */}
        <ModalShell show={showExpModal} onClose={() => { setShowExpModal(false); resetForm(); }}
          title="New Trial / Experiment" subtitle="Composites testing & validation"
          icon={FlaskConical} gradient="from-emerald-500 to-teal-600"
        >
          <form onSubmit={handleSaveExperiment} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Experiment Name *</label><input required value={formData.name || ''} onChange={(e) => updateForm('name', e.target.value)} className={inputCls} placeholder="e.g. Flexural test — WR800" /></div>
              <div><label className={labelCls}>Linked Project</label><select value={formData.projectId || ''} onChange={(e) => { updateForm('projectId', e.target.value); const p = projects.find((pr) => pr.id === e.target.value); if (p) updateForm('projectCode', p.code); }} className={selectCls}><option className="bg-zinc-900" value="">Select project</option>{projects.map((p) => <option key={p.id} value={p.id} className="bg-zinc-900">{p.code} — {p.name}</option>)}</select></div>
              <div><label className={labelCls}>Researcher</label><input value={formData.researcher || ''} onChange={(e) => updateForm('researcher', e.target.value)} className={inputCls} placeholder="Researcher name" /></div>
              <div><label className={labelCls}>Start Date</label><input type="date" value={formData.startDate || ''} onChange={(e) => updateForm('startDate', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Resin System</label><input value={formData.resinSystem || ''} onChange={(e) => updateForm('resinSystem', e.target.value)} className={inputCls} placeholder="e.g. Polyester, Epoxy" /></div>
              <div><label className={labelCls}>Fiber Type</label><input value={formData.fiberType || ''} onChange={(e) => updateForm('fiberType', e.target.value)} className={inputCls} placeholder="e.g. E-Glass CSM 300" /></div>
              <div><label className={labelCls}>Layup Sequence</label><input value={formData.layupSequence || ''} onChange={(e) => updateForm('layupSequence', e.target.value)} className={inputCls} placeholder="e.g. [0/90/±45]s" /></div>
              <div><label className={labelCls}>Cure Temp (°C)</label><input type="number" value={formData.cureTemp || ''} onChange={(e) => updateForm('cureTemp', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Cure Time (h)</label><input type="number" value={formData.cureTime || ''} onChange={(e) => updateForm('cureTime', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>FVF (%)</label><input type="number" value={formData.fvf || ''} onChange={(e) => updateForm('fvf', e.target.value)} className={inputCls} placeholder="Fiber Vol %" /></div>
            </div>
            <div><label className={labelCls}>Hypothesis</label><textarea value={formData.hypothesis || ''} onChange={(e) => updateForm('hypothesis', e.target.value)} rows={2} className={inputCls + ' resize-none'} placeholder="What do you expect to prove?" /></div>
            <SaveBtn />
          </form>
        </ModalShell>

        {/* ── Add Material ─────────────── */}
        <ModalShell show={showMatModal} onClose={() => { setShowMatModal(false); resetForm(); }}
          title="Add Store Material" subtitle="R&D internal inventory"
          icon={Package} gradient="from-amber-500 to-orange-600"
        >
          <form onSubmit={handleSaveMaterial} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Material Name *</label><input required value={formData.name || ''} onChange={(e) => updateForm('name', e.target.value)} className={inputCls} placeholder="e.g. Polyester Resin GP" /></div>
              <div><label className={labelCls}>Category</label><select value={formData.category || 'Raw Material'} onChange={(e) => updateForm('category', e.target.value)} className={selectCls}>{['Raw Material', 'Consumable', 'Chemical', 'Resin', 'Fiber', 'Gelcoat', 'Hardener', 'Pigment', 'Release Agent', 'Filler', 'Tool', 'Safety'].map((c) => <option key={c} value={c} className="bg-zinc-900">{c}</option>)}</select></div>
              <div><label className={labelCls}>Unit</label><select value={formData.unit || 'Kg'} onChange={(e) => updateForm('unit', e.target.value)} className={selectCls}>{['Kg', 'Liters', 'Pieces', 'Meters', 'Rolls', 'Boxes', 'Pairs', 'Sets', 'Grams', 'ML'].map((u) => <option key={u} value={u} className="bg-zinc-900">{u}</option>)}</select></div>
              <div><label className={labelCls}>Current Stock</label><input type="number" value={formData.currentStock || ''} onChange={(e) => updateForm('currentStock', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Min Stock</label><input type="number" value={formData.minStock || ''} onChange={(e) => updateForm('minStock', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Max Stock</label><input type="number" value={formData.maxStock || ''} onChange={(e) => updateForm('maxStock', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Location</label><input value={formData.location || ''} onChange={(e) => updateForm('location', e.target.value)} className={inputCls} placeholder="Shelf/Rack" /></div>
              <div><label className={labelCls}>Supplier</label><input value={formData.supplier || ''} onChange={(e) => updateForm('supplier', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Unit Price (₹)</label><input type="number" value={formData.unitPrice || ''} onChange={(e) => updateForm('unitPrice', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Storage Temp</label><input value={formData.storageTemp || ''} onChange={(e) => updateForm('storageTemp', e.target.value)} className={inputCls} placeholder="e.g. 15-25°C" /></div>
            </div>
            <SaveBtn />
          </form>
        </ModalShell>

        {/* ── Record Transaction ─────────────── */}
        <ModalShell show={showTxnModal} onClose={() => { setShowTxnModal(false); resetForm(); }}
          title="Record Store Transaction" subtitle="Material issue, receipt or return"
          icon={ArrowUpRight} gradient="from-amber-500 to-orange-600"
        >
          <form onSubmit={handleSaveTxn} className="space-y-4">
            <div><label className={labelCls}>Material *</label><select required value={formData.materialId || ''} onChange={(e) => updateForm('materialId', e.target.value)} className={selectCls}><option value="" className="bg-zinc-900">Select material</option>{storeMats.map((m) => <option key={m.id} value={m.id} className="bg-zinc-900">{m.code} — {m.name} (Stock: {m.currentStock})</option>)}</select></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Type</label><select value={formData.type || 'OUT'} onChange={(e) => updateForm('type', e.target.value)} className={selectCls}><option value="IN" className="bg-zinc-900">IN (Receive)</option><option value="OUT" className="bg-zinc-900">OUT (Issue)</option><option value="RETURN" className="bg-zinc-900">RETURN</option><option value="ADJUSTMENT" className="bg-zinc-900">ADJUSTMENT</option></select></div>
              <div><label className={labelCls}>Quantity *</label><input required type="number" step="0.01" value={formData.quantity || ''} onChange={(e) => updateForm('quantity', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Issued To</label><input value={formData.issuedTo || ''} onChange={(e) => updateForm('issuedTo', e.target.value)} className={inputCls} placeholder="Person name" /></div>
              <div><label className={labelCls}>Date</label><input type="date" value={formData.date || ''} onChange={(e) => updateForm('date', e.target.value)} className={inputCls} /></div>
            </div>
            <div><label className={labelCls}>Reason / Purpose</label><input value={formData.reason || ''} onChange={(e) => updateForm('reason', e.target.value)} className={inputCls} placeholder="e.g. For experiment E-003" /></div>
            <SaveBtn />
          </form>
        </ModalShell>

        {/* ── Add Recipe ─────────────── */}
        <ModalShell show={showRecipeModal} onClose={() => { setShowRecipeModal(false); resetForm(); }}
          title="New Pigment Recipe" subtitle="Color formulation for gelcoat/paint"
          icon={Palette} gradient="from-pink-500 to-rose-600"
        >
          <form onSubmit={handleSaveRecipe} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Recipe Name *</label><input required value={formData.name || ''} onChange={(e) => updateForm('name', e.target.value)} className={inputCls} placeholder="e.g. RAL 9010 Pure White" /></div>
              <div><label className={labelCls}>RAL Code</label><input value={formData.ralCode || ''} onChange={(e) => updateForm('ralCode', e.target.value)} className={inputCls} placeholder="RAL 9010" /></div>
              <div>
                <label className={labelCls}>Color Code</label>
                <div className="flex gap-2">
                  <input type="color" value={formData.colorCode || '#888888'} onChange={(e) => updateForm('colorCode', e.target.value)} className="w-10 h-10 rounded-lg border border-white/10 bg-transparent cursor-pointer" />
                  <input value={formData.colorCode || '#888888'} onChange={(e) => updateForm('colorCode', e.target.value)} className={inputCls} />
                </div>
              </div>
              <div><label className={labelCls}>Total Weight (g)</label><input type="number" value={formData.totalWeight || ''} onChange={(e) => updateForm('totalWeight', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Viscosity Target (cP)</label><input type="number" value={formData.viscosity || ''} onChange={(e) => updateForm('viscosity', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Created By</label><input value={formData.createdBy || ''} onChange={(e) => updateForm('createdBy', e.target.value)} className={inputCls} /></div>
            </div>
            <div><label className={labelCls}>Notes</label><textarea value={formData.notes || ''} onChange={(e) => updateForm('notes', e.target.value)} rows={2} className={inputCls + ' resize-none'} /></div>
            <SaveBtn />
          </form>
        </ModalShell>

        {/* ── Mix Batch ─────────────── */}
        <ModalShell show={showBatchModal} onClose={() => { setShowBatchModal(false); resetForm(); }}
          title="Mix Pigment Batch" subtitle="Production batch from recipe"
          icon={Beaker} gradient="from-pink-500 to-rose-600"
        >
          <form onSubmit={handleSaveBatch} className="space-y-4">
            <div><label className={labelCls}>Recipe *</label><select required value={formData.recipeId || ''} onChange={(e) => updateForm('recipeId', e.target.value)} className={selectCls}><option value="" className="bg-zinc-900">Select recipe</option>{recipes.map((r) => <option key={r.id} value={r.id} className="bg-zinc-900">{r.code} — {r.name}</option>)}</select></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Quantity (g)</label><input type="number" value={formData.quantity || ''} onChange={(e) => updateForm('quantity', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Mixed By</label><input value={formData.mixedBy || ''} onChange={(e) => updateForm('mixedBy', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Mix Date</label><input type="date" value={formData.mixedDate || ''} onChange={(e) => updateForm('mixedDate', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Project Code</label><input value={formData.projectCode || ''} onChange={(e) => updateForm('projectCode', e.target.value)} className={inputCls} placeholder="Optional" /></div>
            </div>
            <SaveBtn />
          </form>
        </ModalShell>

        {/* ── New Indent ─────────────── */}
        <ModalShell show={showIndentModal} onClose={() => { setShowIndentModal(false); resetForm(); }}
          title="New Indent Request" subtitle="Request materials from central store"
          icon={FileText} gradient="from-teal-500 to-cyan-600"
        >
          <form onSubmit={handleSaveIndent} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Requested By *</label><input required value={formData.requestedBy || ''} onChange={(e) => updateForm('requestedBy', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Priority</label><select value={formData.priority || 'Medium'} onChange={(e) => updateForm('priority', e.target.value)} className={selectCls}><option className="bg-zinc-900" value="Critical">Critical</option><option className="bg-zinc-900" value="High">High</option><option className="bg-zinc-900" value="Medium">Medium</option><option className="bg-zinc-900" value="Low">Low</option></select></div>
              <div><label className={labelCls}>Project Name</label><input value={formData.projectName || ''} onChange={(e) => updateForm('projectName', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Estimated Cost (₹)</label><input type="number" value={formData.estimatedCost || ''} onChange={(e) => updateForm('estimatedCost', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Required Date</label><input type="date" value={formData.requiredDate || ''} onChange={(e) => updateForm('requiredDate', e.target.value)} className={inputCls} /></div>
            </div>
            <div><label className={labelCls}>Remarks</label><textarea value={formData.remarks || ''} onChange={(e) => updateForm('remarks', e.target.value)} rows={2} className={inputCls + ' resize-none'} /></div>
            <SaveBtn />
          </form>
        </ModalShell>

        {/* ── New DC ─────────────── */}
        <ModalShell show={showDCModal} onClose={() => { setShowDCModal(false); resetForm(); }}
          title="New Delivery Challan" subtitle="Material dispatch document"
          icon={Truck} gradient="from-teal-500 to-cyan-600"
        >
          <form onSubmit={handleSaveDC} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>From</label><input value={formData.from || 'R&D Internal Store'} onChange={(e) => updateForm('from', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>To *</label><input required value={formData.to || ''} onChange={(e) => updateForm('to', e.target.value)} className={inputCls} placeholder="e.g. Production Floor" /></div>
              <div><label className={labelCls}>Date</label><input type="date" value={formData.date || ''} onChange={(e) => updateForm('date', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Total Weight (kg)</label><input type="number" value={formData.totalWeight || ''} onChange={(e) => updateForm('totalWeight', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Transport Mode</label><input value={formData.transportMode || 'Hand Carry'} onChange={(e) => updateForm('transportMode', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Vehicle Number</label><input value={formData.vehicleNumber || ''} onChange={(e) => updateForm('vehicleNumber', e.target.value)} className={inputCls} placeholder="Optional" /></div>
            </div>
            <div><label className={labelCls}>Remarks</label><textarea value={formData.remarks || ''} onChange={(e) => updateForm('remarks', e.target.value)} rows={2} className={inputCls + ' resize-none'} /></div>
            <SaveBtn />
          </form>
        </ModalShell>

        {/* ── Generate Label ─────────────── */}
        <ModalShell show={showLabelModal} onClose={() => { setShowLabelModal(false); resetForm(); }}
          title="Generate Material Label" subtitle="QR code label for tracking"
          icon={QrCode} gradient="from-fuchsia-500 to-pink-600"
        >
          <form onSubmit={handleSaveLabel} className="space-y-4">
            <div><label className={labelCls}>Material *</label><select required value={formData.materialId || ''} onChange={(e) => updateForm('materialId', e.target.value)} className={selectCls}><option value="" className="bg-zinc-900">Select material</option>{storeMats.map((m) => <option key={m.id} value={m.id} className="bg-zinc-900">{m.code} — {m.name}</option>)}</select></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelCls}>Quantity</label><input type="number" value={formData.quantity || ''} onChange={(e) => updateForm('quantity', e.target.value)} className={inputCls} /></div>
              <div><label className={labelCls}>Unit</label><select value={formData.unit || 'Kg'} onChange={(e) => updateForm('unit', e.target.value)} className={selectCls}>{['Kg', 'Liters', 'Pieces', 'Meters', 'Grams'].map((u) => <option key={u} value={u} className="bg-zinc-900">{u}</option>)}</select></div>
              <div><label className={labelCls}>Batch Number</label><input value={formData.batchNumber || ''} onChange={(e) => updateForm('batchNumber', e.target.value)} className={inputCls} placeholder="Optional" /></div>
              <div><label className={labelCls}>Printed By</label><input value={formData.printedBy || ''} onChange={(e) => updateForm('printedBy', e.target.value)} className={inputCls} placeholder="Your name" /></div>
            </div>
            <SaveBtn />
          </form>
        </ModalShell>

      </div>
    </div>
  );
}
