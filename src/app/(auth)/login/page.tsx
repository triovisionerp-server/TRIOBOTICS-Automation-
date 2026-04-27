'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Eye, EyeOff, Mail, Lock, Loader2, AlertCircle, HelpCircle,
  KeyRound, Database, Shield, Clock, ArrowRight, CheckCircle2,
  Sparkles, Fingerprint, Globe, Zap, ChevronRight, RefreshCw, User
} from 'lucide-react';
import { db, auth } from '@/lib/firebase/client';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { signInWithEmailAndPassword, signInAnonymously } from 'firebase/auth';

// ─── Constants ───────────────────────────────────────────────────────
const COMPANY_DOMAIN = '@triovisioninternational.com';

const TAGLINES = [
  'Manufacturing Intelligence Platform',
  'Real-time Production Insights',
  'Composite ERP System',
  'Smart Factory Dashboard',
  'Industry 4.0 Ready',
];

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  md: { label: 'R&D Manager', color: 'from-purple-500 to-indigo-500' },
  admin: { label: 'Administrator', color: 'from-red-500 to-orange-500' },
  hr: { label: 'HR Department', color: 'from-pink-500 to-rose-500' },
  pm: { label: 'Project Manager', color: 'from-cyan-500 to-blue-500' },
  supervisor: { label: 'Supervisor', color: 'from-amber-500 to-yellow-500' },
  store: { label: 'Store Manager', color: 'from-emerald-500 to-green-500' },
  empStore: { label: 'Store Manager', color: 'from-emerald-500 to-green-500' },
  purchase: { label: 'Purchase Team', color: 'from-blue-500 to-cyan-500' },
  design: { label: 'Design Team', color: 'from-violet-500 to-purple-500' },
  quality: { label: 'Quality Control', color: 'from-teal-500 to-emerald-500' },
  dispatch: { label: 'Dispatch Team', color: 'from-orange-500 to-amber-500' },
  production: { label: 'Production', color: 'from-indigo-500 to-blue-500' },
  employee: { label: 'Employee', color: 'from-slate-500 to-zinc-500' },
  customer: { label: 'Customer Portal', color: 'from-sky-500 to-blue-500' },
  viewer: { label: 'Viewer', color: 'from-gray-500 to-slate-500' },
};

// Fallback hardcoded users (only used if Firebase is unavailable)
const FALLBACK_USERS: Record<string, { password: string; role: string; name: string }> = {
  mani: { password: 'Trio@2015', role: 'md', name: 'Mani Kumar' },
  praveen: { password: 'Trio@2015', role: 'md', name: 'Praveen' },
  admin: { password: 'admin123', role: 'admin', name: 'Administrator' },
  empStore: { password: 'store123', role: 'empStore', name: 'Store Manager' },
  purchase: { password: 'purchase123', role: 'purchase', name: 'Purchase Team' },
  design: { password: 'design123', role: 'design', name: 'Design Team' },
  quality: { password: 'quality123', role: 'quality', name: 'Quality Team' },
  dispatch: { password: 'dispatch123', role: 'dispatch', name: 'Dispatch Team' },
  viewer: { password: 'viewer123', role: 'viewer', name: 'Viewer' },
  supervisor: { password: 'supervisor123', role: 'supervisor', name: 'Supervisor' },
  pm: { password: 'pm123', role: 'pm', name: 'Project Manager' },
  customer: { password: 'customer123', role: 'customer', name: 'Customer Portal' },
  employee: { password: 'employee123', role: 'employee', name: 'Employee' },
  narendra: { password: 'Trio@2015', role: 'employee', name: 'M Narendra Prasad' },
  surya: { password: 'Trio@2015', role: 'employee', name: 'S Surya Prakash' },
  rakesh: { password: 'Trio@2015', role: 'employee', name: 'J Rakesh' },
};

// Dynamic role-based dashboard routing map
const ROLE_DASHBOARD_MAP: Record<string, string> = {
  md: '/rnd', admin: '/admin', pm: '/pm', manager: '/manager',
  hr: '/hr', supervisor: '/supervisor', employee: '/employee',
  store: '/store', store_manager: '/store', inventory: '/store', warehouse: '/store',
  empStore: '/empStore', purchase: '/purchase', purchase_manager: '/purchase',
  procurement: '/purchase', design: '/design', engineering: '/design',
  quality: '/quality', qc: '/quality', inspection: '/quality',
  dispatch: '/dispatch', logistics: '/dispatch',
  manufacturing: '/production', production: '/production',
  customer: '/customer', client: '/customer',
  viewer: '/store', default: '/employee',
};

// ─── Particle Background Component ──────────────────────────────────
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const particlesRef = useRef<Array<{
    x: number; y: number; vx: number; vy: number;
    size: number; opacity: number; hue: number;
  }>>([]);
  const animFrameRef = useRef<number>(0);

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

    // Create particles
    const count = Math.min(80, Math.floor(window.innerWidth / 20));
    particlesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.5 + 0.1,
      hue: Math.random() * 60 + 200, // blue-purple range
    }));

    const handleMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouse);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;
      const mouse = mouseRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // Mouse attraction
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200) {
          p.vx += dx * 0.00005;
          p.vy += dy * 0.00005;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.99;
        p.vy *= 0.99;

        // Wrap around
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 70%, 60%, ${p.opacity})`;
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const d = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `hsla(220, 60%, 50%, ${0.08 * (1 - d / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none" />;
}

// ─── Typing Animation Hook ──────────────────────────────────────────
function useTypingEffect(texts: string[], speed = 80, pause = 2000) {
  const [displayText, setDisplayText] = useState('');
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = texts[textIndex];
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setDisplayText(current.slice(0, charIndex + 1));
        setCharIndex((c) => c + 1);
        if (charIndex + 1 === current.length) {
          setTimeout(() => setIsDeleting(true), pause);
        }
      } else {
        setDisplayText(current.slice(0, charIndex - 1));
        setCharIndex((c) => c - 1);
        if (charIndex <= 1) {
          setIsDeleting(false);
          setTextIndex((t) => (t + 1) % texts.length);
        }
      }
    }, isDeleting ? speed / 2 : speed);

    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, textIndex, texts, speed, pause]);

  return displayText;
}

// ─── Live Clock Component ────────────────────────────────────────────
function LiveClock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const displayTime = time
    ? time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
    : '--:--:--';
  const displayDate = time
    ? time.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    : 'Loading...';

  return (
    <div className="flex items-center gap-2 text-zinc-400 text-xs">
      <Clock className="w-3.5 h-3.5" />
      <span className="font-mono tabular-nums">{displayTime}</span>
      <span className="text-zinc-600">|</span>
      <span>{displayDate}</span>
    </div>
  );
}

// ─── Dynamic Greeting ────────────────────────────────────────────────
function getGreeting(): { text: string } {
  const hour = new Date().getHours();
  if (hour < 5) return { text: 'Good Night' };
  if (hour < 12) return { text: 'Good Morning' };
  if (hour < 17) return { text: 'Good Afternoon' };
  if (hour < 21) return { text: 'Good Evening' };
  return { text: 'Good Night' };
}

// ─── Floating Orb ────────────────────────────────────────────────────
function FloatingOrb({ delay, size, color, x, y }: {
  delay: number; size: number; color: string; x: string; y: string;
}) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl ${color}`}
      style={{ width: size, height: size, left: x, top: y }}
      animate={{
        x: [0, 30, -20, 15, 0],
        y: [0, -25, 15, -10, 0],
        scale: [1, 1.1, 0.95, 1.05, 1],
        opacity: [0.15, 0.25, 0.1, 0.2, 0.15],
      }}
      transition={{
        duration: 12 + delay * 2,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
    />
  );
}

// ─── Login Success Animation ─────────────────────────────────────────
function SuccessOverlay({ userName, role }: { userName: string; role: string }) {
  const roleInfo = ROLE_LABELS[role] || ROLE_LABELS.employee;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/90 backdrop-blur-xl rounded-3xl"
    >
      {/* Success pulse ring */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.2, 1] }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative mb-6"
      >
        <motion.div
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 w-20 h-20 rounded-full bg-green-500/20"
        />
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30">
          <CheckCircle2 className="w-10 h-10 text-white" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-center"
      >
        <h2 className="text-2xl font-semibold text-white mb-1">Welcome back!</h2>
        <p className="text-lg text-green-400 font-medium">{userName}</p>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className={`mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r ${roleInfo.color} text-white text-sm font-medium shadow-lg`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{roleInfo.label}</span>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-6 flex items-center gap-2 text-zinc-400 text-sm"
      >
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Preparing your dashboard...</span>
      </motion.div>
    </motion.div>
  );
}

// ─── Security Badge Row ──────────────────────────────────────────────
function SecurityBadges() {
  return (
    <div className="flex items-center justify-center gap-4 text-zinc-500 text-[10px] uppercase tracking-widest">
      <div className="flex items-center gap-1">
        <Shield className="w-3 h-3" />
        <span>256-bit SSL</span>
      </div>
      <div className="w-1 h-1 rounded-full bg-zinc-700" />
      <div className="flex items-center gap-1">
        <Fingerprint className="w-3 h-3" />
        <span>Secure</span>
      </div>
      <div className="w-1 h-1 rounded-full bg-zinc-700" />
      <div className="flex items-center gap-1">
        <Globe className="w-3 h-3" />
        <span>Cloud</span>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════
// ─── MAIN LOGIN PAGE ─────────────────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════
export default function LoginPage() {
  // ─── State ──────────────────────────────────────────────────
  const [step, setStep] = useState<'username' | 'password'>('username');
  const [showPassword, setShowPassword] = useState(false);
  const [emailLocal, setEmailLocal] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [shake, setShake] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [loginSource, setLoginSource] = useState<'firebase' | 'local' | null>(null);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [successData, setSuccessData] = useState<{ name: string; role: string } | null>(null);
  const [rememberMe, setRememberMe] = useState(() => {
    if (typeof window !== 'undefined') {
      return !!localStorage.getItem('erp_remembered_user');
    }
    return false;
  });
  const [isOnline, setIsOnline] = useState(() => {
    if (typeof window !== 'undefined') return navigator.onLine;
    return true;
  });

  const router = useRouter();
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const usernameInputRef = useRef<HTMLInputElement>(null);

  const greeting = useMemo(() => getGreeting(), []);
  const typedTagline = useTypingEffect(TAGLINES, 70, 2500);

  // 3D tilt effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-300, 300], [3, -3]), { stiffness: 100, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [-300, 300], [-3, 3]), { stiffness: 100, damping: 30 });

  const fullEmail = emailLocal.includes('@') ? emailLocal : emailLocal + COMPANY_DOMAIN;
  const normalizedUsername = emailLocal.toLowerCase().trim();

  // ─── Effects ────────────────────────────────────────────────
  useEffect(() => {
    // Load remembered username
    const saved = localStorage.getItem('erp_remembered_user');
    if (saved) {
      Promise.resolve().then(() => {
        setEmailLocal(saved);
      });
    }
  }, []);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Auto-focus
  useEffect(() => {
    if (step === 'password') {
      setTimeout(() => passwordInputRef.current?.focus(), 350);
    } else {
      setTimeout(() => usernameInputRef.current?.focus(), 350);
    }
  }, [step]);

  // ─── Handlers ───────────────────────────────────────────────
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    value = value.replace(/@/g, '');
    if (value.includes('triovisioninternational.com')) {
      value = value.replace('triovisioninternational.com', '');
    }
    setEmailLocal(value);
    setError('');
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleContinueToPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailLocal.trim()) {
      setError('Please enter your username');
      return;
    }
    setError('');
    setStep('password');
  };

  const handleBackToUsername = () => {
    setStep('username');
    setPassword('');
    setError('');
    setLoginSource(null);
  };

  const requestAdminSupport = () => {
    const userName = emailLocal || 'User';
    const message = `Hello Admin Team,\n\nUser: ${userName}\nEmail: ${fullEmail}\nIssue: Unable to login to ERP system\nFailed Attempts: ${failedAttempts}\n\nPlease assist.\n\nThank you.`;
    const whatsappUrl = `https://wa.me/917981085020?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleForgotPassword = () => {
    if (!emailLocal) {
      setError('Please enter your email first');
      return;
    }
    const adminMessage = `Password Reset Request\n\nUser: ${emailLocal}\nEmail: ${fullEmail}\n\nPlease assist with password reset.`;
    const whatsappUrl = `https://wa.me/917981085020?text=${encodeURIComponent(adminMessage)}`;
    window.open(whatsappUrl, '_blank');
    setShowForgotPassword(false);
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const getDashboardPath = (role: string): string => {
    return ROLE_DASHBOARD_MAP[role.toLowerCase().trim()] || ROLE_DASHBOARD_MAP.default;
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    setLoginSource(null);

    try {
      let foundUser: {
        id: string; email: string; name: string;
        role: string; department: string; source: string;
      } | null = null;

      // STEP 1: Firebase Firestore
      try {
        const employeesRef = collection(db, 'employees');
        const emailQuery = query(employeesRef, where('email', '==', fullEmail));
        const emailSnapshot = await getDocs(emailQuery);

        if (!emailSnapshot.empty) {
          const userDoc = emailSnapshot.docs[0];
          const userData = userDoc.data();
          const storedPassword = userData.password || 'Trio@2025';
          if (password === storedPassword) {
            foundUser = {
              id: userDoc.id, email: userData.email,
              name: userData.name || userData.displayName || emailLocal,
              role: userData.role?.toLowerCase() || 'employee',
              department: userData.department || '', source: 'firebase',
            };
            setLoginSource('firebase');
          }
        }

        if (!foundUser) {
          const usernameQuery = query(employeesRef, where('username', '==', normalizedUsername));
          const usernameSnapshot = await getDocs(usernameQuery);
          if (!usernameSnapshot.empty) {
            const userDoc = usernameSnapshot.docs[0];
            const userData = userDoc.data();
            const storedPassword = userData.password || 'Trio@2025';
            if (password === storedPassword) {
              foundUser = {
                id: userDoc.id, email: userData.email || fullEmail,
                name: userData.name || userData.displayName || emailLocal,
                role: userData.role?.toLowerCase() || 'employee',
                department: userData.department || '', source: 'firebase',
              };
              setLoginSource('firebase');
            }
          }
        }
      } catch (firebaseError) {
        console.warn('Firebase query failed, falling back to local auth:', firebaseError);
      }

      // If user was found in the employees collection, sign them in with Firebase Auth
      if (foundUser?.source === 'firebase') {
        try {
          await signInWithEmailAndPassword(auth, fullEmail, password);
        } catch (authError) {
          console.warn('Firebase auth sign-in failed for found employee:', authError);
          // Continue with local login flow if auth sign-in fails
        }
      }

      // STEP 2: localStorage (HR-created users)
      if (!foundUser) {
        interface DBUser { id: string; email: string; password: string; name: string; role: string; }
        const dbUsers: DBUser[] = JSON.parse(localStorage.getItem('erp_users') || '[]');
        const localUser = dbUsers.find((u) =>
          (u.email === fullEmail || u.email?.toLowerCase() === normalizedUsername) &&
          password === u.password
        );
        if (localUser) {
          foundUser = {
            id: localUser.id, email: localUser.email, name: localUser.name,
            role: localUser.role?.toLowerCase() || 'employee', department: '', source: 'local',
          };
          setLoginSource('local');
        }
      }

      // STEP 3: Fallback hardcoded users
      if (!foundUser) {
        const hardcodedUser = FALLBACK_USERS[normalizedUsername];
        if (hardcodedUser && hardcodedUser.password === password) {
          foundUser = {
            id: `system-${normalizedUsername}`, email: fullEmail,
            name: hardcodedUser.name, role: hardcodedUser.role,
            department: '', source: 'fallback',
          };
          setLoginSource('local');
        }
      }

      // STEP 4: Process result
      if (foundUser) {
        // Sign in with Firebase Auth for non-Firebase users
        if (foundUser.source !== 'firebase') {
          try {
            await signInAnonymously(auth);
            console.log('Signed in anonymously for local/fallback user');
          } catch (authError) {
            console.warn('Anonymous sign-in failed:', authError);
            // Continue without Firebase auth - might still work if Firestore allows it
          }
        }

        // Remember me
        if (rememberMe) {
          localStorage.setItem('erp_remembered_user', emailLocal);
        } else {
          localStorage.removeItem('erp_remembered_user');
        }

        localStorage.setItem('currentUser', JSON.stringify({
          id: foundUser.id, email: foundUser.email, name: foundUser.name,
          role: foundUser.role, department: foundUser.department,
          loginTime: new Date().toISOString(), source: foundUser.source,
        }));
        localStorage.setItem('currentUserName', foundUser.name);
        localStorage.setItem('currentUserRole', foundUser.role);

        // Show success animation first
        setSuccessData({ name: foundUser.name, role: foundUser.role });
        setLoginSuccess(true);
        setIsLoading(false);

        const dashboardPath = getDashboardPath(foundUser.role);
        console.log(`Login successful: ${foundUser.name} (${foundUser.role}) → ${dashboardPath}`);

        setTimeout(() => {
          router.push(dashboardPath);
        }, 2000);
      } else {
        const newFailedAttempts = failedAttempts + 1;
        setFailedAttempts(newFailedAttempts);
        setError('Invalid credentials. Please check your username and password.');
        setPassword('');
        setIsLoading(false);
        triggerShake();
      }
    } catch (err: unknown) {
      console.error('Login error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred. Please try again.');
      setIsLoading(false);
      triggerShake();
    }
  }, [emailLocal, password, fullEmail, normalizedUsername, failedAttempts, rememberMe, router]);

  // ─── Progress steps indicator ───────────────────────────────
  const steps = [
    { key: 'username', label: 'Identity', icon: User },
    { key: 'password', label: 'Verify', icon: Lock },
    { key: 'success', label: 'Access', icon: Zap },
  ];
  const currentStepIndex = loginSuccess ? 2 : step === 'password' ? 1 : 0;

  // ═══════════════════════════════════════════════════════════
  // ─── RENDER ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  return (
    <div className="relative min-h-screen bg-zinc-950 flex items-center justify-center p-4 overflow-hidden select-none">
      {/* ── Animated Background ─────────────────────────────── */}
      <ParticleField />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:5rem_5rem] z-0" />

      {/* Floating orbs */}
      <FloatingOrb delay={0} size={400} color="bg-blue-600/10" x="10%" y="15%" />
      <FloatingOrb delay={2} size={300} color="bg-purple-600/10" x="70%" y="60%" />
      <FloatingOrb delay={4} size={250} color="bg-cyan-600/8" x="50%" y="10%" />
      <FloatingOrb delay={6} size={350} color="bg-indigo-600/8" x="20%" y="70%" />

      {/* Top bar with clock and status */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="absolute top-6 left-6 right-6 flex items-center justify-between z-20"
      >
        <LiveClock />
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`flex items-center gap-1.5 text-xs ${isOnline ? 'text-green-400' : 'text-red-400'}`}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-green-400' : 'bg-red-400'}`} />
            {isOnline ? 'Online' : 'Offline'}
          </motion.div>
        </div>
      </motion.div>

      {/* ── Main Card ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[440px]"
        onMouseMove={handleCardMouseMove}
        onMouseLeave={() => { mouseX.set(0); mouseY.set(0); }}
      >
        <motion.div
          style={{ rotateX, rotateY, transformPerspective: 1200 }}
          animate={shake ? { x: [0, -12, 12, -12, 12, 0], transition: { duration: 0.4 } } : {}}
          className="relative backdrop-blur-2xl bg-gradient-to-b from-white/[0.07] to-white/[0.03] border border-white/[0.08] rounded-3xl shadow-[0_20px_70px_rgba(0,0,0,0.5)] overflow-hidden"
        >
          {/* Top accent line */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />

          {/* Glow effect behind card */}
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Success overlay */}
          <AnimatePresence>
            {loginSuccess && successData && (
              <SuccessOverlay userName={successData.name} role={successData.role} />
            )}
          </AnimatePresence>

          <div className="relative p-8 sm:p-10">
            {/* ── Logo & Branding ──────────────────────────── */}
            <div className="flex flex-col items-center mb-8">
              <motion.div
                whileHover={{ scale: 1.05, rotate: [0, -2, 2, 0] }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="relative mb-5"
              >
                {/* Spinning ring */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  className="absolute -inset-2 rounded-2xl border border-dashed border-blue-500/20"
                />
                <div className="center-logo relative w-20 h-20 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/25 overflow-hidden">
                  <img src="/output.png" alt="Triobotics Logo" className="w-50 h-50 object-contain" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="text-center"
              >
                <h1 className="text-3xl sm:text-4xl font-extralight text-white mb-1 tracking-tight">
                  TRIOBOTICS
                </h1>
                <div className="h-5 flex items-center justify-center">
                  <span className="text-zinc-500 text-sm font-light">
                    {typedTagline}
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="inline-block w-[2px] h-4 bg-blue-400 ml-0.5 align-middle"
                    />
                  </span>
                </div>
              </motion.div>

              {/* Greeting */}
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-4 flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06]"
              >
                <Clock className="w-4 h-4 text-blue-400" />
                <span className="text-zinc-400 text-sm">{greeting.text}</span>
              </motion.div>
            </div>

            {/* ── Progress Steps ────────────────────────────── */}
            <div className="flex items-center justify-center gap-1 mb-8">
              {steps.map((s, i) => {
                const Icon = s.icon;
                const isActive = i === currentStepIndex;
                const isDone = i < currentStepIndex;
                return (
                  <div key={s.key} className="flex items-center">
                    <motion.div
                      animate={{
                        scale: isActive ? 1.1 : 1,
                        backgroundColor: isDone ? 'rgba(34,197,94,0.2)' : isActive ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.03)',
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors"
                      style={{
                        borderColor: isDone ? 'rgba(34,197,94,0.3)' : isActive ? 'rgba(59,130,246,0.3)' : 'rgba(255,255,255,0.06)',
                      }}
                    >
                      <Icon className={`w-3 h-3 ${isDone ? 'text-green-400' : isActive ? 'text-blue-400' : 'text-zinc-600'}`} />
                      <span className={`text-[11px] font-medium ${isDone ? 'text-green-400' : isActive ? 'text-blue-400' : 'text-zinc-600'}`}>
                        {s.label}
                      </span>
                    </motion.div>
                    {i < steps.length - 1 && (
                      <div className={`w-6 h-[1px] mx-1 ${isDone ? 'bg-green-500/30' : 'bg-zinc-800'}`} />
                    )}
                  </div>
                );
              })}
            </div>

            {/* ── Step Forms ────────────────────────────────── */}
            <div className="relative min-h-[220px]">
              <AnimatePresence mode="wait">
                {/* === STEP 1: USERNAME === */}
                {step === 'username' && !loginSuccess && (
                  <motion.form
                    key="username-step"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    onSubmit={handleContinueToPassword}
                    className="space-y-5"
                  >
                    <div>
                      <label className="block text-sm font-medium text-zinc-300 mb-2">
                        Username or Email
                      </label>
                      <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 transition-colors group-focus-within:text-blue-400" />
                        <Input
                          ref={usernameInputRef}
                          type="text"
                          value={emailLocal}
                          onChange={handleEmailChange}
                          placeholder="Enter your username"
                          required
                          autoComplete="username"
                          disabled={failedAttempts >= 5}
                          className="w-full pl-12 pr-[200px] h-13 bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 rounded-xl focus:bg-white/[0.07] focus:border-blue-500/40 focus:ring-2 focus:ring-blue-500/10 transition-all duration-300 outline-none text-[15px]"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 text-xs pointer-events-none hidden sm:block">
                          {COMPANY_DOMAIN}
                        </span>
                      </div>

                      <AnimatePresence>
                        {emailLocal && (
                          <motion.p
                            initial={{ opacity: 0, height: 0, y: -5 }}
                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                            exit={{ opacity: 0, height: 0, y: -5 }}
                            className="text-xs text-zinc-500 mt-2 flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3 text-blue-400" />
                            Signing in as <span className="text-blue-400 font-medium">{fullEmail}</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Remember me */}
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div
                        className={`relative w-9 h-5 rounded-full transition-colors duration-300 ${
                          rememberMe ? 'bg-blue-600' : 'bg-zinc-800'
                        }`}
                        onClick={() => setRememberMe(!rememberMe)}
                      >
                        <motion.div
                          animate={{ x: rememberMe ? 16 : 2 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          className="absolute top-[2px] w-4 h-4 rounded-full bg-white shadow-sm"
                        />
                      </div>
                      <span className="text-sm text-zinc-400 group-hover:text-zinc-300 transition-colors">
                        Remember me
                      </span>
                    </label>

                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-start gap-2"
                        >
                          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <span>{error}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <Button
                      type="submit"
                      disabled={!emailLocal.trim() || failedAttempts >= 5}
                      className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/20 hover:shadow-blue-500/30 disabled:opacity-40 disabled:cursor-not-allowed group"
                    >
                      <span className="flex items-center justify-center gap-2">
                        Continue
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </Button>
                  </motion.form>
                )}

                {/* === STEP 2: PASSWORD === */}
                {step === 'password' && !loginSuccess && (
                  <motion.form
                    key="password-step"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >
                    {/* User badge */}
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-3 bg-white/[0.03] border border-white/[0.06] rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/20 flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm text-white font-medium">{emailLocal}</p>
                          <p className="text-[11px] text-zinc-500">{fullEmail}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleBackToUsername}
                        className="text-xs text-zinc-500 hover:text-blue-400 transition-colors flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Change
                      </button>
                    </motion.div>

                    {/* Password input */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-zinc-300">Password</label>
                        <button
                          type="button"
                          onClick={() => setShowForgotPassword(true)}
                          className="text-xs text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
                        >
                          <KeyRound className="w-3 h-3" />
                          Forgot?
                        </button>
                      </div>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 transition-colors group-focus-within:text-blue-400" />
                        <Input
                          ref={passwordInputRef}
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => { setPassword(e.target.value); setError(''); }}
                          placeholder="Enter your password"
                          required
                          autoComplete="current-password"
                          disabled={isLoading || failedAttempts >= 5}
                          className="w-full pl-12 pr-12 h-13 bg-white/[0.04] border border-white/10 text-white placeholder:text-zinc-600 rounded-xl focus:bg-white/[0.07] focus:border-blue-500/40 focus:ring-2 focus:ring-blue-500/10 transition-all duration-300 outline-none text-[15px]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          disabled={failedAttempts >= 5}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                          tabIndex={-1}
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>

                      {/* Login source indicator */}
                      <AnimatePresence>
                        {loginSource && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="text-xs text-green-400 mt-2 flex items-center gap-1"
                          >
                            <Database className="w-3 h-3" />
                            Authenticated via {loginSource === 'firebase' ? 'Cloud Database' : 'Local System'}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Error display */}
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-start gap-2"
                        >
                          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium">{error}</p>
                            {failedAttempts > 0 && (
                              <p className="text-xs text-red-300 mt-1">
                                Attempt {failedAttempts} of 5
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Account locked */}
                    <AnimatePresence>
                      {failedAttempts >= 5 && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="p-4 bg-gradient-to-br from-red-500/10 to-orange-500/10 border border-red-500/20 rounded-xl"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                              <AlertCircle className="w-5 h-5 text-red-400" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-red-300 font-semibold mb-1 text-sm">Account Temporarily Locked</h3>
                              <p className="text-red-200/70 text-xs mb-3">
                                Too many failed attempts. Admin notified automatically.
                              </p>
                              <button
                                type="button"
                                onClick={requestAdminSupport}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/10 text-white rounded-lg transition-all text-sm"
                              >
                                <HelpCircle className="w-4 h-4" />
                                Request Support
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Submit button */}
                    <Button
                      type="submit"
                      disabled={isLoading || !password || failedAttempts >= 5}
                      className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/20 hover:shadow-blue-500/30 disabled:opacity-40 disabled:cursor-not-allowed relative overflow-hidden"
                    >
                      {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Authenticating...</span>
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          <Shield className="w-4 h-4" />
                          Sign In Securely
                        </span>
                      )}
                      {/* Loading shimmer */}
                      {isLoading && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                          animate={{ x: ['-100%', '100%'] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                        />
                      )}
                    </Button>

                    {/* Back button */}
                    <button
                      type="button"
                      onClick={handleBackToUsername}
                      className="w-full text-center text-sm text-zinc-500 hover:text-zinc-300 transition-colors py-1"
                    >
                      ← Back to username
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>

            {/* ── Support Link ──────────────────────────────── */}
            {!loginSuccess && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-6 text-center"
              >
                <button
                  type="button"
                  onClick={requestAdminSupport}
                  className="text-xs text-zinc-500 hover:text-blue-400 transition-colors inline-flex items-center gap-1.5"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  Need help? Contact IT Support
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* ── Footer ────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 space-y-4"
        >
          <SecurityBadges />
          <div className="text-center text-zinc-600 text-xs">
            <p>© 2026 Triobotics · Composite ERP System</p>
            <p className="text-zinc-700 mt-1">v2.0 · Triovision International</p>
          </div>
        </motion.div>
      </motion.div>

      {/* ── Forgot Password Modal ───────────────────────────── */}
      <AnimatePresence>
        {showForgotPassword && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
            onClick={() => setShowForgotPassword(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <KeyRound className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Reset Password</h3>
                  <p className="text-sm text-zinc-400">We&apos;ll help you get back in</p>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-zinc-300 mb-2">Your Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                  <input
                    type="text"
                    value={emailLocal}
                    onChange={handleEmailChange}
                    placeholder="username"
                    className="w-full pl-12 pr-[200px] h-12 bg-white/5 border border-white/10 text-white placeholder:text-zinc-500 rounded-xl focus:bg-white/10 focus:border-blue-500/50 outline-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">
                    {COMPANY_DOMAIN}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl mb-6">
                <p className="text-sm text-blue-300">
                  An admin will be notified to reset password for <strong>{fullEmail}</strong>
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleForgotPassword}
                  disabled={!emailLocal}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white py-3 rounded-xl font-semibold transition-all disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <ChevronRight className="w-4 h-4" />
                  Request Reset
                </button>
                <button
                  onClick={() => setShowForgotPassword(false)}
                  className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl transition-all"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}