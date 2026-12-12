import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaEnvelope,
  FaSpinner,
  FaEye,
  FaTrashAlt,
  FaTimes,
  FaPhone,
  FaSearch,
  FaBoxOpen,
  FaCalendarAlt
} from 'react-icons/fa';
import axiosInstance from '../../api/axiosInstance';

const ManageMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/contact');
      const msgArray = Array.isArray(res.data)
        ? res.data
        : (res.data.messages || res.data.data || []);

      const sorted = [...msgArray].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setMessages(sorted);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  useEffect(() => {
    document.body.style.overflow = selectedMsg ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedMsg]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        await axiosInstance.delete(`/contact/${id}`);
        if (selectedMsg?._id === id) setSelectedMsg(null);
        fetchMessages();
      } catch (error) {
        console.error('Error deleting message:', error);
        alert('Failed to delete message.');
      }
    }
  };

  const filteredMessages = useMemo(() => {
    return messages.filter((msg) => {
      const isProductInquiry = msg.subject?.toLowerCase().includes('product inquiry');
      const matchesType =
        typeFilter === 'All' ||
        (typeFilter === 'Product' && isProductInquiry) ||
        (typeFilter === 'General' && !isProductInquiry);

      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        msg.name?.toLowerCase().includes(q) ||
        msg.email?.toLowerCase().includes(q) ||
        msg.subject?.toLowerCase().includes(q) ||
        msg.phone?.toLowerCase().includes(q);

      return matchesType && matchesQ;
    });
  }, [messages, searchQuery, typeFilter]);

  const productInquiryCount = messages.filter((m) =>
    m.subject?.toLowerCase().includes('product inquiry')
  ).length;

  const avatarColors = [
    'bg-pink-50 text-pink-600',
    'bg-sky-50 text-sky-600',
    'bg-amber-50 text-amber-600',
    'bg-green-50 text-[#6f9a2e]',
  ];

  return (
    <div className="w-full pb-10 space-y-5">
      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between h-28">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-pink-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <FaEnvelope size={13} />
            </div>
            <span className="text-xs sans-medium text-gray-500">Total Messages &amp; Inquiries</span>
          </div>
          <div>
            <span className="inline-block text-2xl dm-sans-bold text-gray-900 pb-1 border-b-2 border-pink-500">
              {messages.length}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between h-28">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#8ab645] text-white flex items-center justify-center shrink-0 shadow-xs">
              <FaBoxOpen size={13} />
            </div>
            <span className="text-xs sans-medium text-gray-500">Product Quotes Requested</span>
          </div>
          <div>
            <span className="inline-block text-2xl dm-sans-bold text-gray-900 pb-1 border-b-2 border-[#8ab645]">
              {productInquiryCount}
            </span>
          </div>
        </div>
      </div>

      {/* Main Inbox Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden"
      >
        <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center shrink-0">
              <FaEnvelope size={15} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">Customer Inbox</h3>
              <p className="text-xs sans-medium text-gray-400">
                Showing {filteredMessages.length} of {messages.length} messages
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
                placeholder="Search sender, subject, phone..."
                className="w-full bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs sans-medium text-gray-700 focus:outline-none transition-all"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-[#f6f8fa] border border-gray-200/70 focus:border-[#8ab645] focus:bg-white rounded-xl px-3.5 py-2 text-xs dm-sans-bold text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="All">All Messages</option>
              <option value="Product">Product Inquiries</option>
              <option value="General">General Contact</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <FaSpinner className="animate-spin text-[#8ab645] text-3xl mb-3" />
            <p className="text-gray-500 dm-sans-bold text-xs sm:text-sm">Loading messages...</p>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm sans-medium">No messages found.</p>
          </div>
        ) : (
          <>
            {/* Mobile Card Grid */}
            <div className="md:hidden grid grid-cols-1 gap-3 p-4 bg-[#f8fafc]/50">
              {filteredMessages.map((msg, idx) => (
                <div
                  key={msg._id}
                  className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center dm-sans-bold text-xs shrink-0 ${
                          avatarColors[idx % avatarColors.length]
                        }`}
                      >
                        {(msg.name || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="dm-sans-bold text-sm text-gray-900 truncate">{msg.name}</p>
                        <p className="text-[11px] sans-medium text-gray-400 break-all">{msg.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => setSelectedMsg(msg)}
                        className="text-sky-600 hover:bg-sky-50 p-2 rounded-lg transition-colors cursor-pointer"
                        title="View Message"
                      >
                        <FaEye size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(msg._id)}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <FaTrashAlt size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs dm-sans-bold text-[#6f9a2e] line-clamp-2 break-words">
                      {msg.subject}
                    </p>
                    <div className="flex items-center justify-between text-[11px] sans-medium text-gray-400 mt-1.5">
                      <span>{msg.phone || 'No phone'}</span>
                      {msg.createdAt && (
                        <span className="flex items-center gap-1">
                          <FaCalendarAlt size={10} />
                          {new Date(msg.createdAt).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f8fafc] border-b border-gray-100 text-gray-500 text-[11px] dm-sans-bold uppercase tracking-wider">
                    <th className="py-3.5 px-5">Sender</th>
                    <th className="py-3.5 px-5">Subject</th>
                    <th className="py-3.5 px-5">Contact Info</th>
                    <th className="py-3.5 px-5">Date</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredMessages.map((msg, idx) => (
                    <tr key={msg._id} className="hover:bg-[#f8fafc] transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center dm-sans-bold text-xs shrink-0 ${
                              avatarColors[idx % avatarColors.length]
                            }`}
                          >
                            {(msg.name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <span className="dm-sans-bold text-gray-900 truncate max-w-[13rem]">
                            {msg.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="text-xs dm-sans-bold text-gray-800 truncate max-w-xs block">
                          {msg.subject}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-xs sans-medium text-gray-600">
                        <div className="truncate max-w-xs">{msg.email}</div>
                        {msg.phone && <div className="text-gray-400 mt-0.5">{msg.phone}</div>}
                      </td>
                      <td className="py-3.5 px-5 text-xs sans-medium text-gray-500 whitespace-nowrap">
                        {msg.createdAt
                          ? new Date(msg.createdAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'N/A'}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          onClick={() => setSelectedMsg(msg)}
                          className="text-sky-600 hover:bg-sky-50 p-2 rounded-xl transition-colors mr-1 cursor-pointer"
                          title="View Message"
                        >
                          <FaEye size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(msg._id)}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <FaTrashAlt size={15} />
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

      {/* Message Detail Modal */}
      <AnimatePresence>
        {selectedMsg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMsg(null)}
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
                <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">Message Details</h3>
                <button
                  onClick={() => setSelectedMsg(null)}
                  className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
                <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-gray-100">
                  <span className="text-[10px] dm-sans-bold text-gray-400 uppercase tracking-wider">From</span>
                  <p className="text-sm sm:text-base dm-sans-bold text-gray-900 mt-0.5 break-words">
                    {selectedMsg.name}{' '}
                    <span className="sans-medium text-gray-500 text-xs break-all">({selectedMsg.email})</span>
                  </p>
                  {selectedMsg.phone && (
                    <p className="text-xs sans-medium text-gray-500 mt-1 flex items-center gap-1.5">
                      <FaPhone size={10} className="text-[#8ab645]" /> {selectedMsg.phone}
                    </p>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-gray-100">
                  <span className="text-[10px] dm-sans-bold text-gray-400 uppercase tracking-wider">Subject</span>
                  <p className="text-xs sm:text-sm dm-sans-bold text-[#6f9a2e] mt-0.5 break-words">
                    {selectedMsg.subject}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] dm-sans-bold text-gray-500 uppercase tracking-wider">Message</span>
                  <p className="text-xs sm:text-sm sans-medium text-gray-600 bg-[#f8fafc] border border-gray-100 p-4 rounded-xl mt-1.5 leading-relaxed whitespace-pre-wrap break-words">
                    {selectedMsg.message}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 p-4 sm:px-6 border-t border-gray-100 bg-[#f8fafc] shrink-0">
                <button
                  onClick={() => handleDelete(selectedMsg._id)}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm dm-sans-bold text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  Delete
                </button>
                <button
                  onClick={() => setSelectedMsg(null)}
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

export default ManageMessages;