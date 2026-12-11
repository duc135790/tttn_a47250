import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FaChartBar, FaShoePrints, FaBoxOpen, FaTag, FaUsers, FaUserTie, FaComments, FaStore, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import ChatInbox from '../components/LazyChatInbox';

const menu = [
  { to: '/admin', label: 'Tổng quan', icon: FaChartBar, end: true },
  { to: '/admin/products', label: 'Sản phẩm', icon: FaShoePrints },
  { to: '/admin/orders', label: 'Đơn hàng', icon: FaBoxOpen },
  { to: '/admin/vouchers', label: 'Mã ưu đãi', icon: FaTag },
  { to: '/admin/accounts', label: 'Tài khoản', icon: FaUsers },
  { to: '/admin/staff', label: 'Nhân viên', icon: FaUserTie },
  { to: '/admin/chat', label: 'Tư vấn khách hàng', icon: FaComments },
];

export function AdminChatPage() {
  const { user } = useAuth();
  return <ChatInbox key={user._id} />;
}

// Khung giao diện riêng cho quản trị: không dùng Navbar / Footer / chat nổi của cửa hàng.
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const current = menu.find(item => (item.end ? pathname === item.to : pathname.startsWith(item.to)));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
      isActive ? 'bg-red-600 text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 lg:flex-row">
      <aside className="flex flex-col bg-gray-800 text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0">
        <div className="px-5 py-5">
          <p className="shop-eyebrow text-red-200">SHOE STORE</p>
          <p className="text-lg font-bold">Quản trị hệ thống</p>
        </div>

        <nav aria-label="Chức năng quản trị" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-y-auto">
          {menu.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden border-t border-white/10 p-4 lg:block">
          <p className="truncate text-sm text-gray-300">{user?.name || user?.email}</p>
          <Link to="/" className="mt-3 flex items-center gap-2 text-sm text-gray-300 hover:text-white">
            <FaStore aria-hidden="true" /> Xem cửa hàng
          </Link>
          <button type="button" onClick={handleLogout} className="mt-2 flex items-center gap-2 text-sm text-gray-300 hover:text-white">
            <FaSignOutAlt aria-hidden="true" /> Đăng xuất
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-6 py-4">
          <h1 className="text-xl font-bold text-gray-800">{current?.label || 'Quản trị'}</h1>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-gray-600">
              {user?.name || user?.email}
              <span className="ml-2 rounded bg-red-100 px-2 py-1 text-xs text-red-600">ADMIN</span>
            </span>
            <Link to="/" className="rounded-lg border border-gray-200 px-3 py-1.5 font-semibold text-gray-700 hover:bg-gray-50 lg:hidden">Cửa hàng</Link>
            <button type="button" onClick={handleLogout} className="rounded-lg border border-gray-200 px-3 py-1.5 font-semibold text-gray-700 hover:bg-gray-50 lg:hidden">Đăng xuất</button>
          </div>
        </header>

        {/* giữ class shop-main để các bảng/panel dùng lại style sẵn có */}
        <main id="main-content" className="shop-main p-6" tabIndex={-1}>
          <div className="shop-panel rounded-lg bg-white p-6 shadow">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}