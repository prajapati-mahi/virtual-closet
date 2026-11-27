import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import CatalogPage from "./pages/CatalogPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import TryOnPage from "./pages/TryOnPage";
import Avatar3DPage from "./pages/Avatar3DPage";
import BodyMeasurementPage from "./pages/BodyMeasurementPage";
import MyClosetPage from "./pages/MyClosetPage";
import OutfitGeneratorPage from "./pages/OutfitGeneratorPage";
import CalendarPackingPage from "./pages/CalendarPackingPage";
import StylistChatPage from "./pages/StylistChatPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import CartPage from "./pages/CartPage";
import WishlistPage from "./pages/WishlistPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import ProfilePage from "./pages/ProfilePage";
import FeedPage from "./pages/FeedPage";
import FindPeoplePage from "./pages/FindPeoplePage";
import PublicProfilePage from "./pages/PublicProfilePage";
import FollowListPage from "./pages/FollowListPage";
import ChallengesPage from "./pages/ChallengesPage";
import ChallengeDetailPage from "./pages/ChallengeDetailPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public & Landing Pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />

        {/* E-Commerce Shop */}
        <Route path="/shop" element={<CatalogPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />

        {/* Protected Core Modules */}
        <Route
          path="/try-on"
          element={
            <ProtectedRoute>
              <TryOnPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/avatar-3d"
          element={
            <ProtectedRoute>
              <Avatar3DPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/body-measurements"
          element={
            <ProtectedRoute>
              <BodyMeasurementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-closet"
          element={
            <ProtectedRoute>
              <MyClosetPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/outfit-generator"
          element={
            <ProtectedRoute>
              <OutfitGeneratorPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/calendar-packing"
          element={
            <ProtectedRoute>
              <CalendarPackingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stylist"
          element={
            <ProtectedRoute>
              <StylistChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <AnalyticsPage />
            </ProtectedRoute>
          }
        />

        {/* Cart & Wishlist */}
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <CartPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <WishlistPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-confirmation/:id"
          element={
            <ProtectedRoute>
              <OrderConfirmationPage />
            </ProtectedRoute>
          }
        />

        {/* Community & Profile */}
        <Route
          path="/feed"
          element={
            <ProtectedRoute>
              <FeedPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/find-people"
          element={
            <ProtectedRoute>
              <FindPeoplePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/social/:userId"
          element={
            <ProtectedRoute>
              <PublicProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/social/:userId/followers"
          element={
            <ProtectedRoute>
              <FollowListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/social/:userId/following"
          element={
            <ProtectedRoute>
              <FollowListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/challenges"
          element={
            <ProtectedRoute>
              <ChallengesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/challenges/:id"
          element={
            <ProtectedRoute>
              <ChallengeDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;