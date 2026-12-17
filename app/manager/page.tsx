'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MOCK_RESOURCES } from '@/data/mockResources';
import { ApprovalRequest, BookingPolicy, LabResource } from '@/types/lab';

const INITIAL_APPROVALS: ApprovalRequest[] = [
  {
    id: 'apr-1',
    studentName: 'Aarav Nair (CS24B104)',
    resourceId: 'res-102',
    resourceName: 'Embedded Systems & Robotics Bay',
    date: '2026-12-19',
    timeSlot: '10:00 - 12:00',
    quantity: 1,
    status: 'Pending',
  },
  {
    id: 'apr-2',
    studentName: 'Meera Krishnan (PH23M012)',
    resourceId: 'res-104',
    resourceName: 'Precision Optical & Photonics Room',
    date: '2026-12-20',
    timeSlot: '14:00 - 16:00',
    quantity: 1,
    status: 'Pending',
  },
];

export default function ManagerPage() {
  const [inventory, setInventory] = useState<LabResource[]>(MOCK_RESOURCES);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(INITIAL_APPROVALS);
  const [policy, setPolicy] = useState<BookingPolicy>({
    openingHours: '08:00 - 20:00 (Mon - Sat)',
    maxBookingHoursPerDay: 4,
    maxActiveBookingsPerStudent: 3,
    maintenanceWindow: 'Sundays 06:00 - 12:00',
  });
  const [bannerMsg, setBannerMsg] = useState('');

  function handleDecision(id: string, decision: 'Approved' | 'Rejected') {
    setApprovals((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status: decision } : req))
    );
    setBannerMsg(`Request ${id} marked as ${decision}.`);
  }

  // Prevents available stock from going below 0 or above totalQuantity
  function adjustAvailableStock(resourceId: string, delta: number) {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== resourceId) return item;
        const nextQty = item.availableQuantity + delta;
        if (nextQty < 0) {
          setBannerMsg(
            `Cannot reduce stock below 0 for "${item.name}".`
          );
          return item;
        }
        if (nextQty > item.totalQuantity) {
          setBannerMsg(
            `Available stock cannot exceed total quantity (${item.totalQuantity}) for "${item.name}".`
          );
          return item;
        }
        setBannerMsg(
          `Updated ${item.name} available stock to ${nextQty} / ${item.totalQuantity}.`
        );
        return { ...item, availableQuantity: nextQty };
      })
    );
  }

  function handleSavePolicy(e: React.FormEvent) {
    e.preventDefault();
    setBannerMsg('Booking policy settings saved for this session.');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              LabSphere AI — Resource Manager
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              Approvals, Inventory &amp; Booking Policies
            </h1>
          </div>

          <Link
            href="/"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            &larr; Back to Catalogue
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6">
        {bannerMsg && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-950"
          >
            {bannerMsg}
          </div>
        )}

        {/* Approval Queue */}
        <section
          aria-label="Booking approval requests"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Approval Requests
          </h2>
          <div className="mt-4 divide-y divide-slate-100">
            {approvals.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {req.resourceName} &times; {req.quantity}
                  </p>
                  <p className="text-slate-600">
                    {req.studentName} &bull; {req.date} ({req.timeSlot})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800">
                    {req.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDecision(req.id, 'Approved')}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision(req.id, 'Rejected')}
                    className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Inventory Checkout / Return / Issuance */}
        <section
          aria-label="Inventory stock control"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Inventory Checkout &amp; Stock Control
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Stock is guarded so available units never drop below 0.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-600">
                  <th className="py-2 pr-4">Resource</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Available</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventory.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {item.name}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{item.category}</td>
                    <td className="py-3 pr-4 font-semibold">
                      {item.availableQuantity} / {item.totalQuantity}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={item.availableQuantity <= 0}
                          onClick={() => adjustAvailableStock(item.id, -1)}
                          className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Issue / Check Out (-1)
                        </button>
                        <button
                          type="button"
                          disabled={item.availableQuantity >= item.totalQuantity}
                          onClick={() => adjustAvailableStock(item.id, 1)}
                          className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Return (+1)
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Booking Policy Configuration */}
        <section
          aria-label="Booking policies"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">Booking Policies</h2>
          <form
            onSubmit={handleSavePolicy}
            className="mt-4 grid gap-4 sm:grid-cols-2"
          >
            <div>
              <label
                htmlFor="opening-hours"
                className="block text-sm font-semibold text-slate-800"
              >
                Opening Hours
              </label>
              <input
                id="opening-hours"
                type="text"
                value={policy.openingHours}
                onChange={(e) =>
                  setPolicy({ ...policy, openingHours: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="maintenance-window"
                className="block text-sm font-semibold text-slate-800"
              >
                Maintenance Window
              </label>
              <input
                id="maintenance-window"
                type="text"
                value={policy.maintenanceWindow}
                onChange={(e) =>
                  setPolicy({ ...policy, maintenanceWindow: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="max-hours"
                className="block text-sm font-semibold text-slate-800"
              >
                Max Booking Hours / Day
              </label>
              <input
                id="max-hours"
                type="number"
                min={1}
                max={24}
                value={policy.maxBookingHoursPerDay}
                onChange={(e) =>
                  setPolicy({
                    ...policy,
                    maxBookingHoursPerDay: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="max-active"
                className="block text-sm font-semibold text-slate-800"
              >
                Max Active Bookings / Student
              </label>
              <input
                id="max-active"
                type="number"
                min={1}
                max={20}
                value={policy.maxActiveBookingsPerStudent}
                onChange={(e) =>
                  setPolicy({
                    ...policy,
                    maxActiveBookingsPerStudent: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Save Policy
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}