import { X } from 'lucide-react';
import { useState } from 'react';

export function IncidentFormModal({ services, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('SEV2');
  const [serviceId, setServiceId] = useState(services[0]?.id || '');
  const [assigneeName, setAssigneeName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!serviceId) {
      setError('Please create or select an affected service first.');
      return;
    }
    if (title.trim().length < 4) {
      setError('Title must be at least 4 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreate({
        title: title.trim(),
        description: description.trim(),
        severity,
        serviceId,
        assigneeName: assigneeName.trim() || 'Unassigned',
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Report New Incident</h3>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="inc-title">Incident Title</label>
            <input
              id="inc-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Elevated 502 errors on API Gateway"
              required
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="inc-service">Affected Service</label>
              <select
                id="inc-service"
                className="select"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                required
              >
                {services.length === 0 ? (
                  <option value="">No services registered</option>
                ) : (
                  services.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {svc.name} ({svc.environment})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="field">
              <label htmlFor="inc-severity">Severity</label>
              <select
                id="inc-severity"
                className="select"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                <option value="SEV1">SEV1 — Critical Outage</option>
                <option value="SEV2">SEV2 — Major Degradation</option>
                <option value="SEV3">SEV3 — Minor Impact</option>
                <option value="SEV4">SEV4 — Low / Informational</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="inc-assignee">Assignee (optional)</label>
            <input
              id="inc-assignee"
              className="input"
              value={assigneeName}
              onChange={(e) => setAssigneeName(e.target.value)}
              placeholder="e.g. Yashwanth Gowda"
            />
          </div>

          <div className="field">
            <label htmlFor="inc-desc">Impact &amp; Initial Observations</label>
            <textarea
              id="inc-desc"
              className="textarea"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe symptoms, error rates, affected regions, or alert triggers..."
              required
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || services.length === 0}
            >
              {submitting ? 'Submitting...' : 'Open Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
