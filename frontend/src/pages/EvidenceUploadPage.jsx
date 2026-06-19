import { useState, useRef, useCallback } from 'react';
import { uploadEvidence, validateBatch } from '../services/api';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { DataTable } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Alert } from '../components/Alert';
import { useToast } from '../components/ToastProvider';

const ACCEPTED_TYPES = [
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

const ACCEPTED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];

/**
 * Validates that a file has an accepted MIME type or extension.
 * @param {File} f
 * @returns {boolean}
 */
function isValidFile(f) {
  if (!f) return false;
  if (ACCEPTED_TYPES.includes(f.type)) return true;
  const ext = f.name.slice(f.name.lastIndexOf('.')).toLowerCase();
  return ACCEPTED_EXTENSIONS.includes(ext);
}

const previewColumns = [
  { key: 'employeeRef', label: 'Employee Ref' },
  { key: 'programId', label: 'Program ID' },
  { key: 'source', label: 'Source' },
];

const validationColumns = [
  { key: 'evidenceId', label: 'Evidence ID' },
  {
    key: 'confidence',
    label: 'Confidence',
    render: (val) => <StatusBadge status={String(val).toLowerCase()} />,
  },
  {
    key: 'passed',
    label: 'Result',
    render: (val) =>
      val ? <StatusBadge status="approved" /> : <StatusBadge status="pending" />,
  },
];

const dropzoneVariants = {
  active:
    'border-primary-500 bg-primary-50',
  idle:
    'border-neutral-300 hover:border-primary-400',
};

export default function EvidenceUploadPage() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);
  const { addToast } = useToast();

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      const droppedFile = e.dataTransfer.files[0];
      if (!droppedFile) return;

      if (!isValidFile(droppedFile)) {
        setError('Invalid file type. Please upload a CSV or Excel file (.csv, .xlsx, .xls).');
        return;
      }

      setFile(droppedFile);
      setUploadResult(null);
      setValidationResult(null);
      setError(null);
    },
    [],
  );

  const handleFileSelect = useCallback((e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (!isValidFile(selectedFile)) {
      setError('Invalid file type. Please upload a CSV or Excel file (.csv, .xlsx, .xls).');
      return;
    }

    setFile(selectedFile);
    setUploadResult(null);
    setValidationResult(null);
    setError(null);
  }, []);

  const handleUpload = useCallback(async () => {
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const result = await uploadEvidence(file);
      setUploadResult(result);
      addToast('Upload successful', 'success');
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Upload failed. Please try again.';
      setError(message);
      addToast('Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  }, [file, addToast]);

  const handleValidate = useCallback(async () => {
    if (!uploadResult?.uploadBatchId) return;
    setValidating(true);
    setError(null);

    try {
      const result = await validateBatch(uploadResult.uploadBatchId);
      setValidationResult(result);
      addToast('Validation complete', 'success');
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Validation failed. Please try again.';
      setError(message);
      addToast('Validation failed', 'error');
    } finally {
      setValidating(false);
    }
  }, [uploadResult, addToast]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Evidence Upload</h1>

      {error && (
        <Alert variant="error" dismissible onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Upload drop-zone */}
      <Card>
        <div className="p-6">
          <div
            role="button"
            tabIndex={0}
            aria-label="Upload evidence file"
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
              dragActive ? dropzoneVariants.active : dropzoneVariants.idle
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
              aria-hidden="true"
            />

            {/* SVG upload icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="mx-auto h-12 w-12 text-neutral-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>

            <p className="mt-3 text-base font-medium text-neutral-700">
              Drag &amp; drop your CSV or Excel file here
            </p>
            <p className="mt-1 text-sm text-neutral-500">or click to browse</p>

            {file && (
              <p className="mt-2 text-sm font-medium text-primary-600">{file.name}</p>
            )}
          </div>

          {file && !uploadResult && (
            <Button
              variant="primary"
              onClick={handleUpload}
              loading={uploading}
              className="mt-4"
            >
              {uploading ? 'Uploading…' : 'Upload & Parse'}
            </Button>
          )}

          {uploading && (
            <div className="mt-4 flex items-center gap-2" aria-live="polite">
              <LoadingSpinner size="sm" />
              <span className="text-sm text-neutral-600">Uploading file…</span>
            </div>
          )}
        </div>
      </Card>

      {/* Upload results */}
      {uploadResult && (
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold text-neutral-900">Upload Results</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-4">
              <div className="rounded-lg bg-neutral-50 p-4 text-center">
                <p className="text-sm text-neutral-500">Total</p>
                <p className="text-xl font-bold text-neutral-900">{uploadResult.total}</p>
              </div>
              <div className="rounded-lg bg-success-light p-4 text-center">
                <p className="text-sm text-neutral-500">Inserted</p>
                <p className="text-xl font-bold text-success">{uploadResult.inserted}</p>
              </div>
              <div className="rounded-lg bg-warning-light p-4 text-center">
                <p className="text-sm text-neutral-500">Skipped</p>
                <p className="text-xl font-bold text-warning">{uploadResult.skipped}</p>
              </div>
            </div>

            <DataTable columns={previewColumns} data={uploadResult.preview || []} />

            <Button
              variant="primary"
              onClick={handleValidate}
              loading={validating}
              className="mt-4"
            >
              {validating ? 'Validating…' : 'Run Validation'}
            </Button>

            {validating && (
              <div className="mt-4 flex items-center gap-2" aria-live="polite">
                <LoadingSpinner size="sm" />
                <span className="text-sm text-neutral-600">Running validation…</span>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Validation results */}
      {validationResult && (
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold text-neutral-900">Validation Results</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-4">
              <div className="rounded-lg bg-neutral-50 p-4 text-center">
                <p className="text-sm text-neutral-500">Total</p>
                <p className="text-xl font-bold text-neutral-900">{validationResult.total}</p>
              </div>
              <div className="rounded-lg bg-success-light p-4 text-center">
                <p className="text-sm text-neutral-500">Passed</p>
                <p className="text-xl font-bold text-success">{validationResult.passed}</p>
              </div>
              <div className="rounded-lg bg-error-light p-4 text-center">
                <p className="text-sm text-neutral-500">Exceptions</p>
                <p className="text-xl font-bold text-error">{validationResult.exceptions}</p>
              </div>
            </div>

            <DataTable columns={validationColumns} data={validationResult.results || []} />
          </div>
        </Card>
      )}
    </div>
  );
}
