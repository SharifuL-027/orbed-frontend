import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaUserTie,
  FaSpinner,
  FaFileDownload,
  FaEye,
  FaTrashAlt,
  FaTimes,
  FaEnvelope,
  FaPhone,
  FaSearch,
  FaBriefcase,
  FaFileAlt,
  FaCalendarAlt
} from 'react-icons/fa';
import axiosInstance from '../../api/axiosInstance';

const ManageApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('All');

  // Fetch Job Applications
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/careers');

      const appsArray = Array.isArray(res.data)
        ? res.data
        : (res.data.applications || res.data.data || []);

      // Latest applications first
      const sorted = [...appsArray].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setApplications(sorted);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Lock body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = selectedApp ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedApp]);

  // Delete Application
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      try {
        await axiosInstance.delete(`/careers/${id}`);
        if (selectedApp?._id === id) setSelectedApp(null);
        fetchApplications();
      } catch (error) {
        console.error('Error deleting application:', error);
        alert('Failed to delete application.');
      }
    }
  };

  // Supports both Cloudinary full URLs and relative server paths
  const getCvUrl = (app) => {
    if (!app?.cv) return '';
    if (app.cv.startsWith('http://') || app.cv.startsWith('https://')) {
      return app.cv;
    }
    const baseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
    const cleanPath = app.cv.replace(/^\//, '');
    return `${baseUrl}/${cleanPath}`;
  };

  // Unique positions list for filter dropdown
  const positions = useMemo(() => {
    const unique = new Set(
      applications.map((a) => a.position?.trim()).filter(Boolean)
    );
    return ['All', ...Array.from(unique)];
  }, [applications]);

  // Filtered applications based on search & position
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesPosition =
        selectedPosition === 'All' || app.position === selectedPosition;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        app.name?.toLowerCase().includes(q) ||
        app.email?.toLowerCase().includes(q) ||
        app.phone?.toLowerCase().includes(q) ||
        app.position?.toLowerCase().includes(q);
      return matchesPosition && matchesQuery;
    });
  }, [applications, searchQuery, selectedPosition]);

  // Quick KPI stats
  const totalWithCv = applications.filter((a) => Boolean(a.cv)).length;
  const uniqueRolesCount = Math.max(positions.length - 1, 0);

  const summaryCards = [
    {
      title: 'Total Applicants',
      value: applications.length,
      icon: FaUserTie,
      iconBg: 'bg-[#8ab645]',
      underline: 'border-[#8ab645]',
    },
    {
      title: 'Applied Roles',
      value: uniqueRolesCount,
      icon: FaBriefcase,
      iconBg: 'bg-sky-500',
      underline: 'border-sky-500',
    },
    {
      title: 'Resumes Attached',
      value: totalWithCv,
      icon: FaFileAlt,
      iconBg: 'bg-amber-500',
      underline: 'border-amber-500',
    },
  ];

  const avatarColors = [
    'bg-sky-50 text-sky-600',
    'bg-green-50 text-[#6f9a2e]',
    'bg-amber-50 text-amber-600',
    'bg-purple-50 text-purple-600',
    'bg-pink-50 text-pink-600',
  ];

  return (
    <div className="w-full pb-10 space-y-5">
      {/* Top 3 Domiex-Style Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between h-28"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-lg ${card.iconBg} text-white flex items-center justify-center shrink-0 shadow-xs`}
                >
                  <Icon size={13} />
                </div>
                <span className="text-xs sans-medium text-gray-500">
                  {card.title}
                </span>
              </div>
              <div>
                <span
                  className={`inline-block text-2xl dm-sans-bold text-gray-900 pb-1 border-b-2 ${card.underline}`}
                >
                  {card.value}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Main Applications Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] overflow-hidden"
      >
        {/* Card Header + Search & Filter Toolbar */}
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#8ab645]/12 text-[#6f9a2e] flex items-center justify-center shrink-0">
              <FaUserTie size={15} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg dm-sans-bold text-gray-900">
                Received Applications
              </h2>
              <p className="text-xs sans-medium text-gray-400">
                Showing {filteredApplications.length} of {applications.length} candidates
              </p>
            </div>
          </div>

          {/* Search & Position Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative min-w-0 sm:w-64">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email or phone..."
                className="w-full bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs sans-medium text-gray-700 placeholder-gray-400 focus:outline-none transition-all"
              />
            </div>

            <select
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
              className="bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl px-3.5 py-2 text-xs dm-sans-bold text-gray-700 focus:outline-none transition-all cursor-pointer"
            >
              {positions.map((pos, i) => (
                <option key={i} value={pos}>
                  {pos === 'All' ? 'All Positions' : pos}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Loading / Empty / Content States */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 px-4">
            <FaSpinner className="animate-spin text-[#8ab645] text-3xl mb-3" />
            <p className="text-gray-500 dm-sans-bold text-xs sm:text-sm">
              Loading applications...
            </p>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="text-center py-20 px-4">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
              <FaUserTie size={20} />
            </div>
            <h3 className="text-sm dm-sans-bold text-gray-800">
              No Applications Found
            </h3>
            <p className="text-gray-400 text-xs sans-medium mt-1">
              {searchQuery || selectedPosition !== 'All'
                ? 'Try adjusting your search or filter criteria.'
                : 'No job applications have been submitted yet.'}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile & Small Tablet: Responsive Card Grid */}
            <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#f8fafc]/50">
              {filteredApplications.map((app, idx) => (
                <div
                  key={app._id}
                  className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center dm-sans-bold text-sm shrink-0 ${
                            avatarColors[idx % avatarColors.length]
                          }`}
                        >
                          {(app.name || 'C').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm dm-sans-bold text-gray-900 truncate">
                            {app.name}
                          </p>
                          <span className="mt-1 bg-[#8ab645]/12 text-[#5f8327] px-2.5 py-0.5 rounded-full text-[11px] dm-sans-bold inline-block max-w-full truncate">
                            {app.position}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="text-sky-600 hover:bg-sky-50 p-2 rounded-lg transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <FaEye size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(app._id)}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <FaTrashAlt size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-gray-100 space-y-1.5 text-xs sans-medium text-gray-600">
                      <div className="flex items-center gap-2 break-all">
                        <FaEnvelope size={11} className="text-gray-400 shrink-0" />
                        <span>{app.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaPhone size={11} className="text-gray-400 shrink-0" />
                        <span>{app.phone}</span>
                      </div>
                      {app.createdAt && (
                        <div className="flex items-center gap-2 text-gray-400 text-[11px]">
                          <FaCalendarAlt size={10} className="shrink-0" />
                          <span>
                            {new Date(app.createdAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    {app.cv ? (
                      <a
                        href={getCvUrl(app)}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="flex items-center justify-center gap-2 bg-[#f6f8fa] hover:bg-[#8ab645] text-gray-700 hover:text-white border border-gray-200/80 hover:border-[#8ab645] px-4 py-2.5 rounded-xl text-xs dm-sans-bold transition-all w-full"
                      >
                        <FaFileDownload size={12} /> Download CV
                      </a>
                    ) : (
                      <div className="text-center py-2 rounded-xl bg-gray-50 text-gray-400 text-xs sans-medium">
                        No CV Attached
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: Clean SaaS Table Layout */}
            <div className="hidden lg:block w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f8fafc] border-b border-gray-100 text-gray-500 text-[11px] dm-sans-bold uppercase tracking-wider">
                    <th className="py-3.5 px-5">Candidate</th>
                    <th className="py-3.5 px-5">Applied Position</th>
                    <th className="py-3.5 px-5">Contact Info</th>
                    <th className="py-3.5 px-5">Applied Date</th>
                    <th className="py-3.5 px-5">Resume / CV</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredApplications.map((app, idx) => (
                    <tr
                      key={app._id}
                      className="hover:bg-[#f8fafc] transition-colors group"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center dm-sans-bold text-xs shrink-0 ${
                              avatarColors[idx % avatarColors.length]
                            }`}
                          >
                            {(app.name || 'C').charAt(0).toUpperCase()}
                          </div>
                          <span className="dm-sans-bold text-gray-900 truncate max-w-[14rem]">
                            {app.name}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-5">
                        <span className="bg-[#8ab645]/12 text-[#5f8327] px-3 py-1 rounded-full text-xs dm-sans-bold inline-block max-w-[13rem] truncate align-middle">
                          {app.position}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 text-xs sans-medium text-gray-600">
                        <div className="flex items-center gap-1.5 max-w-[16rem]">
                          <FaEnvelope size={11} className="text-gray-400 shrink-0" />
                          <span className="truncate">{app.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1 text-gray-500">
                          <FaPhone size={10} className="text-gray-400 shrink-0" />
                          <span>{app.phone}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-xs sans-medium text-gray-500 whitespace-nowrap">
                        {app.createdAt
                          ? new Date(app.createdAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'N/A'}
                      </td>

                      <td className="py-3.5 px-5">
                        {app.cv ? (
                          <a
                            href={getCvUrl(app)}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className="inline-flex items-center gap-1.5 bg-[#f6f8fa] hover:bg-[#8ab645] text-gray-700 hover:text-white border border-gray-200/80 hover:border-[#8ab645] px-3.5 py-2 rounded-xl text-xs dm-sans-bold transition-all whitespace-nowrap"
                          >
                            <FaFileDownload size={12} /> Download CV
                          </a>
                        ) : (
                          <span className="text-gray-400 text-xs sans-medium">
                            No file
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setSelectedApp(app)}
                            className="text-sky-600 hover:bg-sky-50 p-2 rounded-xl transition-colors cursor-pointer"
                            title="View Details"
                          >
                            <FaEye size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(app._id)}
                            className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <FaTrashAlt size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </motion.div>

      {/* Candidate Details Modal */}
      <AnimatePresence>
        {selectedApp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedApp(null)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full sm:max-w-lg max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl border border-gray-100 shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-[#f8fafc] shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#8ab645]/15 text-[#5f8327] flex items-center justify-center dm-sans-bold text-sm">
                    {(selectedApp.name || 'C').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">
                      Candidate Profile
                    </h3>
                    <p className="text-[11px] sans-medium text-gray-400">
                      Application Review
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedApp(null)}
                  className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
                <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-gray-100">
                  <span className="text-[10px] dm-sans-bold text-gray-400 uppercase tracking-wider">
                    Full Name
                  </span>
                  <p className="text-base dm-sans-bold text-gray-900 mt-0.5 break-words">
                    {selectedApp.name}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-gray-100">
                    <span className="text-[10px] dm-sans-bold text-gray-400 uppercase tracking-wider">
                      Email Address
                    </span>
                    <p className="text-xs sm:text-sm sans-medium text-gray-700 mt-0.5 break-all">
                      {selectedApp.email}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-gray-100">
                    <span className="text-[10px] dm-sans-bold text-gray-400 uppercase tracking-wider">
                      Phone Number
                    </span>
                    <p className="text-xs sm:text-sm sans-medium text-gray-700 mt-0.5">
                      {selectedApp.phone}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-gray-100 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] dm-sans-bold text-gray-400 uppercase tracking-wider">
                      Applied Position
                    </span>
                    <p className="text-xs sm:text-sm dm-sans-bold text-[#6f9a2e] mt-0.5 break-words">
                      {selectedApp.position}
                    </p>
                  </div>
                  {selectedApp.createdAt && (
                    <span className="text-[11px] sans-medium text-gray-400 shrink-0">
                      {new Date(selectedApp.createdAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  )}
                </div>

                <div>
                  <span className="text-[11px] dm-sans-bold text-gray-500 uppercase tracking-wider">
                    Cover Letter / Message
                  </span>
                  <p className="text-xs sm:text-sm sans-medium text-gray-600 bg-[#f8fafc] border border-gray-100 p-4 rounded-xl mt-1.5 leading-relaxed whitespace-pre-wrap break-words">
                    {selectedApp.message || 'No cover letter or message provided.'}
                  </p>
                </div>

                {selectedApp.cv && (
                  <a
                    href={getCvUrl(selectedApp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="flex items-center justify-center gap-2 bg-[#8ab645] hover:bg-[#79a13b] text-white px-4 py-3 rounded-xl text-xs sm:text-sm dm-sans-bold transition-colors w-full shadow-sm"
                  >
                    <FaFileDownload size={13} /> Download Candidate CV
                  </a>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end gap-2.5 p-4 sm:px-6 border-t border-gray-100 bg-[#f8fafc] shrink-0">
                <button
                  onClick={() => handleDelete(selectedApp._id)}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm dm-sans-bold text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  Delete
                </button>
                <button
                  onClick={() => setSelectedApp(null)}
                  className="bg-gray-900 text-white px-6 py-2.5 rounded-xl dm-sans-bold text-xs sm:text-sm hover:bg-gray-800 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageApplications;