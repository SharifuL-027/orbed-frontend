import React, { useState, useEffect, useMemo } from 'react';
import {
  FaCloudUploadAlt,
  FaTrash,
  FaStar,
  FaMapMarkerAlt,
  FaTimes,
  FaImages,
  FaSearch,
  FaSpinner
} from 'react-icons/fa';
import axiosInstance from '../../api/axiosInstance';

const ManageGallery = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Solar Projects');
  const [location, setLocation] = useState('Dhaka, Bangladesh');
  const [isFeatured, setIsFeatured] = useState(true);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  const resolveImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    const base = (axiosInstance.defaults.baseURL || '').replace(/\/api\/?$/, '');
    return `${base}${url}`;
  };

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/gallery');
      setItems(Array.isArray(res.data) ? res.data : (res.data?.items || res.data?.data || []));
    } catch (err) {
      console.error('Error fetching gallery:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const mapped = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedFiles((prev) => [...prev, ...mapped]);
    e.target.value = '';
  };

  const removeSelectedFile = (indexToRemove) => {
    setSelectedFiles((prev) => {
      const target = prev[indexToRemove];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, idx) => idx !== indexToRemove);
    });
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return alert('Please select at least one image.');
    setUploading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('category', category);
    formData.append('location', location);
    formData.append('isFeatured', isFeatured);

    selectedFiles.forEach(({ file }) => {
      formData.append('images', file);
    });

    try {
      await axiosInstance.post('/gallery', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      selectedFiles.forEach(({ preview }) => URL.revokeObjectURL(preview));
      setTitle('');
      setSelectedFiles([]);
      fetchItems();
    } catch (err) {
      alert('Upload failed. Please try again.');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const toggleFeatured = async (item) => {
    try {
      await axiosInstance.put(`/gallery/${item._id}`, { isFeatured: !item.isFeatured });
      fetchItems();
    } catch (err) {
      console.error('Toggle failed:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this image from gallery?')) return;
    try {
      await axiosInstance.delete(`/gallery/${id}`);
      fetchItems();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCat = filterCategory === 'All' || item.category === filterCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.location?.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [items, searchQuery, filterCategory]);

  const carouselCount = items.filter((i) => i.isFeatured).length;

  return (
    <div className="w-full pb-10 space-y-5">
      {/* Top 2 Domiex Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between h-28">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <FaImages size={13} />
            </div>
            <span className="text-xs sans-medium text-gray-500">Total Gallery Photos</span>
          </div>
          <div>
            <span className="inline-block text-2xl dm-sans-bold text-gray-900 pb-1 border-b-2 border-sky-500">
              {items.length}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between h-28">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#8ab645] text-white flex items-center justify-center shrink-0 shadow-xs">
              <FaStar size={13} />
            </div>
            <span className="text-xs sans-medium text-gray-500">Featured Carousel Slides</span>
          </div>
          <div>
            <span className="inline-block text-2xl dm-sans-bold text-gray-900 pb-1 border-b-2 border-[#8ab645]">
              {carouselCount}
            </span>
          </div>
        </div>
      </div>

      {/* Upload Form Card */}
      <form
        onSubmit={handleUpload}
        className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-5"
      >
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="w-9 h-9 rounded-xl bg-[#8ab645]/12 text-[#6f9a2e] flex items-center justify-center shrink-0">
            <FaCloudUploadAlt size={17} />
          </div>
          <div>
            <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">Upload Project Photos</h3>
            <p className="text-xs sans-medium text-gray-400">
              Upload multiple project photos at once and pin highlights to the hero carousel
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Project / Batch Title <span className="text-gray-400 lowercase">(optional)</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 500kW Industrial Rooftop Solar"
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm dm-sans-bold text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="Solar Projects">Solar Projects</option>
              <option value="Industrial EPC">Industrial EPC</option>
              <option value="Street Light & Pump">Street Light &amp; Pump</option>
              <option value="Events & Team">Events &amp; Team</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Gazipur, Dhaka"
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
            />
          </div>
        </div>

        {/* Multi-File Dropzone */}
        <div className="relative border-2 border-dashed border-gray-200 hover:border-[#8ab645] rounded-2xl p-6 text-center bg-[#f8fafc] transition-colors">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="space-y-1">
            <FaCloudUploadAlt className="mx-auto text-3xl text-[#8ab645]" />
            <p className="text-sm dm-sans-bold text-gray-700">
              Click or drag multiple images here to upload
            </p>
            <p className="text-xs sans-medium text-gray-400">
              Select up to 20 images at once (JPG, PNG, WEBP • Max 10MB each)
            </p>
          </div>
        </div>

        {/* Selected Images Preview Grid */}
        {selectedFiles.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs dm-sans-bold text-gray-700">
                Selected Images ({selectedFiles.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  selectedFiles.forEach(({ preview }) => URL.revokeObjectURL(preview));
                  setSelectedFiles([]);
                }}
                className="text-xs text-red-500 hover:underline dm-sans-bold cursor-pointer"
              >
                Clear All
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {selectedFiles.map((item, idx) => (
                <div key={idx} className="relative group h-24 rounded-xl overflow-hidden border border-gray-200 bg-gray-100">
                  <img src={item.preview} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeSelectedFile(idx)}
                    title="Remove image"
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
                  >
                    <FaTimes size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-gray-100">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm sans-medium text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="rounded text-[#8ab645]"
            />
            Show in Top Hero Carousel
          </label>

          <button
            type="submit"
            disabled={uploading || selectedFiles.length === 0}
            className="w-full sm:w-auto bg-[#8ab645] hover:bg-[#769e38] disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-xs sm:text-sm dm-sans-bold transition-colors shadow-xs cursor-pointer"
          >
            {uploading
              ? `Uploading ${selectedFiles.length} Image${selectedFiles.length > 1 ? 's' : ''}...`
              : `Upload ${selectedFiles.length > 0 ? `(${selectedFiles.length}) ` : ''}to Gallery`}
          </button>
        </div>
      </form>

      {/* Gallery Items Section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-4 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">Gallery Showcase</h3>
            <p className="text-xs sans-medium text-gray-400">
              Showing {filteredItems.length} of {items.length} photos
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative sm:w-60">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or location..."
                className="w-full bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs sans-medium text-gray-700 focus:outline-none transition-all"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl px-3.5 py-2 text-xs dm-sans-bold text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Solar Projects">Solar Projects</option>
              <option value="Industrial EPC">Industrial EPC</option>
              <option value="Street Light & Pump">Street Light &amp; Pump</option>
              <option value="Events & Team">Events &amp; Team</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <FaSpinner className="animate-spin text-[#8ab645] text-3xl mb-3" />
            <p className="text-xs sm:text-sm dm-sans-bold text-gray-500">Loading gallery...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-sm sans-medium text-gray-400">No gallery photos found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-md transition-all"
              >
                <div className="relative h-48 bg-gray-100">
                  <img
                    src={resolveImageUrl(item.imageUrl)}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  {item.isFeatured && (
                    <span className="absolute top-3 left-3 bg-[#8ab645] text-white text-[10px] dm-sans-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">
                      Carousel Slide
                    </span>
                  )}
                </div>

                <div className="p-4 flex items-center justify-between gap-3 bg-[#f8fafc]">
                  <div className="min-w-0">
                    <p className="text-[10px] dm-sans-bold uppercase tracking-wider text-[#6f9a2e]">
                      {item.category}
                    </p>
                    <h4 className="dm-sans-bold text-gray-900 text-sm truncate mt-0.5">
                      {item.title || 'Project Photo'}
                    </h4>
                    <p className="text-xs sans-medium text-gray-400 flex items-center gap-1 mt-0.5 truncate">
                      <FaMapMarkerAlt className="shrink-0" /> {item.location}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => toggleFeatured(item)}
                      title="Toggle Carousel Featured"
                      className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                        item.isFeatured
                          ? 'border-[#8ab645] bg-[#8ab645]/12 text-[#6f9a2e]'
                          : 'border-gray-200 bg-white text-gray-400 hover:text-gray-700'
                      }`}
                    >
                      <FaStar size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      title="Delete"
                      className="p-2 rounded-lg border border-gray-200 bg-white text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <FaTrash size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageGallery;