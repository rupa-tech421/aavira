import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { Layout } from './components/layout/Layout';
import { AdminRoute } from './components/auth/AdminRoute';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { BlogPage } from './pages/BlogPage';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { OurStorePage } from './pages/OurStorePage';
import { PolicyPage } from './pages/PolicyPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { AccountPage } from './pages/account/AccountPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { FloatingWhatsApp } from './components/common/FloatingWhatsApp';

function NotFoundPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">404</p>
      <h1 className="mt-2 font-editorial text-4xl font-normal text-[#2C1E18]">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm text-[#5E4B42]">
        The page you requested could not be found in the Aavira boutique.
      </p>
      <Link
        to="/"
        className="mt-8 inline-block border border-[#2C1E18] px-7 py-3 text-xs tracking-[0.18em] text-[#2C1E18] uppercase transition-colors hover:bg-[#2C1E18] hover:text-[#FAF7F2]"
      >
        Return Home
      </Link>
    </section>
  );
}

export function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
        <FloatingWhatsApp />
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage mode="all" />} />
              <Route
                path="/new-arrivals"
                element={<ShopPage mode="new-arrivals" />}
              />
              <Route
                path="/categories/:slug"
                element={<ShopPage mode="category" />}
              />
              <Route
                path="/collections/:slug"
                element={<ShopPage mode="collection" />}
              />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogDetailPage />} />
              <Route path="/our-store" element={<OurStorePage />} />
              <Route path="/policies/:policySlug" element={<PolicyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/account" element={<AccountPage />} />

              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/account" element={<AccountPage />} />

              <Route path="/admin/login" element={<LoginPage />} />
              <Route
                path="/admin/*"
                element={
                  <AdminRoute>
                    <AdminDashboardPage />
                  </AdminRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
