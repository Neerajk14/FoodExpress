
import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import CustomerSidebar from "./CustomerSidebar";
import Footer from "./Footer";

function CustomerLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="flex">
        <CustomerSidebar />

        <main className="min-w-0 flex-1 p-6">
          <Outlet />
        </main>
      </div>
      <Footer/>
    </div>
  );
}

export default CustomerLayout;
