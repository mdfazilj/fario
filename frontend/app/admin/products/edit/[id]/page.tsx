'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProductSpine from '@/components/ui/ProductSpine';
import ImageUploadInput from '@/components/ui/ImageUploadInput';
import PreviewImagesManager from '@/components/ui/PreviewImagesManager';
import FileUploadInput from '@/components/ui/FileUploadInput';
import ProductCard from '@/components/ui/ProductCard';
import TipTapEditor from '@/components/editor/TipTapEditor';
import { Plus, Trash2, ArrowLeft, Check, Palette, Edit3, Image as ImageIcon, X, ExternalLink } from 'lucide-react';

export default function EditProductPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const productId = params.id;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [productTypeId, setProductTypeId] = useState('');
  const [status, setStatus] = useState('published');
  const [availabilityMode, setAvailabilityMode] = useState('coming_soon');
  const [downloadFileUrl, setDownloadFileUrl] = useState('');
  const [downloadFileName, setDownloadFileName] = useState('');
  const [version, setVersion] = useState('1.0');
  const [fileSize, setFileSize] = useState('15 MB');
  const [requirements, setRequirements] = useState('PDF Reader / Notion');
  const [priceLabel, setPriceLabel] = useState('Price shown at launch');
  const [priceAmountMinor, setPriceAmountMinor] = useState(1900);
  const [features, setFeatures] = useState<string[]>([]);
  const [newFeatureText, setNewFeatureText] = useState('');
  const [productTypes, setProductTypes] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Custom Product Type Modal State
  const [showAddTypeModal, setShowAddTypeModal] = useState(false);
  const [customTypeName, setCustomTypeName] = useState('');
  const [customTypeColor, setCustomTypeColor] = useState('#0F7C8A');
  const [editingTypeId, setEditingTypeId] = useState<string | null>(null);
  const [creatingType, setCreatingType] = useState(false);

  const fetchProductTypes = async () => {
    try {
      const res = await fetch('/api/admin/product-types');
      const data = await res.json();
      if (data.productTypes) {
        setProductTypes(data.productTypes);
      }
    } catch (e) { }
  };

  useEffect(() => {
    fetchProductTypes();
  }, []);

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        const res = await fetch(`/api/admin/products/${productId}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Product not found');
        }

        const prod = data.product;
        setTitle(prod.title || '');
        setSubtitle(prod.subtitle || '');
        setSlug(prod.slug || '');
        setShortDescription(prod.shortDescription || '');
        setThumbnailUrl(prod.thumbnailUrl || '');
        
        try {
          const parsedPreview = typeof prod.previewImages === 'string' 
            ? JSON.parse(prod.previewImages || '[]')
            : (prod.previewImages || []);
          setPreviewImages(Array.isArray(parsedPreview) ? parsedPreview : []);
        } catch {
          setPreviewImages([]);
        }

        setProductTypeId(prod.productTypeId || '');
        setStatus(prod.status || 'published');
        setAvailabilityMode(prod.availabilityMode || 'coming_soon');
        setDownloadFileUrl(prod.downloadFileUrl || '');
        setDownloadFileName(prod.downloadFileName || '');
        setVersion(prod.version || '1.0');
        setFileSize(prod.fileSize || '15 MB');
        setRequirements(prod.requirements || 'PDF Reader');
        setPriceLabel(prod.priceLabel || 'Price shown at launch');
        setPriceAmountMinor(prod.priceAmountMinor || 0);

        if (prod.features && Array.isArray(prod.features)) {
          setFeatures(prod.features.map((f: any) => f.featureText));
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (productId) {
      loadProduct();
    }
  }, [productId]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
  };

  const handleAddFeature = () => {
    if (!newFeatureText.trim()) return;
    setFeatures([...features, newFeatureText.trim()]);
    setNewFeatureText('');
  };

  const handleRemoveFeature = (idx: number) => {
    setFeatures(features.filter((_, i) => i !== idx));
  };

  const handleOpenAddModal = () => {
    setEditingTypeId(null);
    setCustomTypeName('');
    setCustomTypeColor('#0F7C8A');
    setShowAddTypeModal(true);
  };

  const handleOpenEditModal = (pt: any) => {
    setEditingTypeId(pt.id);
    setCustomTypeName(pt.name);
    setCustomTypeColor(pt.colorHex);
    setShowAddTypeModal(true);
  };

  const handleSaveCustomType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTypeName.trim()) return;
    setCreatingType(true);

    try {
      const isEdit = Boolean(editingTypeId);
      const url = isEdit ? `/api/admin/product-types/${editingTypeId}` : '/api/admin/product-types';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: customTypeName.trim(),
          colorHex: customTypeColor,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save product type');

      setCustomTypeName('');
      setShowAddTypeModal(false);
      await fetchProductTypes();
      if (data.productType) {
        setProductTypeId(data.productType.id);
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setCreatingType(false);
    }
  };

  const handleDeleteProductType = async (typeId: string, typeName: string) => {
    if (!confirm(`Are you sure you want to delete the product type "${typeName}"?`)) return;
    try {
      await fetch(`/api/admin/product-types/${typeId}`, { method: 'DELETE' });
      await fetchProductTypes();
    } catch (e) {
      alert('Delete failed');
    }
  };

  const handleColorChangeForType = async (typeId: string, newColorHex: string) => {
    try {
      setProductTypes((prev) =>
        prev.map((pt) => (pt.id === typeId ? { ...pt, colorHex: newColorHex } : pt))
      );

      await fetch(`/api/admin/product-types/${typeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ colorHex: newColorHex }),
      });
    } catch (e) { }
  };

  const selectedType = productTypes.find((pt) => pt.id === productTypeId);

  const handleSave = async (overrideStatus?: string) => {
    if (!title || !slug || !productTypeId) {
      alert('Product title, slug, and product type are required');
      return;
    }

    setSaving(true);
    const targetStatus = overrideStatus || status;

    // Format downloadFileName to match product title with file extension
    let formattedDownloadFileName = downloadFileName;
    if (downloadFileUrl) {
      const match = (downloadFileName || downloadFileUrl).match(/\.([a-zA-Z0-9]+)(\?.*)?$/);
      const ext = match ? `.${match[1]}` : '';
      formattedDownloadFileName = `${title}${ext}`;
    }

    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          subtitle,
          slug,
          shortDescription,
          thumbnailUrl,
          previewImages,
          productTypeId,
          status: targetStatus,
          availabilityMode,
          downloadFileUrl,
          downloadFileName: formattedDownloadFileName,
          version,
          fileSize,
          requirements,
          priceLabel,
          priceAmountMinor: parseInt(String(priceAmountMinor), 10) || 0,
          features,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update product');

      router.push('/admin/products');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete product');

      router.push('/admin/products');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-xs font-mono text-[var(--slate)]">
        Loading product details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 max-w-xl mx-auto py-12 text-center">
        <h2 className="font-display font-bold text-xl text-[var(--ink)]">Error Loading Product</h2>
        <p className="text-xs text-[var(--danger)]">{error}</p>
        <button
          onClick={() => router.push('/admin/products')}
          className="px-4 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control"
        >
          Back to Products List
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/admin/products')}
            className="flex items-center gap-1 text-xs font-bold text-[var(--slate)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Products
          </button>
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[var(--mint)] text-[var(--lagoon)] rounded-pill uppercase tracking-wider">
            Editing Product
          </span>
          <a
            href={`/stuff/${slug}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs text-[var(--slate)] hover:text-[var(--ink)] font-mono"
          >
            <ExternalLink className="w-3 h-3" />
            View Live
          </a>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleDeleteProduct}
            disabled={deleting || saving}
            className="px-3.5 py-2 text-xs font-bold text-[var(--danger)] hover:bg-red-50 border border-red-200 rounded-control transition-colors"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
          <button
            onClick={() => handleSave('draft')}
            disabled={saving}
            className="px-4 py-2 text-xs font-bold text-[var(--ink)] bg-[var(--paper)] border border-[var(--hairline)] rounded-control hover:bg-black/5"
          >
            Save Draft
          </button>
          <button
            onClick={() => handleSave('published')}
            disabled={saving}
            className="px-5 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95"
          >
            {saving ? 'Saving...' : 'Update & Publish'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-5">
            <h3 className="font-display font-bold text-base text-[var(--ink)] border-b border-[var(--hairline)] pb-3">
              Basic Product Details
            </h3>

            {/* Product Title */}
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--slate)]">
                Product Title *
              </label>
              <input
                type="text"
                placeholder="e.g. The Weekly Planner"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="w-full text-base font-bold p-3 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
              />
            </div>

            {/* Product Subtitle */}
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--slate)]">
                Product Subtitle / Category Label
              </label>
              <input
                type="text"
                placeholder="e.g. Catalogue Asset, Notion Template, Prompt Pack"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full text-xs font-medium p-2.5 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)] font-mono uppercase"
              />
              <p className="text-[11px] text-[var(--slate)]">
                This subtitle appears under the main title on the product detail page.
              </p>
            </div>

            {/* Slug */}
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--slate)]">
                Permalink Slug *
              </label>
              <div className="flex items-center gap-2 text-xs text-[var(--slate)] font-mono">
                <span>/stuff/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="flex-1 p-2 bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-mono"
                />
              </div>
            </div>

            {/* Product Thumbnail / Cover Image */}
            <ImageUploadInput
              value={thumbnailUrl}
              onChange={setThumbnailUrl}
              label="Product Cover / Primary Thumbnail Image"
            />

            {/* Preview Images Gallery Manager */}
            <PreviewImagesManager
              images={previewImages}
              onChange={setPreviewImages}
              onSetAsCover={setThumbnailUrl}
              coverUrl={thumbnailUrl}
            />

            {/* Fully Customizable Product Types & Spine Colors */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--slate)]">
                  PRODUCT TYPE & SPINE COLOR *
                </label>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="text-xs font-bold text-[var(--lagoon)] hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Custom Type & Color
                </button>
              </div>

              {/* Flex wrap layout so text is never truncated */}
              <div className="flex flex-wrap gap-2.5">
                {productTypes.map((pt) => {
                  const isSelected = pt.id === productTypeId;
                  return (
                    <div
                      key={pt.id}
                      className={`px-3 py-2 rounded-control border flex items-center gap-2 transition-all ${isSelected
                          ? 'border-[var(--lagoon)] bg-[var(--mint)] shadow-sm'
                          : 'border-[var(--hairline)] bg-[var(--daylight)] hover:bg-black/5'
                        }`}
                    >
                      {/* Click to select product type */}
                      <button
                        type="button"
                        onClick={() => setProductTypeId(pt.id)}
                        className="flex items-center gap-2 text-left"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0 shadow-xs"
                          style={{ backgroundColor: pt.colorHex }}
                        />
                        <span className="text-xs font-bold text-[var(--ink)] whitespace-nowrap">
                          {pt.name}
                        </span>
                      </button>

                      {/* Instant Color Picker Swatch */}
                      <input
                        type="color"
                        value={pt.colorHex}
                        onChange={(e) => handleColorChangeForType(pt.id, e.target.value)}
                        className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                        title={`Customize spine color for ${pt.name}`}
                      />

                      {/* Quick Edit Name Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(pt)}
                        className="p-1 text-[var(--slate)] hover:text-[var(--ink)] transition-colors"
                        title="Edit name & color"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Product Description Card */}
          <div className="p-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--slate)]">
                Product description *
              </label>
              <TipTapEditor
                contentHtml={shortDescription}
                onChange={setShortDescription}
                placeholder="Enter details, what's inside, who it's for, how it works..."
              />
              <p className="text-[11px] text-[var(--slate)] pt-1">
                This formatted rich description will be displayed on the product details page.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Pricing, Specifications & Live Card Preview */}
        <div className="lg:col-span-5 space-y-6">
          {/* Availability Mode Selector */}
          <div className="p-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-4">
            <h3 className="font-display font-bold text-base text-[var(--ink)] border-b border-[var(--hairline)] pb-3">
              Product Status & Access Options
            </h3>

            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--slate)]">
                File Posting Option *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {/* 1. Coming Soon */}
                <button
                  type="button"
                  onClick={() => setAvailabilityMode('coming_soon')}
                  className={`p-3 rounded-control border text-left transition-all ${availabilityMode === 'coming_soon'
                      ? 'border-[var(--lagoon)] bg-[var(--mint)] text-[var(--ink)] shadow-xs font-bold'
                      : 'border-[var(--hairline)] bg-[var(--daylight)] text-[var(--slate)] hover:text-[var(--ink)]'
                    }`}
                >
                  <span className="font-bold text-xs block">🟡 Coming Soon</span>
                  <span className="text-[10px] text-[var(--slate)] block mt-0.5">
                    Price not decided yet
                  </span>
                </button>

                {/* 2. Free */}
                <button
                  type="button"
                  onClick={() => setAvailabilityMode('free')}
                  className={`p-3 rounded-control border text-left transition-all ${availabilityMode === 'free'
                      ? 'border-[var(--lagoon)] bg-[var(--mint)] text-[var(--ink)] shadow-xs font-bold'
                      : 'border-[var(--hairline)] bg-[var(--daylight)] text-[var(--slate)] hover:text-[var(--ink)]'
                    }`}
                >
                  <span className="font-bold text-xs block">🟢 Free</span>
                  <span className="text-[10px] text-[var(--slate)] block mt-0.5">
                    Free file download
                  </span>
                </button>

                {/* 3. Paid */}
                <button
                  type="button"
                  onClick={() => setAvailabilityMode('paid')}
                  className={`p-3 rounded-control border text-left transition-all ${availabilityMode === 'paid'
                      ? 'border-purple-800 bg-purple-50 text-purple-950 shadow-xs font-bold'
                      : 'border-[var(--hairline)] bg-[var(--daylight)] text-[var(--slate)] hover:text-[var(--ink)]'
                    }`}
                >
                  <span className="font-bold text-xs block">🟣 Paid</span>
                  <span className="text-[10px] text-[var(--slate)] block mt-0.5">
                    Set price in INR ₹
                  </span>
                </button>
              </div>
            </div>

            {/* Price Input when Paid is selected */}
            {availabilityMode === 'paid' && (
              <div className="space-y-2 p-4 bg-purple-50/70 border border-purple-200 rounded-control">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-purple-950">
                    Product Price (INR ₹, e.g. 1900 = ₹1,900) *
                  </label>
                  <input
                    type="number"
                    placeholder="1900"
                    value={priceAmountMinor}
                    onChange={(e) => setPriceAmountMinor(parseInt(e.target.value, 10) || 0)}
                    className="w-full p-2 text-xs bg-white border border-purple-300 rounded-control font-mono font-bold text-purple-950"
                  />
                </div>
                <p className="text-[11px] text-[var(--slate)]">
                  🔒 Payment gateway is disabled until configured. On the website, this item will display as <strong>&quot;Coming Soon&quot;</strong> with launch price {priceAmountMinor > 0 ? `(₹${(priceAmountMinor > 10000 ? priceAmountMinor / 100 : priceAmountMinor).toLocaleString('en-IN')})` : ''} and waitlist signup.
                </p>
              </div>
            )}

            {/* File Upload Option when Free is selected */}
            {availabilityMode === 'free' && (
              <FileUploadInput
                fileUrl={downloadFileUrl}
                fileName={downloadFileName}
                onChange={(url, name) => {
                  setDownloadFileUrl(url);
                  setDownloadFileName(name);
                }}
                label="Upload Asset File (Users download for free)"
              />
            )}

            <div className="pt-2 border-t border-[var(--hairline)]">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[var(--slate)] font-semibold">File Size</label>
                <input
                  type="text"
                  value={fileSize}
                  onChange={(e) => setFileSize(e.target.value)}
                  className="w-full p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-[var(--slate)] font-semibold">System Requirements / Format</label>
              <input
                type="text"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="w-full p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control"
              />
            </div>
          </div>

          {/* Live Card Preview */}
          <div className="p-6 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-3">
            <h4 className="text-xs font-bold text-[var(--slate)] uppercase tracking-wider border-b border-[var(--hairline)] pb-2">
              Catalog Card Preview (Matching Hand-Drawn Design)
            </h4>
            <ProductCard
              isPreview
              product={{
                title,
                shortDescription,
                thumbnailUrl,
                requirements,
                status,
                productType: selectedType || { name: 'eBook', colorHex: '#0F7C8A' },
              }}
            />
          </div>
        </div>
      </div>

      {/* Modal for Adding or Editing Product Type Name & Spine Color */}
      {showAddTypeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-3">
              <h3 className="font-display font-bold text-base text-[var(--ink)] flex items-center gap-2">
                <Palette className="w-4 h-4 text-[var(--lagoon)]" />
                {editingTypeId ? 'Edit Product Type & Spine Color' : 'Add Custom Product Type & Spine Color'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddTypeModal(false)}
                className="text-xs font-bold text-[var(--slate)] hover:text-[var(--ink)]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCustomType} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[var(--slate)]">Product Type Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Audiobook, SaaS Tool, Audio Preset, Prompt pack"
                  value={customTypeName}
                  onChange={(e) => setCustomTypeName(e.target.value)}
                  required
                  className="w-full p-2.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-[var(--slate)]">Spine Accent Color *</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={customTypeColor}
                    onChange={(e) => setCustomTypeColor(e.target.value)}
                    className="w-10 h-10 rounded cursor-pointer border border-[var(--hairline)]"
                  />
                  <input
                    type="text"
                    value={customTypeColor}
                    onChange={(e) => setCustomTypeColor(e.target.value)}
                    className="flex-1 p-2 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control font-mono font-bold"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between border-t border-[var(--hairline)]">
                {editingTypeId ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddTypeModal(false);
                      handleDeleteProductType(editingTypeId, customTypeName);
                    }}
                    className="px-3 py-1.5 text-xs font-bold text-[var(--danger)] hover:bg-red-50 rounded"
                  >
                    Delete Type
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddTypeModal(false)}
                    className="px-4 py-2 text-xs font-bold text-[var(--slate)] hover:text-[var(--ink)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingType}
                    className="px-5 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95"
                  >
                    {creatingType ? 'Saving...' : 'Save Product Type'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
