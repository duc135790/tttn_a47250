import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import UserLayout from './layouts/UserLayout';
import AdminRoute from './components/AdminRoute';
import StaffRoute, { ShoppingRoute } from './components/StaffRoute';
import StaffWorkspace from './pages/StaffWorkspace';
import './components/product-detail.css';
import './components/vouchers.css';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import VnpayReturn from './pages/VnpayReturn';
import MyOrders from './pages/MyOrders';
import Profile from './pages/Profile';
import Vouchers from './pages/Vouchers';
const ShoeFinder = lazy(() => import('./pages/ShoeFinder'));

// Phần quản trị tải riêng (lazy) nên không làm nặng bundle của khách hàng.
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminChatPage = lazy(() => import('./layouts/AdminLayout').then(m => ({ default: m.AdminChatPage })));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const AdminProducts = lazy(() => import('./components/AdminProducts'));
const AdminOrders = lazy(() => import('./components/AdminOrders'));
const AdminVouchers = lazy(() => import('./components/AdminVouchers'));
const AdminAccounts = lazy(() => import('./components/AdminAccounts'));
const AdminStaff = lazy(() => import('./components/AdminStaff'));

const Loading = ({ text }) => <div className="container mx-auto px-4 py-16 text-center" role="status">{text}</div>;

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* ===== Giao diện quản trị (tách riêng, không có Navbar/Footer của cửa hàng) ===== */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<Suspense fallback={<Loading text="Đang mở trang quản trị..." />}><AdminLayout /></Suspense>}>
              <Route index element={<Suspense fallback={<Loading text="Đang tải..." />}><AdminDashboard /></Suspense>} />
              <Route path="products" element={<Suspense fallback={<Loading text="Đang tải..." />}><AdminProducts /></Suspense>} />
              <Route path="orders" element={<Suspense fallback={<Loading text="Đang tải..." />}><AdminOrders /></Suspense>} />
              <Route path="vouchers" element={<Suspense fallback={<Loading text="Đang tải..." />}><AdminVouchers /></Suspense>} />
              <Route path="accounts" element={<Suspense fallback={<Loading text="Đang tải..." />}><AdminAccounts /></Suspense>} />
              <Route path="staff" element={<Suspense fallback={<Loading text="Đang tải..." />}><AdminStaff /></Suspense>} />
              <Route path="chat" element={<Suspense fallback={<Loading text="Đang tải..." />}><AdminChatPage /></Suspense>} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>
          </Route>

          {/* ===== Giao diện người dùng ===== */}
          <Route element={<UserLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/staff/login" element={<Navigate to="/login" replace state={{ from: '/staff' }} />} />
            <Route element={<StaffRoute />}><Route path="/staff" element={<StaffWorkspace />} /></Route>
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/products" element={<Products />} />
            <Route path="/shoe-finder" element={<Suspense fallback={<Loading text="Đang mở phần chọn giày..." />}><ShoeFinder /></Suspense>} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route element={<ShoppingRoute />}>
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/my-orders" element={<MyOrders />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/my-vouchers" element={<Vouchers mine />} />
            </Route>
            <Route path="/offers" element={<Vouchers />} />
            <Route path="/payment/vnpay/return" element={<VnpayReturn />} />
            <Route path="*" element={<div className="container mx-auto px-4 py-20 text-center"><h1 className="text-3xl font-bold mb-4">Không tìm thấy trang</h1><Link to="/products" className="text-red-600 hover:underline">Khám phá bộ sưu tập giày</Link></div>} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;