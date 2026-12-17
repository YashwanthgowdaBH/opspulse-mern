import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { incidentsApi, servicesApi } from './api/client.js';
import { AuthPage } from './components/AuthPage.jsx';
import { IncidentDetailModal } from './components/IncidentDetailModal.jsx';
import { IncidentFormModal } from './components/IncidentFormModal.jsx';
import { IncidentList } from './components/IncidentList.jsx';
import { Navbar } from './components/Navbar.jsx';
import { ServiceFormModal } from './components/ServiceFormModal.jsx';
import { ServiceStatusGrid } from './components/ServiceStatusGrid.jsx';
import { StatsCards } from './components/StatsCards.jsx';
import { Toast } from './components/Toast.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';

function Dashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    q: '',
    status: '',
    severity: '',
    serviceId: '',
  });

  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadWorkspaceData = useCallback(async () => {
    setLoading(true);
    try {
      const [svcRes, incRes, statsRes] = await Promise.all([
        servicesApi.list(),
        incidentsApi.list(filters),
        incidentsApi.stats(),
      ]);
      setServices(svcRes.services);
      setIncidents(incRes.incidents);
      setStats(statsRes.stats);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, notify]);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSaveService(payload, serviceId) {
    if (serviceId) {
      await servicesApi.update(serviceId, payload);
      notify('Service updated');
    } else {
      await servicesApi.create(payload);
      notify('Service registered');
    }
    await loadWorkspaceData();
  }

  async function handleQuickServiceStatus(serviceId, status) {
    try {
      await servicesApi.update(serviceId, { status });
      notify(`Service marked ${status}`);
      await loadWorkspaceData();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDeleteService(service) {
    try {
      await servicesApi.remove(service.id);
      notify(`Deleted ${service.name}`);
      await loadWorkspaceData();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleCreateIncident(payload) {
    await incidentsApi.create(payload);
    notify('Incident opened');
    await loadWorkspaceData();
  }

  async function handleUpdateIncident(incidentId, payload) {
    const res = await incidentsApi.update(incidentId, payload);
    setSelectedIncident(res.incident);
    notify('Incident triage updated');
    await loadWorkspaceData();
  }

  async function handleAddTimelineNote(incidentId, message) {
    const res = await incidentsApi.addNote(incidentId, message);
    setSelectedIncident(res.incident);
    notify('Timeline note added');
    await loadWorkspaceData();
  }

  async function handleDeleteIncident(incidentId) {
    await incidentsApi.remove(incidentId);
    notify('Incident deleted');
    await loadWorkspaceData();
  }

  return (
    <div className="app-shell">
      <Navbar
        user={user}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={logout}
      />

      <main className="container">
        <div className="page-header">
          <div>
            <h1>Cloud Reliability &amp; Incident Console</h1>
            <p>
              Monitor service health, triage active production incidents, and track MTTR.
            </p>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="btn"
              onClick={loadWorkspaceData}
              disabled={loading}
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>
        </div>

        <StatsCards stats={stats} />

        {(activeTab === 'overview' || activeTab === 'services') && (
          <ServiceStatusGrid
            services={services}
            onAddService={() => {
              setEditingService(null);
              setShowServiceModal(true);
            }}
            onEditService={(svc) => {
              setEditingService(svc);
              setShowServiceModal(true);
            }}
            onQuickStatusChange={handleQuickServiceStatus}
            onDeleteService={handleDeleteService}
          />
        )}

        {(activeTab === 'overview' || activeTab === 'incidents') && (
          <IncidentList
            incidents={incidents}
            services={services}
            filters={filters}
            onFilterChange={handleFilterChange}
            onCreateIncident={() => setShowIncidentModal(true)}
            onSelectIncident={setSelectedIncident}
          />
        )}
      </main>

      {showServiceModal && (
        <ServiceFormModal
          initialService={editingService}
          onClose={() => {
            setShowServiceModal(false);
            setEditingService(null);
          }}
          onSave={handleSaveService}
        />
      )}

      {showIncidentModal && (
        <IncidentFormModal
          services={services}
          onClose={() => setShowIncidentModal(false)}
          onCreate={handleCreateIncident}
        />
      )}

      {selectedIncident && (
        <IncidentDetailModal
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onUpdate={handleUpdateIncident}
          onAddNote={handleAddTimelineNote}
          onDelete={handleDeleteIncident}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

function AppGate() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-wrapper">
        <p style={{ color: 'var(--text-muted)' }}>Loading OpsPulse session...</p>
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppGate />
    </AuthProvider>
  );
}
