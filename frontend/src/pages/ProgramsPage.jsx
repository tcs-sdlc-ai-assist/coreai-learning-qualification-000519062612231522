import { useState, useEffect, useCallback } from 'react';
import { getPrograms, createProgram, updateProgram, deleteProgram } from '../services/api';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';
import { FormField } from '../components/FormField';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/ToastProvider';

const INITIAL_FORM = {
  name: '',
  targetAudience: '',
  dueDateLogic: '',
  status: 'active',
};

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'archived', label: 'Archived' },
];

/**
 * Programs management page — lists, creates, edits, and deletes compliance programs.
 */
export default function ProgramsPage() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingProgram, setEditingProgram] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const { addToast } = useToast();

  /* ── Fetch programs ──────────────────────────────────────────────────── */

  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPrograms();
      setPrograms(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Failed to load programs';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  /* ── Columns ─────────────────────────────────────────────────────────── */

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'targetAudience', label: 'Target Audience', sortable: true },
    { key: 'dueDateLogic', label: 'Due Date Logic' },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => <StatusBadge status={val} />,
    },
  ];

  /* ── Modal helpers ───────────────────────────────────────────────────── */

  const openAddModal = () => {
    setEditingProgram(null);
    setFormData(INITIAL_FORM);
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (program) => {
    setEditingProgram(program);
    setFormData({
      name: program.name || '',
      targetAudience: program.targetAudience || '',
      dueDateLogic: program.dueDateLogic || '',
      status: program.status || 'active',
    });
    setFormErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProgram(null);
    setFormData(INITIAL_FORM);
    setFormErrors({});
  };

  /* ── Delete helpers ──────────────────────────────────────────────────── */

  const openDeleteConfirm = (id) => {
    setDeletingId(id);
    setShowDeleteConfirm(true);
  };

  const closeDeleteConfirm = () => {
    setShowDeleteConfirm(false);
    setDeletingId(null);
  };

  /* ── Form change handler ─────────────────────────────────────────────── */

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  /* ── Validation ──────────────────────────────────────────────────────── */

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }
    if (!formData.targetAudience.trim()) {
      errors.targetAudience = 'Target audience is required';
    }
    if (!formData.dueDateLogic.trim()) {
      errors.dueDateLogic = 'Due date logic is required';
    }
    return errors;
  };

  /* ── Submit (create / update) ────────────────────────────────────────── */

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSaving(true);
    try {
      if (editingProgram) {
        await updateProgram(editingProgram.id, formData);
        addToast('Program updated successfully', 'success');
      } else {
        await createProgram(formData);
        addToast('Program created successfully', 'success');
      }
      closeModal();
      await fetchPrograms();
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Failed to save program';
      addToast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  /* ── Delete handler ──────────────────────────────────────────────────── */

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await deleteProgram(deletingId);
      addToast('Program archived successfully', 'success');
      closeDeleteConfirm();
      await fetchPrograms();
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Failed to delete program';
      addToast(message, 'error');
    }
  };

  /* ── Row actions ─────────────────────────────────────────────────────── */

  const renderActions = (row) => (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => openEditModal(row)}
        aria-label={`Edit ${row.name}`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
        Edit
      </Button>
      <Button
        variant="danger"
        size="sm"
        onClick={() => openDeleteConfirm(row.id)}
        aria-label={`Delete ${row.name}`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </svg>
        Delete
      </Button>
    </div>
  );

  /* ── Render ──────────────────────────────────────────────────────────── */

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-neutral-900">Programs</h1>
        <Button variant="primary" onClick={openAddModal}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Program
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={programs}
        loading={loading}
        error={error}
        onRetry={fetchPrograms}
        searchable
        pagination
        rowActions={renderActions}
      />

      {/* ── Add / Edit Modal ──────────────────────────────────────────── */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingProgram ? 'Edit Program' : 'Add Program'}
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={formErrors.name}
            required
            placeholder="Enter program name"
          />

          <FormField
            label="Target Audience"
            name="targetAudience"
            value={formData.targetAudience}
            onChange={handleChange}
            error={formErrors.targetAudience}
            required
            placeholder="e.g. All members, Medicare, Medicaid"
          />

          <FormField
            label="Due Date Logic"
            name="dueDateLogic"
            type="textarea"
            value={formData.dueDateLogic}
            onChange={handleChange}
            error={formErrors.dueDateLogic}
            required
            placeholder="Describe the due date calculation logic"
            rows={3}
          />

          <FormField
            label="Status"
            name="status"
            type="select"
            value={formData.status}
            onChange={handleChange}
            options={STATUS_OPTIONS}
          />

          <div className="flex items-center justify-end gap-3 pt-4">
            <Button variant="secondary" onClick={closeModal}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              loading={saving}
              disabled={saving}
            >
              {editingProgram ? 'Save Changes' : 'Create Program'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ── Delete Confirmation ───────────────────────────────────────── */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={closeDeleteConfirm}
        onConfirm={handleDelete}
        title="Delete Program"
        message="Are you sure? This will archive the program."
        variant="danger"
        confirmLabel="Delete"
      />
    </div>
  );
}
