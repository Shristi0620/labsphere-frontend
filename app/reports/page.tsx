'use client';

import React from 'react';
import Link from 'next/link';
import { MOCK_RESOURCES } from '@/data/mockResources';

const NOTIFICATIONS = [
  {
    id: 'n-1',
    time: '10 mins ago',
    title: 'Approval Needed',
    message:
      'Aarav Nair requested Embedded Systems & Robotics Bay (2026-12-19, 10:00 - 12:00).',
    type: 'warning',
  },
  {
    id: 'n-2',
    time: '1 hour ago',
    title: 'Low Stock Alert',
    message:
      'STM32 & Sensor Starter Kit is currently at 0 / 20 available units.',
    type: 'danger',
  },
  {
    id: 'n-3',
    time: '3 hours ago',
    title: 'Booking Confirmed',
    message:
      'Digital Storage Oscilloscope (100 MHz) reservation confirmed for Room 204.',
    type: 'success',
  },
];

const WCAG_AUDIT = [
  {
    workflow: 'Catalogue Search & Filtering',
    criteria: '1.3.1 Info & Relationships, 2.1.1 Keyboard, 4.1.3 Status Messages',
    status: 'Pass',
    notes: 'All inputs have explicit labels; result count uses aria-live="polite".',
  },
  {
    workflow: 'Accessibility Record Badges',
    criteria: '1.4.1 Use of Color, 1.4.3 Contrast (Minimum)',
    status: 'Pass',
    notes:
      'Unrecorded fields explicitly say "Unknown" in text (not color-only).',
  },
  {
    workflow: 'Reservation Form & Stock Guard',
    criteria: '3.3.1 Error Identification, 2.4.7 Focus Visible',
    status: 'Pass',
    notes: 'Quantity min/max validation and visible blue focus rings enabled.',
  },
  {
    workflow: 'Manager Approval & Inventory Table',
    criteria: '1.3.1 Data Tables, 2.1.1 Keyboard',
    status: 'Known Limitation',
    notes: 'Table scrolls horizontally on very narrow mobile screens (< 400px).',
  },
];

export default function ReportsPage() {
  const totalUnits = MOCK_RESOURCES.reduce((sum, r) => sum + r.totalQuantity, 0);
  const availableUnits = MOCK_RESOURCES.reduce(
    (sum, r) => sum + r.availableQuantity,
    0
  );
  const inUseUnits = totalUnits - availableUnits;
  const utilizationPct =
    totalUnits > 0 ? Math.round((inUseUnits / totalUnits) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              LabSphere AI — Analytics &amp; Compliance
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              Reports, Notifications &amp; WCAG 2.2 AA Audit
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/manager"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Manager View
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              &larr; Back to Catalogue
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6">
        {/* KPI Cards */}
        <section aria-label="Utilization summary" className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Total Tracked Units
            </p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{totalUnits}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Currently In Use / Issued
            </p>
            <p className="mt-1 text-3xl font-bold text-blue-700">{inUseUnits}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-slate-500">
              Overall Utilization
            </p>
            <p className="mt-1 text-3xl font-bold text-emerald-700">
              {utilizationPct}%
            </p>
          </div>
        </section>

        {/* Per-Resource Utilization Bars */}
        <section
          aria-label="Resource utilization breakdown"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Utilization by Resource
          </h2>
          <div className="mt-4 space-y-4">
            {MOCK_RESOURCES.map((item) => {
              const used = item.totalQuantity - item.availableQuantity;
              const pct =
                item.totalQuantity > 0
                  ? Math.round((used / item.totalQuantity) * 100)
                  : 0;
              return (
                <div key={item.id}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-900">
                      {item.name}
                    </span>
                    <span className="text-slate-600">
                      {used} / {item.totalQuantity} in use ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Notifications Feed */}
        <section
          aria-label="Recent notifications"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">Notifications</h2>
          <ul className="mt-3 divide-y divide-slate-100">
            {NOTIFICATIONS.map((n) => (
              <li key={n.id} className="py-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{n.title}</span>
                  <span className="text-xs text-slate-500">{n.time}</span>
                </div>
                <p className="mt-1 text-slate-600">{n.message}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* WCAG 2.2 AA Audit Documentation */}
        <section
          aria-label="WCAG 2.2 Level AA Accessibility Audit"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">
            WCAG 2.2 Level AA Evaluation
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Test environment: Windows 11 &bull; Google Chrome (Desktop) &bull;
            Keyboard Navigation + axe-core DevTools &bull; Screen reader: NVDA
            (to be logged after final run).
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-600">
                  <th className="py-2 pr-4">Workflow</th>
                  <th className="py-2 pr-4">Criteria</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Notes / Limitations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {WCAG_AUDIT.map((row) => (
                  <tr key={row.workflow}>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {row.workflow}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{row.criteria}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                          row.status === 'Pass'
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-100 text-amber-950'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-700">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}