import { X } from 'lucide-react';
import { useState } from 'react';

export function ServiceFormModal({ initialService, onClose, onSave }) {
  const isEditing = Boolean(initialService);
  const [name, setName] = useState(initialService?.name || '');
  const [description, setDescription] = useState(initialService?.description || '');
  const [environment, setEnvironment] = useState(
    initialService?.environment || 'production'
  );
  const [status, setStatus] = useState(initialService?.status || 'operational');
  const [ownerTeam, setOwnerTeam] = useState(initialService?.ownerTeam || '');
  const [endpointUrl, setEndpointUrl] = useState(initialService?.endpointUrl || '');
  const [uptimePercent, setUptimePercent] = useState(
    initialService?.uptimePercent ?? 99.95
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Service name must be at least 2 characters.');
      return;
    }
    if (ownerTeam.trim().length < 2) {
      setError('Owner team is required.');
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          description: description.trim(),
          environment,
          status,
          ownerTeam: ownerTeam.trim(),
          endpointUrl: endpointUrl.trim(),
          uptimePercent: Number(uptimePercent),
        },
        initialService?.id
      );
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <h3>{isEditing ? 'Edit Monitored Service' : 'Register Monitored Service'}</h3>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="svc-name">Service Name</label>
              <input
                id="svc-name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Payment Webhook Worker"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="svc-team">Owner Team</label>
              <input
                id="svc-team"
                className="input"
                value={ownerTeam}
                onChange={(e) => setOwnerTeam(e.target.value)}
                placeholder="e.g. Platform Core"
                required
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="svc-env">Environment</label>
              <select
                id="svc-env"
                className="select"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
              >
                <option value="production">production</option>
                <option value="staging">staging</option>
                <option value="development">development</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="svc-status">Health Status</label>
              <select
                id="svc-status"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="operational">operational</option>
                <option value="degraded">degraded</option>
                <option value="outage">outage</option>
                <option value="maintenance">maintenance</option>
              </select>
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="svc-url">Health Endpoint URL (optional)</label>
              <input
                id="svc-url"
                className="input"
                value={endpointUrl}
                onChange={(e) => setEndpointUrl(e.target.value)}
                placeholder="https://api.example.com/health"
              />
            </div>

            <div className="field">
              <label htmlFor="svc-uptime">Uptime (%)</label>
              <input
                id="svc-uptime"
                className="input"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={uptimePercent}
                onChange={(e) => setUptimePercent(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="svc-desc">Description</label>
            <textarea
              id="svc-desc"
              className="textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what this service handles..."
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
