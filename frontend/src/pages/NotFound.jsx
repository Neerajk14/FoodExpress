
import { Link } from "react-router-dom";
import { Home, ArrowLeft, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";

function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-lg text-center">

        <div className="mb-6 flex justify-center">
          <div className="rounded-2xl bg-orange-100 p-5">
            <UtensilsCrossed size={42} className="text-orange-500" />
          </div>
        </div>

        <h1 className="text-8xl font-extrabold text-orange-500">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-bold text-gray-800">
          Oops! Page Not Found
        </h2>

        <p className="mt-3 text-gray-500 leading-6">
          Looks like this page is not on our menu.
          The page you are looking for may have been moved
          or doesn't exist.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            asChild
            className="bg-orange-500 hover:bg-orange-600"
          >
            <Link to="/">
              <Home size={18} />
              Back to Home
            </Link>
          </Button>

          <Button
            variant="outline"
            onClick={() => window.history.back()}
          >
            <ArrowLeft size={18} />
            Go Back
          </Button>
        </div>

        <p className="mt-8 text-sm text-gray-400">
          © {new Date().getFullYear()} FoodExpress
        </p>

      </div>
    </div>
  );
}

export default NotFound;
