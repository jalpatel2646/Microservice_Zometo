import { useEffect, useState } from "react";
import { Bike, LogOut, Power } from "lucide-react";
import { ridersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function RiderView() {
  const { riderToken, saveRiderSession, clearRiderSession } = useAuth();
  const [mode, setMode] = useState("login");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingRequests, setPendingRequests] = useState([]);
const [activeDeliveries, setActiveDeliveries] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    vehicleType: "Bike",
    vehicleNumber: "",
  });

  const loadProfile = async () => {
    if (!riderToken) return;
    setLoading(true);
    setError("");
    try {
      const data = await ridersApi.profile(riderToken);
      setProfile(data.rider);
    } catch (err) {
      setError(err.message);
      clearRiderSession();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [riderToken]);

  const loadRequests = async () => {
    if (!riderToken) return;
    try {
      const data = await ridersApi.getRequests(riderToken);
      setPendingRequests(data.pending || []);
      setActiveDeliveries(data.myActive || []);
    } catch (err) {
      console.error(err.message);
    }
  };

  useEffect(() => {
    if (!riderToken) return;
    loadRequests();
    const timer = setInterval(loadRequests, 5000);
    return () => clearInterval(timer);
  }, [riderToken, profile?.isOnline]);

  const handleAccept = async (id) => {
    setError("");
    setMessage("");
    try {
      const res = await ridersApi.acceptRequest(id, riderToken);
      setMessage(res.message);
      await loadRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeliver = async (id) => {
    setError("");
    setMessage("");
    try {
      const res = await ridersApi.deliverRequest(id, riderToken);
      setMessage(res.message);
      await loadRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (mode === "register") {
        await ridersApi.register(form);
        const loginRes = await ridersApi.login({
          email: form.email,
          password: form.password,
        });
        saveRiderSession(loginRes.token);
      } else {
        const loginRes = await ridersApi.login({
          email: form.email,
          password: form.password,
        });
        saveRiderSession(loginRes.token);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleOnline = async () => {
    if (!profile) return;
    setToggling(true);
    setError("");
    setMessage("");
    try {
      const nextStatus = !profile.isOnline;
      const res = await ridersApi.toggleOnline(nextStatus, riderToken);
      setProfile((prev) => ({ ...prev, isOnline: res.isOnline }));
      setMessage(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setToggling(false);
    }
  };

  if (!riderToken) {
    return (
      <div className="auth-container">
        <section className="panel">
          <div className="panel-title">
            <Bike size={20} />
            <h2>Rider Portal</h2>
          </div>
          <p className="muted">
            Sign in or register as a delivery partner to manage availability.
          </p>

          <div className="segmented">
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Rider sign in
            </button>
            <button
              type="button"
              className={mode === "register" ? "active" : ""}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Register rider
            </button>
          </div>

          {error && <div className="alert error">{error}</div>}

          <form onSubmit={handleAuth} className="stack">
            {mode === "register" && (
              <>
                <label className="field">
                  <span>Full name</span>
                  <input
                    type="text"
                    required
                    placeholder="Rohan Verma"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                </label>

                <label className="field">
                  <span>Phone</span>
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, phone: e.target.value }))
                    }
                  />
                </label>

                <div className="two-col-tight">
                  <label className="field">
                    <span>Vehicle type</span>
                    <select
                      value={form.vehicleType}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, vehicleType: e.target.value }))
                      }
                    >
                      <option value="Bike">Bike</option>
                      <option value="Scooter">Scooter</option>
                      <option value="Bicycle">Bicycle</option>
                    </select>
                  </label>

                  <label className="field">
                    <span>Vehicle number</span>
                    <input
                      type="text"
                      required
                      placeholder="KA-01-AB-1234"
                      value={form.vehicleNumber}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          vehicleNumber: e.target.value,
                        }))
                      }
                    />
                  </label>
                </div>
              </>
            )}

            <label className="field">
              <span>Email</span>
              <input
                type="email"
                required
                placeholder="rohan@rider.com"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
              />
            </label>

            <button type="submit" className="btn primary" disabled={loading}>
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Sign in as rider"
                : "Register & sign in"}
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div className="section-head">
        <div>
          <h1>Rider Dashboard</h1>
          <p className="muted">Toggle your live availability for deliveries.</p>
        </div>
        <button
          type="button"
          className="btn outline"
          onClick={() => {
            clearRiderSession();
            setProfile(null);
          }}
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>

      {message && <div className="alert success">{message}</div>}
      {error && <div className="alert error">{error}</div>}

      {loading || !profile ? (
        <div className="empty-state">Loading rider profile...</div>
      ) : (
        <div className="panel rider-card">
          <div className="rider-top">
            <div>
              <h2>{profile.name}</h2>
              <p className="muted">{profile.email}</p>
              <p className="muted small">Phone: {profile.phone}</p>
            </div>
            <span
              className={`status-pill ${
                profile.isOnline ? "online" : "offline"
              }`}
            >
              {profile.isOnline ? "ONLINE" : "OFFLINE"}
            </span>
          </div>

          <div className="divider" />

          <div className="rider-actions">
            <p className="muted small">
              {profile.isOnline
                ? "You are currently marked available for delivery."
                : "Go online when you are ready to accept deliveries."}
            </p>
            <button
              type="button"
              className={`btn ${profile.isOnline ? "outline" : "primary"}`}
              disabled={toggling}
              onClick={handleToggleOnline}
            >
              <Power size={16} />
              {toggling
                ? "Updating..."
                : profile.isOnline
                ? "Go Offline"
                : "Go Online"}
            </button>
          </div>
        </div>
      )}

      {profile && (
        <>
          <section className="panel stack">
            <div className="rider-top">
              <div>
                <h2>Incoming Delivery Requests</h2>
                <p className="muted small">
                  {profile.isOnline
                    ? "New orders appear automatically every 5 seconds."
                    : "Go online to receive incoming delivery requests."}
                </p>
              </div>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="empty-state">
                {profile.isOnline
                  ? "No pending delivery requests right now."
                  : "You are offline."}
              </div>
            ) : (
              <div className="stack">
                {pendingRequests.map((req) => (
                  <div key={req._id} className="panel">
                    <div className="rider-top">
                      <div>
                        <strong>Order #{req.orderId}</strong>
                        <p className="muted small">
                          Deliver to: {req.deliveryAddress}
                        </p>
                        <p className="muted small">
                          Items: {req.items?.length || 0} • Total: ₹{req.totalAmount}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn primary"
                        onClick={() => handleAccept(req._id)}
                      >
                        Accept
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel stack">
            <h2>My Active Deliveries</h2>
            {activeDeliveries.length === 0 ? (
              <div className="empty-state">No active deliveries.</div>
            ) : (
              <div className="stack">
                {activeDeliveries.map((req) => (
                  <div key={req._id} className="panel">
                    <div className="rider-top">
                      <div>
                        <strong>Order #{req.orderId}</strong>
                        <p className="muted small">
                          Deliver to: {req.deliveryAddress}
                        </p>
                        <p className="muted small">
                          Total: ₹{req.totalAmount}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn outline"
                        onClick={() => handleDeliver(req._id)}
                      >
                        Mark Delivered
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
