import { useState } from "react";
import {
  Bike,
  LogOut,
  Package,
  Store,
  User,
  Utensils,
} from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider, useCart } from "./context/CartContext";
import AuthModal from "./components/AuthModal";
import CustomerView from "./components/CustomerView";
import OrdersView from "./components/OrdersView";
import RestaurantPartnerView from "./components/RestaurantPartnerView";
import RiderView from "./components/RiderView";

const TABS = [
  { id: "browse", label: "Order Food", icon: Utensils },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "partner", label: "Restaurant Partner", icon: Store },
  { id: "rider", label: "Rider Portal", icon: Bike },
];

function AppShell() {
  const { userToken, userEmail, clearUserSession } = useAuth();
  const { itemCount } = useCart();
  const [activeTab, setActiveTab] = useState("browse");
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => setActiveTab("browse")}
          >
            <span className="brand-dot" />
            <span>zomato</span>
          </button>

          <nav className="nav-tabs" aria-label="Primary">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`nav-tab ${activeTab === tab.id ? "active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                  {tab.id === "browse" && itemCount > 0 && (
                    <span className="badge">{itemCount}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="topbar-actions">
            {userToken ? (
              <div className="user-pill">
                <User size={15} />
                <span className="user-email">{userEmail || "Signed in"}</span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={clearUserSession}
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn primary small-btn"
                onClick={() => setAuthOpen(true)}
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">
        {activeTab === "browse" && (
          <CustomerView
            onOpenAuth={() => setAuthOpen(true)}
            onOrderPlaced={() => setActiveTab("orders")}
          />
        )}
        {activeTab === "orders" && (
          <OrdersView onOpenAuth={() => setAuthOpen(true)} />
        )}
        {activeTab === "partner" && <RestaurantPartnerView />}
        {activeTab === "rider" && <RiderView />}
      </main>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppShell />
      </CartProvider>
    </AuthProvider>
  );
}
