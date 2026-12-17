'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MOCK_RESOURCES } from '@/data/mockResources';
import { AccessibilityStatus, BookingItem, LabResource } from '@/types/lab';

function formatAccessLabel(status: AccessibilityStatus): string {
  if (status === 'yes') return 'Available';
  if (status === 'no') return 'Not Available';
  return 'Unknown';
}

function accessBadgeStyle(status: AccessibilityStatus): string {
  if (status === 'yes') {
    return 'bg-emerald-100 text-emerald-900 border-emerald-300';
  }
  if (status === 'no') {
    return 'bg-rose-100 text-rose-900 border-rose-300';
  }
  return 'bg-amber-100 text-amber-950 border-amber-300';
}
function downloadBookingIcs(booking: BookingItem) {
  const cleanDate = booking.date.replaceAll('-', '');
  const [startRaw, endRaw] = booking.timeSlot.split('-').map((s) => s.trim());
  const startHHMM = `${(startRaw || '09:00').replace(':', '')}00`;
  const endHHMM = `${(endRaw || '10:00').replace(':', '')}00`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LabSphere AI//Lab Reservation//EN',
    'BEGIN:VEVENT',
    `UID:${booking.id}@labsphere.local`,
    `DTSTART:${cleanDate}T${startHHMM}`,
    `DTEND:${cleanDate}T${endHHMM}`,
    `SUMMARY:${booking.resourceName} (${booking.quantity})`,
    `LOCATION:${booking.labLocation}`,
    `DESCRIPTION:Status: ${booking.status}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${booking.id}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLab, setSelectedLab] = useState('All');
  const [stepFreeOnly, setStepFreeOnly] = useState(false);
  const [adjustableOnly, setAdjustableOnly] = useState(false);

  const [resources, setResources] = useState<LabResource[]>(MOCK_RESOURCES);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [activeResource, setActiveResource] = useState<LabResource | null>(null);
  const [bookingDate, setBookingDate] = useState('2026-12-18');
  const [timeSlot, setTimeSlot] = useState('10:00 - 12:00');
  const [quantity, setQuantity] = useState(1);
  const [statusMessage, setStatusMessage] = useState('');

  const labOptions = useMemo(() => {
    const labs = Array.from(new Set(resources.map((r) => r.labLocation)));
    return ['All', ...labs];
  }, [resources]);

  const filteredResources = useMemo(() => {
    return resources.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.specifications.toLowerCase().includes(q) ||
        item.labLocation.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      const matchesLab = selectedLab === 'All' || item.labLocation === selectedLab;

      const matchesStepFree =
        !stepFreeOnly || item.accessibility.stepFreeEntry === 'yes';

      const matchesAdjustable =
        !adjustableOnly || item.accessibility.adjustableWorkstations === 'yes';

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLab &&
        matchesStepFree &&
        matchesAdjustable
      );
    });
  }, [
    resources,
    searchQuery,
    selectedCategory,
    selectedLab,
    stepFreeOnly,
    adjustableOnly,
  ]);

  function openBookingModal(item: LabResource) {
    setActiveResource(item);
    setQuantity(1);
    setStatusMessage('');
  }

  function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!activeResource) return;

    if (quantity < 1 || quantity > activeResource.availableQuantity) {
      setStatusMessage(
        `Please choose between 1 and ${activeResource.availableQuantity} unit(s).`
      );
      return;
    }

    const nextStatus: BookingItem['status'] = activeResource.requiresApproval
      ? 'Pending Approval'
      : 'Confirmed';

    const newBooking: BookingItem = {
      id: `bk-${Date.now()}`,
      resourceId: activeResource.id,
      resourceName: activeResource.name,
      labLocation: activeResource.labLocation,
      date: bookingDate,
      timeSlot,
      quantity,
      status: nextStatus,
    };

    setBookings((prev) => [newBooking, ...prev]);
    setResources((prev) =>
      prev.map((r) =>
        r.id === activeResource.id
          ? { ...r, availableQuantity: r.availableQuantity - quantity }
          : r
      )
    );

    setStatusMessage(
      nextStatus === 'Confirmed'
        ? `Booked ${quantity} x ${activeResource.name}.`
        : `Request submitted for ${quantity} x ${activeResource.name} (awaiting manager approval).`
    );
    setActiveResource(null);
  }

  function handleCancelBooking(booking: BookingItem) {
    setBookings((prev) => prev.filter((b) => b.id !== booking.id));
    setResources((prev) =>
      prev.map((r) =>
        r.id === booking.resourceId
          ? {
              ...r,
              availableQuantity: Math.min(
                r.totalQuantity,
                r.availableQuantity + booking.quantity
              ),
            }
          : r
      )
    );
    setStatusMessage(`Cancelled booking for ${booking.resourceName}.`);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#main-catalogue"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to catalogue
      </a>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              SDG 4.a Inclusive Lab Access
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              LabSphere AI — Resource &amp; Inventory Catalogue
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="whitespace-nowrap rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-medium">
              Active Bookings: <span>{bookings.length}</span>
            </div>
            <Link
              href="/manager"
              className="whitespace-nowrap rounded-lg border border-blue-700 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Manager View
            </Link>
            <Link
              href="/reports"
              className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Reports &amp; Audit
            </Link>
          </div>
        </div>
      </header>

      <main id="main-catalogue" className="mx-auto max-w-6xl space-y-8 px-4 py-6">
        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-950"
          >
            {statusMessage}
          </div>
        )}

        {/* Search & Filter Controls */}
        <section
          aria-label="Search and filter laboratory resources"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="search-input"
                className="block text-sm font-semibold text-slate-800"
              >
                Search equipment, rooms, or specs
              </label>
              <input
                id="search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Oscilloscope, STM32, PLA..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="category-select"
                className="block text-sm font-semibold text-slate-800"
              >
                Category
              </label>
              <select
                id="category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Categories</option>
                <option value="Room">Room</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Equipment">Equipment</option>
                <option value="Reusable Component">Reusable Component</option>
                <option value="Consumable">Consumable</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="lab-select"
                className="block text-sm font-semibold text-slate-800"
              >
                Laboratory / Facility
              </label>
              <select
                id="lab-select"
                value={selectedLab}
                onChange={(e) => setSelectedLab(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {labOptions.map((lab) => (
                  <option key={lab} value={lab}>
                    {lab === 'All' ? 'All Laboratories' : lab}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={stepFreeOnly}
                onChange={(e) => setStepFreeOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
              />
              Step-free entry available
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={adjustableOnly}
                onChange={(e) => setAdjustableOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
              />
              Adjustable workstations available
            </label>

            <p className="ml-auto text-sm text-slate-600" aria-live="polite">
              Showing <strong>{filteredResources.length}</strong> of{' '}
              <strong>{resources.length}</strong> resources
            </p>
          </div>
        </section>

        {/* Resource Cards */}
        <section aria-label="Available resources" className="grid gap-4 md:grid-cols-2">
          {filteredResources.map((item) => {
            const isOutOfStock = item.availableQuantity <= 0;

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {item.category}
                    </span>
                    <span
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                        isOutOfStock
                          ? 'bg-rose-100 text-rose-900'
                          : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      {item.availableQuantity} / {item.totalQuantity} available
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-slate-900">
                    {item.name}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-slate-600">
                    {item.labLocation}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">
                    {item.specifications}
                  </p>

                  {/* Accessibility Records */}
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <span
                      className={`rounded border px-2 py-1 font-medium ${accessBadgeStyle(
                        item.accessibility.stepFreeEntry
                      )}`}
                    >
                      Step-free entry:{' '}
                      {formatAccessLabel(item.accessibility.stepFreeEntry)}
                    </span>
                    <span
                      className={`rounded border px-2 py-1 font-medium ${accessBadgeStyle(
                        item.accessibility.adjustableWorkstations
                      )}`}
                    >
                      Adjustable stations:{' '}
                      {formatAccessLabel(
                        item.accessibility.adjustableWorkstations
                      )}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs text-slate-500">
                    {item.requiresApproval
                      ? 'Manager approval required'
                      : 'Instant reservation'}
                  </span>
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => openBookingModal(item)}
                    className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                  >
                    {isOutOfStock ? 'Unavailable' : 'Reserve'}
                  </button>
                </div>
              </article>
            );
          })}

          {filteredResources.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="font-semibold text-slate-800">
                No matching resources found.
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Try clearing your search text or unchecking accessibility filters.
              </p>
            </div>
          )}
        </section>

        {/* Booking Form Panel when a resource is selected */}
        {activeResource && (
          <section
            aria-label="Reserve selected resource"
            className="rounded-xl border-2 border-blue-600 bg-white p-5 shadow-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Reserve: {activeResource.name}
              </h2>
              <button
                type="button"
                onClick={() => setActiveResource(null)}
                className="rounded border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="booking-date"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-slot"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Time Slot
                </label>
                <select
                  id="booking-slot"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="09:00 - 11:00">09:00 - 11:00</option>
                  <option value="10:00 - 12:00">10:00 - 12:00</option>
                  <option value="14:00 - 16:00">14:00 - 16:00</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-qty"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Quantity (Max {activeResource.availableQuantity})
                </label>
                <input
                  id="booking-qty"
                  type="number"
                  min={1}
                  max={activeResource.availableQuantity}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  required
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Confirm Reservation
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Current Session Bookings */}
        <section
          aria-label="Your reservations"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">My Reservations</h2>
          {bookings.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">
              No reservations yet. Click <strong>Reserve</strong> on any available
              resource above to test a booking.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {bookings.map((b) => (
                <li
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {b.resourceName} &times; {b.quantity}
                    </p>
                    <p className="text-slate-600">
                      {b.labLocation} &bull; {b.date} ({b.timeSlot}) &bull;{' '}
                      <span className="font-medium text-slate-800">
                        {b.status}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadBookingIcs(b)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      Download .ics
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b)}
                      className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      Cancel
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}