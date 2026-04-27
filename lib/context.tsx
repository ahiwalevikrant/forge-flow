"use client";

import React, { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { getDefaultData, type AppData, generateId, loadData, saveData } from "./store";
import type { CompanySetup, GatePass, Job, Notification, Vendor, VendorOrder } from "./store";

type AppContextType = {
  data: AppData;
  updateCompany: (company: CompanySetup) => void;
  addJob: (job: Omit<Job, "id" | "jobNumber" | "createdAt">) => void;
  updateJob: (id: string, updates: Partial<Job>) => void;
  deleteJob: (id: string) => void;
  addVendor: (vendor: Omit<Vendor, "id" | "createdAt">) => void;
  updateVendor: (id: string, updates: Partial<Vendor>) => void;
  deleteVendor: (id: string) => void;
  addVendorOrder: (order: Omit<VendorOrder, "id" | "createdAt">) => void;
  updateVendorOrder: (id: string, updates: Partial<VendorOrder>) => void;
  deleteVendorOrder: (id: string) => void;
  addGatePass: (pass: Omit<GatePass, "id" | "passNumber" | "createdAt">) => void;
  updateGatePass: (id: string, updates: Partial<GatePass>) => void;
  deleteGatePass: (id: string) => void;
  addNotification: (n: Omit<Notification, "id" | "createdAt" | "read">) => void;
  markAllRead: () => void;
  unreadCount: number;
};

const AppContext = createContext<AppContextType | null>(null);

const serverSnapshot = getDefaultData();
let clientSnapshot: AppData = serverSnapshot;
let hasLoadedClientSnapshot = false;
const listeners = new Set<() => void>();

function ensureClientSnapshot() {
  if (!hasLoadedClientSnapshot && typeof window !== "undefined") {
    clientSnapshot = loadData();
    hasLoadedClientSnapshot = true;
  }
  return clientSnapshot;
}

function emitChange() {
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === "manuflow_data") {
      clientSnapshot = loadData();
      emitChange();
    }
  };

  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const data = useSyncExternalStore(subscribe, ensureClientSnapshot, () => serverSnapshot);

  const update = useCallback((updater: (current: AppData) => AppData) => {
    const next = updater(ensureClientSnapshot());
    clientSnapshot = next;
    hasLoadedClientSnapshot = true;
    saveData(next);
    emitChange();
  }, []);

  const updateCompany = (company: CompanySetup) =>
    update(current => ({ ...current, company }));

  const addJob = (job: Omit<Job, "id" | "jobNumber" | "createdAt">) =>
    update(current => {
      const jobNumber = `JOB-${String(current.jobs.length + 1).padStart(4, "0")}`;
      const createdAt = new Date().toISOString();
      const newJob: Job = { ...job, id: generateId(), jobNumber, createdAt };

      return {
        ...current,
        jobs: [newJob, ...current.jobs],
        notifications: [
          {
            id: generateId(),
            type: "info",
            title: "New Job Created",
            message: `${newJob.jobNumber} - ${newJob.partName} added`,
            read: false,
            createdAt,
          },
          ...current.notifications,
        ],
      };
    });

  const updateJob = (id: string, updates: Partial<Job>) =>
    update(current => ({
      ...current,
      jobs: current.jobs.map(job => (job.id === id ? { ...job, ...updates } : job)),
    }));

  const deleteJob = (id: string) =>
    update(current => ({
      ...current,
      jobs: current.jobs.filter(job => job.id !== id),
    }));

  const addVendor = (vendor: Omit<Vendor, "id" | "createdAt">) =>
    update(current => ({
      ...current,
      vendors: [{ ...vendor, id: generateId(), createdAt: new Date().toISOString() }, ...current.vendors],
    }));

  const updateVendor = (id: string, updates: Partial<Vendor>) =>
    update(current => ({
      ...current,
      vendors: current.vendors.map(vendor => (vendor.id === id ? { ...vendor, ...updates } : vendor)),
    }));

  const deleteVendor = (id: string) =>
    update(current => ({
      ...current,
      vendors: current.vendors.filter(vendor => vendor.id !== id),
    }));

  const addVendorOrder = (order: Omit<VendorOrder, "id" | "createdAt">) =>
    update(current => ({
      ...current,
      vendorOrders: [{ ...order, id: generateId(), createdAt: new Date().toISOString() }, ...current.vendorOrders],
      notifications: [
        {
          id: generateId(),
          type: "info",
          title: "New Vendor Order",
          message: `Order placed to ${order.vendorName} for ${order.material}`,
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...current.notifications,
      ],
    }));

  const updateVendorOrder = (id: string, updates: Partial<VendorOrder>) =>
    update(current => ({
      ...current,
      vendorOrders: current.vendorOrders.map(order => (order.id === id ? { ...order, ...updates } : order)),
    }));

  const deleteVendorOrder = (id: string) =>
    update(current => ({
      ...current,
      vendorOrders: current.vendorOrders.filter(order => order.id !== id),
    }));

  const addGatePass = (pass: Omit<GatePass, "id" | "passNumber" | "createdAt">) =>
    update(current => ({
      ...current,
      gatePasses: [
        {
          ...pass,
          id: generateId(),
          passNumber: `GP-${String(current.gatePasses.length + 1).padStart(4, "0")}`,
          createdAt: new Date().toISOString(),
        },
        ...current.gatePasses,
      ],
    }));

  const updateGatePass = (id: string, updates: Partial<GatePass>) =>
    update(current => ({
      ...current,
      gatePasses: current.gatePasses.map(pass => (pass.id === id ? { ...pass, ...updates } : pass)),
    }));

  const deleteGatePass = (id: string) =>
    update(current => ({
      ...current,
      gatePasses: current.gatePasses.filter(pass => pass.id !== id),
    }));

  const addNotification = (notification: Omit<Notification, "id" | "createdAt" | "read">) =>
    update(current => ({
      ...current,
      notifications: [
        { ...notification, id: generateId(), read: false, createdAt: new Date().toISOString() },
        ...current.notifications,
      ],
    }));

  const markAllRead = () =>
    update(current => ({
      ...current,
      notifications: current.notifications.map(notification => ({ ...notification, read: true })),
    }));

  const unreadCount = data.notifications.filter(notification => !notification.read).length;

  return (
    <AppContext.Provider
      value={{
        data,
        updateCompany,
        addJob,
        updateJob,
        deleteJob,
        addVendor,
        updateVendor,
        deleteVendor,
        addVendorOrder,
        updateVendorOrder,
        deleteVendorOrder,
        addGatePass,
        updateGatePass,
        deleteGatePass,
        addNotification,
        markAllRead,
        unreadCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
