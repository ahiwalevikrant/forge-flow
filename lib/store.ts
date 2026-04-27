// Simple in-memory store using React context + localStorage
export type Process = {
  id: string;
  name: string;
  color: string;
  icon: string;
};

export type Vendor = {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  category: string;
  status: "active" | "inactive" | "blacklisted";
  rating: number;
  createdAt: string;
};

export type VendorOrder = {
  id: string;
  vendorId: string;
  vendorName: string;
  material: string;
  quantity: number;
  unit: string;
  expectedDate: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  amount: number;
  notes: string;
  createdAt: string;
};

export type Job = {
  id: string;
  jobNumber: string;
  partName: string;
  customerName: string;
  quantity: number;
  material: string;
  priority: "low" | "medium" | "high" | "critical";
  currentProcess: string;
  processHistory: { process: string; status: string; timestamp: string; note?: string }[];
  dueDate: string;
  status: "active" | "completed" | "on-hold" | "cancelled";
  createdAt: string;
};

export type GatePass = {
  id: string;
  passNumber: string;
  type: "returnable" | "non-returnable";
  vendorName: string;
  items: { name: string; quantity: number; unit: string }[];
  sentDate: string;
  expectedReturn?: string;
  returnDate?: string;
  status: "issued" | "partially-returned" | "returned" | "overdue";
  purpose: string;
  authorizedBy: string;
  createdAt: string;
};

export type Notification = {
  id: string;
  type: "alert" | "info" | "warning" | "success";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export type CompanySetup = {
  name: string;
  industry: string;
  processes: Process[];
  setupComplete: boolean;
};

const STORAGE_KEY = "manuflow_data";

export const defaultProcesses: Process[] = [
  { id: "inward", name: "Inward", color: "#6366f1", icon: "package-open" },
  { id: "machining", name: "Machining", color: "#f59e0b", icon: "settings" },
  { id: "production", name: "Production", color: "#3b82f6", icon: "factory" },
  { id: "qa", name: "QA / Inspection", color: "#8b5cf6", icon: "shield-check" },
  { id: "dispatch", name: "Dispatch", color: "#10b981", icon: "truck" },
];

export type AppData = {
  company: CompanySetup;
  jobs: Job[];
  vendors: Vendor[];
  vendorOrders: VendorOrder[];
  gatePasses: GatePass[];
  notifications: Notification[];
};

export function getDefaultData(): AppData {
  return {
    company: {
      name: "",
      industry: "",
      processes: defaultProcesses,
      setupComplete: false,
    },
    jobs: [],
    vendors: [],
    vendorOrders: [],
    gatePasses: [],
    notifications: [],
  };
}

function normalizeProcesses(processes: unknown): Process[] {
  if (!Array.isArray(processes)) return defaultProcesses;

  const normalized = processes.filter((process): process is Process => {
    if (!process || typeof process !== "object") return false;

    const candidate = process as Partial<Process>;
    return Boolean(
      typeof candidate.id === "string" &&
      candidate.id.trim() &&
      typeof candidate.name === "string" &&
      candidate.name.trim() &&
      typeof candidate.color === "string" &&
      candidate.color.trim() &&
      typeof candidate.icon === "string"
    );
  });

  return normalized.length > 0 ? normalized : defaultProcesses;
}

function normalizeData(raw: unknown): AppData {
  const defaults = getDefaultData();

  if (!raw || typeof raw !== "object") return defaults;

  const candidate = raw as Partial<AppData>;

  return {
    company: {
      ...defaults.company,
      ...(candidate.company ?? {}),
      processes: normalizeProcesses(candidate.company?.processes),
    },
    jobs: Array.isArray(candidate.jobs) ? candidate.jobs : defaults.jobs,
    vendors: Array.isArray(candidate.vendors) ? candidate.vendors : defaults.vendors,
    vendorOrders: Array.isArray(candidate.vendorOrders) ? candidate.vendorOrders : defaults.vendorOrders,
    gatePasses: Array.isArray(candidate.gatePasses) ? candidate.gatePasses : defaults.gatePasses,
    notifications: Array.isArray(candidate.notifications) ? candidate.notifications : defaults.notifications,
  };
}

export function loadData(): AppData {
  if (typeof window === "undefined") return getDefaultData();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeData(JSON.parse(raw));
  } catch {}

  return getDefaultData();
}

export function saveData(data: AppData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function generateId() {
  return Math.random().toString(36).slice(2, 11);
}

export function generateJobNumber(jobs: Job[]) {
  const num = jobs.length + 1;
  return `JOB-${String(num).padStart(4, "0")}`;
}

export function generatePassNumber(passes: GatePass[]) {
  const num = passes.length + 1;
  return `GP-${String(num).padStart(4, "0")}`;
}
