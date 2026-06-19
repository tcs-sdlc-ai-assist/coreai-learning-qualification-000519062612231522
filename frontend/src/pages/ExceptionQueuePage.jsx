import { useState, useEffect, useCallback } from 'react';
import { getExceptions, processException } from '../services/api';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';
import { FormField } from '../components/FormField';
import { StatusBadge } from '../components/StatusBadge';
import { Card } from '../components/Card';
import { Alert } from '../components/Alert';
import { useToast } from '../components/ToastProvider';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Overridden', label: 'Overridden' },
  { value: 'Rejected', label: 'Rejected' },
];

const DECISION_OPTIONS = [
  { value: '', label: 'Select decision' },
  { value: 'Approved', label: 'Approve' },
  { value: 'Overridden', label: 'Override' },
  { value: 'Rejected', label: 'Reject' },
];

/**
 * Exception Queue page — lists exceptions with filtering, sorting,
 * pagination, and a review drawer (modal) for submitting decisions.
 */
export default function ExceptionQueuePage() {
  const { addToast } = useToast();

  /* ── state ─────────────────────────────────────────────────── */
  const [exceptions, setExceptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [decision, setDecision] = useState('');
  const [justification, setJustification] = useState('');
  const [processing, setProcessing] = useState(false);
  const [formError, setFormError] = useState(null);
  const [filter, setFilter] = useState('all');

  /* ── data fetching ─────────────────────────────────────────── */
  const fetchExceptions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = filter !== 'all' ? { state: filter } : undefined;
      const data = await getExceptions(params);
      setExceptions(Array.isArray(data) ? data : data?.data ?? []);
    } catch (err) {
      setError(err?.message || 'Failed to load exceptions');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchExceptions();
  }, [fetchExceptions]);

  /* ── drawer helpers ────────────────────────────────────────── */
  const openDrawer = useCallback((item) => {
    setSelectedItem(item);
    setDecision('');
    setJustification('');
    setFormError(null);
    setShowDrawer(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setShowDrawer(false);
    setSelectedItem(null);
    setDecision('');
    setJustification('');
    setFormError(null);
  }, []);

  /* ── submit decision ───────────────────────────────────────── */
  const handleDecision = useCallback(async () => {
    if (!decision) {
      setFormError('Please select a decision');
      return;
    }
    if (decision === 'Overridden' && !justification.trim()) {
      setFormError('Justification required');
      return;
    }

    setProcessing(true);
    setFormError(null);
    try {
      await processException(selectedItem.id, {
        decision,
        justificationText: justification,
      });
      addToast({ type: 'success', message: `Exception #${selectedItem.id} ${decision.toLowerCase()} successfully` });
      closeDrawer();
      fetchExceptions();
    } catch (err) {
      setFormError(err?.message || 'Failed to process exception');
    } finally {
      setProcessing(false);
    }
  }, [decision, justification, selectedItem, addToast, closeDrawer, fetchExceptions]);

  /* ── table columns ─────────────────────────────────────────── */
  const columns = [
    { key: 'id', label: 'ID' },
    {
      key: 'evidence',
      label: 'Employee Ref',
      render: (_val, row) => row.evidence?.employeeRef || 'N/A',
    },
    {
      key: 'confidence',
      label: 'Confidence',
      sortable: true,
      render: (val) => <StatusBadge status={val?.toLowerCase()} />,
    },
    {
      key: 'state',
      label: 'State',
      sortable: true,
      render: (val) => <StatusBadge status={val?.toLowerCase()} />,
    },
    {
      key: 'slaDueAt',
      label: 'SLA Due',
      sortable: true,
      render: (val) => {
        if (!val) return 'N/A';
        const remaining = new Date(val) - new Date();
        if (remaining < 0) {
          return <span className="text-error font-medium">Overdue</span>;
        }
        const hours = Math.floor(remaining / 3600000);
        const days = Math.floor(hours / 24);
        return days > 0 ? `${days}d ${hours % 24}h` : `${hours}h`;
      },
    },
    {
      key: 'reviewer',
      label: 'Reviewer',
      render: (_val, row) => row.reviewer?.username || '-',
    },
  ];

  /* ── row actions ───────────────────────────────────────────── */
  const rowActions = (row) => (
    <Button variant="outline" size="sm" onClick={() => openDrawer(row)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4 mr-1 inline-block"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
      Review
    </Button>
  );

  /* ── render ────────────────────────────────────────────────── */
  return (
    <div className="space-y-6">
      {/* Header + filter bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-neutral-900">Exception Queue</h1>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter exceptions">
          {FILTER_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              variant={filter === opt.value ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter(opt.value)}
              aria-current={filter === opt.value ? 'true' : undefined}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <Alert variant="error" role="alert">
          {error}
        </Alert>
      )}

      {/* Data table */}
      <DataTable
        columns={columns}
        data={exceptions}
        loading={loading}
        searchable
        pagination
        pageSize={10}
        emptyMessage="No exceptions found"
        rowActions={rowActions}
      />

      {/* Review drawer / modal */}
      {showDrawer && selectedItem && (
        <Modal
          isOpen
          onClose={closeDrawer}
          title={`Review Exception #${selectedItem.id}`}
          size="lg"
        >
          <div className="space-y-4">
            {/* Detail grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-neutral-500">Employee Ref</span>
                <p className="font-medium">{selectedItem.evidence?.employeeRef || 'N/A'}</p>
              </div>
              <div>
                <span className="text-sm text-neutral-500">Confidence</span>
                <p>
                  <StatusBadge status={selectedItem.confidence?.toLowerCase()} />
                </p>
              </div>
              <div>
                <span className="text-sm text-neutral-500">Current State</span>
                <p>
                  <StatusBadge status={selectedItem.state?.toLowerCase()} />
                </p>
              </div>
              <div>
                <span className="text-sm text-neutral-500">SLA Due</span>
                <p>
                  {selectedItem.slaDueAt
                    ? new Date(selectedItem.slaDueAt).toLocaleString()
                    : 'N/A'}
                </p>
              </div>
            </div>

            {/* Form error */}
            {formError && (
              <Alert variant="error" role="alert">
                {formError}
              </Alert>
            )}

            {/* Decision select */}
            <FormField
              label="Decision"
              name="decision"
              type="select"
              value={decision}
              onChange={(e) => {
                setDecision(e.target.value);
                setFormError(null);
              }}
              required
              options={DECISION_OPTIONS}
            />

            {/* Justification (only for Override) */}
            {decision === 'Overridden' && (
              <FormField
                label="Justification"
                name="justification"
                type="textarea"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                required
                rows={3}
                placeholder="Provide justification for override..."
              />
            )}

            {/* Action buttons */}
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={closeDrawer}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleDecision}
                loading={processing}
                disabled={!decision}
              >
                Submit Decision
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
