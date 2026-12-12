import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaSpinner,
  FaTimes,
  FaBoxOpen,
  FaImage,
  FaFilePdf,
  FaExternalLinkAlt,
  FaSearch,
  FaTags
} from 'react-icons/fa';
import axiosInstance from '../../api/axiosInstance';

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    features: [''],
    images: [],
    pdfFile: null,
    pdfUrl: '',
  });
  const [editId, setEditId] = useState(null);
  const [previewImages, setPreviewImages] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        axiosInstance.get('/products'),
        axiosInstance.get('/categories'),
      ]);

      const productsArray = Array.isArray(prodRes.data)
        ? prodRes.data
        : (prodRes.data.products || prodRes.data.data || []);

      const categoriesArray = Array.isArray(catRes.data)
        ? catRes.data
        : (catRes.data.categories || catRes.data.data || []);

      setProducts(productsArray);
      setCategories(categoriesArray);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    document.body.style.overflow = isModalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      category: '',
      description: '',
      features: [''],
      images: [],
      pdfFile: null,
      pdfUrl: '',
    });
    setPreviewImages([]);
    setEditId(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product) => {
    setFormData({
      name: product.name,
      category: product.category?._id || product.category,
      description: product.description || '',
      features: product.features && product.features.length > 0 ? product.features : [''],
      images: [],
      pdfFile: null,
      pdfUrl: product.pdfUrl || '',
    });
    setPreviewImages(product.imageUrls || []);
    setEditId(product._id);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({
      name: '',
      category: '',
      description: '',
      features: [''],
      images: [],
      pdfFile: null,
      pdfUrl: '',
    });
    setPreviewImages([]);
    setEditId(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 5) {
      alert('You can only upload up to 5 images.');
      return;
    }
    if (files.length > 0) {
      setFormData((prev) => ({ ...prev, images: files }));
      const previews = files.map((file) => URL.createObjectURL(file));
      setPreviewImages(previews);
    }
  };

  const handlePdfFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please select a valid PDF file.');
        return;
      }
      setFormData((prev) => ({ ...prev, pdfFile: file }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('category', formData.category);
    submitData.append('description', formData.description);

    if (formData.features && formData.features.length > 0) {
      const validFeatures = formData.features.filter((f) => f.trim() !== '');
      submitData.append('features', JSON.stringify(validFeatures));
    }

    if (formData.images && formData.images.length > 0) {
      formData.images.forEach((image) => {
        submitData.append('imageUrls', image);
      });
    }

    if (formData.pdfFile) {
      submitData.append('pdf', formData.pdfFile);
    } else {
      submitData.append('pdfUrl', formData.pdfUrl || '');
    }

    try {
      if (editId) {
        await axiosInstance.put(`/products/${editId}`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await axiosInstance.post('/products', submitData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      fetchData();
      handleCloseModal();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axiosInstance.delete(`/products/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product.');
      }
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === 'All' ||
        p.category === selectedCategory ||
        p.category?._id === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [products, searchQuery, selectedCategory]);

  const withPdfCount = products.filter((p) => Boolean(p.pdfUrl)).length;

  const summaryCards = [
    {
      title: 'Total Products',
      value: products.length,
      icon: FaBoxOpen,
      iconBg: 'bg-sky-500',
      underline: 'border-sky-500',
    },
    {
      title: 'Active Categories',
      value: categories.length,
      icon: FaTags,
      iconBg: 'bg-amber-500',
      underline: 'border-amber-500',
    },
    {
      title: 'Datasheets Attached',
      value: withPdfCount,
      icon: FaFilePdf,
      iconBg: 'bg-[#8ab645]',
      underline: 'border-[#8ab645]',
    },
  ];

  return (
    <div className="w-full pb-10 space-y-5">
      {/* Top 3 Domiex Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between h-28"
            >
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-lg ${card.iconBg} text-white flex items-center justify-center shrink-0 shadow-xs`}>
                  <Icon size={13} />
                </div>
                <span className="text-xs sans-medium text-gray-500">{card.title}</span>
              </div>
              <div>
                <span className={`inline-block text-2xl dm-sans-bold text-gray-900 pb-1 border-b-2 ${card.underline}`}>
                  {card.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Products Inventory Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden"
      >
        {/* Toolbar */}
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <FaBoxOpen size={15} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">Inventory List</h3>
              <p className="text-xs sans-medium text-gray-400">
                Showing {filteredProducts.length} of {products.length} solar products
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative sm:w-56">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search product..."
                className="w-full bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs sans-medium text-gray-700 focus:outline-none transition-all"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl px-3.5 py-2 text-xs dm-sans-bold text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <button
              onClick={handleOpenAdd}
              className="bg-[#8ab645] hover:bg-[#769e38] text-white px-5 py-2.5 rounded-xl dm-sans-bold text-xs transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <FaPlus size={11} /> Add New Product
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <FaSpinner className="animate-spin text-[#8ab645] text-3xl mb-3" />
            <p className="text-gray-500 dm-sans-bold text-xs sm:text-sm">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm sans-medium">
              No products found. Click "Add New Product" to create one.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card Layout */}
            <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#f8fafc]/50">
              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    {product.imageUrls && product.imageUrls.length > 0 ? (
                      <img
                        src={product.imageUrls[0]}
                        alt={product.name}
                        className="w-14 h-14 rounded-xl object-cover border border-gray-100 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                        <FaImage />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="dm-sans-bold text-sm text-gray-900 line-clamp-2 break-words">
                        {product.name}
                      </p>
                      <span className="mt-1 inline-block bg-[#8ab645]/12 text-[#5f8327] px-2.5 py-0.5 rounded-full text-[11px] dm-sans-bold">
                        {product.category?.name || 'Uncategorized'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    {product.pdfUrl ? (
                      <a
                        href={product.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1.5 rounded-xl text-xs dm-sans-bold"
                      >
                        <FaFilePdf /> Datasheet
                      </a>
                    ) : (
                      <span className="text-gray-400 text-xs sans-medium">No PDF</span>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(product)}
                        className="text-sky-600 hover:bg-sky-50 p-2 rounded-lg transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <FaEdit size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <FaTrashAlt size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table Layout */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f8fafc] border-b border-gray-100 text-gray-500 text-[11px] dm-sans-bold uppercase tracking-wider">
                    <th className="py-3.5 px-5 w-16">Image</th>
                    <th className="py-3.5 px-5">Product Name</th>
                    <th className="py-3.5 px-5">Category</th>
                    <th className="py-3.5 px-5">Datasheet</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredProducts.map((product) => (
                    <tr key={product._id} className="hover:bg-[#f8fafc] transition-colors">
                      <td className="py-3.5 px-5">
                        {product.imageUrls && product.imageUrls.length > 0 ? (
                          <img
                            src={product.imageUrls[0]}
                            alt={product.name}
                            className="w-11 h-11 rounded-xl object-cover border border-gray-100"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400">
                            <FaImage />
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-5 dm-sans-bold text-gray-900">
                        <div className="max-w-xs lg:max-w-md truncate">{product.name}</div>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="bg-[#8ab645]/12 text-[#5f8327] px-3 py-1 rounded-full text-xs dm-sans-bold">
                          {product.category?.name || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        {product.pdfUrl ? (
                          <a
                            href={product.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-xl text-xs dm-sans-bold transition-colors"
                          >
                            <FaFilePdf /> View PDF
                          </a>
                        ) : (
                          <span className="text-gray-400 text-xs sans-medium">No PDF</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleOpenEdit(product)}
                          className="text-sky-600 hover:bg-sky-50 p-2 rounded-xl transition-colors mr-1 cursor-pointer"
                          title="Edit"
                        >
                          <FaEdit size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(product._id)}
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

      {/* Add/Edit Product Modal */}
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
              className="bg-white w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl border border-gray-100 shadow-2xl overflow-hidden"
            >
              <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-[#f8fafc] shrink-0">
                <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">
                  {editId ? 'Edit Product' : 'Add New Product'}
                </h3>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
                <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#8ab645] transition-all text-sm sans-medium"
                        placeholder="e.g. 500W Solar Panel"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
                        Category *
                      </label>
                      <select
                        name="category"
                        required
                        value={formData.category}
                        onChange={handleInputChange}
                        className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#8ab645] transition-all text-sm dm-sans-bold text-gray-700 cursor-pointer"
                      >
                        <option value="">Select a category</option>
                        {categories.map((cat) => (
                          <option key={cat._id} value={cat._id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
                      Description
                    </label>
                    <textarea
                      name="description"
                      rows="3"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#8ab645] transition-all text-sm sans-medium resize-none"
                      placeholder="Detailed product description..."
                    />
                  </div>

                  {/* Key Features */}
                  <div>
                    <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-2">
                      Key Features (Bullet Points)
                    </label>
                    {formData.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 mb-2">
                        <div className="h-2 w-2 rounded-full bg-[#8ab645] shrink-0" />
                        <input
                          type="text"
                          value={feature}
                          onChange={(e) => {
                            const newFeatures = [...formData.features];
                            newFeatures[index] = e.target.value;
                            setFormData({ ...formData, features: newFeatures });
                          }}
                          placeholder={`Feature ${index + 1}`}
                          className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white rounded-xl px-3.5 py-2 focus:border-[#8ab645] focus:outline-none text-sm sans-medium"
                        />
                        {formData.features.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const newFeatures = formData.features.filter((_, i) => i !== index);
                              setFormData({ ...formData, features: newFeatures });
                            }}
                            className="text-red-400 hover:text-red-600 dm-sans-bold px-2 py-1 transition-colors cursor-pointer"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, features: [...formData.features, ''] })}
                      className="text-xs text-[#6f9a2e] dm-sans-bold hover:underline mt-1 inline-block cursor-pointer"
                    >
                      + Add Another Feature
                    </button>
                  </div>

                  {/* Multiple Image Upload */}
                  <div>
                    <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-2">
                      Product Images (Up to 5)
                    </label>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-3 flex-wrap">
                        {previewImages.length > 0 ? (
                          previewImages.map((src, index) => (
                            <div
                              key={index}
                              className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-gray-200 shrink-0"
                            >
                              <img src={src} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                            </div>
                          ))
                        ) : (
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#f8fafc] border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-400 shrink-0">
                            <FaImage size={20} />
                          </div>
                        )}
                      </div>

                      <div>
                        <input
                          type="file"
                          name="imageUrls"
                          onChange={handleFileChange}
                          accept="image/*"
                          multiple
                          className="block w-full text-xs sans-medium text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:dm-sans-bold file:bg-[#8ab645]/12 file:text-[#5f8327] hover:file:bg-[#8ab645]/20 transition-colors cursor-pointer"
                        />
                        <p className="text-[11px] sans-medium text-gray-400 mt-1.5">
                          Hold Ctrl/Cmd to select multiple images (Max 5).
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Datasheet PDF Section */}
                  <div className="p-4 rounded-2xl bg-[#f8fafc] border border-gray-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs dm-sans-bold text-gray-800 flex items-center gap-2">
                        <FaFilePdf className="text-red-500" /> Product Datasheet PDF (Optional)
                      </label>
                      {formData.pdfUrl && !formData.pdfFile && (
                        <div className="flex items-center gap-3">
                          <a
                            href={formData.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs dm-sans-bold text-[#6f9a2e] hover:underline flex items-center gap-1"
                          >
                            Current PDF <FaExternalLinkAlt size={10} />
                          </a>
                          <button
                            type="button"
                            onClick={() => setFormData((prev) => ({ ...prev, pdfUrl: '' }))}
                            className="text-xs dm-sans-bold text-red-500 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handlePdfFileChange}
                        className="block w-full text-xs sans-medium text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:dm-sans-bold file:bg-red-50 file:text-red-600 hover:file:bg-red-100 transition-colors cursor-pointer"
                      />
                      {formData.pdfFile && (
                        <p className="text-xs text-emerald-600 dm-sans-bold mt-1.5">
                          Selected file: {formData.pdfFile.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <input
                        type="url"
                        name="pdfUrl"
                        value={formData.pdfUrl}
                        onChange={handleInputChange}
                        placeholder="Or paste direct Cloudinary PDF link (https://...)"
                        className="w-full bg-white border border-gray-200 px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-[#8ab645] text-xs sans-medium text-gray-700"
                      />
                    </div>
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
                      <>{editId ? 'Update Product' : 'Save Product'}</>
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

export default ManageProducts;