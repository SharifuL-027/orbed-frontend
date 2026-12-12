import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaBoxOpen, 
  FaTags, 
  FaEnvelope, 
  FaUserTie, 
  FaArrowRight,
  FaCircleNotch,
  FaDownload
} from 'react-icons/fa';
import { BsLightningChargeFill } from 'react-icons/bs';
import api from '../../api/axiosInstance'; 

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [serverOnline, setServerOnline] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    newApplications: 0,
    unreadMessages: 0
  });

  const [recentApplications, setRecentApplications] = useState([]);

  // Helper to safely extract array from API response
  const extractArray = (res) => {
    if (!res || !res.data) return [];
    if (Array.isArray(res.data)) return res.data;
    return res.data.data || res.data.products || res.data.categories || res.data.applications || res.data.messages || [];
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Existing backend endpoints theke parallel-e sob data fetch kora
        const [prodRes, catRes, appRes, msgRes] = await Promise.all([
          api.get('/products').catch(() => null),
          api.get('/categories').catch(() => null),
          api.get('/careers').catch(() => api.get('/jobs').catch(() => null)),
          api.get('/contact').catch(() => null)
        ]);

        // Server connection status check
        const isConnected = Boolean(prodRes || catRes || appRes || msgRes);
        setServerOnline(isConnected);

        const products = extractArray(prodRes);
        const categories = extractArray(catRes);
        const applications = extractArray(appRes);
        const messages = extractArray(msgRes);

        // Unread messages count (isRead === false thakle oigulo count korbe, nahole total messages)
        const unreadCount = messages.some(m => typeof m.isRead === 'boolean')
          ? messages.filter(m => !m.isRead).length
          : messages.length;

        setStats({
          totalProducts: products.length,
          totalCategories: categories.length,
          newApplications: applications.length,
          unreadMessages: unreadCount
        });

        // Latest 5 job applications sort kore neya
        const sortedApps = [...applications]
          .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
          .slice(0, 5);

        setRecentApplications(sortedApps);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
        setServerOnline(false);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Generate & Download Dynamic CSV Summary Report
  const handleGenerateReport = () => {
    const today = new Date().toLocaleDateString('en-GB');
    const csvRows = [
      ['Orbed Green Energy - Admin Summary Report', `Generated on: ${today}`],
      [],
      ['Metric', 'Count'],
      ['Total Products', stats.totalProducts],
      ['Total Categories', stats.totalCategories],
      ['Job Applications', stats.newApplications],
      ['Unread / Total Inquiries', stats.unreadMessages],
      [],
      ['Recent Job Applications'],
      ['Applicant Name', 'Position / Role', 'Email / Phone', 'Status', 'Applied Date'],
      ...recentApplications.map(app => [
        `"${app.name || app.fullName || 'N/A'}"`,
        `"${app.position || app.jobTitle || app.role || 'General'}"`,
        `"${app.email || app.phone || 'N/A'}"`,
        `"${app.status || 'Pending'}"`,
        `"${app.createdAt ? new Date(app.createdAt).toLocaleDateString('en-GB') : 'N/A'}"`
      ])
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Orbed_Energy_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const statCards = [
    { 
      title: "Total Products", 
      value: stats.totalProducts, 
      icon: FaBoxOpen, 
      color: "text-blue-500", 
      bg: "bg-blue-50",
      link: "/admin/products"
    },
    { 
      title: "Categories", 
      value: stats.totalCategories, 
      icon: FaTags, 
      color: "text-purple-500", 
      bg: "bg-purple-50",
      link: "/admin/categories"
    },
    { 
      title: "Job Applications", 
      value: stats.newApplications, 
      icon: FaUserTie, 
      color: "text-[#8ab645]", 
      bg: "bg-green-50",
      link: "/admin/careers"
    },
    { 
      title: "Unread Messages", 
      value: stats.unreadMessages, 
      icon: FaEnvelope, 
      color: "text-orange-500", 
      bg: "bg-orange-50",
      link: "/admin/messages"
    }
  ];

  if (loading) {
    return (
      <div className="w-full h-[70vh] flex flex-col items-center justify-center px-4">
        <FaCircleNotch className="animate-spin text-[#8ab645] text-4xl mb-4" />
        <p className="text-gray-500 dm-sans-bold text-sm sm:text-base">Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl dm-sans-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-sm sm:text-base text-gray-500 sans-medium mt-1 sm:mt-2">
          Welcome back! Here is what's happening today at Orbed Green Energy.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-10">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Link to={stat.link} key={index}>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm hover:shadow-md border border-gray-100 hover:border-[#8ab645]/40 transition-all flex items-center justify-between cursor-pointer"
              >
                <div>
                  <p className="text-xs sm:text-sm sans-medium text-gray-500 mb-1">{stat.title}</p>
                  <h3 className="text-2xl sm:text-3xl dm-sans-bold text-gray-900">{stat.value}</h3>
                </div>
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center flex-shrink-0 ${stat.bg} ${stat.color}`}>
                  <Icon size={22} className="sm:text-2xl" />
                </div>
              </motion.div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Recent Applications Table */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-[#fafaf9]">
            <h3 className="text-base sm:text-lg dm-sans-bold text-gray-900">Recent Applications</h3>
            <Link 
              to="/admin/careers"
              className="text-[#8ab645] text-xs sm:text-sm dm-sans-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              View All <FaArrowRight size={12} />
            </Link>
          </div>
          
          {/* Responsive Table Wrapper */}
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[550px] sm:min-w-full">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="p-3 sm:p-4 dm-sans-bold">Applicant Name</th>
                  <th className="p-3 sm:p-4 dm-sans-bold">Position</th>
                  <th className="p-3 sm:p-4 dm-sans-bold">Date</th>
                  <th className="p-3 sm:p-4 dm-sans-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                {recentApplications.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-8 text-gray-400 sans-medium">
                      No recent job applications found.
                    </td>
                  </tr>
                ) : (
                  recentApplications.map((app) => (
                    <tr key={app._id || app.id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-3 sm:p-4 dm-sans-bold text-gray-900">
                        {app.name || app.fullName || 'Applicant'}
                      </td>
                      <td className="p-3 sm:p-4 text-gray-600 sans-medium">
                        {app.position || app.jobTitle || app.role || 'General Application'}
                      </td>
                      <td className="p-3 sm:p-4 text-gray-500 sans-medium">
                        {app.date 
                          ? app.date 
                          : app.createdAt 
                            ? new Date(app.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                            : 'N/A'}
                      </td>
                      <td className="p-3 sm:p-4">
                        <span className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs dm-sans-bold inline-block ${
                          (app.status || 'Pending') === 'Pending' 
                            ? 'bg-orange-100 text-orange-600' 
                            : 'bg-green-100 text-green-600'
                        }`}>
                          {app.status || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Quick Actions / System Info */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="bg-linear-to-br from-[#061325] to-[#0a192f] p-6 sm:p-8 rounded-2xl text-white relative overflow-hidden flex flex-col justify-between"
        >
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#8ab645] rounded-full blur-[60px] opacity-20 pointer-events-none"></div>
          
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center flex-shrink-0">
                <BsLightningChargeFill className="text-[#8ab645]" />
              </div>
              <h3 className="text-lg sm:text-xl dm-sans-bold">System Status</h3>
            </div>
            
            <div className="space-y-3 sm:space-y-4">
              <div className="flex justify-between items-center border-b border-white/10 pb-3 sm:pb-4">
                <span className="text-gray-400 text-xs sm:text-sm sans-medium">Server</span>
                <span className="flex items-center gap-2 text-xs sm:text-sm dm-sans-bold">
                  <span className={`w-2 h-2 rounded-full ${serverOnline ? 'bg-[#8ab645] animate-pulse' : 'bg-red-500'}`}></span>
                  {serverOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-white/10 pb-3 sm:pb-4">
                <span className="text-gray-400 text-xs sm:text-sm sans-medium">Database</span>
                <span className="text-xs sm:text-sm dm-sans-bold text-white">
                  {serverOnline ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-xs sm:text-sm sans-medium">Last Synced</span>
                <span className="text-xs sm:text-sm dm-sans-bold text-white">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>

          <button 
            onClick={handleGenerateReport}
            className="w-full mt-6 sm:mt-8 bg-[#8ab645] text-white py-3 rounded-xl dm-sans-bold text-xs sm:text-sm hover:bg-[#7a9d3d] transition-colors shadow-lg shadow-green-500/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <FaDownload size={13} /> Generate Report (CSV)
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;