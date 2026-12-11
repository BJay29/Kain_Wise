import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Finder from './pages/Finder.jsx';
import CookAtHome from './pages/CookAtHome.jsx';
import RecipeDetail from './pages/RecipeDetail.jsx';
import BuyAMeal from './pages/BuyAMeal.jsx';
import MealDetail from './pages/MealDetail.jsx';
import CarinderiaDetail from './pages/CarinderiaDetail.jsx';
import Compare from './pages/Compare.jsx';
import Favorites from './pages/Favorites.jsx';
import { Login, Register } from './pages/Auth.jsx';
import MerchantDashboard from './pages/MerchantDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { EmptyState } from './components/ui.jsx';
import { useApp } from './context/AppContext.jsx';
import { Link } from 'react-router-dom';

function RequireRole({ role, children }) {
  const { user } = useApp();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname, hint: role }} />;
  if (role && user.role !== role) {
    return (
      <div className="container section">
        <EmptyState icon="shield" title="Access restricted" action={<Link className="btn btn--primary" to="/">Back to home</Link>}>
          This page is only available to {role === 'admin' ? 'administrators' : 'verified carinderia owners'}.
        </EmptyState>
      </div>
    );
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="finder" element={<Finder />} />
        <Route path="cook" element={<CookAtHome />} />
        <Route path="recipe/:id" element={<RecipeDetail />} />
        <Route path="buy" element={<BuyAMeal />} />
        <Route path="meal/:id" element={<MealDetail />} />
        <Route path="carinderia/:id" element={<CarinderiaDetail />} />
        <Route path="compare" element={<Compare />} />
        <Route path="favorites" element={<RequireRole><Favorites /></RequireRole>} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="merchant" element={<RequireRole role="merchant"><MerchantDashboard /></RequireRole>} />
        <Route path="admin" element={<RequireRole role="admin"><AdminDashboard /></RequireRole>} />
        <Route path="*" element={
          <div className="container section">
            <EmptyState icon="utensils" title="Page not found" action={<Link className="btn btn--primary" to="/">Go home</Link>}>
              The page you're looking for doesn't exist.
            </EmptyState>
          </div>
        } />
      </Route>
    </Routes>
  );
}
