import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaSpinner,
  FaTimes,
  FaTags,
  FaSearch,
  FaLayerGroup
} from 'react-icons/fa';
import axiosInstance from '../../api/axiosInstance';

const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({ name: '', description: '' });
  const [editId, setEditId] = useState(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/categories');
      setCategories(Array.isArray(res.data) ? res.data : (res.data?.categories || res.data?.data || []));
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    document.body.style.overflow = isModalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  const handleOpenAdd = () => {
    setFormData({ name: '', description: '' });
    setEditId(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (category) => {
    setFormData({ name: category.name, description: category.description || '' });
    setEditId(category._id);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({ name: '', description: '' });
    setEditId(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editId) {
        await axiosInstance.put(`/categories/${editId}`, formData);
      } else {
        await axiosInstance.post('/categories', formData);
      }
      fetchCategories();
      handleCloseModal();
    } catch (error) {
      console.error('Error saving category:', error);
      alert('Failed to save category. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await axiosInstance.delete(`/categories/${id}`);
        fetchCategories();
      } catch (error) {
        console.error('Error deleting category:', error);
        alert('Failed to delete category.');
      }
    }
  };

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }, [categories, searchQuery]);

  const withDescriptionCount = categories.filter((c) => Boolean(c.description?.trim())).length;

  const badgeColors = [
    'bg-amber-50 text-amber-600',
    'bg-sky-50 text-sky-600',
    'bg-green-50 text-[#6f9a2e]',
    'bg-purple-50 text-purple-600',
  ];

  return (
    <div className="w-full pb-10 space-y-5">
      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between h-28">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <FaTags size={13} />
            </div>
            <span className="text-xs sans-medium text-gray-500">Total Categories</span>
          </div>
          <div>
            <span className="inline-block text-2xl dm-sans-bold text-gray-900 pb-1 border-b-2 border-amber-500">
              {categories.length}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between h-28">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#8ab645] text-white flex items-center justify-center shrink-0 shadow-xs">
              <FaLayerGroup size={13} />
            </div>
            <span className="text-xs sans-medium text-gray-500">Described Categories</span>
          </div>
          <div>
            <span className="inline-block text-2xl dm-sans-bold text-gray-900 pb-1 border-b-2 border-[#8ab645]">
              {withDescriptionCount}
            </span>
          </div>
        </div>
      </div>

      {/* Categories Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden"
      >
        {/* Toolbar */}
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FaTags size={15} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">All Categories</h3>
              <p className="text-xs sans-medium text-gray-400">
                Organize solar panels, inverters, batteries &amp; accessories
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative sm:w-64">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search category..."
                className="w-full bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs sans-medium text-gray-700 focus:outline-none transition-all"
              />
            </div>

            <button
              onClick={handleOpenAdd}
              className="bg-[#8ab645] hover:bg-[#769e38] text-white px-5 py-2.5 rounded-xl dm-sans-bold text-xs transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <FaPlus size={11} /> Add New Category
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 px-4">
            <FaSpinner className="animate-spin text-[#8ab645] text-3xl mb-3" />
            <p className="text-gray-500 dm-sans-bold text-xs sm:text-sm">Loading categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="text-center py-20 px-4">
            <p className="text-gray-400 text-sm sans-medium">
              No categories found. Click "Add New Category" to create one.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden grid grid-cols-1 gap-3 p-4 bg-[#f8fafc]/50">
              {filteredCategories.map((cat, idx) => (
                <div
                  key={cat._id}
                  className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center dm-sans-bold text-xs shrink-0 ${
                        badgeColors[idx % badgeColors.length]
                      }`}
                    >
                      {(cat.name || 'C').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="dm-sans-bold text-sm text-gray-900 break-words">{cat.name}</p>
                      <p className="mt-1 text-xs sans-medium text-gray-500 line-clamp-2 break-words">
                        {cat.description || 'No description provided'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleOpenEdit(cat)}
                      className="text-sky-600 hover:bg-sky-50 p-2 rounded-lg transition-colors cursor-pointer"
                      title="Edit"
                    >
                      <FaEdit size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat._id)}
                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors cursor-pointer"
                      title="Delete"
                    >
                      <FaTrashAlt size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f8fafc] border-b border-gray-100 text-gray-500 text-[11px] dm-sans-bold uppercase tracking-wider">
                    <th className="py-3.5 px-5 w-1/3">Category Name</th>
                    <th className="py-3.5 px-5 w-2/4">Description</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredCategories.map((cat, idx) => (
                    <tr key={cat._id} className="hover:bg-[#f8fafc] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center dm-sans-bold text-xs shrink-0 ${
                              badgeColors[idx % badgeColors.length]
                            }`}
                          >
                            {(cat.name || 'C').charAt(0).toUpperCase()}
                          </div>
                          <span className="dm-sans-bold text-gray-900 truncate max-w-[16rem]">
                            {cat.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-xs sans-medium text-gray-600">
                        <div className="truncate max-w-md">
                          {cat.description || 'No description provided'}
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEdit(cat)}
                          className="text-sky-600 hover:bg-sky-50 p-2 rounded-xl transition-colors mr-1 cursor-pointer"
                          title="Edit"
                        >
                          <FaEdit size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(cat._id)}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <FaTrashAlt size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </motion.div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseModal}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full sm:max-w-lg max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl border border-gray-100 shadow-2xl overflow-hidden"
            >
              <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-[#f8fafc] shrink-0">
                <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">
                  {editId ? 'Edit Category' : 'Add New Category'}
                </h3>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
                <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
                  <div>
                    <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white px-4 py-3 rounded-xl focus:outline-none focus:border-[#8ab645] transition-all text-sm sans-medium"
                      placeholder="e.g. Solar Panels"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
                      Description (Optional)
                    </label>
                    <textarea
                      name="description"
                      rows="3"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white px-4 py-3 rounded-xl focus:outline-none focus:border-[#8ab645] transition-all text-sm sans-medium resize-none"
                      placeholder="Brief description of this category..."
                    />
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 p-4 sm:px-6 border-t border-gray-100 bg-[#f8fafc] shrink-0">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="w-full sm:w-auto px-5 py-2.5 text-gray-600 dm-sans-bold text-xs sm:text-sm hover:bg-gray-200/70 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto bg-[#8ab645] text-white px-7 py-2.5 rounded-xl dm-sans-bold text-xs sm:text-sm hover:bg-[#769e38] shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <FaSpinner className="animate-spin" /> Saving...
                      </>
                    ) : (
                      <>{editId ? 'Update Category' : 'Save Category'}</>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageCategories;