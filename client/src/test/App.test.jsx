import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';

describe('OpsPulse Frontend Workflows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders sign-in screen and populates demo credentials on click', () => {
    render(<App />);

    expect(screen.getByText('Engineer Sign In')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Fill Demo Seed Credentials/i }));

    expect(screen.getByLabelText(/Work Email/i)).toHaveValue('engineer@opspulse.dev');
    expect(screen.getByLabelText(/Password/i)).toHaveValue('OpsPulse123!');

    fireEvent.click(screen.getByRole('button', { name: /Create an account/i }));
    expect(screen.getByText('Create Engineer Account')).toBeInTheDocument();
  });

  it('authenticates user and renders KPI stats, services, and incidents', async () => {
    const mockFetch = vi.fn(async (url, options = {}) => {
      if (url.endsWith('/auth/login') && options.method === 'POST') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              token: 'fake-jwt',
              user: { id: 'u1', name: 'Yashwanth Gowda', email: 'engineer@opspulse.dev', role: 'lead' },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/services')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              services: [
                {
                  id: 's1',
                  name: 'API Gateway',
                  environment: 'production',
                  status: 'operational',
                  ownerTeam: 'Platform Core',
                  uptimePercent: 99.98,
                  description: 'Primary ingress proxy.',
                },
              ],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.includes('/incidents/stats')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              stats: {
                totalServices: 1,
                operationalServices: 1,
                degradedOrOutageServices: 0,
                totalIncidents: 1,
                activeIncidents: 1,
                criticalActiveIncidents: 1,
                resolvedCount: 0,
                avgResolutionMinutes: 0,
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.includes('/incidents')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              incidents: [
                {
                  id: 'i1',
                  title: 'Latency spike on edge proxy',
                  description: 'Edge proxy p95 exceeded 1500ms.',
                  severity: 'SEV1',
                  status: 'open',
                  assigneeName: 'Yashwanth Gowda',
                  createdAt: new Date().toISOString(),
                  service: { id: 's1', name: 'API Gateway', environment: 'production' },
                  timeline: [],
                },
              ],
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response('{}', { status: 404 });
    });

    vi.stubGlobal('fetch', mockFetch);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Fill Demo Seed Credentials/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(screen.getByText(/Cloud Reliability & Incident Console/i)).toBeInTheDocument();
    });

    expect(screen.getByRole('heading', { name: 'API Gateway' })).toBeInTheDocument();
    expect(screen.getByText('Latency spike on edge proxy')).toBeInTheDocument();
    expect(screen.getByText('1/1')).toBeInTheDocument();
  });
});
