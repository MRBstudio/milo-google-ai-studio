import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  AuditLog,
  Drop,
  KitchenTicket,
  Language,
  MenuItem,
  Passport,
  Reservation,
  SystemStats,
} from '../types/index.js';
import { translations } from '../lib/translations.js';
import { initAuth, googleSignIn, logoutGoogle } from '../services/googleAuthService.js';
import { User } from 'firebase/auth';

export type ActiveSurface = 'guest' | 'boarding_pass' | 'passport' | 'pos' | 'kitchen' | 'operator' | 'drive';

interface MiloContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.en;
  activeSurface: ActiveSurface;
  setActiveSurface: (surface: ActiveSurface) => void;
  drop: Drop | null;
  menu: MenuItem[];
  stats: SystemStats | null;
  reservations: Reservation[];
  kitchenTickets: KitchenTicket[];
  auditLogs: AuditLog[];
  activeReservation: Reservation | null;
  setActiveReservation: (res: Reservation | null) => void;
  activeBoardingPassSlug: string | null;
  setActiveBoardingPassSlug: (slug: string | null) => void;
  activePassport: Passport | null;
  setActivePassport: (pass: Passport | null) => void;
  selectedItemForProvenance: MenuItem | null;
  setSelectedItemForProvenance: (item: MenuItem | null) => void;
  isPaymentModalOpen: boolean;
  setIsPaymentModalOpen: (open: boolean) => void;
  isConciergeOpen: boolean;
  setIsConciergeOpen: (open: boolean) => void;
  isDrillModalOpen: boolean;
  setIsDrillModalOpen: (open: boolean) => void;
  refreshData: () => Promise<void>;
  googleUser: User | null;
  googleToken: string | null;
  isGoogleLoading: boolean;
  signInWithGoogle: () => Promise<{ user: User; accessToken: string } | null>;
  signOutGoogle: () => Promise<void>;
  createHold: (params: {
    items: Array<{ itemId: string; quantity: number }>;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    notes?: string;
    source?: 'WEB' | 'POS';
  }) => Promise<{ success: boolean; reservation?: Reservation; error?: string }>;
  settlePayment: (params: {
    reservationId: string;
    gateway: 'ZARINPAL' | 'IDPAY' | 'POS_TERMINAL' | 'CASH';
    gatewayRefId?: string;
    cardPanMasked?: string;
  }) => Promise<{ success: boolean; reservation?: Reservation; ticket?: KitchenTicket; error?: string }>;
  loadBoardingPass: (slug: string) => Promise<{ success: boolean; reservation?: Reservation; ticket?: KitchenTicket; passport?: Passport; error?: string }>;
  scanCollection: (code: string, staffName?: string) => Promise<{
    success: boolean;
    alreadyCollected: boolean;
    reservation?: Reservation;
    ticket?: KitchenTicket;
    stamp?: any;
    passport?: Passport;
    error?: string;
  }>;
  updateTicketStatus: (ticketId: string, status: KitchenTicket['status']) => Promise<boolean>;
  updateDropStatus: (status: Drop['status']) => Promise<boolean>;
  toggleEmergencyStop: (isStopped: boolean) => Promise<boolean>;
  runDrill: (attempts?: number) => Promise<any>;
  lookupPassportByPhone: (phone: string) => Promise<Passport | null>;
  posRushMode: boolean;
  setPosRushMode: (rush: boolean) => void;
}

const MiloContext = createContext<MiloContextType | undefined>(undefined);

export const MiloProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [activeSurface, setActiveSurface] = useState<ActiveSurface>('guest');
  const [drop, setDrop] = useState<Drop | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [kitchenTickets, setKitchenTickets] = useState<KitchenTicket[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [activeReservation, setActiveReservation] = useState<Reservation | null>(null);
  const [activeBoardingPassSlug, setActiveBoardingPassSlug] = useState<string | null>(null);
  const [activePassport, setActivePassport] = useState<Passport | null>(null);
  const [selectedItemForProvenance, setSelectedItemForProvenance] = useState<MenuItem | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [isDrillModalOpen, setIsDrillModalOpen] = useState(false);
  const [posRushMode, setPosRushMode] = useState(false);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Initialize Firebase Auth listener for Google Drive Workspace integration
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setIsGoogleLoading(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setGoogleToken(result.accessToken);
      }
      return result;
    } catch (err) {
      console.error('Google Sign In failed:', err);
      throw err;
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const signOutGoogle = async () => {
    setIsGoogleLoading(true);
    try {
      await logoutGoogle();
      setGoogleUser(null);
      setGoogleToken(null);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // Sync RTL/LTR with document
  useEffect(() => {
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const t = translations[language];

  // Fetch Public Drop & Menu & Stats
  const refreshData = async () => {
    try {
      const [dropRes, menuRes, operatorRes] = await Promise.all([
        fetch('/api/v1/drop').then((r) => r.json()),
        fetch('/api/v1/menu').then((r) => r.json()),
        fetch('/api/v1/operator/overview').then((r) => r.json()).catch(() => null),
      ]);

      if (dropRes?.drop) {
        setDrop(dropRes.drop);
        setStats(dropRes.stats);
      }
      if (menuRes?.menu) {
        setMenu(menuRes.menu);
      }
      if (operatorRes) {
        if (operatorRes.reservations) setReservations(operatorRes.reservations);
        if (operatorRes.tickets) setKitchenTickets(operatorRes.tickets);
        if (operatorRes.auditLogs) setAuditLogs(operatorRes.auditLogs);
      }
    } catch (err) {
      console.error('Failed to refresh MILO data:', err);
    }
  };

  // Initial fetch and 4s polling
  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 4000);
    return () => clearInterval(interval);
  }, []);

  // Create Hold
  const createHold = async (params: {
    items: Array<{ itemId: string; quantity: number }>;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    notes?: string;
    source?: 'WEB' | 'POS';
  }) => {
    try {
      const res = await fetch('/api/v1/reservations/hold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to create reservation hold' };
      }

      setActiveReservation(data.reservation);
      setActiveBoardingPassSlug(data.reservation.boardingPassSlug);
      await refreshData();
      return { success: true, reservation: data.reservation };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error' };
    }
  };

  // Settle Payment
  const settlePayment = async (params: {
    reservationId: string;
    gateway: 'ZARINPAL' | 'IDPAY' | 'POS_TERMINAL' | 'CASH';
    gatewayRefId?: string;
    cardPanMasked?: string;
  }) => {
    try {
      const res = await fetch('/api/v1/payments/settle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Payment settlement failed' };
      }

      setActiveReservation(data.reservation);
      await refreshData();
      return { success: true, reservation: data.reservation, ticket: data.ticket };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error' };
    }
  };

  // Load Boarding Pass
  const loadBoardingPass = async (slug: string) => {
    try {
      const res = await fetch(`/api/v1/reservations/${encodeURIComponent(slug)}`);
      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Boarding pass not found' };
      }

      setActiveReservation(data.reservation);
      if (data.passport) setActivePassport(data.passport);
      return { success: true, reservation: data.reservation, ticket: data.ticket, passport: data.passport };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error' };
    }
  };

  // Scan Collection (1-Time QR Validation)
  const scanCollection = async (code: string, staffName?: string) => {
    try {
      const res = await fetch('/api/v1/collections/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, staffName }),
      });
      const data = await res.json();

      if (!res.ok) {
        return {
          success: false,
          alreadyCollected: data.alreadyCollected || false,
          error: data.error || 'Scan collection failed',
        };
      }

      await refreshData();
      return {
        success: true,
        alreadyCollected: data.alreadyCollected,
        reservation: data.reservation,
        ticket: data.ticket,
        stamp: data.stamp,
        passport: data.passport,
      };
    } catch (err: any) {
      return {
        success: false,
        alreadyCollected: false,
        error: err.message || 'Network error',
      };
    }
  };

  // Kitchen Ticket Update
  const updateTicketStatus = async (ticketId: string, status: KitchenTicket['status']) => {
    try {
      const res = await fetch(`/api/v1/kitchen/tickets/${ticketId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await refreshData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Operator Update Drop Status
  const updateDropStatus = async (status: Drop['status']) => {
    try {
      const res = await fetch('/api/v1/operator/drop/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await refreshData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Operator Toggle Emergency Stop
  const toggleEmergencyStop = async (isStopped: boolean) => {
    try {
      const res = await fetch('/api/v1/operator/drop/emergency-stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isStopped }),
      });
      if (res.ok) {
        await refreshData();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Run Stress Drill
  const runDrill = async (attempts: number = 300) => {
    try {
      const res = await fetch('/api/v1/operator/drill/concurrency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attempts }),
      });
      const data = await res.json();
      await refreshData();
      return data.result;
    } catch (err: any) {
      return { error: err.message };
    }
  };

  // Passport Lookup by Phone
  const lookupPassportByPhone = async (phone: string) => {
    try {
      const res = await fetch(`/api/v1/passport/${encodeURIComponent(phone)}`);
      if (!res.ok) return null;
      const data = await res.json();
      setActivePassport(data.passport);
      return data.passport;
    } catch {
      return null;
    }
  };

  return (
    <MiloContext.Provider
      value={{
        language,
        setLanguage,
        t,
        activeSurface,
        setActiveSurface,
        drop,
        menu,
        stats,
        reservations,
        kitchenTickets,
        auditLogs,
        activeReservation,
        setActiveReservation,
        activeBoardingPassSlug,
        setActiveBoardingPassSlug,
        activePassport,
        setActivePassport,
        selectedItemForProvenance,
        setSelectedItemForProvenance,
        isPaymentModalOpen,
        setIsPaymentModalOpen,
        isConciergeOpen,
        setIsConciergeOpen,
        isDrillModalOpen,
        setIsDrillModalOpen,
        refreshData,
        createHold,
        settlePayment,
        loadBoardingPass,
        scanCollection,
        updateTicketStatus,
        updateDropStatus,
        toggleEmergencyStop,
        runDrill,
        lookupPassportByPhone,
        posRushMode,
        setPosRushMode,
        googleUser,
        googleToken,
        isGoogleLoading,
        signInWithGoogle,
        signOutGoogle,
      }}
    >
      {children}
    </MiloContext.Provider>
  );
};

export const useMilo = () => {
  const context = useContext(MiloContext);
  if (!context) {
    throw new Error('useMilo must be used within a MiloProvider');
  }
  return context;
};
