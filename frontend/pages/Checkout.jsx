import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  Truck,
  Banknote,
  Smartphone,
  CheckCircle2,
  ShoppingBag,
  FileText,
  Copy,
  Check,
  Upload,
  X,
} from 'lucide-react';

const getSessionId = () => {
  let sessionId = localStorage.getItem('guest_session_id');
  if (!sessionId) {
    sessionId = 'guest_' + Math.random().toString(36).slice(2, 11);
    localStorage.setItem('guest_session_id', sessionId);
  }
  return sessionId;
};

const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
];

const PAYMENT_OPTIONS = [
  {
    id: 'COD',
    title: 'Cash on Delivery (COD)',
    subtitle: 'Pay in cash when your frozen box arrives',
    icon: Banknote,
  },
  {
    id: 'EasyPaisa',
    title: 'EasyPaisa',
    subtitle: 'Transfer via EasyPaisa app or account',
    icon: Smartphone,
  },
];

const EASYPAISA_DETAILS = {
  accountNumber: '03150820612',
  accountTitle: 'Shazma Shakir',
};

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function Checkout() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [loadingCart, setLoadingCart] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [copiedNumber, setCopiedNumber] = useState(false);

  const [tidImageFile, setTidImageFile] = useState(null);
  const [tidImagePreview, setTidImagePreview] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    whatsapp: '',
    email: '',
    city: 'Karachi',
    area: '',
    streetAddress: '',
    nearestLandmark: '',
    paymentMethod: 'COD',
    orderNotes: '',
  });

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/cart-product`,
          { headers: { 'session-id': getSessionId() } }
        );
        if (data.success) {
          setCartItems(data.data);
        }
      } catch (err) {
        console.error('Error fetching cart:', err);
      } finally {
        setLoadingCart(false);
      }
    };

    fetchCart();
  }, []);

  const subtotal = cartItems.reduce((sum, item) => {
    const prod = item.productId || item;
    return sum + (prod.price || 0) * (item.quantity || 1);
  }, 0);

  const totalAmount = subtotal;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const clearTidImage = () => {
    setTidImageFile(null);
    setTidImagePreview('');
  };

  const handleTidImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload a valid image file (JPG, PNG, WEBP) of your TID receipt.');
      return;
    }

    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMsg('TID receipt image must be smaller than 5 MB.');
      return;
    }

    setErrorMsg('');
    setTidImageFile(file);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setTidImagePreview(dataUrl);
    } catch {
      setErrorMsg('Could not preview the selected image. Please try another file.');
    }
  };

  const handleCopyEasyPaisa = async () => {
    try {
      await navigator.clipboard.writeText(EASYPAISA_DETAILS.accountNumber);
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 1800);
    } catch {
      setCopiedNumber(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const pkPhoneRegex = /^(\+92|0)?3[0-9]{9}$/;
    if (!pkPhoneRegex.test(formData.phone.replace(/[\s-]/g, ''))) {
      setErrorMsg('Please enter a valid Pakistani mobile number (e.g., 03001234567).');
      return;
    }

    if (formData.paymentMethod === 'EasyPaisa' && !tidImageFile && !tidImagePreview) {
      setErrorMsg('Please upload your EasyPaisa TID receipt image before placing the order.');
      return;
    }

    setSubmitting(true);
    try {
      const customerPayload = {
        fullName: formData.fullName,
        phone: formData.phone.replace(/[\s-]/g, ''),
        whatsapp:
          formData.whatsapp.replace(/[\s-]/g, '') ||
          formData.phone.replace(/[\s-]/g, ''),
        email: formData.email,
      };

      const shippingPayload = {
        city: formData.city,
        area: formData.area,
        streetAddress: formData.streetAddress,
        nearestLandmark: formData.nearestLandmark,
      };

      const paymentDetailsPayload =
        formData.paymentMethod === 'EasyPaisa'
          ? {
              accountNumber: EASYPAISA_DETAILS.accountNumber,
              accountTitle: EASYPAISA_DETAILS.accountTitle,
              receiptStatus: 'Pending Verification',
              receiptImage: tidImagePreview,
            }
          : null;

      let requestBody;
      let extraHeaders = {};

      if (formData.paymentMethod === 'EasyPaisa' && tidImageFile) {
        const fd = new FormData();
        fd.append('customer', JSON.stringify(customerPayload));
        fd.append('shippingAddress', JSON.stringify(shippingPayload));
        fd.append('paymentMethod', formData.paymentMethod);
        fd.append('paymentDetails', JSON.stringify(paymentDetailsPayload));
        fd.append('orderNotes', formData.orderNotes);
        fd.append('tidReceipt', tidImageFile);
        fd.append('receiptImage', tidImagePreview);
        requestBody = fd;
        extraHeaders = { 'Content-Type': 'multipart/form-data' };
      } else {
        requestBody = {
          customer: customerPayload,
          shippingAddress: shippingPayload,
          paymentMethod: formData.paymentMethod,
          paymentDetails: paymentDetailsPayload,
          orderNotes: formData.orderNotes,
        };
      }

      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/checkout`,
        requestBody,
        {
          headers: {
            'session-id': getSessionId(),
            ...extraHeaders,
          },
        }
      );

      if (data.success) {
        const confirmedOrder = {
          ...data.order,
          paymentDetails: {
            ...(data.order?.paymentDetails || {}),
            receiptImage:
              data.order?.paymentDetails?.receiptImage ||
              data.order?.receiptImage ||
              tidImagePreview,
          },
        };
        setPlacedOrder(confirmedOrder);
        setCartItems([]);
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Something went wrong while placing order.');
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= ORDER CONFIRMATION RECEIPT ================= */
  if (placedOrder) {
    const receiptSrc =
      placedOrder.paymentDetails?.receiptImage ||
      placedOrder.receiptImage ||
      tidImagePreview;

    return (
      <div className="min-h-screen bg-[#FFF3E6] text-[#3B1E0E] py-12 px-4 flex items-center justify-center">
        <div className="max-w-lg w-full bg-white rounded-[32px] p-8 sm:p-10 shadow-[0_18px_48px_rgba(120,60,20,0.1)] border border-[#F5E4D6] text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9 stroke-[2.4]" />
          </div>

          <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFF3E6] text-[#FF7315] text-xs font-extrabold uppercase tracking-wider">
            Order Confirmed
          </span>

          <h1 className="text-3xl font-black mt-2 text-[#3B1E0E]">
            Shukriya, {placedOrder.customer.fullName}!
          </h1>
          <p className="text-sm font-medium text-[#6E4932] mt-1.5">
            Your frozen snack box is being packed fresh and will be dispatched shortly.
          </p>

          <div className="mt-6 bg-[#FFF9F3] rounded-2xl p-5 border border-[#F2DFCE] text-left space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#7A543B] font-semibold">Order ID</span>
              <span className="font-black text-[#FF7315]">{placedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A543B] font-semibold">Payment Method</span>
              <span className="font-extrabold">{placedOrder.paymentMethod}</span>
            </div>
            {placedOrder.paymentMethod === 'EasyPaisa' && (
              <div className="pt-2 border-t border-dashed border-[#E8D2BF] space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#7A543B] font-semibold">EasyPaisa Number</span>
                  <span className="font-black text-[#3B1E0E]">
                    {EASYPAISA_DETAILS.accountNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A543B] font-semibold">Account Name</span>
                  <span className="font-extrabold text-[#3B1E0E]">
                    {EASYPAISA_DETAILS.accountTitle}
                  </span>
                </div>
                {receiptSrc && (
                  <div className="pt-1">
                    <span className="block text-xs font-bold text-[#7A543B] mb-1.5">
                      Uploaded TID Receipt
                    </span>
                    <img
                      src={receiptSrc}
                      alt="EasyPaisa TID Receipt"
                      className="w-full max-h-48 object-contain rounded-xl border border-[#E8D2BF] bg-white"
                    />
                  </div>
                )}
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#7A543B] font-semibold">Delivery City &amp; Area</span>
              <span className="font-extrabold">
                {placedOrder.shippingAddress.area}, {placedOrder.shippingAddress.city}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-dashed border-[#E8D2BF] text-base">
              <span className="font-bold">Order Amount</span>
              <span className="font-black text-[#3B1E0E]">
                Rs. {placedOrder.pricing.subtotal ?? placedOrder.pricing.totalAmount}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-[#7A543B] pt-1">
              COD / rider delivery charges may vary according to your address.
            </p>
          </div>

          <button
            onClick={() => navigate('/')}
            className="mt-7 w-full py-3.5 rounded-full bg-gradient-to-r from-[#FF8424] to-[#FF6B08] hover:from-[#FF7315] hover:to-[#E85D00] text-white font-extrabold text-sm shadow-lg transition-all cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  /* ================= MAIN CHECKOUT FORM ================= */
  return (
    <div className="min-h-screen bg-[#FFF3E6] text-[#3B1E0E] py-8 px-4 sm:px-6 pb-20">
      <div className="max-w-[1140px] mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-white text-[#3B1E0E] font-bold text-sm shadow-xs border border-[#F2DFCE] hover:text-[#FF7315] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Menu</span>
        </button>

        <div className="mb-7">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#3B1E0E]">
            Complete Your <span className="text-[#FF7315] italic">Order</span>
          </h1>
          <p className="text-sm font-medium text-[#6E4932] mt-1">
            Fast doorstep frozen delivery across Pakistan — no zip code needed.
          </p>
        </div>

        {loadingCart ? (
          <div className="py-20 text-center font-bold text-[#5C3D28]">Loading your cart...</div>
        ) : cartItems.length === 0 ? (
          <div className="bg-white rounded-[32px] p-12 text-center border border-[#F5E4D6] shadow-sm">
            <ShoppingBag className="w-12 h-12 text-[#FF7315] mx-auto mb-3" />
            <h2 className="text-xl font-black">Your cart is empty</h2>
            <p className="text-sm text-[#7A543B] mt-1">
              Add some crispy snacks before heading to checkout.
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-5 px-7 py-3 rounded-full bg-[#FF7315] text-white font-bold text-sm cursor-pointer"
            >
              Browse Snacks
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* LEFT COLUMN: Customer & Address Form (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* 1. Contact Details */}
              <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_10px_30px_rgba(120,60,20,0.05)] border border-[#F5E4D6]">
                <div className="flex items-center gap-2.5 mb-5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#FF7315] flex items-center justify-center">
                    <User className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-black">Contact Information</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6E4932] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="e.g. Muhammad Ahmed"
                      className="w-full px-4 py-3 rounded-2xl bg-[#FFF9F3] border border-[#F2DFCE] text-sm font-semibold focus:outline-none focus:border-[#FF7315]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6E4932] mb-1.5">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#8C6A54] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="03001234567"
                        className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#FFF9F3] border border-[#F2DFCE] text-sm font-semibold focus:outline-none focus:border-[#FF7315]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6E4932] mb-1.5">
                      WhatsApp Number (Optional)
                    </label>
                    <input
                      type="tel"
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleChange}
                      placeholder="Same as mobile if blank"
                      className="w-full px-4 py-3 rounded-2xl bg-[#FFF9F3] border border-[#F2DFCE] text-sm font-semibold focus:outline-none focus:border-[#FF7315]"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Delivery Address */}
              <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_10px_30px_rgba(120,60,20,0.05)] border border-[#F5E4D6]">
                <div className="flex items-center gap-2.5 mb-5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#FF7315] flex items-center justify-center">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-black">Delivery Address</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6E4932] mb-1.5">
                      City *
                    </label>
                    <select
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-2xl bg-[#FFF9F3] border border-[#F2DFCE] text-sm font-bold focus:outline-none focus:border-[#FF7315]"
                    >
                      {PAKISTAN_CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6E4932] mb-1.5">
                      Area / Sector / Town *
                    </label>
                    <input
                      type="text"
                      name="area"
                      required
                      value={formData.area}
                      onChange={handleChange}
                      placeholder="e.g. Gulshan-e-Iqbal Block 13-D / DHA Phase 6"
                      className="w-full px-4 py-3 rounded-2xl bg-[#FFF9F3] border border-[#F2DFCE] text-sm font-semibold focus:outline-none focus:border-[#FF7315]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6E4932] mb-1.5">
                      House / Flat / Street Address *
                    </label>
                    <input
                      type="text"
                      name="streetAddress"
                      required
                      value={formData.streetAddress}
                      onChange={handleChange}
                      placeholder="e.g. House #42-B, Street 5, Main Boulevard"
                      className="w-full px-4 py-3 rounded-2xl bg-[#FFF9F3] border border-[#F2DFCE] text-sm font-semibold focus:outline-none focus:border-[#FF7315]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6E4932] mb-1.5">
                      Nearest Famous Landmark (Helps Rider Find You Fast)
                    </label>
                    <input
                      type="text"
                      name="nearestLandmark"
                      value={formData.nearestLandmark}
                      onChange={handleChange}
                      placeholder="e.g. Near Jama Masjid / Opposite Chase Up"
                      className="w-full px-4 py-3 rounded-2xl bg-[#FFF9F3] border border-[#F2DFCE] text-sm font-semibold focus:outline-none focus:border-[#FF7315]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6E4932] mb-1.5">
                      Delivery Instructions (Optional)
                    </label>
                    <div className="relative">
                      <FileText className="w-4 h-4 text-[#8C6A54] absolute left-3.5 top-3.5" />
                      <textarea
                        name="orderNotes"
                        rows={2}
                        value={formData.orderNotes}
                        onChange={handleChange}
                        placeholder="e.g. Call on arrival, don't ring the bell..."
                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FFF9F3] border border-[#F2DFCE] text-sm font-semibold focus:outline-none focus:border-[#FF7315]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Payment Method */}
              <div className="bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_10px_30px_rgba(120,60,20,0.05)] border border-[#F5E4D6]">
                <div className="flex items-center gap-2.5 mb-5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#FF7315] flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-black">Payment Method</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PAYMENT_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const selected = formData.paymentMethod === option.id;
                    return (
                      <button
                        type="button"
                        key={option.id}
                        onClick={() => {
                          setFormData((prev) => ({ ...prev, paymentMethod: option.id }));
                          if (option.id !== 'EasyPaisa') {
                            clearTidImage();
                          }
                          if (errorMsg) setErrorMsg('');
                        }}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                          selected
                            ? 'bg-[#FFF5EA] border-[#FF7315] ring-2 ring-[#FF7315]/25'
                            : 'bg-[#FFF9F3] border-[#F2DFCE] hover:bg-white'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-[#FF7315] text-white'
                              : 'bg-white text-[#3B1E0E] border border-[#F2DFCE]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="block font-extrabold text-sm text-[#3B1E0E]">
                            {option.title}
                          </span>
                          <span className="block text-xs font-medium text-[#7A543B] mt-0.5">
                            {option.subtitle}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {formData.paymentMethod === 'EasyPaisa' && (
                  <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-[#FFF9F3] border border-[#FF7315]/40 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF7315]">
                        EasyPaisa Transfer Details
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyEasyPaisa}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#F2DFCE] text-xs font-bold text-[#3B1E0E] hover:border-[#FF7315] transition-colors cursor-pointer"
                      >
                        {copiedNumber ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-green-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#FF7315]" />
                            <span>Copy Number</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="text-sm text-[#3B1E0E] space-y-1">
                      <p>
                        <span className="font-semibold text-[#7A543B]">Account Number: </span>
                        <span className="font-black tracking-wide">
                          {EASYPAISA_DETAILS.accountNumber}
                        </span>
                      </p>
                      <p>
                        <span className="font-semibold text-[#7A543B]">Account Name: </span>
                        <span className="font-black">{EASYPAISA_DETAILS.accountTitle}</span>
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6E4932] mb-1.5">
                        Upload TID Receipt Image *
                      </label>

                      {!tidImagePreview ? (
                        <label
                          htmlFor="tidReceiptInput"
                          className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl bg-white border-2 border-dashed border-[#E8CBB2] hover:border-[#FF7315] transition-colors cursor-pointer text-center"
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#FFF3E6] text-[#FF7315] flex items-center justify-center">
                            <Upload className="w-5 h-5" />
                          </div>
                          <span className="text-sm font-extrabold text-[#3B1E0E]">
                            Click to upload EasyPaisa TID screenshot
                          </span>
                          <span className="text-xs font-medium text-[#7A543B]">
                            PNG, JPG, or WEBP (max 5 MB)
                          </span>
                        </label>
                      ) : (
                        <div className="relative rounded-2xl overflow-hidden border border-[#E8CBB2] bg-white p-2.5">
                          <button
                            type="button"
                            onClick={clearTidImage}
                            aria-label="Remove TID receipt image"
                            className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <img
                            src={tidImagePreview}
                            alt="EasyPaisa TID receipt preview"
                            className="w-full max-h-60 object-contain rounded-xl"
                          />
                          <p className="text-xs font-bold text-[#6E4932] mt-2 truncate">
                            {tidImageFile?.name || 'TID Receipt Image'}
                          </p>
                        </div>
                      )}

                      <input
                        id="tidReceiptInput"
                        type="file"
                        accept="image/*"
                        onChange={handleTidImageChange}
                        className="sr-only"
                      />
                      <p className="text-[11px] font-semibold text-[#7A543B] mt-1.5">
                        Required before checkout. Admin will review your TID receipt image before proceeding.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Order Summary (5 Cols) */}
            <div className="lg:col-span-5 bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_14px_40px_rgba(120,60,20,0.07)] border border-[#F5E4D6] lg:sticky lg:top-24">
              <h2 className="text-xl font-black mb-5">Order Summary</h2>

              <div className="space-y-3.5 max-h-[320px] overflow-y-auto pr-1">
                {cartItems.map((item, idx) => {
                  const prod = item.productId || item;
                  const img =
                    prod.productImages?.[0] ||
                    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80';

                  return (
                    <div
                      key={prod._id || idx}
                      className="flex items-center justify-between gap-3 bg-[#FFF9F3] p-3 rounded-2xl border border-[#F2DFCE]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={img}
                          alt={prod.title}
                          className="w-14 h-14 rounded-xl object-cover bg-[#FBEAD8] shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-sm truncate">{prod.title}</h4>
                          <p className="text-xs font-bold text-[#7A543B]">
                            Qty: {item.quantity} × Rs. {prod.price}
                          </p>
                        </div>
                      </div>
                      <span className="font-black text-sm text-[#3B1E0E] shrink-0">
                        Rs. {prod.price * item.quantity}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* COD / Bykea & inDrive Delivery Notice */}
              <div className="mt-5 px-4 py-3 rounded-2xl bg-[#FFF3E6] border border-[#F2DFCE] flex items-start gap-2.5 text-xs text-[#3B1E0E]">
                <Truck className="w-4 h-4 text-[#FF7315] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="block font-extrabold">
                    COD / delivery charges may vary according to your address.
                  </span>
                  <span className="block font-semibold text-[#6E4932]">
                    You will be notified of your exact delivery charges via Bykea or inDrive before dispatch.
                  </span>
                </div>
              </div>

              {/* Totals */}
              <div className="mt-5 pt-4 border-t border-[#F2DFCE] space-y-2.5 text-sm">
                <div className="flex justify-between font-semibold text-[#6E4932]">
                  <span>Subtotal</span>
                  <span>Rs. {subtotal}</span>
                </div>
                <div className="flex justify-between font-semibold text-[#6E4932]">
                  <span>Delivery Charges</span>
                  <span className="text-xs font-bold text-[#FF7315]">
                    Varies by address
                  </span>
                </div>
                <div className="flex justify-between text-lg font-black pt-3 border-t border-dashed border-[#E8D2BF]">
                  <span>Total</span>
                  <span className="text-[#FF7315]">Rs. {totalAmount}</span>
                </div>
              </div>

              {errorMsg && (
                <p className="mt-4 text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-xl">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full py-4 px-6 rounded-full bg-gradient-to-r from-[#FF8424] to-[#FF6B08] hover:from-[#FF7315] hover:to-[#E85D00] text-white font-black text-base shadow-[0_12px_28px_rgba(255,115,21,0.35)] hover:shadow-[0_14px_32px_rgba(255,115,21,0.45)] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Placing Order...' : `Place Order — Rs. ${totalAmount}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}