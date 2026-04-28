  import React, { useState, useEffect } from "react";

  const API = "https://laundry-system-backend-ffct.onrender.com/api/orders";

  function App() {
    // Authentication State
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [showSignup, setShowSignup] = useState(false);

    // Form States
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    // Main App States
    const [orders, setOrders] = useState([]);
    const [filterStatus, setFilterStatus] = useState("ALL");
    const [searchTerm, setSearchTerm] = useState("");

    const [customerName, setCustomerName] = useState("");
    const [phone, setPhone] = useState("");
    const [estimatedDelivery, setEstimatedDelivery] = useState(
      new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    );
    const [garments, setGarments] = useState([
      { type: "Shirt", quantity: 1, price: 50 }
    ]);

    // Load user session and their orders
    useEffect(() => {
      const savedUser = localStorage.getItem("currentUser");
      if (savedUser) {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        setIsLoggedIn(true);
        loadUserOrders(user.username);
      }
    }, []);

    const loadUserOrders = (username) => {
      const allOrders = JSON.parse(localStorage.getItem("allOrders") || "{}");
      setOrders(allOrders[username] || []);
    };

    const saveUserOrder = (newOrder) => {
      const allOrders = JSON.parse(localStorage.getItem("allOrders") || "{}");
      if (!allOrders[currentUser.username]) {
        allOrders[currentUser.username] = [];
      }
      allOrders[currentUser.username].push(newOrder);
      localStorage.setItem("allOrders", JSON.stringify(allOrders));
      setOrders(allOrders[currentUser.username]);
    };

    const fetchOrders = () => {
      // No longer fetching from backend for per-user logic
      // Using localStorage per user
      loadUserOrders(currentUser.username);
    };

    useEffect(() => {
      if (isLoggedIn && currentUser) {
        fetchOrders();
      }
    }, [isLoggedIn, currentUser]);

    // Sign Up Handler
    const handleSignup = (e) => {
      e.preventDefault();
      if (!username || !password) {
        setError("Username and password are required");
        return;
      }

      const users = JSON.parse(localStorage.getItem("users") || "[]");

      if (users.find(u => u.username === username)) {
        setError("Username already exists");
        return;
      }

      const newUser = { username, password };
      users.push(newUser);
      localStorage.setItem("users", JSON.stringify(users));

      // Auto login
      localStorage.setItem("currentUser", JSON.stringify(newUser));
      setCurrentUser(newUser);
      setIsLoggedIn(true);
      setError("");
      setUsername("");
      setPassword("");
    };

    // Sign In Handler
    const handleSignin = (e) => {
      e.preventDefault();
      if (!username || !password) {
        setError("Username and password are required");
        return;
      }

      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const user = users.find(u => u.username === username && u.password === password);

      if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
        setCurrentUser(user);
        setIsLoggedIn(true);
        setError("");
        setUsername("");
        setPassword("");
      } else {
        setError("Invalid username or password");
      }
    };

    const handleLogout = () => {
      setIsLoggedIn(false);
      setCurrentUser(null);
      setOrders([]);
      localStorage.removeItem("currentUser");
    };

    const addGarment = () => {
      setGarments([...garments, { type: "Shirt", quantity: 1, price: 50 }]);
    };

    const updateGarment = (index, field, value) => {
      const updated = [...garments];
      if (field === "quantity" || field === "price") {
        updated[index][field] = parseFloat(value) || 0;
      } else {
        updated[index][field] = value;
      }
      setGarments(updated);
    };

    const removeGarment = (index) => {
      if (garments.length === 1) return;
      setGarments(garments.filter((_, i) => i !== index));
    };

    const calculateTotal = () => {
      return garments.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    };

    const createOrder = async () => {
      if (!customerName || !phone) {
        alert("Customer name and phone are required");
        return;
      }

      const newOrder = {
        id: "ORD" + Date.now(),
        customerName,
        phone,
        items: garments,
        total: calculateTotal(),
        status: "RECEIVED",
        createdAt: new Date().toISOString(),
        estimatedDelivery: new Date(estimatedDelivery).toISOString(),
        user: currentUser.username   // Associate order with user
      };

      saveUserOrder(newOrder);

      // Reset form
      setCustomerName("");
      setPhone("");
      setEstimatedDelivery(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setGarments([{ type: "Shirt", quantity: 1, price: 50 }]);
    };

    const updateStatus = async (id, newStatus) => {
      const allOrders = JSON.parse(localStorage.getItem("allOrders") || "{}");
      const userOrders = allOrders[currentUser.username] || [];

      const updatedOrders = userOrders.map(order => 
        order.id === id ? { ...order, status: newStatus } : order
      );

      allOrders[currentUser.username] = updatedOrders;
      localStorage.setItem("allOrders", JSON.stringify(allOrders));
      setOrders(updatedOrders);
    };

    const filteredOrders = orders.filter(order => {
      const matchesStatus = filterStatus === "ALL" || order.status === filterStatus;
      const matchesSearch = 
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.phone.includes(searchTerm);
      return matchesStatus && matchesSearch;
    });

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

    const statusCounts = {
      RECEIVED: orders.filter(o => o.status === "RECEIVED").length,
      PROCESSING: orders.filter(o => o.status === "PROCESSING").length,
      READY: orders.filter(o => o.status === "READY").length,
      DELIVERED: orders.filter(o => o.status === "DELIVERED").length,
    };

    const getStatusColor = (status) => {
      switch (status) {
        case "RECEIVED": return "#64748b";
        case "PROCESSING": return "#f59e0b";
        case "READY": return "#06b6d4";
        case "DELIVERED": return "#10b981";
        default: return "#64748b";
      }
    };

    const formatDate = (dateString) => {
      if (!dateString) return "Not available";
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Invalid date";
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    };

    // Authentication Screens
    if (!isLoggedIn) {
      return (
        <div style={styles.authContainer}>
          <div style={styles.authCard}>
            <h1 style={styles.title}>🧺 LaundryHub</h1>
            <p style={styles.subtitle}>
              {showSignup ? "Create your account" : "Sign in to continue"}
            </p>

            <form onSubmit={showSignup ? handleSignup : handleSignin} style={styles.authForm}>
              <input
                style={styles.input}
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <input
                style={styles.input}
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && <p style={styles.error}>{error}</p>}

              <button type="submit" style={styles.authButton}>
                {showSignup ? "Sign Up" : "Sign In"}
              </button>
            </form>

            <p style={styles.toggleText}>
              {showSignup ? "Already have an account?" : "Don't have an account?"}{" "}
              <span 
                style={styles.toggleLink} 
                onClick={() => {
                  setShowSignup(!showSignup);
                  setError("");
                  setUsername("");
                  setPassword("");
                }}
              >
                {showSignup ? "Sign In" : "Sign Up"}
              </span>
            </p>
          </div>
        </div>
      );
    }

    // Main Application
    return (
      <div style={styles.container}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>🧺 LaundryHub</h1>
            <p style={styles.subtitle}>Welcome, {currentUser?.username}</p>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </header>

        <div style={styles.dashboard}>
          <div style={styles.statCard}>
            <h3>Total Orders</h3>
            <h2>{totalOrders}</h2>
          </div>
          <div style={styles.statCard}>
            <h3>Total Revenue</h3>
            <h2>₹{totalRevenue}</h2>
          </div>
          <div style={styles.statCard}>
            <h3>Processing</h3>
            <h2>{statusCounts.PROCESSING}</h2>
          </div>
          <div style={styles.statCard}>
            <h3>Ready</h3>
            <h2>{statusCounts.READY}</h2>
          </div>
        </div>

        <div style={styles.createSection}>
          <h2>Create New Order</h2>

          <div style={styles.formRow}>
            <input style={styles.input} placeholder="Customer Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            <input style={styles.input} placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <div style={styles.formRow}>
            <label style={styles.label}>Estimated Delivery Date:</label>
            <input
              type="date"
              style={styles.dateInput}
              value={estimatedDelivery}
              onChange={(e) => setEstimatedDelivery(e.target.value)}
            />
          </div>

          <h3>Garments</h3>
          {garments.map((item, index) => (
            <div key={index} style={styles.garmentRow}>
              <select style={styles.select} value={item.type} onChange={(e) => updateGarment(index, "type", e.target.value)}>
                <option value="Shirt">Shirt</option>
                <option value="Pants">Pants</option>
                <option value="Saree">Saree</option>
                <option value="Kurta">Kurta</option>
                <option value="Blouse">Blouse</option>
              </select>
              <input type="number" style={styles.smallInput} value={item.quantity} onChange={(e) => updateGarment(index, "quantity", e.target.value)} placeholder="Qty" />
              <input type="number" style={styles.smallInput} value={item.price} onChange={(e) => updateGarment(index, "price", e.target.value)} placeholder="Price ₹" />
              <div style={styles.subtotal}>₹{(item.quantity * item.price).toFixed(0)}</div>
              <button style={styles.removeBtn} onClick={() => removeGarment(index)}>Remove</button>
            </div>
          ))}

          <button style={styles.addBtn} onClick={addGarment}>+ Add Garment</button>

          <div style={styles.totalRow}>
            <strong>Total Bill: ₹{calculateTotal()}</strong>
            <button style={styles.createBtn} onClick={createOrder}>Create Order</button>
          </div>
        </div>

        <div style={styles.ordersSection}>
          <div style={styles.ordersHeader}>
            <h2>All Orders ({filteredOrders.length})</h2>
            <div style={styles.filters}>
              <input style={styles.searchInput} placeholder="Search customer name or phone..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              <select style={styles.statusFilter} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="ALL">All Statuses</option>
                <option value="RECEIVED">Received</option>
                <option value="PROCESSING">Processing</option>
                <option value="READY">Ready</option>
                <option value="DELIVERED">Delivered</option>
              </select>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div style={styles.emptyState}><p>No orders found matching your criteria</p></div>
          ) : (
            <div style={styles.ordersGrid}>
              {filteredOrders.map((order) => (
                <div key={order.id} style={styles.orderCardModern}>
                  <div style={styles.orderHeader}>
                    <div>
                      <h3 style={styles.customerName}>{order.customerName}</h3>
                      <p style={styles.phone}>{order.phone}</p>
                    </div>
                    <div style={{ ...styles.statusBadge, backgroundColor: getStatusColor(order.status) }}>
                      {order.status}
                    </div>
                  </div>

                  <div style={styles.orderDetails}>
                    <div style={styles.detailRow}>
                      <span style={styles.label}>Total Amount</span>
                      <span style={styles.totalAmount}>₹{order.total}</span>
                    </div>
                    <div style={styles.detailRow}>
                      <span style={styles.label}>Created</span>
                      <span style={styles.date}>{formatDate(order.createdAt)}</span>
                    </div>
                    <div style={styles.detailRow}>
                      <span style={styles.label}>Est. Delivery</span>
                      <span style={styles.date}>{formatDate(order.estimatedDelivery)}</span>
                    </div>

                    {order.items && order.items.length > 0 && (
                      <div style={styles.itemsSummary}>
                        <span style={styles.label}>Items:</span>
                        <span style={styles.itemsText}>
                          {order.items.map(item => `${item.type} (${item.quantity})`).join(", ")}
                        </span>
                      </div>
                    )}
                  </div>

                  <div style={styles.statusActions}>
                    {order.status !== "DELIVERED" && (
                      <>
                        {order.status !== "PROCESSING" && (
                          <button 
                            style={{...styles.actionButton, backgroundColor: "#f59e0b"}}
                            onClick={() => updateStatus(order.id, "PROCESSING")}
                          >
                            Start Processing
                          </button>
                        )}
                        {order.status !== "READY" && (
                          <button 
                            style={{...styles.actionButton, backgroundColor: "#06b6d4"}}
                            onClick={() => updateStatus(order.id, "READY")}
                          >
                            Mark Ready
                          </button>
                        )}
                        <button 
                          style={{...styles.actionButton, backgroundColor: "#10b981"}}
                          onClick={() => updateStatus(order.id, "DELIVERED")}
                        >
                          Delivered
                        </button>
                      </>
                    )}
                    {order.status === "DELIVERED" && (
                      <div style={styles.completedBadge}>✓ Order Completed</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const styles = {
    container: { padding: "30px", fontFamily: "system-ui, sans-serif", background: "#f8fafc", minHeight: "100vh" },
    header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" },
    title: { fontSize: "2.8rem", margin: 0, color: "#1e40af" },
    subtitle: { color: "#64748b", fontSize: "1.1rem" },
    logoutBtn: { padding: "10px 20px", background: "#ef4444", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" },

    authContainer: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#f8fafc" },
    authCard: { background: "white", padding: "40px", borderRadius: "16px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)", width: "100%", maxWidth: "420px", textAlign: "center" },
    authForm: { display: "flex", flexDirection: "column", gap: "15px", marginTop: "20px" },
    authButton: { padding: "14px", background: "#1e40af", color: "white", border: "none", borderRadius: "8px", fontSize: "16px", fontWeight: "600", cursor: "pointer" },
    error: { color: "#ef4444", margin: "10px 0", textAlign: "center" },
    toggleText: { marginTop: "20px", color: "#64748b" },
    toggleLink: { color: "#1e40af", cursor: "pointer", textDecoration: "underline" },

    dashboard: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "20px", marginBottom: "40px" },
    statCard: { background: "white", padding: "20px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.06)", textAlign: "center" },

    createSection: { background: "white", padding: "28px", borderRadius: "16px", boxShadow: "0 4px 15px rgba(0,0,0,0.06)", marginBottom: "40px" },
    formRow: { display: "flex", gap: "15px", marginBottom: "20px", flexWrap: "wrap", alignItems: "center" },
    input: { flex: 1, padding: "12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "15px" },
    label: { minWidth: "180px", fontWeight: "500", color: "#475569" },
    dateInput: { padding: "12px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "15px" },

    garmentRow: { display: "flex", gap: "12px", marginBottom: "14px", alignItems: "center", flexWrap: "wrap" },
    select: { padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", flex: "2" },
    smallInput: { width: "100px", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" },
    subtotal: { width: "110px", padding: "10px", fontWeight: "600", color: "#1e40af", textAlign: "right" },
    removeBtn: { padding: "8px 12px", background: "#ef4444", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" },

    addBtn: { padding: "10px 16px", background: "#64748b", color: "white", border: "none", borderRadius: "8px", margin: "10px 0" },
    totalRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "25px", fontSize: "1.35rem", paddingTop: "15px", borderTop: "2px solid #e2e8f0" },
    createBtn: { padding: "12px 28px", background: "#1e40af", color: "white", border: "none", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },

    ordersSection: { marginTop: "40px" },
    ordersHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "15px" },
    filters: { display: "flex", gap: "12px", flexWrap: "wrap" },
    searchInput: { padding: "12px 16px", width: "320px", border: "1px solid #cbd5e1", borderRadius: "10px", fontSize: "15px" },
    statusFilter: { padding: "12px 16px", border: "1px solid #cbd5e1", borderRadius: "10px", fontSize: "15px", backgroundColor: "white" },

    ordersGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: "20px" },

    orderCardModern: { backgroundColor: "#ffffff", borderRadius: "16px", padding: "24px", boxShadow: "0 10px 25px rgba(0, 0, 0, 0.08)", border: "1px solid #f1f5f9" },
    orderHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px", paddingBottom: "16px", borderBottom: "1px solid #f1f5f9" },
    customerName: { margin: "0 0 4px 0", fontSize: "1.35rem", fontWeight: "600", color: "#1e2937" },
    phone: { margin: 0, color: "#64748b", fontSize: "0.95rem" },

    orderDetails: { marginBottom: "20px" },
    detailRow: { display: "flex", justifyContent: "space-between", marginBottom: "10px", fontSize: "15px" },
    label: { color: "#64748b", fontWeight: "500" },
    totalAmount: { fontSize: "1.25rem", fontWeight: "700", color: "#1e40af" },
    date: { color: "#334155", fontSize: "0.95rem", fontWeight: "500" },

    itemsSummary: { marginTop: "12px", fontSize: "14.5px" },
    itemsText: { color: "#334155" },

    statusActions: { display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "8px" },
    actionButton: { flex: 1, padding: "10px 14px", border: "none", borderRadius: "10px", color: "white", fontWeight: "600", fontSize: "14px", cursor: "pointer" },

    statusBadge: { padding: "8px 18px", borderRadius: "9999px", color: "white", fontSize: "13px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" },
    completedBadge: { padding: "12px 24px", backgroundColor: "#ecfdf5", color: "#10b981", borderRadius: "12px", fontWeight: "700", textAlign: "center", width: "100%", fontSize: "15px" },
    emptyState: { textAlign: "center", padding: "60px 20px", color: "#64748b", backgroundColor: "white", borderRadius: "12px", border: "1px dashed #cbd5e1" }
  };

  export default App;