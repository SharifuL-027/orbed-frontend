import React, { useState, useEffect, useMemo } from 'react';
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaBriefcase,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaSearch,
  FaSpinner,
  FaTimes
} from 'react-icons/fa';
import axiosInstance from '../../api/axiosInstance';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formData, setFormData] = useState({
    title: '',
    type: 'Full-Time',
    location: 'Dhaka, Bangladesh',
    department: 'Engineering',
    description: '',
    isActive: true,
  });

  const fetchAllJobs = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/jobs?all=true');
      setJobs(Array.isArray(res.data) ? res.data : (res.data?.jobs || res.data?.data || []));
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllJobs();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      title: '',
      type: 'Full-Time',
      location: 'Dhaka, Bangladesh',
      department: 'Engineering',
      description: '',
      isActive: true,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axiosInstance.put(`/jobs/${editingId}`, formData);
      } else {
        await axiosInstance.post('/jobs', formData);
      }
      resetForm();
      fetchAllJobs();
    } catch (err) {
      alert('Failed to save job post.');
      console.error(err);
    }
  };

  const handleEdit = (job) => {
    setEditingId(job._id);
    setFormData({
      title: job.title,
      type: job.type,
      location: job.location,
      department: job.department || '',
      description: job.description || '',
      isActive: job.isActive,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleStatus = async (job) => {
    try {
      await axiosInstance.put(`/jobs/${job._id}`, { isActive: !job.isActive });
      fetchAllJobs();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job post?')) return;
    try {
      await axiosInstance.delete(`/jobs/${id}`);
      fetchAllJobs();
    } catch (err) {
      console.error('Failed to delete job:', err);
    }
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((j) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && j.isActive) ||
        (statusFilter === 'Closed' && !j.isActive);
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        j.title?.toLowerCase().includes(q) ||
        j.department?.toLowerCase().includes(q) ||
        j.location?.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [jobs, searchQuery, statusFilter]);

  const activeJobsCount = jobs.filter((j) => j.isActive).length;
  const closedJobsCount = jobs.length - activeJobsCount;

  const summaryCards = [
    {
      title: 'Total Positions',
      value: jobs.length,
      icon: FaBriefcase,
      iconBg: 'bg-blue-600',
      underline: 'border-blue-600',
    },
    {
      title: 'Active Openings',
      value: activeJobsCount,
      icon: FaCheckCircle,
      iconBg: 'bg-[#8ab645]',
      underline: 'border-[#8ab645]',
    },
    {
      title: 'Closed Positions',
      value: closedJobsCount,
      icon: FaTimesCircle,
      iconBg: 'bg-gray-500',
      underline: 'border-gray-500',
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

      {/* Add / Edit Job Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-4"
      >
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <FaBriefcase size={15} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">
                {editingId ? 'Edit Job Post' : 'Post a New Job'}
              </h3>
              <p className="text-xs sans-medium text-gray-400">
                Create, edit, or toggle openings displayed on the Careers page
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
          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Solar Engineer"
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Employment Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm dm-sans-bold text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g. Dhaka, Bangladesh"
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Department
            </label>
            <input
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              placeholder="e.g. EPC Engineering"
              className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] dm-sans-bold uppercase tracking-wider text-gray-500 mb-1.5">
            Short Role Summary
          </label>
          <textarea
            rows="2"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief responsibilities or qualifications..."
            className="w-full bg-[#f6f8fa] border border-gray-200/80 focus:bg-white focus:border-[#8ab645] rounded-xl px-3.5 py-2.5 text-sm sans-medium text-gray-800 focus:outline-none transition-all"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-gray-100">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm sans-medium text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded text-[#8ab645] focus:ring-[#8ab645]"
            />
            Visible on Careers Page (Active)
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#8ab645] hover:bg-[#769e38] text-white px-6 py-2.5 rounded-xl text-xs sm:text-sm dm-sans-bold transition-colors shadow-xs cursor-pointer"
            >
              <FaPlus size={11} /> {editingId ? 'Update Job' : 'Publish Job'}
            </button>
          </div>
        </div>
      </form>

      {/* Jobs List Card */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">Posted Openings</h3>
            <p className="text-xs sans-medium text-gray-400">
              Showing {filteredJobs.length} of {jobs.length} positions
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative sm:w-60">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or department..."
                className="w-full bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs sans-medium text-gray-700 focus:outline-none transition-all"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl px-3.5 py-2 text-xs dm-sans-bold text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Active">Active Only</option>
              <option value="Closed">Closed Only</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <FaSpinner className="animate-spin text-[#8ab645] text-3xl mb-3" />
            <p className="text-xs sm:text-sm dm-sans-bold text-gray-500">Loading jobs...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <p className="p-8 text-center text-sm sans-medium text-gray-400">
            No job posts found. Add your first position above.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredJobs.map((job) => (
              <div
                key={job._id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#f8fafc] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h4 className="dm-sans-bold text-sm sm:text-base text-gray-900">{job.title}</h4>
                    <span
                      className={`text-[10px] dm-sans-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        job.isActive
                          ? 'bg-[#8ab645]/15 text-[#5f8327]'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {job.isActive ? 'Active' : 'Closed'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sans-medium text-gray-500 mt-1.5">
                    <span className="flex items-center gap-1.5">
                      <FaBriefcase className="text-[#8ab645]" /> {job.type}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FaMapMarkerAlt className="text-[#8ab645]" /> {job.location}
                    </span>
                    {job.department && <span>• {job.department}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => handleToggleStatus(job)}
                    title={job.isActive ? 'Close Position' : 'Reopen Position'}
                    className="p-2 rounded-xl border border-gray-200 bg-white text-gray-600 hover:text-[#8ab645] hover:border-[#8ab645] transition-colors cursor-pointer"
                  >
                    {job.isActive ? <FaTimesCircle size={14} /> : <FaCheckCircle size={14} />}
                  </button>
                  <button
                    onClick={() => handleEdit(job)}
                    title="Edit"
                    className="p-2 rounded-xl border border-gray-200 bg-white text-sky-600 hover:bg-sky-50 transition-colors cursor-pointer"
                  >
                    <FaEdit size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(job._id)}
                    title="Delete"
                    className="p-2 rounded-xl border border-gray-200 bg-white text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <FaTrash size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageJobs;