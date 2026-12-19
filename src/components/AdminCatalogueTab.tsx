import { ArrowDown, ArrowUp, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type {
  BookingPackageItem,
  FilterTag,
  IntentGroup,
  ServiceCategoryItem,
  ServiceItem,
} from '../types';

interface AdminCatalogueTabProps {
  token: string;
  categories: ServiceCategoryItem[];
  services: ServiceItem[];
  packages: BookingPackageItem[];
  onRefresh: () => Promise<void>;
  notify: (type: 'ok' | 'err', text: string) => void;
}

type CatalogueSection = 'services' | 'categories' | 'packages';

export function AdminCatalogueTab({
  token,
  categories,
  services,
  packages,
  onRefresh,
  notify,
}: AdminCatalogueTabProps) {
  const [section, setSection] = useState<CatalogueSection>('services');

  // Services filter & edit state
  const [catFilter, setCatFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [editDurationsStr, setEditDurationsStr] = useState('');
  const [photoUploadingId, setPhotoUploadingId] = useState<number | null>(null);

  // New Service form
  const [showAddService, setShowAddService] = useState(false);
  const [newSvcCategoryId, setNewSvcCategoryId] = useState<number>(categories[0]?.id || 1);
  const [newSvcSubcat, setNewSvcSubcat] = useState('');
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcShort, setNewSvcShort] = useState('');
  const [newSvcIntent, setNewSvcIntent] = useState<IntentGroup>('general');
  const [newSvcTag, setNewSvcTag] = useState<FilterTag>('General');

  // Category state
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatNote, setNewCatNote] = useState('');
  const [newCatType, setNewCatType] = useState<'spell' | 'tarot'>('spell');
  const [editingCat, setEditingCat] = useState<ServiceCategoryItem | null>(null);

  // Package state
  const [newPkgType, setNewPkgType] = useState<'spell' | 'tarot'>('spell');
  const [newPkgCatSlug, setNewPkgCatSlug] = useState<string>('');
  const [newPkgName, setNewPkgName] = useState('');
  const [newPkgPrice, setNewPkgPrice] = useState('');
  const [newPkgDuration, setNewPkgDuration] = useState('');
  const [newPkgDesc, setNewPkgDesc] = useState('');

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      if (catFilter !== 'all' && s.category_slug !== catFilter) return false;
      if (q && !`${s.name} ${s.subcategory} ${s.category_label}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [services, catFilter, search]);

  // Category Handlers
  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.createCategory(token, {
        name: newCatName.trim(),
        short_description: newCatDesc.trim(),
        banner_note: newCatNote.trim(),
        booking_type: newCatType,
      });
      setNewCatName('');
      setNewCatDesc('');
      setNewCatNote('');
      await onRefresh();
      notify('ok', 'Service category created.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to create category.');
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    try {
      await api.updateCategory(token, editingCat.id, {
        name: editingCat.name,
        short_description: editingCat.short_description,
        banner_note: editingCat.banner_note,
        booking_type: editingCat.booking_type,
        is_active: editingCat.is_active === 1,
      });
      setEditingCat(null);
      await onRefresh();
      notify('ok', 'Category updated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to update category.');
    }
  };

  const handleMoveCategory = async (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const reordered = [...categories];
    const [item] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, item);
    try {
      await api.reorderCategories(
        token,
        reordered.map((c) => c.id)
      );
      await onRefresh();
      notify('ok', 'Category order updated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to reorder categories.');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      await api.deleteCategory(token, id);
      await onRefresh();
      notify('ok', 'Category deleted.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to delete category.');
    }
  };

  // Service Handlers
  const handleCreateService = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.createService(token, {
        category_id: newSvcCategoryId || categories[0]?.id,
        subcategory: newSvcSubcat.trim() || 'General',
        name: newSvcName.trim(),
        short_description: newSvcShort.trim(),
        intent_group: newSvcIntent,
        filter_tag: newSvcTag,
      });
      setNewSvcName('');
      setNewSvcShort('');
      setNewSvcSubcat('');
      setShowAddService(false);
      await onRefresh();
      notify('ok', 'Service added to catalogue.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to add service.');
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    try {
      const durations = editDurationsStr
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean);
      await api.updateService(token, editingService.id, {
        name: editingService.name,
        subcategory: editingService.subcategory,
        short_description: editingService.short_description,
        full_description: editingService.full_description,
        intention_focus: editingService.intention_focus,
        consultation_format: editingService.consultation_format,
        available_durations: durations,
        featured: editingService.featured === 1,
        is_active: editingService.is_active === 1,
      });
      setEditingService(null);
      await onRefresh();
      notify('ok', 'Service updated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to update service.');
    }
  };

  const handleToggleServiceActive = async (svc: ServiceItem) => {
    try {
      await api.updateService(token, svc.id, { is_active: svc.is_active !== 1 });
      await onRefresh();
      notify('ok', `${svc.name} ${svc.is_active === 1 ? 'deactivated' : 'activated'}.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to toggle status.');
    }
  };

  const handleDeleteService = async (id: number) => {
    try {
      await api.deleteService(token, id);
      await onRefresh();
      notify('ok', 'Service removed.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to remove service.');
    }
  };

  const handleServicePhotoUpload = async (serviceId: number, file: File) => {
    setPhotoUploadingId(serviceId);
    try {
      const fd = new FormData();
      fd.append('media', file);
      await api.uploadServicePhoto(token, serviceId, fd);
      await onRefresh();
      notify('ok', 'Service photograph uploaded.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to upload service photo.');
    } finally {
      setPhotoUploadingId(null);
    }
  };

  const handleServicePhotoRemove = async (serviceId: number) => {
    try {
      await api.deleteServicePhoto(token, serviceId);
      await onRefresh();
      notify('ok', 'Service photograph removed.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to remove service photo.');
    }
  };

  // Package Handlers
  const handleCreatePackage = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.createPackage(token, {
        booking_type: newPkgType,
        category_slug: newPkgCatSlug || null,
        name: newPkgName.trim(),
        description: newPkgDesc.trim(),
        price_inr: newPkgPrice.trim() ? Number(newPkgPrice) : null,
        duration_label: newPkgDuration.trim(),
      });
      setNewPkgName('');
      setNewPkgPrice('');
      setNewPkgDuration('');
      setNewPkgDesc('');
      await onRefresh();
      notify('ok', 'Booking package saved.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to save package.');
    }
  };

  const handleUpdatePackagePrice = async (pkg: BookingPackageItem, nextPrice: string) => {
    try {
      await api.updatePackage(token, pkg.id, {
        price_inr: nextPrice.trim() ? Number(nextPrice) : null,
      });
      await onRefresh();
      notify('ok', `Updated price for "${pkg.name}".`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to update package.');
    }
  };

  const handleTogglePackageActive = async (pkg: BookingPackageItem) => {
    try {
      await api.updatePackage(token, pkg.id, { is_active: pkg.is_active !== 1 });
      await onRefresh();
      notify('ok', 'Package status updated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to update package.');
    }
  };

  const handleDeletePackage = async (id: number) => {
    try {
      await api.deletePackage(token, id);
      await onRefresh();
      notify('ok', 'Package removed.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to remove package.');
    }
  };

  return (
    <section className="mt-8 space-y-8">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A45C]/15 pb-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'services', label: `Services (${services.length})` },
              { key: 'categories', label: `Categories (${categories.length})` },
              { key: 'packages', label: `Packages & Prices (${packages.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setSection(item.key)}
              className={`min-h-[38px] rounded-sm px-4 py-1.5 text-xs font-medium ${
                section === item.key
                  ? 'bg-[#4B1027] border border-[#C9A45C]/45 text-[#E5CC91]'
                  : 'border border-[#C9A45C]/20 text-[#B9A9A0] hover:text-[#F5EBDD]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: CATEGORIES */}
      {section === 'categories' && (
        <div className="space-y-8">
          <div className="rounded-sm border border-[#C9A45C]/15 bg-[#160B0E] p-6">
            <h3 className="font-serif text-xl text-[#F5EBDD]">Add New Service Category</h3>
            <form onSubmit={handleCreateCategory} className="mt-4 grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Category Name"
                className="min-h-[42px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              />
              <select
                value={newCatType}
                onChange={(e) => setNewCatType(e.target.value as 'spell' | 'tarot')}
                className="min-h-[42px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              >
                <option value="spell">Routes to Spell Booking Form</option>
                <option value="tarot">Routes to Tarot Booking Form</option>
              </select>
              <input
                type="text"
                required
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Short Description"
                className="sm:col-span-2 min-h-[42px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              />
              <input
                type="text"
                value={newCatNote}
                onChange={(e) => setNewCatNote(e.target.value)}
                placeholder="Optional Category Banner Note"
                className="sm:col-span-2 min-h-[42px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              />
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-sm bg-[#C9A45C] px-5 text-xs font-medium text-[#100909] hover:bg-[#E5CC91]"
                >
                  <Plus className="h-4 w-4" />
                  Create Category
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-3">
            {categories.map((cat, idx) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between gap-4 rounded-sm border border-[#C9A45C]/15 bg-[#160B0E] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-xs text-[#C9A45C]">
                    Order #{cat.sort_order} · {cat.booking_type === 'tarot' ? 'Tarot' : 'Spell Rituals'} ·{' '}
                    {cat.is_active === 1 ? 'Active' : 'Hidden'}
                  </p>
                  <h4 className="mt-1 font-serif text-xl text-[#F5EBDD]">{cat.name}</h4>
                  <p className="mt-1 text-xs text-[#B9A9A0]">{cat.short_description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveCategory(idx, -1)}
                    aria-label="Move up"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#C9A45C]/25 text-[#F5EBDD] disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => handleMoveCategory(idx, 1)}
                    aria-label="Move down"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#C9A45C]/25 text-[#F5EBDD] disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCat(cat)}
                    className="min-h-[36px] rounded-sm bg-[#4B1027] px-3.5 text-xs text-[#E5CC91]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-red-400/25 text-red-300 hover:bg-red-950/50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {editingCat && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-4"
              onClick={() => setEditingCat(null)}
            >
              <div
                className="max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-sm border border-[#C9A45C]/30 bg-[#16090C] p-5 sm:p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="font-serif text-2xl text-[#F5EBDD]">Edit Category</h3>
                <form onSubmit={handleSaveCategory} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs text-[#E5CC91]">Name</label>
                    <input
                      type="text"
                      required
                      value={editingCat.name}
                      onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                      className="mt-1 w-full min-h-[40px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#E5CC91]">Short Description</label>
                    <textarea
                      rows={3}
                      required
                      value={editingCat.short_description}
                      onChange={(e) =>
                        setEditingCat({ ...editingCat, short_description: e.target.value })
                      }
                      className="mt-1 w-full rounded-sm border border-[#C9A45C]/25 bg-[#100909] p-3 text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#E5CC91]">Banner Note</label>
                    <input
                      type="text"
                      value={editingCat.banner_note}
                      onChange={(e) => setEditingCat({ ...editingCat, banner_note: e.target.value })}
                      className="mt-1 w-full min-h-[40px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-sm text-[#F5EBDD]">
                    <input
                      type="checkbox"
                      checked={editingCat.is_active === 1}
                      onChange={(e) =>
                        setEditingCat({ ...editingCat, is_active: e.target.checked ? 1 : 0 })
                      }
                      className="h-4 w-4 accent-[#C9A45C]"
                    />
                    Active (visible on website)
                  </label>
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingCat(null)}
                      className="px-4 py-2 text-xs text-[#B9A9A0]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-sm bg-[#C9A45C] px-5 py-2 text-xs font-medium text-[#100909]"
                    >
                      Save Category
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: PACKAGES & PRICING */}
      {section === 'packages' && (
        <div className="space-y-8">
          <div className="rounded-sm border border-[#C9A45C]/15 bg-[#160B0E] p-6">
            <h3 className="font-serif text-xl text-[#F5EBDD]">Add Booking Package &amp; Pricing</h3>
            <p className="mt-1 text-xs text-[#B9A9A0]">
              Configure named packages and INR pricing displayed in the Spell Booking and Tarot
              Booking forms. Leave price blank if confirmed privately per consultation.
            </p>
            <form onSubmit={handleCreatePackage} className="mt-4 grid gap-4 sm:grid-cols-2">
              <select
                value={newPkgType}
                onChange={(e) => setNewPkgType(e.target.value as 'spell' | 'tarot')}
                className="min-h-[42px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              >
                <option value="spell">Spell Booking Package</option>
                <option value="tarot">Tarot Booking Package</option>
              </select>
              <select
                value={newPkgCatSlug}
                onChange={(e) => setNewPkgCatSlug(e.target.value)}
                className="min-h-[42px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              >
                <option value="">All Categories of this Type</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newPkgName}
                onChange={(e) => setNewPkgName(e.target.value)}
                placeholder="Package Name (e.g. 9-Day Novena Standard)"
                className="min-h-[42px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              />
              <input
                type="number"
                min={0}
                value={newPkgPrice}
                onChange={(e) => setNewPkgPrice(e.target.value)}
                placeholder="Price in INR (e.g. 2100 or blank)"
                className="min-h-[42px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              />
              <input
                type="text"
                value={newPkgDuration}
                onChange={(e) => setNewPkgDuration(e.target.value)}
                placeholder="Duration Label (optional)"
                className="min-h-[42px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              />
              <input
                type="text"
                value={newPkgDesc}
                onChange={(e) => setNewPkgDesc(e.target.value)}
                placeholder="Short Description (optional)"
                className="min-h-[42px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              />
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-sm bg-[#C9A45C] px-5 text-xs font-medium text-[#100909] hover:bg-[#E5CC91]"
                >
                  <Plus className="h-4 w-4" />
                  Add Package
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-3">
            {packages.map((pkg) => (
              <PackageRow
                key={pkg.id}
                pkg={pkg}
                onSavePrice={(val) => handleUpdatePackagePrice(pkg, val)}
                onToggleActive={() => handleTogglePackageActive(pkg)}
                onDelete={() => handleDeletePackage(pkg.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: SERVICES (285+) */}
      {section === 'services' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap">
              <div className="relative flex-1 min-w-0 sm:min-w-[220px]">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#C9A45C]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search 285+ services by name..."
                  className="w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#160B0E] pr-3 pl-9 text-base sm:text-sm text-[#F5EBDD]"
                />
              </div>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#160B0E] px-3 text-base sm:text-xs text-[#F5EBDD]"
              >
                <option value="all">All 9 Categories ({services.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowAddService((prev) => !prev)}
              className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-sm bg-[#C9A45C] px-4 text-xs font-medium text-[#100909] hover:bg-[#E5CC91] shrink-0"
            >
              <Plus className="h-4 w-4" />
              Add Service
            </button>
          </div>

          {showAddService && (
            <form
              onSubmit={handleCreateService}
              className="grid gap-4 rounded-sm border border-[#C9A45C]/25 bg-[#160B0E] p-6 sm:grid-cols-2"
            >
              <select
                value={newSvcCategoryId}
                onChange={(e) => setNewSvcCategoryId(Number(e.target.value))}
                className="min-h-[40px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newSvcSubcat}
                onChange={(e) => setNewSvcSubcat(e.target.value)}
                placeholder="Subcategory (e.g. Love & Relationship Spells)"
                className="min-h-[40px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              />
              <input
                type="text"
                required
                value={newSvcName}
                onChange={(e) => setNewSvcName(e.target.value)}
                placeholder="Service Name *"
                className="min-h-[40px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              />
              <div className="flex flex-col gap-2 sm:flex-row">
                <select
                  value={newSvcIntent}
                  onChange={(e) => setNewSvcIntent(e.target.value as IntentGroup)}
                  className="flex-1 min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-base sm:text-xs text-[#F5EBDD]"
                >
                  <option value="general">Intent: General</option>
                  <option value="love">Intent: Love & Relationship</option>
                  <option value="money">Intent: Money & Business</option>
                  <option value="health">Intent: Health & Healing</option>
                </select>
                <select
                  value={newSvcTag}
                  onChange={(e) => setNewSvcTag(e.target.value as FilterTag)}
                  className="flex-1 min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-base sm:text-xs text-[#F5EBDD]"
                >
                  {['Love', 'Money', 'Beauty', 'Protection', 'Healing', 'Career', 'General'].map(
                    (tag) => (
                      <option key={tag} value={tag}>
                        Filter: {tag}
                      </option>
                    )
                  )}
                </select>
              </div>
              <input
                type="text"
                required
                value={newSvcShort}
                onChange={(e) => setNewSvcShort(e.target.value)}
                placeholder="Short Description *"
                className="sm:col-span-2 min-h-[40px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
              />
              <div className="sm:col-span-2 flex gap-3">
                <button
                  type="submit"
                  className="min-h-[40px] rounded-sm bg-[#C9A45C] px-5 text-xs font-medium text-[#100909]"
                >
                  Save New Service
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddService(false)}
                  className="px-4 text-xs text-[#B9A9A0]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <p className="text-xs text-[#B9A9A0]">
            Showing <span className="text-[#E5CC91] tabular-nums">{filteredServices.length}</span>{' '}
            of {services.length} services
          </p>

          <div className="space-y-3">
            {filteredServices.slice(0, 80).map((svc) => (
              <div
                key={svc.id}
                className="rounded-sm border border-[#C9A45C]/15 bg-[#160B0E] p-5"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex items-start gap-4">
                    {svc.image_url && (
                      <img
                        src={svc.image_url}
                        alt={svc.name}
                        referrerPolicy="no-referrer"
                        className="h-16 w-20 shrink-0 rounded-sm object-cover"
                      />
                    )}
                    <div>
                      <p className="text-xs text-[#C9A45C]">
                        {svc.category_label} · {svc.subcategory} ·{' '}
                        <span className={svc.is_active === 1 ? 'text-emerald-300' : 'text-red-300'}>
                          {svc.is_active === 1 ? 'Active' : 'Inactive'}
                        </span>
                      </p>
                      <h4 className="mt-1 font-serif text-xl text-[#F5EBDD]">{svc.name}</h4>
                      <p className="mt-1 max-w-2xl text-xs text-[#B9A9A0]">
                        {svc.short_description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label className="cursor-pointer rounded-sm border border-[#C9A45C]/30 px-3 py-1.5 text-xs text-[#E5CC91] hover:border-[#C9A45C]">
                      {photoUploadingId === svc.id ? 'Uploading...' : 'Photo'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleServicePhotoUpload(svc.id, f);
                        }}
                      />
                    </label>

                    {svc.image_url && (
                      <button
                        type="button"
                        onClick={() => handleServicePhotoRemove(svc.id)}
                        className="text-xs text-red-300 hover:underline"
                      >
                        Remove Photo
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleToggleServiceActive(svc)}
                      className="rounded-sm border border-[#C9A45C]/25 px-3 py-1.5 text-xs text-[#F5EBDD]"
                    >
                      {svc.is_active === 1 ? 'Deactivate' : 'Activate'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingService(svc);
                        setEditDurationsStr((svc.available_durations || []).join(', '));
                      }}
                      className="rounded-sm bg-[#4B1027] px-3.5 py-1.5 text-xs font-medium text-[#F5EBDD] hover:bg-[#64152F]"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteService(svc.id)}
                      aria-label={`Delete ${svc.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-red-400/25 text-red-300 hover:bg-red-950/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {filteredServices.length > 80 && (
              <p className="py-2 text-center text-xs text-[#B9A9A0]">
                Showing first 80 matching services — filter by category or search by name to view
                specific items.
              </p>
            )}
          </div>

          {editingService && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-4"
              onClick={() => setEditingService(null)}
            >
              <div
                className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-sm border border-[#C9A45C]/30 bg-[#140A0C] p-5 sm:p-7"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="font-serif text-2xl text-[#F5EBDD]">Edit {editingService.name}</h3>
                <form onSubmit={handleSaveService} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-[#E5CC91]">Service Name</label>
                      <input
                        type="text"
                        required
                        value={editingService.name}
                        onChange={(e) =>
                          setEditingService({ ...editingService, name: e.target.value })
                        }
                        className="mt-1.5 w-full min-h-[40px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#E5CC91]">Subcategory</label>
                      <input
                        type="text"
                        required
                        value={editingService.subcategory}
                        onChange={(e) =>
                          setEditingService({ ...editingService, subcategory: e.target.value })
                        }
                        className="mt-1.5 w-full min-h-[40px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#E5CC91]">Short Description</label>
                    <textarea
                      rows={2}
                      required
                      value={editingService.short_description}
                      onChange={(e) =>
                        setEditingService({ ...editingService, short_description: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-sm border border-[#C9A45C]/25 bg-[#100909] p-3 text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#E5CC91]">Full Description</label>
                    <textarea
                      rows={3}
                      required
                      value={editingService.full_description}
                      onChange={(e) =>
                        setEditingService({ ...editingService, full_description: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-sm border border-[#C9A45C]/25 bg-[#100909] p-3 text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#E5CC91]">Purpose / Intention Focus</label>
                    <input
                      type="text"
                      value={editingService.intention_focus}
                      onChange={(e) =>
                        setEditingService({ ...editingService, intention_focus: e.target.value })
                      }
                      className="mt-1.5 w-full min-h-[40px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#E5CC91]">
                      Custom Durations (comma-separated, leave empty for standard 1–41 days)
                    </label>
                    <input
                      type="text"
                      value={editDurationsStr}
                      onChange={(e) => setEditDurationsStr(e.target.value)}
                      placeholder="e.g. 9 Days or 7 Days, 21 Days"
                      className="mt-1.5 w-full min-h-[40px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="flex flex-wrap gap-6">
                    <label className="flex items-center gap-2 text-sm text-[#F5EBDD]">
                      <input
                        type="checkbox"
                        checked={editingService.featured === 1}
                        onChange={(e) =>
                          setEditingService({
                            ...editingService,
                            featured: e.target.checked ? 1 : 0,
                          })
                        }
                        className="h-4 w-4 accent-[#C9A45C]"
                      />
                      Feature on Homepage
                    </label>
                    <label className="flex items-center gap-2 text-sm text-[#F5EBDD]">
                      <input
                        type="checkbox"
                        checked={editingService.is_active === 1}
                        onChange={(e) =>
                          setEditingService({
                            ...editingService,
                            is_active: e.target.checked ? 1 : 0,
                          })
                        }
                        className="h-4 w-4 accent-[#C9A45C]"
                      />
                      Active
                    </label>
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingService(null)}
                      className="px-4 py-2 text-sm text-[#B9A9A0]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-sm bg-[#C9A45C] px-6 py-2 text-sm font-medium text-[#100909]"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function PackageRow({
  pkg,
  onSavePrice,
  onToggleActive,
  onDelete,
}: {
  pkg: BookingPackageItem;
  onSavePrice: (val: string) => void;
  onToggleActive: () => void;
  onDelete: () => void;
}) {
  const [priceInput, setPriceInput] = useState(pkg.price_inr !== null ? String(pkg.price_inr) : '');

  return (
    <div className="flex flex-col justify-between gap-4 rounded-sm border border-[#C9A45C]/15 bg-[#160B0E] p-5 sm:flex-row sm:items-center">
      <div>
        <p className="text-xs text-[#C9A45C]">
          {pkg.booking_type === 'tarot' ? 'Tarot Package' : 'Spell Package'}
          {pkg.category_slug ? ` · ${pkg.category_slug}` : ' · All Categories'}
          {pkg.duration_label ? ` · ${pkg.duration_label}` : ''}
        </p>
        <h4 className="mt-1 font-serif text-lg text-[#F5EBDD]">{pkg.name}</h4>
        {pkg.description && <p className="mt-0.5 text-xs text-[#B9A9A0]">{pkg.description}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <input
          type="number"
          min={0}
          value={priceInput}
          onChange={(e) => setPriceInput(e.target.value)}
          placeholder="INR or blank"
          aria-label={`Price in INR for ${pkg.name}`}
          className="w-28 min-h-[36px] rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-2.5 text-xs text-[#F5EBDD]"
        />
        <button
          type="button"
          onClick={() => onSavePrice(priceInput)}
          className="min-h-[36px] rounded-sm bg-[#4B1027] px-3 text-xs font-medium text-[#E5CC91] hover:bg-[#C9A45C] hover:text-[#10090C]"
        >
          Save Price
        </button>
        <button
          type="button"
          onClick={onToggleActive}
          className="min-h-[36px] rounded-sm border border-[#C9A45C]/25 px-3 text-xs text-[#F5EBDD]"
        >
          {pkg.is_active === 1 ? 'Active' : 'Hidden'}
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${pkg.name}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-red-400/25 text-red-300 hover:bg-red-950/50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
