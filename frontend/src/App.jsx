import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Home from '../pages/home';
import ProductDetails from '../pages/ProductDetails';
import Checkout from '../pages/Checkout';
import AdminDashboard from '../pages/AdminDashboard';
import AdminProducts from '../pages/AdminProducts';
import WhatsAppFloat from '../components/WhatsAppFloat';
import Footer from '../components/footer';
import AdminLogin from '../pages/adminLogin';
import Navbar from '../components/Navbar';
import AdminOrders from '../pages/adminOrders';
import About from '../pages/About';
import AdminProductEdit from '../pages/AdminProductEdit';
import AdminSettings from '../pages/AdminSettings';
import AdminChangePassword from '../pages/AdminChangePassword';
import './App.css';

function ProtectedAdminRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

function Layout() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-[#FFF3E6] flex flex-col">
      {!isAdminRoute && <Navbar />}

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminDashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedAdminRoute>
                <AdminProducts />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/products/edit/:id"
            element={
              <ProtectedAdminRoute>
                <AdminProductEdit />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedAdminRoute>
                <AdminOrders />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedAdminRoute>
                <AdminSettings />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/changepassword"
            element={
              <ProtectedAdminRoute>
                <AdminChangePassword />
              </ProtectedAdminRoute>
            }
          />
        </Routes>
      </div>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <WhatsAppFloat />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;