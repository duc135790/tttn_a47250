import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StoreFooter from '../components/StoreFooter';
import ChatWidget from '../components/ChatWidget';

// Khung giao diện dành cho khách hàng / nhân viên tư vấn: header, footer, chat nổi.
export default function UserLayout() {
  return (
    <div className="shop-app min-h-screen bg-gray-50">
      <a href="#main-content" className="shop-skip-link">Đến nội dung chính</a>
      <Navbar />
      <main id="main-content" className="shop-main" tabIndex={-1}>
        <Outlet />
      </main>
      <StoreFooter />
      <ChatWidget />
    </div>
  );
}