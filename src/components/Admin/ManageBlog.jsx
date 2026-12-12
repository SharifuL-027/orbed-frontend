import React, { useState, useEffect, useMemo } from 'react';
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaStar,
  FaCloudUploadAlt,
  FaNewspaper,
  FaSearch,
  FaSpinner,
  FaTimes
} from 'react-icons/fa';
import axiosInstance from '../../api/axiosInstance';

const ManageBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [formData, setFormData] = useState({
    title: '',
    category: 'Solar Insights',
    author: 'Orbed Engineering Team',
    readTime: '4 min read',
    excerpt: '',
    content: '',
    isFeatured: false,
  });
  const [coverFile, setCoverFile] = useState(null);
  const [preview, setPreview] = useState('');

  const resolveImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    const base = (axiosInstance.defaults.baseURL || '').replace(/\/api\/?$/, '');
    return `${base}${url}`;
  };

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/blogs');
      setBlogs(Array.isArray(res.data) ? res.data : (res.data?.blogs || res.data?.data || []));
    } catch (err) {
      console.error('Failed to fetch blogs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      title: '',
      category: 'Solar Insights',
      author: 'Orbed Engineering Team',
      readTime: '4 min read',
      excerpt: '',
      content: '',
      isFeatured: false,
    });
    setCoverFile(null);
    setPreview('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingId && !coverFile) return alert('Please select a cover image.');
    setSubmitting(true);

    const data = new FormData();
    Object.entries(formData).forEach(([key, val]) => data.append(key, val));
    if (coverFile) data.append('coverImage', coverFile);

    try {
      if (editingId) {
        await axiosInstance.put(`/blogs/${editingId}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await axiosInstance.post('/blogs', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      resetForm();
      fetchBlogs();
    } catch (err) {
      alert('Failed to save blog post.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (blog) => {
    setEditingId(blog._id);
    setFormData({
      title: blog.title,
      category: blog.category,
      author: blog.author,
      readTime: blog.readTime,
      excerpt: blog.excerpt,
      content: blog.content,
      isFeatured: blog.isFeatured,
    });
    setCoverFile(null);
    setPreview(resolveImageUrl(blog.coverImage));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFeatured = async (blog) => {
    try {
      await axiosInstance.put(`/blogs/${blog._id}`, { isFeatured: !blog.isFeatured });
      fetchBlogs();
    } catch (err) {
      console.error('Toggle failed:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog post permanently?')) return;
    try {
      await axiosInstance.delete(`/blogs/${id}`);
      fetchBlogs();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      const matchesCat = categoryFilter === 'All' || b.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        b.title?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q) ||
        b.excerpt?.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [blogs, searchQuery, categoryFilter]);

  const featuredCount = blogs.filter((b) => b.isFeatured).length;

  const summaryCards = [
    {
      title: 'Total Articles',
      value: blogs.length,
      icon: FaNewspaper,
      iconBg: 'bg-purple-500',
      underline: 'border-purple-500',
    },
    {
      title: 'Featured Stories',
      value: featuredCount,
      icon: FaStar,
      iconBg: 'bg-[#8ab645]',
      underline: 'border-[#8ab645]',
    },
    {
      title: 'Topic Categories',
      value: 4,
      icon: FaEdit,
      iconBg: 'bg-sky-500',
      underline: 'border-sky-500',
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

      {/* Create / Edit Blog Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-5"
      >
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#8ab645]/12 text-[#6f9a2e] flex items-center justify-center shrink-0">
              <FaNewspaper size={15} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">
                {editingId ? 'Edit Article' : 'Publish New Article'}
              </h3>
              <p className="text-xs sans-medium text-gray-400">
                Share solar engineering guides, case studies, and company news
              </p>
            </div>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs dm-sans-bold text-gray-500 hover:text-red-500 flex items-center gap-1 cursor-pointer"
            >
              <FaTimes size={12} /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Article Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. How Industrial Net Metering Reduces Factory Bills in BD"
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm dm-sans-bold text-gray-700 focus:outline-none transition-all cursor-pointer"
            >
              <option value="Solar Insights">Solar Insights</option>
              <option value="EPC Engineering">EPC Engineering</option>
              <option value="Industry News">Industry News</option>
              <option value="Sustainability">Sustainability</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Read Time
            </label>
            <input
              type="text"
              value={formData.readTime}
              onChange={(e) => setFormData({ ...formData, readTime: e.target.value })}
              placeholder="e.g. 5 min read"
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Author Name
            </label>
            <input
              type="text"
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Short Summary / Excerpt *
            </label>
            <input
              type="text"
              required
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              placeholder="1–2 sentence preview shown on the blog card..."
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
            Full Article Content *
          </label>
          <textarea
            rows="5"
            required
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="Write the full blog content here..."
            className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
          />
        </div>

        {/* Cover Image Upload */}
        <div className="relative border-2 border-dashed border-gray-200 hover:border-[#8ab645] rounded-2xl p-5 text-center bg-[#f8fafc] transition-colors">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          {preview ? (
            <img src={preview} alt="Cover Preview" className="h-36 mx-auto rounded-xl object-cover shadow-xs" />
          ) : (
            <div className="space-y-1">
              <FaCloudUploadAlt className="mx-auto text-3xl text-[#8ab645]" />
              <p className="text-sm dm-sans-bold text-gray-700">Click or drag a cover image</p>
              <p className="text-xs sans-medium text-gray-400">Recommended 16:9 ratio (JPG, PNG, WEBP)</p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-gray-100">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm sans-medium text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isFeatured}
              onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
              className="rounded text-[#8ab645] focus:ring-[#8ab645]"
            />
            Pin as Featured Top Story
          </label>

          <div className="flex items-center justify-end gap-3">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm dm-sans-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#8ab645] hover:bg-[#769e38] disabled:opacity-60 text-white px-6 py-2.5 rounded-xl text-xs sm:text-sm dm-sans-bold transition-colors shadow-xs cursor-pointer"
            >
              <FaPlus size={12} /> {submitting ? 'Saving...' : editingId ? 'Update Article' : 'Publish Article'}
            </button>
          </div>
        </div>
      </form>

      {/* Published Blogs Section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-4 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">Published Articles</h3>
            <p className="text-xs sans-medium text-gray-400">
              Showing {filteredBlogs.length} of {blogs.length} posts
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative sm:w-60">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or author..."
                className="w-full bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs sans-medium text-gray-700 focus:outline-none transition-all"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl px-3.5 py-2 text-xs dm-sans-bold text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Solar Insights">Solar Insights</option>
              <option value="EPC Engineering">EPC Engineering</option>
              <option value="Industry News">Industry News</option>
              <option value="Sustainability">Sustainability</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <FaSpinner className="animate-spin text-[#8ab645] text-3xl mb-3" />
            <p className="text-xs sm:text-sm dm-sans-bold text-gray-500">Loading articles...</p>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-sm sans-medium text-gray-400">No blog articles found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBlogs.map((blog) => (
              <div
                key={blog._id}
                className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 bg-gray-100">
                    <img
                      src={resolveImageUrl(blog.coverImage)}
                      alt={blog.title}
                      className="w-full h-full object-cover"
                    />
                    {blog.isFeatured && (
                      <span className="absolute top-3 left-3 bg-[#8ab645] text-white text-[10px] dm-sans-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">
                        Featured Story
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] dm-sans-bold uppercase tracking-wider text-[#6f9a2e]">
                      {blog.category}
                    </span>
                    <h4 className="dm-sans-bold text-gray-900 text-sm sm:text-base mt-1 line-clamp-2">
                      {blog.title}
                    </h4>
                    <p className="text-xs sans-medium text-gray-500 mt-1.5 line-clamp-2">
                      {blog.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-gray-100 bg-[#f8fafc] flex items-center justify-between gap-2">
                  <span className="text-[11px] sans-medium text-gray-400 truncate">
                    {blog.author} • {blog.readTime}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => toggleFeatured(blog)}
                      title="Pin Featured Story"
                      className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                        blog.isFeatured
                          ? 'border-[#8ab645] bg-[#8ab645]/12 text-[#6f9a2e]'
                          : 'border-gray-200 bg-white text-gray-400 hover:text-gray-700'
                      }`}
                    >
                      <FaStar size={12} />
                    </button>
                    <button
                      onClick={() => handleEdit(blog)}
                      title="Edit"
                      className="p-2 rounded-lg border border-gray-200 bg-white text-sky-600 hover:bg-sky-50 transition-colors cursor-pointer"
                    >
                      <FaEdit size={12} />
                    </button>
                    <button
                      onClick={() => handleDelete(blog._id)}
                      title="Delete"
                      className="p-2 rounded-lg border border-gray-200 bg-white text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <FaTrash size={12} />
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

export default ManageBlogs;