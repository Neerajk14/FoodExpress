import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

function AdminLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="mx-auto max-w-7xl p-4 md:p-6">
        <Outlet />
      </main>
      <Footer/>
    </div>
  );
}

export default AdminLayout;