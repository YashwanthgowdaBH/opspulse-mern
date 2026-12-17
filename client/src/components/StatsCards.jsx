import { AlertTriangle, CheckCircle2, Clock, Server } from 'lucide-react';

export function StatsCards({ stats }) {
  const safeStats = stats || {
    totalServices: 0,
    operationalServices: 0,
    degradedOrOutageServices: 0,
    activeIncidents: 0,
    criticalActiveIncidents: 0,
    resolvedCount: 0,
    avgResolutionMinutes: 0,
  };

  const cards = [
    {
      label: 'Operational Services',
      value: `${safeStats.operationalServices}/${safeStats.totalServices}`,
      sub:
        safeStats.degradedOrOutageServices > 0
          ? `${safeStats.degradedOrOutageServices} service(s) impacted`
          : 'All monitored services healthy',
      icon: <Server size={18} color="#38bdf8" />,
    },
    {
      label: 'Active Incidents',
      value: safeStats.activeIncidents,
      sub: `${safeStats.criticalActiveIncidents} critical (SEV1 / SEV2)`,
      icon: <AlertTriangle size={18} color="#f59e0b" />,
    },
    {
      label: 'Resolved Incidents',
      value: safeStats.resolvedCount,
      sub: 'Closed with post-incident tracking',
      icon: <CheckCircle2 size={18} color="#10b981" />,
    },
    {
      label: 'Average MTTR',
      value: `${safeStats.avgResolutionMinutes}m`,
      sub: 'Mean time to resolution',
      icon: <Clock size={18} color="#818cf8" />,
    },
  ];

  return (
    <section className="stats-grid" aria-label="Operational metrics">
      {cards.map((card) => (
        <article key={card.label} className="stat-card">
          <div className="stat-card-top">
            <span>{card.label}</span>
            {card.icon}
          </div>
          <div className="stat-value">{card.value}</div>
          <div className="stat-sub">{card.sub}</div>
        </article>
      ))}
    </section>
  );
}
