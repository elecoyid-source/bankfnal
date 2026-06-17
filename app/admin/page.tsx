'use client';

import { useState } from 'react';
import { toast } from 'sonner';

export default function AdminPage() {
  const [scraping, setScraping] = useState(false);
  const [logs, setLogs]         = useState<any[]>([]);

  const triggerScrape = async () => {
    setScraping(true);
    try {
      const secret = prompt('Enter CRON_SECRET:');
      if (!secret) return;
      const res  = await fetch(`/api/cron/scrape?secret=${secret}`);
      const data = await res.json();
      if (data.success) {
        toast.success(`Scrape complete: ${data.scrape?.banks} banks`);
      } else {
        toast.error(data.error || 'Scrape failed');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setScraping(false);
    }
  };

  const triggerAlerts = async () => {
    try {
      const secret = prompt('Enter CRON_SECRET:');
      if (!secret) return;
      const res  = await fetch(`/api/cron/alerts?secret=${secret}`);
      const data = await res.json();
      toast.success(`Alerts: checked ${data.checked}, dispatched ${data.dispatched}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500">EthioBanks.com platform management</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {[
          { label: 'Manual Scrape All', desc: 'Fetch rates from all 19 banks now', action: triggerScrape, loading: scraping, color: 'bg-[#1B6B45]' },
          { label: 'Dispatch Alerts',   desc: 'Check and send triggered alerts',   action: triggerAlerts, loading: false,    color: 'bg-[#0D4F8C]' },
        ].map(btn => (
          <div key={btn.label} className="rounded-xl border border-[#E0DDD6] bg-white p-5">
            <div className="mb-1 text-sm font-bold text-gray-800">{btn.label}</div>
            <div className="mb-4 text-xs text-gray-400">{btn.desc}</div>
            <button
              onClick={btn.action}
              disabled={btn.loading}
              className={`w-full rounded-lg py-2 text-xs font-bold text-white transition ${btn.color} hover:opacity-90 disabled:opacity-50`}
            >
              {btn.loading ? 'Running…' : 'Run Now'}
            </button>
          </div>
        ))}

        <div className="rounded-xl border border-[#E0DDD6] bg-white p-5">
          <div className="mb-1 text-sm font-bold text-gray-800">API Docs</div>
          <div className="mb-4 text-xs text-gray-400">View all available API endpoints</div>
          <a href="/api/v1/rates/latest" target="_blank"
            className="block w-full rounded-lg bg-[#C9880A] py-2 text-center text-xs font-bold text-white hover:opacity-90">
            Open API →
          </a>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <strong>Note:</strong> In production, protect this page with an admin role check. Cron jobs run automatically via Vercel Cron — every 3 hours for scraping, every 30 minutes for alert dispatch during business hours (EAT).
      </div>

      {/* Cron schedule reference */}
      <div className="mt-6">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500">Cron Schedule</h2>
        <div className="overflow-hidden rounded-xl border border-[#E0DDD6] bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E0DDD6] text-[11px] uppercase tracking-wide text-gray-400">
                <th className="px-4 py-3 text-left">Job</th>
                <th className="px-4 py-3 text-left">Schedule</th>
                <th className="px-4 py-3 text-left">EAT Time</th>
              </tr>
            </thead>
            <tbody>
              {[
                { job: 'Scrape all banks', cron: '0 */3 * * *',         eat: 'Every 3 hours' },
                { job: 'Dispatch alerts',  cron: '*/30 5-15 * * 1-5',   eat: 'Every 30min, 8AM–6PM Mon–Fri' },
              ].map(row => (
                <tr key={row.job} className="border-b border-gray-50 last:border-0">
                  <td className="px-4 py-3 font-medium">{row.job}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{row.cron}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{row.eat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
