
import { Link } from "react-router-dom";
import { UtensilsCrossed, Mail, Phone, MapPin } from "lucide-react";

function Footer() {
  return (
    <footer className="mt-auto bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <UtensilsCrossed className="text-orange-500" size={26} />
              <span className="text-xl font-bold text-white">
                FoodExpress
              </span>
            </div>
            <p className="text-sm leading-6 text-gray-400">
              Delicious food, delivered fresh to your doorstep.
              Order your favorite meals with FoodExpress.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Quick Links</h3>
            <div className="flex flex-col gap-3 text-sm">
              <Link to="/" className="hover:text-orange-500">Home</Link>
              <Link to="/customer/restaurants" className="hover:text-orange-500">
                Restaurants
              </Link>
              <Link to="/login" className="hover:text-orange-500">Login</Link>
              <Link to="/register" className="hover:text-orange-500">Register</Link>
            </div>
          </div>

          {/* Support */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Support</h3>
            <div className="flex flex-col gap-3 text-sm">
              <Link to="/contact" className="hover:text-orange-500">Contact Us</Link>
              <Link to="/about" className="hover:text-orange-500">About Us</Link>
              <Link to="/privacy" className="hover:text-orange-500">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-orange-500">Terms & Conditions</Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 font-semibold text-white">Get In Touch</h3>
            <div className="flex flex-col gap-3 text-sm">
              <p className="flex items-center gap-2">
                <Mail size={17} className="text-orange-500" />
                support@foodexpress.com
              </p>
              <p className="flex items-center gap-2">
                <Phone size={17} className="text-orange-500" />
                +91 9876543210
              </p>
              <p className="flex items-center gap-2">
                <MapPin size={17} className="text-orange-500" />
                India
              </p>
            </div>
          </div>

        </div>

        <div className="mt-10 border-t border-gray-700 pt-5 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} FoodExpress. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
