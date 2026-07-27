import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import CatalogPage from "./pages/CatalogPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import TryOnPage from "./pages/TryOnPage";
import ProtectedRoute from "./components/ProtectedRoute";
import CartPage from "./pages/CartPage";
import WishlistPage from "./pages/WishlistPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import ProfilePage from "./pages/ProfilePage";
import MyClosetPage from "./pages/MyClosetPage";
import OutfitGeneratorPage from "./pages/OutfitGeneratorPage";
import StylistChatPage from "./pages/StylistChatPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <CatalogPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/products/:id"
          element={
            <ProtectedRoute>
              <ProductDetailPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/try-on"
          element={
            <ProtectedRoute>
              <TryOnPage />
            </ProtectedRoute>
          }
        />

        <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
        <Route path="/order-confirmation/:id" element={<ProtectedRoute><OrderConfirmationPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/my-closet" element={<ProtectedRoute><MyClosetPage /></ProtectedRoute>} />
        <Route path="/outfit-generator" element={<ProtectedRoute><OutfitGeneratorPage /></ProtectedRoute>} />
        <Route path="/stylist" element={<ProtectedRoute><StylistChatPage /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;