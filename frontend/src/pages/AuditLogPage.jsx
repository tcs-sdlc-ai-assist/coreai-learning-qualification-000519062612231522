import { useState, useEffect, useCallback } from 'react';
import { getAuditLogs } from '../services/api';
import { DataTable } from '../components/DataTable';
import { Card } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';

/**
 * Columns configuration for the audit-log DataTable.
 * Each entry defines key, label, optional sortable flag, and an optional
 * custom render function.
 */
const columns = [
  {
    key: 'timestampUtc',
    label: 'Timestamp',
    sortable: true,
    render: (val) => new Date(val).toLocaleString(),
  },
  {
    key: 'user',
    label: 'User',
    render: (_val, row) => row.user?.email || 'System',
  },
  {
    key: 'action',
    label: 'Action',
    sortable: true,
  },
  {
    key: 'entity',
    label: 'Entity',
    sortable: true,
  },
  {
    key: 'entityId',
    label: 'Entity ID',
  },
];

/**
 * Audit Log page — displays a paginated, searchable table of audit records
 * fetched from the backend.
 */
export default function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAuditLogs({
        limit: pageSize,
        offset: (page - 1) * pageSize,
      });
      setLogs(result.data ?? result.items ?? result ?? []);
      setTotalCount(result.totalCount ?? result.total ?? 0);
    } catch (err) {
      setError(err?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Audit Log</h1>

      <Card>
        <div className="p-6">
          <DataTable
            columns={columns}
            data={logs}
            loading={loading}
            error={error}
            onRetry={fetchLogs}
            searchable
            pagination
            pageSize={pageSize}
            emptyMessage="No audit records found"
          />
        </div>
      </Card>
    </div>
  );
}
