'use client';

import { useState } from 'react';
import { useAlerts } from '@/hooks/useRates';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Bell, Trash2, Plus } from 'lucide-react';
import { Button, InfoStrip } from '@/components/ui/index';
import { toast } from 'sonner';
import { CURRENCIES } from '@/lib/utils';

const BANKS_SHORT = ['CBE','AWB','DSH','BOA','WGB','UNB','NIB','LIB','CBO','OIB'];

export default function AlertsPage() {
  const { data: alerts, isLoading } = useAlerts();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    bankId: '', currencyCode: 'USD', targetRate: '', direction: 'above', channel: 'email',
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteAlert(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['alerts'] }); toast.success('Alert deleted'); },
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.createAlert(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['alerts'] });
      toast.success('Alert created!');
      setShowForm(false);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ ...form, targetRate: parseFloat(form.targetRate) });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Rate Alerts</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Get notified when a bank's rate crosses your target
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} size="sm">
          <Plus size={14} /> New Alert
        </Button>
      </div>

      <InfoStrip>
        Alerts are sent via email (Free), SMS (Pro add-on), or Telegram (Pro). You need a Pro account for SMS alerts.
      </InfoStrip>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-xl border border-[#1B6B45] bg-white p-5">
          <h3 className="mb-4 text-sm font-bold text-gray-800">Create New Alert</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Bank</label>
              <select value={form.bankId} onChange={e => setForm({...form, bankId: e.target.value})}
                className="w-full rounded-lg border border-[#E0DDD6] px-3 py-2 text-sm outline-none focus:border-[#1B6B45]" required>
                <option value="">Select bank</option>
                {BANKS_SHORT.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Currency</label>
              <select value={form.currencyCode} onChange={e => setForm({...form, currencyCode: e.target.value})}
                className="w-full rounded-lg border border-[#E0DDD6] px-3 py-2 text-sm outline-none focus:border-[#1B6B45]">
                {CURRENCIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Target Rate (ETB)</label>
              <input type="number" step="0.01" value={form.targetRate}
                onChange={e => setForm({...form, targetRate: e.target.value})}
                placeholder="e.g. 122.50"
                className="w-full rounded-lg border border-[#E0DDD6] px-3 py-2 text-sm outline-none focus:border-[#1B6B45]" required />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Trigger When</label>
              <select value={form.direction} onChange={e => setForm({...form, direction: e.target.value})}
                className="w-full rounded-lg border border-[#E0DDD6] px-3 py-2 text-sm outline-none focus:border-[#1B6B45]">
                <option value="above">Rate goes ABOVE target</option>
                <option value="below">Rate goes BELOW target</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Notify Via</label>
              <select value={form.channel} onChange={e => setForm({...form, channel: e.target.value})}
                className="w-full rounded-lg border border-[#E0DDD6] px-3 py-2 text-sm outline-none focus:border-[#1B6B45]">
                <option value="email">Email (Free)</option>
                <option value="telegram">Telegram (Pro)</option>
                <option value="sms">SMS (Pro add-on)</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button type="submit" loading={createMutation.isPending}>Create Alert</Button>
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="py-8 text-center text-sm text-gray-400">Loading alerts…</div>
      ) : alerts?.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <Bell size={40} className="mb-3 text-gray-200" />
          <div className="mb-1 text-sm font-semibold text-gray-600">No alerts yet</div>
          <div className="text-xs text-gray-400">Create your first rate alert to get notified when rates change</div>
        </div>
      ) : (
        <div className="space-y-2">
          {alerts?.map((a: any) => (
            <div key={a.id} className="flex items-center justify-between rounded-xl border border-[#E0DDD6] bg-white px-4 py-3">
              <div>
                <div className="text-sm font-semibold text-gray-800">
                  {a.bankId} · {a.currencyCode}
                </div>
                <div className="text-xs text-gray-400">
                  Notify when rate goes <strong>{a.direction}</strong> ETB {a.targetRate} via {a.channel}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  a.isTriggered ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>{a.isTriggered ? 'TRIGGERED' : 'ACTIVE'}</span>
                <button onClick={() => deleteMutation.mutate(a.id)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
