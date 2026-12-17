import { Pencil, Plus, Trash2 } from 'lucide-react';
import { StatusBadge } from './StatusBadge.jsx';

const SERVICE_STATUSES = ['operational', 'degraded', 'outage', 'maintenance'];

export function ServiceStatusGrid({
  services,
  onAddService,
  onEditService,
  onQuickStatusChange,
  onDeleteService,
}) {
  return (
    <section className="section-block">
      <div className="section-header">
        <h2>Monitored Services</h2>
        <button type="button" className="btn btn-sm" onClick={onAddService}>
          <Plus size={15} />
          Add Service
        </button>
      </div>

      {services.length === 0 ? (
        <div className="empty-state">
          No monitored services yet. Add your first microservice or infrastructure node.
        </div>
      ) : (
        <div className="services-grid">
          {services.map((service) => (
            <article key={service.id} className="service-card">
              <div className="service-card-top">
                <div>
                  <h3 className="service-title">{service.name}</h3>
                  <div className="service-meta">
                    <span>{service.environment}</span>
                    <span>•</span>
                    <span>{service.ownerTeam}</span>
                    <span>•</span>
                    <span>{Number(service.uptimePercent ?? 99.95).toFixed(2)}% uptime</span>
                  </div>
                </div>
                <StatusBadge value={service.status} />
              </div>

              <p className="service-desc">
                {service.description || 'No service description configured.'}
              </p>

              <div className="service-footer">
                <select
                  aria-label={`Change status for ${service.name}`}
                  className="inline-select"
                  value={service.status}
                  onChange={(e) => onQuickStatusChange(service.id, e.target.value)}
                >
                  {SERVICE_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <div className="header-actions">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onEditService(service)}
                    aria-label={`Edit ${service.name}`}
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => onDeleteService(service)}
                    aria-label={`Delete ${service.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
