import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";

// ── Types ────────────────────────────────────────────────────────────────────

export interface ScanEntry {
  id: number;
  timestamp: string;
  source: string;
  target: string;
  risk_level: string;
  score: number;
  verdict: string;
}

export interface DashboardStats {
  totalScans: number;
  threatsBlocked: number;
  safeScans: number;
  mediumScans: number;
  riskDistribution: { High: number; Medium: number; Low: number };
  scansPerDay: { day: string; count: number }[];
}

interface ScanContextType {
  stats: DashboardStats | null;
  recentScans: ScanEntry[];
  isScanning: boolean;
  wsConnected: boolean;
  setIsScanning: (v: boolean) => void;
  refreshDashboard: () => void;
  notifyScanComplete: () => void;
}

const ScanContext = createContext<ScanContextType>({
  stats: null,
  recentScans: [],
  isScanning: false,
  wsConnected: false,
  setIsScanning: () => {},
  refreshDashboard: () => {},
  notifyScanComplete: () => {},
});

export const useScanContext = () => useContext(ScanContext);

// ── Provider ─────────────────────────────────────────────────────────────────

export const ScanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentScans, setRecentScans] = useState<ScanEntry[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const fetchStats = useCallback(() => {
    fetch("/api/dashboard").then(r => r.json()).then(setStats).catch(() => {});
  }, []);

  const fetchRecent = useCallback(() => {
    fetch("/api/recent-scans").then(r => r.json()).then(setRecentScans).catch(() => {});
  }, []);

  const refreshDashboard = useCallback(() => {
    fetchStats();
    fetchRecent();
  }, [fetchStats, fetchRecent]);

  // Called by scanners after a scan completes — guarantees dashboard updates even without WebSocket
  const notifyScanComplete = useCallback(() => {
    setIsScanning(false);
    // Small delay to let backend save to SQLite before we fetch
    setTimeout(() => {
      refreshDashboard();
    }, 300);
  }, [refreshDashboard]);

  // Initial fetch
  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  // WebSocket for real-time sync (best-effort, not required)
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const wsUrl = `${protocol}://${window.location.host}/ws/dashboard`;

    let ws: WebSocket;
    let reconnectTimer: ReturnType<typeof setTimeout>;
    let destroyed = false;

    function connect() {
      if (destroyed) return;
      try {
        ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => setWsConnected(true);
        ws.onclose = () => {
          setWsConnected(false);
          if (!destroyed) {
            reconnectTimer = setTimeout(connect, 5000);
          }
        };
        ws.onerror = () => {
          try { ws.close(); } catch {}
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === "init") {
              setStats(data.stats);
              setRecentScans(data.recentScans);
            } else if (data.type === "new_scan") {
              setRecentScans(prev => [data.scan, ...prev].slice(0, 10));
              fetchStats();
              setIsScanning(false);
            }
          } catch {}
        };
      } catch {
        // WebSocket not available — REST polling will handle updates
        if (!destroyed) {
          reconnectTimer = setTimeout(connect, 5000);
        }
      }
    }

    connect();

    return () => {
      destroyed = true;
      clearTimeout(reconnectTimer);
      try { ws?.close(); } catch {}
    };
  }, [fetchStats]);

  return (
    <ScanContext.Provider value={{ stats, recentScans, isScanning, wsConnected, setIsScanning, refreshDashboard, notifyScanComplete }}>
      {children}
    </ScanContext.Provider>
  );
};
