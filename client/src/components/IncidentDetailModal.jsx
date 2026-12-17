import { Send, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from './StatusBadge.jsx';

export function IncidentDetailModal({
  incident,
  onClose,
  onUpdate,
  onAddNote,
  onDelete,
}) {
  const [status, setStatus] = useState(incident.status);
  const [severity, setSeverity] = useState(incident.severity);
  const [assigneeName, setAssigneeName] = useState(incident.assigneeName || '');
  const [rootCause, setRootCause] = useState(incident.rootCause || '');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSaveUpdate(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onUpdate(incident.id, {
        status,
        severity,
        assigneeName: assigneeName.trim() || 'Unassigned',
        rootCause: rootCause.trim(),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handlePostNote(event) {
    event.preventDefault();
    if (note.trim().length < 3) {
      setError('Timeline note must be at least 3 characters.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await onAddNote(incident.id, note.trim());
      setNote('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setError('');
    setBusy(true);
    try {
      await onDelete(incident.id);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <div className="incident-title-row" style={{ marginBottom: 4 }}>
              <StatusBadge value={incident.severity} />
              <StatusBadge value={incident.status} />
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {incident.service?.name} ({incident.service?.environment})
              </span>
            </div>
            <h3>{incident.title}</h3>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>
          {incident.description}
        </p>

        <form className="form-grid" onSubmit={handleSaveUpdate}>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="detail-status">Workflow Status</label>
              <select
                id="detail-status"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="open">open</option>
                <option value="investigating">investigating</option>
                <option value="identified">identified</option>
                <option value="resolved">resolved</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="detail-severity">Severity</label>
              <select
                id="detail-severity"
                className="select"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                <option value="SEV1">SEV1</option>
                <option value="SEV2">SEV2</option>
                <option value="SEV3">SEV3</option>
                <option value="SEV4">SEV4</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="detail-assignee">Assigned Responder</label>
            <input
              id="detail-assignee"
              className="input"
              value={assigneeName}
              onChange={(e) => setAssigneeName(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="detail-rca">Root Cause / Mitigation Summary</label>
            <textarea
              id="detail-rca"
              className="textarea"
              rows={2}
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              placeholder="Document confirmed root cause or rollback steps..."
            />
          </div>

          <div className="form-actions" style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleDelete}
              disabled={busy}
            >
              <Trash2 size={14} />
              Delete Incident
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              Save Triage Update
            </button>
          </div>
        </form>

        <hr style={{ borderColor: 'var(--border)', margin: '18px 0' }} />

        <h4 style={{ margin: '0 0 10px' }}>Activity Timeline</h4>
        <form
          onSubmit={handlePostNote}
          style={{ display: 'flex', gap: 8, marginBottom: 12 }}
        >
          <input
            className="input"
            placeholder="Post investigation update or mitigation note..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button type="submit" className="btn btn-sm" disabled={busy}>
            <Send size={14} />
            Post
          </button>
        </form>

        <div className="timeline">
          {[...(incident.timeline || [])].reverse().map((entry, idx) => (
            <div key={entry._id || idx} className="timeline-item">
              <div className="timeline-item-head">
                <strong>{entry.authorName}</strong>
                <span>{new Date(entry.createdAt).toLocaleString()}</span>
              </div>
              <div>{entry.message}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
