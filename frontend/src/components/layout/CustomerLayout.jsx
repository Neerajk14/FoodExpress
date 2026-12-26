
import { Outlet } from "react-router-dom";

 import CustomerSidebar from "./CustomerSidebar";
 
function CustomerLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
 
      <div className="flex">
        <CustomerSidebar />

        <main className="min-w-0 flex-1 p-6">
          <Outlet />
        </main>
      </div>
     </div>
  );
}

export default CustomerLayout;
