import { useState, useEffect, useCallback } from 'react';
import {
  getComplianceStats,
  getExceptionPatterns,
  getAuditLogs,
} from '../services/api';
import { Card } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

/** Chart color palette — green (passed), red (exceptions), amber (pending), indigo (other) */
const COLORS = ['#16a34a', '#dc2626', '#f59e0b', '#6366f1'];

/** Trend direction lookup for KPI indicator styling */
const trendStyles = {
  up: 'text-success',
  down: 'text-error',
  flat: 'text-neutral-400',
};

/* ── Inline SVG icons (stroke-based 24×24) ─────────────────────────────── */

function ProgramsIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="w-6 h-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
}

function ComplianceIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="w-6 h-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

function ExceptionsIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="w-6 h-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function EvidenceIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="w-6 h-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

function TrendArrow({ direction }) {
  if (direction === 'up') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-4 h-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    );
  }
  if (direction === 'down') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-4 h-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
        <polyline points="17 18 23 18 23 12" />
      </svg>
    );
  }
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

/* ── KPI Stat Card ──────────────────────────────────────────────────────── */

function KpiCard({ label, value, icon, trend, trendLabel, accentClass }) {
  const direction = trend > 0 ? 'up' : trend < 0 ? 'down' : 'flat';

  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500">{label}</p>
          <p className={`mt-1 text-3xl font-bold ${accentClass || 'text-neutral-900'}`}>
            {value}
          </p>
          {trendLabel && (
            <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${trendStyles[direction]}`}>
              <TrendArrow direction={direction} />
              <span>{trendLabel}</span>
            </div>
          )}
        </div>
        <div className="rounded-lg bg-primary-50 p-3 text-primary-600">
          {icon}
        </div>
      </div>
    </Card>
  );
}

/* ── Custom Tooltip for Pie Chart ───────────────────────────────────────── */

function ComplianceTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="rounded-lg bg-white px-3 py-2 shadow-card text-sm">
      <span className="font-medium text-neutral-800">{name}:</span>{' '}
      <span className="text-neutral-600">{value}</span>
    </div>
  );
}

/* ── Activity Row ───────────────────────────────────────────────────────── */

function ActivityRow({ entry }) {
  const formattedTime = new Date(entry.timestamp).toLocaleString();

  return (
    <li className="flex items-start gap-3 py-3 border-b border-neutral-100 last:border-b-0">
      <div className="mt-0.5 rounded-full bg-primary-50 p-1.5 text-primary-600">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-neutral-800">
          <span className="font-medium">{entry.user}</span>{' '}
          <span className="text-neutral-500">{entry.action}</span>{' '}
          {entry.entity && (
            <span className="font-medium text-primary-600">{entry.entity}</span>
          )}
        </p>
        <time className="text-xs text-neutral-400" dateTime={entry.timestamp}>
          {formattedTime}
        </time>
      </div>
    </li>
  );
}

/* ── Dashboard Page ─────────────────────────────────────────────────────── */

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [patterns, setPatterns] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, patternsData, auditData] = await Promise.all([
        getComplianceStats(),
        getExceptionPatterns(),
        getAuditLogs({ limit: 5 }),
      ]);
      setStats(statsData);
      setPatterns(patternsData);
      setRecentActivity(
        Array.isArray(auditData) ? auditData : auditData.data || []
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Failed to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ── Loading state ──────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex items-center justify-center py-24" aria-live="polite">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  /* ── Error state ────────────────────────────────────────────────────── */
  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        <Alert variant="error">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <Button variant="danger" size="sm" onClick={fetchData}>
              Retry
            </Button>
          </div>
        </Alert>
      </div>
    );
  }

  /* ── Derived data ───────────────────────────────────────────────────── */
  const totalPrograms = stats?.totalPrograms ?? 0;
  const complianceRate = stats?.complianceRate ?? 0;
  const pendingExceptions = stats?.pendingExceptions ?? 0;
  const totalEvidence = stats?.totalEvidence ?? 0;

  const complianceThreshold = 80;
  const complianceColor =
    complianceRate >= complianceThreshold ? 'text-success' : 'text-error';

  const donutData = [
    { name: 'Passed', value: stats?.passed ?? 0 },
    { name: 'Exceptions', value: stats?.exceptions ?? 0 },
    { name: 'Pending', value: stats?.pending ?? 0 },
  ];

  const patternData = Array.isArray(patterns) ? patterns : patterns?.data || [];

  const confidenceColors = {
    high: '#16a34a',
    medium: '#f59e0b',
    low: '#dc2626',
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>

      {/* ── KPI Stat Cards ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Programs"
          value={totalPrograms}
          icon={<ProgramsIcon />}
          trend={stats?.programsTrend ?? 0}
          trendLabel={stats?.programsTrendLabel || 'No change'}
        />
        <KpiCard
          label="Compliance Rate"
          value={`${complianceRate}%`}
          icon={<ComplianceIcon />}
          trend={stats?.complianceTrend ?? 0}
          trendLabel={stats?.complianceTrendLabel || 'No change'}
          accentClass={complianceColor}
        />
        <KpiCard
          label="Pending Exceptions"
          value={pendingExceptions}
          icon={<ExceptionsIcon />}
          trend={stats?.exceptionsTrend ?? 0}
          trendLabel={stats?.exceptionsTrendLabel || 'No change'}
        />
        <KpiCard
          label="Total Evidence"
          value={totalEvidence}
          icon={<EvidenceIcon />}
          trend={stats?.evidenceTrend ?? 0}
          trendLabel={stats?.evidenceTrendLabel || 'No change'}
        />
      </div>

      {/* ── Charts Row ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compliance Donut Chart */}
        <Card title="Compliance Overview">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={donutData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={3}
                dataKey="value"
                nameKey="name"
                aria-label="Compliance distribution chart"
              >
                {donutData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip content={<ComplianceTooltip />} />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{ paddingTop: 16 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Exception Patterns Bar Chart */}
        <Card title="Exception Patterns">
          {patternData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={patternData}
                margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#525252' }}
                  tickLine={false}
                  axisLine={{ stroke: '#d4d4d4' }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#525252' }}
                  tickLine={false}
                  axisLine={{ stroke: '#d4d4d4' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '0.5rem',
                    border: 'none',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  }}
                />
                <Legend iconType="circle" />
                <Bar
                  dataKey="high"
                  name="High Confidence"
                  fill={confidenceColors.high}
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="medium"
                  name="Medium Confidence"
                  fill={confidenceColors.medium}
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="low"
                  name="Low Confidence"
                  fill={confidenceColors.low}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-sm text-neutral-400">
              No pattern data available
            </div>
          )}
        </Card>
      </div>

      {/* ── Recent Activity ─────────────────────────────────────────────── */}
      <Card title="Recent Activity">
        {recentActivity.length > 0 ? (
          <ul className="divide-y divide-neutral-100" aria-label="Recent activity feed">
            {recentActivity.slice(0, 5).map((entry, index) => (
              <ActivityRow
                key={entry.id ?? `activity-${index}`}
                entry={entry}
              />
            ))}
          </ul>
        ) : (
          <div className="flex items-center justify-center py-8 text-sm text-neutral-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 mr-2"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            No recent activity
          </div>
        )}
      </Card>
    </div>
  );
}
