import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axiosInstance from '../../api/axiosInstance'; 
import { FaBoxOpen, FaSpinner, FaExclamationCircle, FaFilePdf } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { solaxProducts } from '../../data/solaxProducts';

const Products = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [catRes, prodRes] = await Promise.all([
        axiosInstance.get('/categories'),
        axiosInstance.get('/products')
      ]);

      const categoriesData = Array.isArray(catRes.data) ? catRes.data : (catRes.data.categories || catRes.data.data || []);
      const productsData = Array.isArray(prodRes.data) ? prodRes.data : (prodRes.data.products || prodRes.data.data || []);

      setCategories(categoriesData);
      setProducts(productsData);

    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load products from server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Merge dynamic API products + hardcoded SolaX PDF products
  const allProducts = [...products, ...solaxProducts];

  // Find selected category name (to match hardcoded product category names as well)
  const selectedCategoryObj = categories.find((c) => c._id === selectedCategory);
  const selectedCategoryName = selectedCategoryObj?.name?.toLowerCase();

  const filteredProducts = selectedCategory === 'All' 
    ? allProducts 
    : allProducts.filter((product) => {
        if (product.isHardcodedPdf) {
          return selectedCategoryName && product.category?.name?.toLowerCase().includes(selectedCategoryName);
        }
        return product.category === selectedCategory || product.category?._id === selectedCategory;
      });

  // Handle click: Hardcoded PDF hole new tab-e PDF open hobe, dynamic hole Details page-e jabe
  const handleProductClick = (product) => {
    if (product.isHardcodedPdf && product.pdfUrl) {
      window.open(product.pdfUrl, '_blank', 'noopener,noreferrer');
    } else {
      navigate(`/products/${product._id}`);
    }
  };

  return (
    <div className="w-full selection:bg-[#8ab645] selection:text-white">
      
      {/* --- Parallax Hero Section --- */}
      <section className="relative w-full h-[70vh] flex items-center justify-center">
        <div className="fixed top-0 left-0 w-full h-screen z-[-1]">
          <div 
            className="absolute inset-0 w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url('https://res.cloudinary.com/dsrs8hryx/image/upload/q_auto,f_auto/v1794207752/Solar_panels_reflecting_sun_1ffa0567_2K_kdrgyu.jpg')` }}
          />
          <div className="absolute inset-0 bg-linear-to-b from-[#0a0f16]/90 via-[#0a0f16]/60 to-[#0a0f16]/90" />
        </div>
        
        <div className="relative z-10 text-center max-w-3xl mx-auto px-6 mt-5">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-3xl md:text-4xl dm-sans-bold text-white leading-[1.2] mb-4"
          >
            Our Solar Products & Solutions
          </motion.h1>
        </div>
      </section>

      {/* Main Content */}
      <div className="relative z-10 bg-[#fafaf9] rounded-t-[3rem] -mt-10 shadow-[0_-20px_50px_rgba(0,0,0,0.15)] pt-16">
        <div className="max-w-7xl mx-auto px-6 pb-20">
          
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-16">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-[#8ab645] text-white shadow-[#8ab645]/30'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:text-[#8ab645]'
              }`}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => setSelectedCategory(cat._id)}
                className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm cursor-pointer ${
                  selectedCategory === cat._id
                    ? 'bg-[#8ab645] text-white shadow-[#8ab645]/30'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:text-[#8ab645]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-32">
              <FaSpinner className="animate-spin text-[#8ab645] text-4xl mb-4" />
              <p className="text-gray-500 font-semibold text-sm">Loading products from server...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-6 rounded-2xl flex items-center gap-4 max-w-xl mx-auto my-12">
              <FaExclamationCircle className="text-2xl shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && filteredProducts.length === 0 && (
            <div className="text-center py-32 bg-white rounded-3xl border border-gray-100 shadow-sm max-w-xl mx-auto">
              <FaBoxOpen className="text-gray-300 text-5xl mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-800 mb-1">No Products Found</h3>
              <p className="text-gray-400 text-sm">There are no items available in this category right now.</p>
            </div>
          )}

          {/* Products Grid */}
          {!loading && !error && filteredProducts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
              {filteredProducts.map((product, index) => (
                <motion.article
                  key={product._id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.3), ease: "easeOut" }}
                  whileHover={{ y: -6 }}
                  onClick={() => handleProductClick(product)}
                  className="group relative flex flex-col bg-white rounded-[28px] p-3 border border-gray-100 shadow-[0_2px_20px_-8px_rgba(0,0,0,0.06)] hover:shadow-[0_24px_50px_-15px_rgba(138,182,69,0.25)] hover:border-[#8ab645]/40 transition-all duration-500 cursor-pointer"
                >
                  
                  {/* Image wrapper with 4:5 aspect ratio */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-gradient-to-br from-gray-50 to-gray-100">
                    <img
                      src={product.imageUrls?.[0] || product.image || "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&q=80&w=800"}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />

                    {/* Dark gradient overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                    {/* Category Badge */}
                    <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-[#6f9a2e] text-[10px] dm-sans-bold uppercase tracking-[0.1em] px-3 py-1.5 rounded-full shadow-sm">
                      {product.category?.name || "Solar System"}
                    </span>

                    {/* Hover Icon: PDF icon for datasheet items, Arrow for details items */}
                    <div className="absolute bottom-4 right-4 h-11 w-11 rounded-full bg-[#8ab645] text-white flex items-center justify-center shadow-lg translate-y-6 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400">
                      {product.isHardcodedPdf ? (
                        <FaFilePdf className="h-5 w-5" />
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      )}
                    </div>
                  </div>

                  {/* Product Title Section */}
                  <div className="flex flex-col items-center justify-center text-center px-2 pt-5 pb-3">
                    <h3 className="text-[17px] sans-medium text-gray-900 font-serif leading-snug line-clamp-2 group-hover:text-[#8ab645] transition-colors duration-300">
                      {product.name}
                    </h3>
                  </div>

                </motion.article>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Products;