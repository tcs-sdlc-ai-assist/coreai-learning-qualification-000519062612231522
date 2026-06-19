import { useState, useEffect, useCallback } from 'react';
import {
  getPolicies,
  createPolicy,
  updatePolicy,
  deletePolicy,
  getPolicyVersions,
  getPrograms,
} from '../services/api';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';
import { FormField } from '../components/FormField';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/ToastProvider';

const INITIAL_FORM_DATA = {
  programId: '',
  minimumScore: 0,
  retakeLogic: '',
  exemptions: '',
  rules: '{}',
};

export default function PoliciesPage() {
  const { addToast } = useToast();

  /* ── Data state ── */
  const [policies, setPolicies] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ── Modal / form state ── */
  const [showModal, setShowModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  /* ── Delete confirmation state ── */
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  /* ── Version history state ── */
  const [showVersions, setShowVersions] = useState(false);
  const [versions, setVersions] = useState([]);
  const [selectedPolicyId, setSelectedPolicyId] = useState(null);

  /* ── Fetch data ── */
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [policiesData, programsData] = await Promise.all([
        getPolicies(),
        getPrograms(),
      ]);
      setPolicies(Array.isArray(policiesData) ? policiesData : []);
      setPrograms(Array.isArray(programsData) ? programsData : []);
    } catch (err) {
      const message =
        err.response?.data?.error || err.message || 'Failed to load policies';
      setError(message);
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* ── Table columns ── */
  const columns = [
    {
      key: 'program',
      label: 'Program',
      render: (_val, row) => row.program?.name || 'N/A',
      sortable: true,
    },
    {
      key: 'minimumScore',
      label: 'Min Score',
      sortable: true,
    },
    {
      key: 'retakeLogic',
      label: 'Retake Logic',
    },
    {
      key: 'exemptions',
      label: 'Exemptions',
    },
    {
      key: 'currentVersion',
      label: 'Version',
      render: (val) => (
        <StatusBadge variant="info" label={`v${val ?? 0}`} />
      ),
    },
  ];

  /* ── Row actions ── */
  const rowActions = (row) => (
    <div className="flex items-center justify-end gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => handleEdit(row)}
        aria-label={`Edit policy for ${row.program?.name || 'unknown program'}`}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => handleViewVersions(row.id)}
        aria-label={`View version history for ${row.program?.name || 'unknown program'}`}
      >
        <svg
          className="h-4 w-4"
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
      </Button>
      <Button
        variant="danger"
        size="sm"
        onClick={() => {
          setDeletingId(row.id);
          setShowDeleteConfirm(true);
        }}
        aria-label={`Delete policy for ${row.program?.name || 'unknown program'}`}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      </Button>
    </div>
  );

  /* ── Handlers ── */
  function handleEdit(policy) {
    setEditingPolicy(policy);
    setFormData({
      programId: policy.programId ?? policy.program?.id ?? '',
      minimumScore: policy.minimumScore ?? 0,
      retakeLogic: policy.retakeLogic ?? '',
      exemptions: policy.exemptions ?? '',
      rules:
        typeof policy.rules === 'string'
          ? policy.rules
          : JSON.stringify(policy.rules ?? {}, null, 2),
    });
    setFormErrors({});
    setShowModal(true);
  }

  function handleAdd() {
    setEditingPolicy(null);
    setFormData(INITIAL_FORM_DATA);
    setFormErrors({});
    setShowModal(true);
  }

  function handleFieldChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function validate() {
    const errors = {};
    if (!formData.programId) {
      errors.programId = 'Program is required';
    }
    if (
      formData.minimumScore === '' ||
      formData.minimumScore === null ||
      formData.minimumScore === undefined
    ) {
      errors.minimumScore = 'Minimum score is required';
    } else if (Number(formData.minimumScore) < 0) {
      errors.minimumScore = 'Minimum score must be 0 or greater';
    }
    if (!formData.retakeLogic.trim()) {
      errors.retakeLogic = 'Retake logic is required';
    }
    if (formData.rules.trim()) {
      try {
        JSON.parse(formData.rules);
      } catch (_e) {
        errors.rules = 'Rules must be valid JSON';
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        programId: formData.programId,
        minimumScore: Number(formData.minimumScore),
        retakeLogic: formData.retakeLogic,
        exemptions: formData.exemptions,
        rules: formData.rules.trim() ? JSON.parse(formData.rules) : {},
      };

      if (editingPolicy) {
        await updatePolicy(editingPolicy.id, payload);
        addToast('Policy updated successfully', 'success');
      } else {
        await createPolicy(payload);
        addToast('Policy created successfully', 'success');
      }

      setShowModal(false);
      setEditingPolicy(null);
      setFormData(INITIAL_FORM_DATA);
      await fetchData();
    } catch (err) {
      const message =
        err.response?.data?.error || err.message || 'Failed to save policy';
      addToast(message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingId) return;
    try {
      await deletePolicy(deletingId);
      addToast('Policy deleted successfully', 'success');
      setShowDeleteConfirm(false);
      setDeletingId(null);
      await fetchData();
    } catch (err) {
      const message =
        err.response?.data?.error || err.message || 'Failed to delete policy';
      addToast(message, 'error');
      setShowDeleteConfirm(false);
      setDeletingId(null);
    }
  }

  async function handleViewVersions(id) {
    setSelectedPolicyId(id);
    try {
      const data = await getPolicyVersions(id);
      setVersions(Array.isArray(data) ? data : []);
      setShowVersions(true);
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.message ||
        'Failed to load version history';
      addToast(message, 'error');
    }
  }

  /* ── Program options for select ── */
  const programOptions = programs.map((p) => ({
    value: p.id,
    label: p.name,
  }));

  /* ── Render ── */
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Policies</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage compliance policies and their version history.
          </p>
        </div>
        <Button onClick={handleAdd}>
          <span className="flex items-center gap-2">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Policy
          </span>
        </Button>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={policies}
        loading={loading}
        error={error}
        onRetry={fetchData}
        searchable
        searchPlaceholder="Search policies…"
        rowActions={rowActions}
        emptyMessage="No policies found"
        emptyFilteredMessage="No policies match your search"
      />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingPolicy(null);
          setFormData(INITIAL_FORM_DATA);
          setFormErrors({});
        }}
        title={editingPolicy ? 'Edit Policy' : 'Add Policy'}
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField
            label="Program"
            name="programId"
            type="select"
            value={formData.programId}
            onChange={handleFieldChange}
            error={formErrors.programId}
            required
            placeholder="Select a program"
            options={programOptions}
          />

          <FormField
            label="Minimum Score"
            name="minimumScore"
            type="number"
            value={formData.minimumScore}
            onChange={handleFieldChange}
            error={formErrors.minimumScore}
            required
            placeholder="0"
          />

          <FormField
            label="Retake Logic"
            name="retakeLogic"
            type="text"
            value={formData.retakeLogic}
            onChange={handleFieldChange}
            error={formErrors.retakeLogic}
            required
            placeholder="e.g. Allow 2 retakes within 30 days"
          />

          <FormField
            label="Exemptions"
            name="exemptions"
            type="text"
            value={formData.exemptions}
            onChange={handleFieldChange}
            error={formErrors.exemptions}
            placeholder="e.g. Senior staff exempt"
          />

          <FormField
            label="Rules (JSON)"
            name="rules"
            type="textarea"
            value={formData.rules}
            onChange={handleFieldChange}
            error={formErrors.rules}
            rows={5}
            placeholder='{"key": "value"}'
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              type="button"
              onClick={() => {
                setShowModal(false);
                setEditingPolicy(null);
                setFormData(INITIAL_FORM_DATA);
                setFormErrors({});
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={saving}
              disabled={saving}
            >
              {editingPolicy ? 'Update Policy' : 'Create Policy'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setDeletingId(null);
        }}
        onConfirm={handleDelete}
        title="Delete Policy"
        message="Are you sure you want to delete this policy? This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />

      {/* Version History Modal */}
      {showVersions && (
        <Modal
          isOpen
          onClose={() => {
            setShowVersions(false);
            setVersions([]);
            setSelectedPolicyId(null);
          }}
          title="Version History"
          size="lg"
        >
          <div className="space-y-3">
            {versions.length === 0 && (
              <p className="text-sm text-neutral-500 text-center py-4">
                No version history available.
              </p>
            )}
            {versions.map((v) => (
              <div
                key={v.id}
                className="border border-neutral-200 rounded-lg p-3 transition-shadow duration-150 hover:shadow-card"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-neutral-900">
                    Version {v.versionNo}
                  </span>
                  <span className="text-sm text-neutral-500">
                    {new Date(v.createdAt).toLocaleString()}
                  </span>
                </div>
                <pre className="mt-2 text-xs bg-neutral-50 p-2 rounded overflow-auto max-h-48 text-neutral-700">
                  {JSON.stringify(v.snapshot, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
