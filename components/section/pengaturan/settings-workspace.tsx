"use client";

import { useState } from "react";
import { Scale } from "lucide-react";
import type { MasterDataBundle } from "@/lib/master-data-mock";
import { CategoryManagerSection } from "./category-manager-section";
import { ItemsSection } from "./items-section";
import { MembersSection } from "./members-section";
import { TripInfoSection } from "./trip-info-section";

interface SettingsWorkspaceProps {
  initialData: MasterDataBundle;
}

type SettingsTab = "all" | "trip" | "members" | "items" | "units" | "categories";

const TABS: readonly { id: SettingsTab; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "trip", label: "Info Liburan" },
  { id: "members", label: "Anggota" },
  { id: "items", label: "Barang" },
  { id: "units", label: "Satuan" },
  { id: "categories", label: "Kategori" },
] as const;

function createTempId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function SettingsWorkspace({ initialData }: SettingsWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("all");
  const [data, setData] = useState<MasterDataBundle>(initialData);

  const showSection = (tab: Exclude<SettingsTab, "all">) =>
    activeTab === "all" || activeTab === tab;

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Pengaturan & Data Master
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Kelola informasi liburan, anggota kelas, barang games, satuan, dan
            kategori keuangan.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter bagian pengaturan"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="space-y-4">
        {showSection("trip") && (
          <TripInfoSection
            trip={data.trip}
            onSave={(nextTrip) =>
              setData((prev) => ({ ...prev, trip: nextTrip }))
            }
          />
        )}

        {showSection("members") && (
          <MembersSection
            members={data.members}
            onAdd={(name) =>
              setData((prev) => ({
                ...prev,
                members: [
                  ...prev.members,
                  { id: createTempId("m"), name, atMeetingPoint: false },
                ],
              }))
            }
            onUpdate={(id, name) =>
              setData((prev) => ({
                ...prev,
                members: prev.members.map((m) =>
                  m.id === id ? { ...m, name } : m
                ),
              }))
            }
            onToggleMeetingPoint={(id) =>
              setData((prev) => ({
                ...prev,
                members: prev.members.map((m) =>
                  m.id === id ? { ...m, atMeetingPoint: !m.atMeetingPoint } : m
                ),
              }))
            }
            onDelete={(id) =>
              setData((prev) => ({
                ...prev,
                members: prev.members.filter((m) => m.id !== id),
              }))
            }
          />
        )}

        {showSection("items") && (
          <ItemsSection
            items={data.items}
            units={data.units}
            onAdd={(name, unit) =>
              setData((prev) => ({
                ...prev,
                items: [...prev.items, { id: createTempId("i"), name, unit }],
              }))
            }
            onUpdate={(id, name, unit) =>
              setData((prev) => ({
                ...prev,
                items: prev.items.map((item) =>
                  item.id === id ? { ...item, name, unit } : item
                ),
              }))
            }
            onDelete={(id) =>
              setData((prev) => ({
                ...prev,
                items: prev.items.filter((item) => item.id !== id),
              }))
            }
          />
        )}

        {showSection("units") && (
          <CategoryManagerSection
            title="Satuan"
            description="Pilihan satuan untuk Konsumsi (makanan & minuman) dan Barang Games."
            placeholder="Tambah satuan (mis. ikat, kotak, galon)"
            icon={Scale}
            categories={data.units}
            onAdd={(name) =>
              setData((prev) => ({
                ...prev,
                units: [...prev.units, { id: createTempId("u"), name }],
              }))
            }
            onUpdate={(id, name) =>
              setData((prev) => ({
                ...prev,
                units: prev.units.map((u) =>
                  u.id === id ? { ...u, name } : u
                ),
              }))
            }
            onDelete={(id) =>
              setData((prev) => ({
                ...prev,
                units: prev.units.filter((u) => u.id !== id),
              }))
            }
          />
        )}

        {showSection("categories") && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CategoryManagerSection
              title="Kategori Sumber Dana"
              description="Pilihan sumber uang pada tab Pemasukan."
              placeholder="Tambah sumber (mis. Donatur)"
              categories={data.fundCategories}
              onAdd={(name) =>
                setData((prev) => ({
                  ...prev,
                  fundCategories: [
                    ...prev.fundCategories,
                    { id: createTempId("fc"), name },
                  ],
                }))
              }
              onUpdate={(id, name) =>
                setData((prev) => ({
                  ...prev,
                  fundCategories: prev.fundCategories.map((c) =>
                    c.id === id ? { ...c, name } : c
                  ),
                }))
              }
              onDelete={(id) =>
                setData((prev) => ({
                  ...prev,
                  fundCategories: prev.fundCategories.filter(
                    (c) => c.id !== id
                  ),
                }))
              }
            />

            <CategoryManagerSection
              title="Kategori Pengeluaran"
              description="Pilihan kategori pada tab Pengeluaran."
              placeholder="Tambah kategori (mis. Dokumentasi)"
              categories={data.expenseCategories}
              onAdd={(name) =>
                setData((prev) => ({
                  ...prev,
                  expenseCategories: [
                    ...prev.expenseCategories,
                    { id: createTempId("ec"), name },
                  ],
                }))
              }
              onUpdate={(id, name) =>
                setData((prev) => ({
                  ...prev,
                  expenseCategories: prev.expenseCategories.map((c) =>
                    c.id === id ? { ...c, name } : c
                  ),
                }))
              }
              onDelete={(id) =>
                setData((prev) => ({
                  ...prev,
                  expenseCategories: prev.expenseCategories.filter(
                    (c) => c.id !== id
                  ),
                }))
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
