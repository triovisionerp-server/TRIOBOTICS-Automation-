// ═══════════════════════════════════════════════════════════════
// R&D DEPARTMENT — Firebase CRUD Services
// All Firestore operations for the R&D system
// ═══════════════════════════════════════════════════════════════

import { db } from '@/lib/firebase';
import {
  collection, addDoc, updateDoc, deleteDoc, doc,
  onSnapshot, query, orderBy, where, getDocs,
  serverTimestamp, writeBatch, increment, getDoc,
  Timestamp
} from 'firebase/firestore';
import {
  RND_COLLECTIONS,
  type RndProject, type RndExperiment, type RndTeamMember,
  type RndStoreMaterial, type RndStoreTransaction,
  type PigmentRecipe, type PigmentBatch,
  type MaterialLabel, type SqmCalculation,
  type IndentRequest, type DeliveryChallan,
} from '@/types/rnd';

// ══════════════════════════════════════
// HELPER
// ══════════════════════════════════════
const now = () => new Date().toISOString();

// ══════════════════════════════════════
// R&D PROJECTS
// ══════════════════════════════════════
export const subscribeRndProjects = (cb: (data: RndProject[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.PROJECTS), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as RndProject)));
  });
};

export const addRndProject = async (data: Omit<RndProject, 'id'>) => {
  const docRef = await addDoc(collection(db, RND_COLLECTIONS.PROJECTS), {
    ...data,
    createdAt: now(),
    updatedAt: now(),
  });
  return docRef.id;
};

export const updateRndProject = async (id: string, data: Partial<RndProject>) => {
  await updateDoc(doc(db, RND_COLLECTIONS.PROJECTS, id), { ...data, updatedAt: now() });
};

export const deleteRndProject = async (id: string) => {
  await deleteDoc(doc(db, RND_COLLECTIONS.PROJECTS, id));
};

// ══════════════════════════════════════
// EXPERIMENTS / TRIALS
// ══════════════════════════════════════
export const subscribeRndExperiments = (cb: (data: RndExperiment[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.EXPERIMENTS), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as RndExperiment)));
  });
};

export const addRndExperiment = async (data: Omit<RndExperiment, 'id'>) => {
  const docRef = await addDoc(collection(db, RND_COLLECTIONS.EXPERIMENTS), {
    ...data,
    createdAt: now(),
  });
  return docRef.id;
};

export const updateRndExperiment = async (id: string, data: Partial<RndExperiment>) => {
  await updateDoc(doc(db, RND_COLLECTIONS.EXPERIMENTS, id), data);
};

export const deleteRndExperiment = async (id: string) => {
  await deleteDoc(doc(db, RND_COLLECTIONS.EXPERIMENTS, id));
};

// ══════════════════════════════════════
// R&D TEAM
// ══════════════════════════════════════
export const subscribeRndTeam = (cb: (data: RndTeamMember[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.TEAM), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as RndTeamMember)));
  });
};

export const addRndTeamMember = async (data: Omit<RndTeamMember, 'id'>) => {
  return (await addDoc(collection(db, RND_COLLECTIONS.TEAM), { ...data, createdAt: now() })).id;
};

export const updateRndTeamMember = async (id: string, data: Partial<RndTeamMember>) => {
  await updateDoc(doc(db, RND_COLLECTIONS.TEAM, id), data);
};

export const deleteRndTeamMember = async (id: string) => {
  await deleteDoc(doc(db, RND_COLLECTIONS.TEAM, id));
};

// ══════════════════════════════════════
// INTERNAL STORE — Materials
// ══════════════════════════════════════
export const subscribeRndStore = (cb: (data: RndStoreMaterial[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.STORE_MATERIALS), orderBy('name', 'asc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as RndStoreMaterial)));
  });
};

export const addRndStoreMaterial = async (data: Omit<RndStoreMaterial, 'id'>) => {
  return (await addDoc(collection(db, RND_COLLECTIONS.STORE_MATERIALS), { ...data, createdAt: now(), lastUpdated: now() })).id;
};

export const updateRndStoreMaterial = async (id: string, data: Partial<RndStoreMaterial>) => {
  await updateDoc(doc(db, RND_COLLECTIONS.STORE_MATERIALS, id), { ...data, lastUpdated: now() });
};

export const deleteRndStoreMaterial = async (id: string) => {
  await deleteDoc(doc(db, RND_COLLECTIONS.STORE_MATERIALS, id));
};

// ══════════════════════════════════════
// INTERNAL STORE — Transactions (IN/OUT)
// ══════════════════════════════════════
export const subscribeRndTransactions = (cb: (data: RndStoreTransaction[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.STORE_TRANSACTIONS), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as RndStoreTransaction)));
  });
};

/**
 * Record a store transaction and update material stock
 * Automatically adjusts currentStock on the material document
 */
export const recordStoreTransaction = async (
  txn: Omit<RndStoreTransaction, 'id'>,
) => {
  // get current material
  const matRef = doc(db, RND_COLLECTIONS.STORE_MATERIALS, txn.materialId);
  const matSnap = await getDoc(matRef);
  if (!matSnap.exists()) throw new Error('Material not found');

  const mat = matSnap.data() as RndStoreMaterial;
  let delta = 0;
  if (txn.type === 'IN' || txn.type === 'RETURN') delta = txn.quantity;
  else if (txn.type === 'OUT') delta = -txn.quantity;
  // ADJUSTMENT uses the quantity as absolute set value handled differently

  const newStock = txn.type === 'ADJUSTMENT' ? txn.quantity : mat.currentStock + delta;

  // add transaction doc
  await addDoc(collection(db, RND_COLLECTIONS.STORE_TRANSACTIONS), {
    ...txn,
    previousStock: mat.currentStock,
    newStock,
    createdAt: now(),
  });

  // update stock on material
  await updateDoc(matRef, { currentStock: newStock, lastUpdated: now() });
};

// ══════════════════════════════════════
// PIGMENT RECIPES
// ══════════════════════════════════════
export const subscribeRndPigmentRecipes = (cb: (data: PigmentRecipe[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.PIGMENT_RECIPES), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as PigmentRecipe)));
  });
};

export const addPigmentRecipe = async (data: Omit<PigmentRecipe, 'id'>) => {
  return (await addDoc(collection(db, RND_COLLECTIONS.PIGMENT_RECIPES), { ...data, createdAt: now(), updatedAt: now() })).id;
};

export const updatePigmentRecipe = async (id: string, data: Partial<PigmentRecipe>) => {
  await updateDoc(doc(db, RND_COLLECTIONS.PIGMENT_RECIPES, id), { ...data, updatedAt: now() });
};

export const deletePigmentRecipe = async (id: string) => {
  await deleteDoc(doc(db, RND_COLLECTIONS.PIGMENT_RECIPES, id));
};

// ══════════════════════════════════════
// PIGMENT BATCHES
// ══════════════════════════════════════
export const subscribeRndPigmentBatches = (cb: (data: PigmentBatch[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.PIGMENT_BATCHES), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as PigmentBatch)));
  });
};

export const addPigmentBatch = async (data: Omit<PigmentBatch, 'id'>) => {
  return (await addDoc(collection(db, RND_COLLECTIONS.PIGMENT_BATCHES), { ...data, createdAt: now() })).id;
};

export const updatePigmentBatch = async (id: string, data: Partial<PigmentBatch>) => {
  await updateDoc(doc(db, RND_COLLECTIONS.PIGMENT_BATCHES, id), data);
};

// ══════════════════════════════════════
// MATERIAL LABELS
// ══════════════════════════════════════
export const subscribeRndLabels = (cb: (data: MaterialLabel[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.LABELS), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as MaterialLabel)));
  });
};

export const addMaterialLabel = async (data: Omit<MaterialLabel, 'id'>) => {
  return (await addDoc(collection(db, RND_COLLECTIONS.LABELS), { ...data, createdAt: now() })).id;
};

export const updateMaterialLabel = async (id: string, data: Partial<MaterialLabel>) => {
  await updateDoc(doc(db, RND_COLLECTIONS.LABELS, id), data);
};

export const addLabelScan = async (labelId: string, scan: MaterialLabel['scannedHistory'][0]) => {
  const ref = doc(db, RND_COLLECTIONS.LABELS, labelId);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error('Label not found');
  const label = snap.data() as MaterialLabel;
  await updateDoc(ref, {
    scannedHistory: [...(label.scannedHistory || []), scan],
  });
};

// ══════════════════════════════════════
// SQM CALCULATIONS
// ══════════════════════════════════════
export const subscribeRndCalculations = (cb: (data: SqmCalculation[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.SQM_CALCULATIONS), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as SqmCalculation)));
  });
};

export const saveRndCalculation = async (data: Omit<SqmCalculation, 'id'>) => {
  return (await addDoc(collection(db, RND_COLLECTIONS.SQM_CALCULATIONS), { ...data, createdAt: now() })).id;
};

// ══════════════════════════════════════
// INDENT REQUESTS
// ══════════════════════════════════════
export const subscribeRndIndents = (cb: (data: IndentRequest[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.INDENT_REQUESTS), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as IndentRequest)));
  });
};

export const addIndentRequest = async (data: Omit<IndentRequest, 'id'>) => {
  return (await addDoc(collection(db, RND_COLLECTIONS.INDENT_REQUESTS), { ...data, createdAt: now(), updatedAt: now() })).id;
};

export const updateIndentRequest = async (id: string, data: Partial<IndentRequest>) => {
  await updateDoc(doc(db, RND_COLLECTIONS.INDENT_REQUESTS, id), { ...data, updatedAt: now() });
};

export const deleteIndentRequest = async (id: string) => {
  await deleteDoc(doc(db, RND_COLLECTIONS.INDENT_REQUESTS, id));
};

// ══════════════════════════════════════
// DELIVERY CHALLANS
// ══════════════════════════════════════
export const subscribeRndDCs = (cb: (data: DeliveryChallan[]) => void) => {
  const q = query(collection(db, RND_COLLECTIONS.DELIVERY_CHALLANS), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as DeliveryChallan)));
  });
};

export const addDeliveryChallan = async (data: Omit<DeliveryChallan, 'id'>) => {
  return (await addDoc(collection(db, RND_COLLECTIONS.DELIVERY_CHALLANS), { ...data, createdAt: now() })).id;
};

export const updateDeliveryChallan = async (id: string, data: Partial<DeliveryChallan>) => {
  await updateDoc(doc(db, RND_COLLECTIONS.DELIVERY_CHALLANS, id), data);
};

// ══════════════════════════════════════
// AUTO-GENERATE CODES
// ══════════════════════════════════════
export const generateCode = async (prefix: string, collectionName: string): Promise<string> => {
  const year = new Date().getFullYear();
  const snap = await getDocs(collection(db, collectionName));
  const num = snap.size + 1;
  return `${prefix}-${year}-${String(num).padStart(3, '0')}`;
};
