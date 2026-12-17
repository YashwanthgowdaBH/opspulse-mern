import { Eye, Plus } from 'lucide-react';
import { StatusBadge } from './StatusBadge.jsx';

export function IncidentList({
  incidents,
  services,
  filters,
  onFilterChange,
  onCreateIncident,
  onSelectIncident,
}) {
  return (
    <section className="section-block">
      <div className="section-header">
        <h2>Incident Queue ({incidents.length})</h2>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onCreateIncident}
        >
          <Plus size={15} />
          Report Incident
        </button>
      </div>

      <div className="filters-bar">
        <input
          type="search"
          className="input"
          aria-label="Search incidents"
          placeholder="Search title, description, or assignee..."
          value={filters.q}
          onChange={(e) => onFilterChange('q', e.target.value)}
        />

        <select
          className="select"
          aria-label="Filter by status"
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="open">open</option>
          <option value="investigating">investigating</option>
          <option value="identified">identified</option>
          <option value="resolved">resolved</option>
        </select>

        <select
          className="select"
          aria-label="Filter by severity"
          value={filters.severity}
          onChange={(e) => onFilterChange('severity', e.target.value)}
        >
          <option value="">All severities</option>
          <option value="SEV1">SEV1 (Critical)</option>
          <option value="SEV2">SEV2 (High)</option>
          <option value="SEV3">SEV3 (Moderate)</option>
          <option value="SEV4">SEV4 (Low)</option>
        </select>

        <select
          className="select"
          aria-label="Filter by service"
          value={filters.serviceId}
          onChange={(e) => onFilterChange('serviceId', e.target.value)}
        >
          <option value="">All services</option>
          {services.map((svc) => (
            <option key={svc.id} value={svc.id}>
              {svc.name} ({svc.environment})
            </option>
          ))}
        </select>
      </div>

      {incidents.length === 0 ? (
        <div className="empty-state">
          No incidents match the active filters.
        </div>
      ) : (
        <div className="incident-list">
          {incidents.map((incident) => (
            <article key={incident.id} className="incident-row">
              <div className="incident-main">
                <div className="incident-title-row">
                  <StatusBadge value={incident.severity} />
                  <StatusBadge value={incident.status} />
                  <h3 className="incident-title">{incident.title}</h3>
                </div>
                <div className="incident-meta">
                  <span>
                    Service:{' '}
                    <strong>{incident.service?.name || 'Unknown service'}</strong>
                  </span>
                  <span>Assignee: {incident.assigneeName || 'Unassigned'}</span>
                  <span>
                    Opened: {new Date(incident.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="incident-actions">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onSelectIncident(incident)}
                >
                  <Eye size={14} />
                  Triage
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
