import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import ClosetPage from "./pages/ClosetPage";
import ProtectedRoute from "./components/ProtectedRoute";
//import PoseTestPage from "./pages/PoseTestPage";
import TryOnPage from "./pages/TryOnPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/try-on" element={<ProtectedRoute> <TryOnPage /> </ProtectedRoute>}/>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <ClosetPage />
            </ProtectedRoute>
          }
        />S
      </Routes>
    </BrowserRouter>
  );
}

export default App;