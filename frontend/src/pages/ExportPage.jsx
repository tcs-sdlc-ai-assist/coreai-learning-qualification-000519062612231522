import { useState } from 'react';
import { exportData } from '../services/api';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { FormField } from '../components/FormField';
import { Alert } from '../components/Alert';
import { useToast } from '../components/ToastProvider';

const ENTITY_OPTIONS = [
  { value: 'evidence', label: 'Evidence' },
  { value: 'exceptions', label: 'Exceptions' },
  { value: 'audit', label: 'Audit Logs' },
];

const FORMAT_OPTIONS = [
  { value: 'csv', label: 'CSV' },
  { value: 'json', label: 'JSON' },
];

/**
 * Export Center page — lets users download data exports filtered by entity,
 * format, and optional date range.
 */
export default function ExportPage() {
  const [entity, setEntity] = useState('evidence');
  const [format, setFormat] = useState('csv');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  const { addToast } = useToast();

  const handleExport = async () => {
    setExporting(true);
    setError(null);
    try {
      const blob = await exportData({ entity, format, dateFrom, dateTo });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `export-${entity}-${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      addToast('Export downloaded', 'success');
    } catch (_e) {
      setError('Export failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Export Center</h1>

      <Card>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Data Type"
              name="entity"
              type="select"
              value={entity}
              onChange={(e) => setEntity(e.target.value)}
              options={ENTITY_OPTIONS}
            />
            <FormField
              label="Format"
              name="format"
              type="select"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              options={FORMAT_OPTIONS}
            />
            <FormField
              label="From Date"
              name="dateFrom"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <FormField
              label="To Date"
              name="dateTo"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>

          {error && (
            <Alert variant="error" dismissible onDismiss={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Button variant="primary" onClick={handleExport} loading={exporting}>
            Download Export
          </Button>
        </div>
      </Card>
    </div>
  );
}
