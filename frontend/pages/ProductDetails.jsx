import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ShoppingBag, Package, Scale, Check } from 'lucide-react';

const getSessionId = () => {
  let sessionId = localStorage.getItem('guest_session_id');
  if (!sessionId) {
    sessionId = 'guest_' + Math.random().toString(36).slice(2, 11);
    localStorage.setItem('guest_session_id', sessionId);
  }
  return sessionId;
};

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState('');

  useEffect(() => {
    getSessionId();
  }, []);

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/product-details/${id}`
        );
        if (data.success) {
          setProduct(data.product);
        }
      } catch (error) {
        console.error('Error fetching product details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [id]);

  const handleAdd = async () => {
    if (adding || !product) return;
    setAdding(true);
    setCartError('');

    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/cart-product/${product._id}`,
        { quantity },
        {
          headers: {
            'session-id': getSessionId(),
          },
        }
      );

      if (data.success) {
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to add item to cart';
      setCartError(msg);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF3E6] flex items-center justify-center text-[#3B1E0E] font-bold">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FFF3E6] flex flex-col items-center justify-center gap-4 text-[#3B1E0E]">
        <p className="text-xl font-bold">Product not found.</p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2.5 rounded-full bg-[#FF7315] text-white font-bold cursor-pointer"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const images = product.productImages?.length
    ? product.productImages
    : ['https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1000&q=85'];

  return (
    <div className="min-h-screen bg-[#FFF3E6] text-[#3B1E0E] py-8 px-4 sm:px-6">
      <div className="max-w-[1040px] mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-white text-[#3B1E0E] font-bold text-sm shadow-sm hover:text-[#FF7315] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Menu</span>
        </button>

        {/* Details Card */}
        <div className="bg-white rounded-[32px] p-6 sm:p-10 shadow-[0_14px_40px_rgba(120,60,20,0.07)] border border-[#F5E4D6] grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {/* Left: Image Gallery */}
          <div>
            <div className="aspect-square rounded-[24px] overflow-hidden bg-[#FBEAD8] border border-[#F5E4D6]">
              <img
                src={images[selectedImage]}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 mt-4">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-18 h-18 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                      selectedImage === idx
                        ? 'border-[#FF7315] scale-105'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="px-3.5 py-1 rounded-full bg-[#FFF3E6] text-[#FF7315] text-xs font-extrabold uppercase tracking-wide">
                  {product.category}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    product.isAvailable
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {product.isAvailable ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-[#3B1E0E] leading-tight">
                {product.title}
              </h1>

              <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#FF7315]">
                Rs. {product.price}
              </p>

              <p className="mt-5 text-[#5C3D28] text-[15px] leading-relaxed">
                {product.description}
              </p>

              {/* Pack Info Badges */}
              {product.packInfo && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {product.packInfo.piecesPerPack && (
                    <div className="flex items-center gap-2 bg-[#FFF9F3] border border-[#F3DFCE] px-4 py-2.5 rounded-2xl">
                      <Package className="w-4 h-4 text-[#FF7315]" />
                      <span className="text-sm font-bold">
                        {product.packInfo.piecesPerPack} Pieces / Pack
                      </span>
                    </div>
                  )}

                  {product.packInfo.weightGrams && (
                    <div className="flex items-center gap-2 bg-[#FFF9F3] border border-[#F3DFCE] px-4 py-2.5 rounded-2xl">
                      <Scale className="w-4 h-4 text-[#FF7315]" />
                      <span className="text-sm font-bold">
                        {product.packInfo.weightGrams}g Net Weight
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quantity & Add to Cart */}
            <div className="mt-8 pt-6 border-t border-[#F5E4D6]">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center bg-[#FFF3E6] rounded-full px-3 py-1.5 border border-[#F2DFCE]">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-full font-black text-lg hover:bg-white transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 font-extrabold text-base">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-8 h-8 rounded-full font-black text-lg hover:bg-white transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  disabled={!product.isAvailable || adding}
                  onClick={handleAdd}
                  className={`flex-1 min-w-[200px] inline-flex items-center justify-center gap-2.5 py-3.5 px-7 rounded-full font-bold text-white shadow-lg transition-all cursor-pointer ${
                    !product.isAvailable
                      ? 'bg-gray-400 cursor-not-allowed'
                      : added
                      ? 'bg-[#22C55E]'
                      : 'bg-gradient-to-r from-[#FF8424] to-[#FF6B08] hover:from-[#FF7315] hover:to-[#E85D00] active:scale-95'
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="w-5 h-5 stroke-[2.6]" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
                      <span>
                        {adding ? 'Adding...' : `Add to Cart — Rs. ${product.price * quantity}`}
                      </span>
                    </>
                  )}
                </button>
              </div>

              {cartError && (
                <p className="mt-3 text-sm font-bold text-red-600">{cartError}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}