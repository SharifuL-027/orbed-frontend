import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaBoxOpen, 
  FaTags, 
  FaEnvelope, 
  FaUserTie, 
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaGlobe,
  FaBriefcase,
  FaImages,
  FaNewspaper,
  FaSearch,
  FaBell,
  FaChevronRight,
  FaCalendarAlt
} from 'react-icons/fa';
import { BsLightningChargeFill } from 'react-icons/bs';

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const mainMenu = [
    { name: 'Dashboard', path: '/admin', icon: FaTachometerAlt },
  ];

  const catalogMenu = [
    { name: 'Manage Categories', path: '/admin/categories', icon: FaTags },
    { name: 'Manage Products', path: '/admin/products', icon: FaBoxOpen },
    { name: 'Manage Gallery', path: '/admin/gallery', icon: FaImages },
    { name: 'Manage Blogs', path: '/admin/blogs', icon: FaNewspaper },
  ];

  const operationsMenu = [
    { name: 'Manage Jobs', path: '/admin/jobs', icon: FaBriefcase },
    { name: 'Job Applications', path: '/admin/applications', icon: FaUserTie },
    { name: 'Messages', path: '/admin/messages', icon: FaEnvelope },
  ];

  const allMenuItems = [...mainMenu, ...catalogMenu, ...operationsMenu];
  const currentPageName = allMenuItems.find(item => item.path === location.pathname)?.name || 'Overview';

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const matched = allMenuItems.find(item => item.name.toLowerCase().includes(q));
    if (matched) {
      navigate(matched.path);
      setSearchQuery('');
    }
  };

  const renderNavGroup = (title, items) => (
    <div className="mb-5">
      <p className="px-3 mb-2 text-[10px] dm-sans-bold uppercase tracking-[0.14em] text-gray-400">
        {title}
      </p>
      <div className="space-y-1">
        {items.map((item, idx) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={idx}
              to={item.path}
              onClick={() => setIsSidebarOpen(false)}
              className={`group flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-[#8ab645]/12 text-[#5f8327] dm-sans-bold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 sans-medium'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  size={15}
                  className={isActive ? 'text-[#8ab645]' : 'text-gray-400 group-hover:text-gray-700'}
                />
                <span className="text-[13.5px]">{item.name}</span>
              </div>
              <FaChevronRight
                size={10}
                className={`transition-transform ${
                  isActive ? 'text-[#8ab645] translate-x-0.5' : 'text-gray-300 opacity-0 group-hover:opacity-100'
                }`}
              />
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#f6f8fa] text-gray-800 overflow-hidden selection:bg-[#8ab645] selection:text-white">
      
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/30 z-40 lg:hidden backdrop-blur-xs"
        />
      )}

      {/* --- Clean White Sidebar (Domiex Style) --- */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 bg-white border-r border-gray-200/80 flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Brand Logo Header */}
        <div className="h-16 px-5 border-b border-gray-100 flex items-center justify-between shrink-0">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#8ab645] flex items-center justify-center text-white shadow-sm">
              <BsLightningChargeFill size={16} />
            </div>
            <span className="text-xl dm-sans-bold text-gray-900 tracking-tight">
              Orbed<span className="text-[#8ab645]">Admin</span>
            </span>
          </Link>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden text-gray-400 hover:text-gray-700 p-1 cursor-pointer"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Admin Profile Card (Like Sophia Mia card in screenshot) */}
        <div className="px-4 pt-4 pb-2 shrink-0">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#f8fafc] border border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-[#8ab645] to-[#658a2c] text-white flex items-center justify-center dm-sans-bold text-sm shrink-0 shadow-xs">
              OE
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm dm-sans-bold text-gray-900 truncate">Orbed Admin</p>
              <p className="text-[11px] sans-medium text-gray-400 truncate">ID: ORB-2026</p>
            </div>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="grow px-3 py-3 overflow-y-auto scrollbar-hide">
          {renderNavGroup('Dashboards', mainMenu)}
          {renderNavGroup('Catalog & Content', catalogMenu)}
          {renderNavGroup('Recruitment & Inbox', operationsMenu)}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-gray-100 space-y-1 shrink-0 bg-white">
          <Link
            to="/"
            className="flex items-center gap-3 w-full px-3.5 py-2.5 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-xl transition-colors sans-medium text-[13.5px]"
          >
            <FaGlobe size={15} className="text-[#8ab645]" />
            Back to Website
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors dm-sans-bold text-[13.5px] cursor-pointer"
          >
            <FaSignOutAlt size={15} />
            Logout
          </button>
        </div>
      </aside>

      {/* --- Main Content Area --- */}
      <div className="flex-1 flex flex-col overflow-hidden w-full">
        
        {/* Topbar (Search + Quick Icons + Date Pill) */}
        <header className="h-16 bg-white border-b border-gray-200/80 px-4 sm:px-7 flex justify-between items-center gap-4 shrink-0 z-10">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden text-gray-600 hover:text-[#8ab645] p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
            >
              <FaBars size={19} />
            </button>

            {/* Search Input */}
            <form onSubmit={handleQuickSearch} className="relative w-full hidden sm:block">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pages (e.g. Products, Blogs, Messages)..."
                className="w-full bg-[#f6f8fa] border border-transparent focus:border-gray-200 focus:bg-white rounded-xl pl-9 pr-4 py-2 text-xs sans-medium text-gray-700 placeholder-gray-400 focus:outline-none transition-all"
              />
            </form>
          </div>

          {/* Right Topbar Actions */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/messages"
              className="relative p-2.5 rounded-xl text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
              title="Inquiries & Messages"
            >
              <FaBell size={15} />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
            </Link>

            <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs dm-sans-bold text-gray-700">
              <FaCalendarAlt className="text-[#8ab645]" />
              <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>
        </header>

        {/* Sub-header Breadcrumb Bar */}
        <div className="bg-[#f6f8fa] px-4 sm:px-7 pt-5 pb-1 flex items-center justify-between">
          <h1 className="text-base dm-sans-bold text-gray-800">{currentPageName}</h1>
          <div className="flex items-center gap-2 text-xs sans-medium text-gray-400">
            <Link to="/admin" className="hover:text-[#8ab645] transition-colors">Dashboard</Link>
            <span>›</span>
            <span className="text-gray-600">{currentPageName}</span>
          </div>
        </div>

        {/* Dynamic Page Outlet */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[#f6f8fa] px-4 sm:px-7 py-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;