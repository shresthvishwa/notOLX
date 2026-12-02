import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Upload, Plus, Image as ImageIcon, Camera, Check } from 'lucide-react';
import { CATEGORIES } from '../../data/mockData';

const DEFAULT_PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80';

// Compress uploaded image files before base64 encoding to avoid exceeding localStorage/DB limits
const compressImageFile = (file, maxDim = 1024, quality = 0.78) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target.result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(event.target.result);
      img.src = event.target.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });

export const CreateEditListingModal = () => {
  const { 
    isCreateListingOpen, 
    setIsCreateListingOpen, 
    editingListing, 
    setEditingListing,
    addListing, 
    updateListing,
    currentUser
  } = useApp();

  const isOpen = isCreateListingOpen || Boolean(editingListing);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    original_price: '',
    category: 'calculators',
    condition: 'Like New',
    campus_location: '',
    imageUrlInput: ''
  });

  const [imagesList, setImagesList] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (editingListing) {
      setFormData({
        title: editingListing.title || '',
        description: editingListing.description || '',
        price: editingListing.price || '',
        original_price: editingListing.original_price || '',
        category: editingListing.category || 'calculators',
        condition: editingListing.condition || 'Like New',
        campus_location: editingListing.campus_location || '',
        imageUrlInput: ''
      });
      setImagesList(editingListing.images || []);
    } else {
      setFormData({
        title: '',
        description: '',
        price: '',
        original_price: '',
        category: 'calculators',
        condition: 'Like New',
        campus_location: `${currentUser?.dorm_block || 'Main Quad'} / Green Library`,
        imageUrlInput: ''
      });
      setImagesList([]);
    }
  }, [editingListing, isCreateListingOpen, currentUser]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (isSaving) return;
    setIsCreateListingOpen(false);
    setEditingListing(null);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    const compressed = await Promise.all(imageFiles.map(file => compressImageFile(file)));
    const validImages = compressed.filter(Boolean);
    if (validImages.length > 0) {
      setImagesList(prev => [...prev, ...validImages]);
    }

    e.target.value = null;
  };

  const handleRemoveImage = (index) => {
    setImagesList(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    if (!formData.title || !formData.price) {
      alert('Please provide item name and price');
      return;
    }

    const payload = {
      title: formData.title,
      description: formData.description,
      price: formData.price,
      original_price: formData.original_price || null,
      category: formData.category,
      condition: formData.condition,
      campus_location: formData.campus_location,
      images: imagesList.length > 0 ? imagesList : [DEFAULT_PLACEHOLDER_IMAGE]
    };

    setIsSaving(true);
    try {
      if (editingListing) {
        await updateListing(editingListing.id, payload);
      } else {
        await addListing(payload);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Camera size={20} color="var(--primary)" />
            <h2 className="modal-title">
              {editingListing ? 'Edit Campus Listing' : 'Sell an Item on Campus'}
            </h2>
          </div>
          <button className="modal-close-btn" onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="modal-body">
          {/* Item Name */}
          <div className="form-group">
            <label className="form-label">Item Title *</label>
            <input 
              type="text" 
              className="form-input"
              placeholder="e.g., TI-84 Plus Calculator, Firefox Cycle, Physics Textbook..."
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>

          {/* Category & Condition Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select 
                className="form-select"
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              >
                {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Condition *</label>
              <select 
                className="form-select"
                value={formData.condition}
                onChange={(e) => setFormData(prev => ({ ...prev, condition: e.target.value }))}
              >
                <option value="Like New">Like New (Unused / Boxed)</option>
                <option value="Excellent">Excellent (Minor cosmetic wear)</option>
                <option value="Good">Good (Fully functional)</option>
                <option value="Fair">Fair (Heavy use, lower price)</option>
              </select>
            </div>
          </div>

          {/* Pricing Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Selling Price (₹) *</label>
              <input 
                type="number" 
                step="0.5"
                min="1"
                className="form-input"
                placeholder="450.00"
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Original Retail Price (₹)</label>
              <input 
                type="number" 
                step="0.5"
                className="form-input"
                placeholder="120.00 (Optional)"
                value={formData.original_price}
                onChange={(e) => setFormData(prev => ({ ...prev, original_price: e.target.value }))}
              />
            </div>
          </div>

          {/* Campus Location */}
          <div className="form-group">
            <label className="form-label">Campus Pickup Location *</label>
            <input 
              type="text" 
              className="form-input"
              placeholder="e.g., Rinconada Dorm / Green Library Plaza"
              value={formData.campus_location}
              onChange={(e) => setFormData(prev => ({ ...prev, campus_location: e.target.value }))}
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Item Description</label>
            <textarea 
              rows={3}
              className="form-textarea"
              placeholder="Mention details like quarter used, inclusions (cables, locks, boxes), reason for selling..."
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          {/* Image Upload & Presets */}
          <div className="form-group">
            <label className="form-label">Product Images</label>
            
            {/* Quick Sample Image Presets */}


            {/* Device Image Upload Area */}
            <div>
              <label 
                htmlFor="device-file-upload" 
                className="btn btn-secondary"
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  gap: '0.5rem', 
                  cursor: 'pointer',
                  padding: '0.65rem 1rem',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  backgroundColor: 'var(--bg-input)',
                  border: '1.5px dashed var(--primary)',
                  color: 'var(--text-main)',
                  borderRadius: 'var(--radius-md)',
                  width: '100%',
                  transition: 'all 0.2s ease'
                }}
              >
                <Upload size={18} color="var(--primary)" />
                <span>Upload Image from Device</span>
              </label>
              <input 
                id="device-file-upload"
                type="file" 
                accept="image/*" 
                multiple
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
            </div>

            {/* Image Preview Thumbnails */}
            {imagesList.length > 0 && (
              <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.75rem', overflowX: 'auto', paddingBottom: '0.2rem' }}>
                {imagesList.map((img, idx) => (
                  <div key={idx} style={{ position: 'relative', width: '70px', height: '70px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', flexShrink: 0 }}>
                    <img src={img} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      style={{
                        position: 'absolute',
                        top: '2px',
                        right: '2px',
                        backgroundColor: 'rgba(239, 68, 68, 0.9)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '50%',
                        width: '18px',
                        height: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={handleClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              <Check size={16} />
              <span>{editingListing ? 'Update Listing' : 'Publish Listing'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
