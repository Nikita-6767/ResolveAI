
import React, { useEffect, useState } from "react";
import {
    Routes,
    Route,
    Navigate,
    Link,
    useNavigate
} from "react-router-dom";

import api from "./api";

// ================= AUTH =================

function Auth({ mode, onAuth }) {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const isLogin = mode === "login";

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await api.post(
                isLogin ? "/auth/login" : "/auth/register",
                isLogin
                    ? {
                        email: form.email,
                        password: form.password
                    }
                    : {
                        fullName: form.name,
                        email: form.email,
                        password: form.password
                    }
            );

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data));

            onAuth(response.data);
            navigate("/dashboard");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Server error: ${err.response?.status || err.message}`
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.authCard}>
                <h1 style={styles.logoAuth}>✦ ResolveAI</h1>
                <h2>{isLogin ? "Welcome Back!" : "Create Account"}</h2>

                <p style={styles.mutedText}>
                    {isLogin
                        ? "Login to manage your complaints"
                        : "Register to get started"}
                </p>

                {error && <p style={styles.error}>{error}</p>}

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <input
                            name="name"
                            placeholder="Full Name"
                            value={form.name}
                            onChange={e => setForm({
                                ...form,
                                name: e.target.value
                            })}
                            required
                            style={styles.input}
                        />
                    )}

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={form.email}
                        onChange={e => setForm({
                            ...form,
                            email: e.target.value
                        })}
                        required
                        style={styles.input}
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={e => setForm({
                            ...form,
                            password: e.target.value
                        })}
                        required
                        style={styles.input}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        style={styles.authButton}
                    >
                        {loading
                            ? "Please wait..."
                            : isLogin ? "Login" : "Register"}
                    </button>
                </form>

                <p style={{ textAlign: "center" }}>
                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"}
                    {" "}
                    <Link to={isLogin ? "/register" : "/login"}>
                        {isLogin ? "Register" : "Login"}
                    </Link>
                </p>
            </div>
        </div>
    );
}

// ================= COMPLAINT FORM =================

function ComplaintForm({ onComplaintAdded }) {
    const [form, setForm] = useState({
        title: "",
        description: "",
        category: ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            await api.post("/complaints", form);

            setMessage("Complaint submitted successfully!");

            setForm({
                title: "",
                description: "",
                category: ""
            });

            onComplaintAdded();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Unable to submit complaint. ${
                    err.response?.status || err.message
                }`
            );
        }
    };

    return (
        <section style={styles.userCard}>
            <h2>Register New Complaint</h2>

            <p style={styles.mutedText}>
                Submit your complaint and let AI help categorize it.
            </p>

            {message && <p style={styles.success}>{message}</p>}
            {error && <p style={styles.error}>{error}</p>}

            <form onSubmit={handleSubmit}>
                <input
                    placeholder="Complaint Title"
                    value={form.title}
                    onChange={e => setForm({
                        ...form,
                        title: e.target.value
                    })}
                    required
                    style={styles.input}
                />

                <select
                    value={form.category}
                    onChange={e => setForm({
                        ...form,
                        category: e.target.value
                    })}
                    required
                    style={styles.input}
                >
                    <option value="">Select Category</option>
                    <option value="Water">Water</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Road">Road</option>
                    <option value="Sanitation">Sanitation</option>
                    <option value="Other">Other</option>
                </select>

                <textarea
                    placeholder="Describe your complaint"
                    value={form.description}
                    onChange={e => setForm({
                        ...form,
                        description: e.target.value
                    })}
                    rows="5"
                    required
                    style={styles.input}
                />

                <button type="submit" style={styles.authButton}>
                    + Submit Complaint
                </button>
            </form>
        </section>
    );
}

// ================= DASHBOARD =================

function Dashboard({ onLogout }) {
    const [complaints, setComplaints] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [activePage, setActivePage] = useState("Dashboard");

    const user = JSON.parse(
        localStorage.getItem("user") || "{}"
    );

    const isAdmin =
        String(user.role || "").toUpperCase() === "ADMIN";

    // Normalize backend status for frontend display

    const normalizeStatus = (status) => {
        const value = String(status || "SUBMITTED").toUpperCase();

        return value === "PENDING" ? "SUBMITTED" : value;
    };

    const displayStatus = (status) => {
        return normalizeStatus(status) === "SUBMITTED"
            ? "PENDING"
            : normalizeStatus(status).replaceAll("_", " ");
    };

    // LOAD COMPLAINTS

    const loadComplaints = async () => {
        setLoading(true);
        setError("");

        try {
            const response = isAdmin
                ? await api.get("/complaints")
                : await api.get("/complaints/my");

            setComplaints(
                Array.isArray(response.data)
                    ? response.data
                    : response.data?.content || []
            );

        } catch (err) {
            console.error("Loading error:", err);

            setError(
                err.response?.data?.message ||
                `Unable to load complaints. Server error: ${
                    err.response?.status || err.message
                }`
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadComplaints();
    }, []);

    // UPDATE STATUS

    const updateStatus = async (id) => {
    const status = window.prompt(
        "Enter status: PENDING, IN_PROGRESS, RESOLVED, REJECTED"
    );

    if (!status) return;

    let newStatus = status.trim().toUpperCase();

    if (newStatus === "PENDING") {
        newStatus = "SUBMITTED";
    }

    if (![
        "SUBMITTED",
        "IN_PROGRESS",
        "RESOLVED",
        "REJECTED"
    ].includes(newStatus)) {
        alert("Invalid status!");
        return;
    }

    const remarks = window.prompt("Enter admin remarks (optional):") || "";

    try {
        await api.patch(`/complaints/${id}/status`, {
            status: newStatus,
            adminRemarks: remarks
        });

        alert("Complaint status and remarks updated successfully!");
        await loadComplaints();

    } catch (err) {
        alert(
            err.response?.data?.message ||
            "Unable to update complaint status."
        );
    }
};

    // ================= USER DASHBOARD =================

    if (!isAdmin) {
        return (
            <div style={styles.dashboard}>
                <header style={styles.userHeader}>
                    <h2>✦ ResolveAI</h2>

                    <div>
                        Welcome, {user.fullName || user.email}

                        <button
                            onClick={onLogout}
                            style={styles.logout}
                        >
                            Logout
                        </button>
                    </div>
                </header>

                <main style={styles.userMain}>
                    <ComplaintForm
                        onComplaintAdded={loadComplaints}
                    />

                    <section style={styles.userCard}>
                        <h2>My Complaints</h2>

                        <button
                            onClick={loadComplaints}
                            style={styles.refreshButton}
                        >
                            ↻ Refresh
                        </button>

                        {loading && <p>Loading complaints...</p>}
                        {error && <p style={styles.error}>{error}</p>}

                        {!loading && !error && complaints.length === 0 && (
                            <p>No complaints found.</p>
                        )}

                        {complaints.map(c => (
                            <div key={c.id} style={styles.complaint}>
                                <h3>{c.title}</h3>
                                <p>{c.description}</p>
                                <p>Category: {c.category || "N/A"}</p>
                                <p>Priority: {c.priority || "N/A"}</p>
                                <p>Status: {displayStatus(c.status)}</p>
                            </div>
                        ))}
                    </section>
                </main>
            </div>
        );
    }

    // ================= ADMIN STATISTICS =================

    const total = complaints.length;

    const pending = complaints.filter(
        c => normalizeStatus(c.status) === "SUBMITTED"
    ).length;

    const progress = complaints.filter(
        c => normalizeStatus(c.status) === "IN_PROGRESS"
    ).length;

    const resolved = complaints.filter(
        c => normalizeStatus(c.status) === "RESOLVED"
    ).length;

    const rejected = complaints.filter(
        c => normalizeStatus(c.status) === "REJECTED"
    ).length;

    const stats = [
        {
            title: "Total Complaints",
            value: total,
            icon: "📋",
            color: "#4f46e5",
            background: "#eef2ff"
        },
        {
            title: "Pending",
            value: pending,
            icon: "⏳",
            color: "#d97706",
            background: "#fef3c7"
        },
        {
            title: "In Progress",
            value: progress,
            icon: "⚙️",
            color: "#0284c7",
            background: "#e0f2fe"
        },
        {
            title: "Resolved",
            value: resolved,
            icon: "✓",
            color: "#16a34a",
            background: "#dcfce7"
        },
        {
            title: "Rejected",
            value: rejected,
            icon: "✕",
            color: "#dc2626",
            background: "#fee2e2"
        }
    ];

    // SEARCH AND FILTER

    const filteredComplaints = complaints.filter(c => {
        const status = normalizeStatus(c.status);

        const matchesFilter =
            filter === "ALL" || status === filter;

        const text = [
            c.title,
            c.category,
            c.id,
            c.description
        ].join(" ").toLowerCase();

        const matchesSearch =
            text.includes(search.toLowerCase());

        return matchesFilter && matchesSearch;
    });

    // ================= ADMIN DASHBOARD =================

    return (
        <div style={styles.adminLayout}>

            {/* SIDEBAR */}

            <aside style={styles.sidebar}>
                <h2 style={styles.logo}>✦ ResolveAI</h2>

                <p style={styles.sideLabel}>ADMIN MENU</p>

                {[
                    { name: "Dashboard", icon: "◫", filter: "ALL" },
                    { name: "All Complaints", icon: "📋", filter: "ALL" },
                    { name: "Pending", icon: "⏳", filter: "SUBMITTED" },
                    { name: "In Progress", icon: "⚙️", filter: "IN_PROGRESS" },
                    { name: "Resolved", icon: "✓", filter: "RESOLVED" },
                    { name: "Rejected", icon: "✕", filter: "REJECTED" }
                ].map(item => (
                    <button
                        key={item.name}
                        onClick={() => {
                            setActivePage(item.name);
                            setFilter(item.filter);
                        }}
                        style={
                            activePage === item.name
                                ? styles.sideActive
                                : styles.sideButton
                        }
                    >
                        {item.icon} &nbsp; {item.name}
                    </button>
                ))}

                <div style={styles.sidebarBottom}>
                    <div style={styles.profileBox}>
                        <div style={styles.avatar}>A</div>

                        <div>
                            <strong>
                                {user.fullName || "Administrator"}
                            </strong>

                            <p style={styles.profileRole}>
                                Administrator
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={onLogout}
                        style={styles.sideLogout}
                    >
                        ↪ Logout
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}

            <main style={styles.adminMain}>

                {/* TOP HEADER */}

                <header style={styles.adminTopbar}>
                    <div>
                        <h1 style={styles.adminHeading}>
                            {activePage}
                        </h1>

                        <p style={styles.mutedText}>
                            Welcome back, {user.fullName || "Admin"}!
                            Here's your complaint overview.
                        </p>
                    </div>

                    <button
                        onClick={loadComplaints}
                        style={styles.refreshButton}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                </header>

                {error && <p style={styles.error}>{error}</p>}

                {/* STATISTICS CARDS */}

                <div style={styles.statsGrid}>
                    {stats.map((stat, index) => (
                        <div key={index} style={styles.statCard}>
                            <div style={{
                                ...styles.statIcon,
                                background: stat.background,
                                color: stat.color
                            }}>
                                {stat.icon}
                            </div>

                            <p style={styles.statTitle}>
                                {stat.title}
                            </p>

                            <h2 style={styles.statValue}>
                                {stat.value}
                            </h2>
                        </div>
                    ))}
                </div>

                {/* ANALYTICS */}

                <section style={styles.analyticsCard}>
                    <h3>Complaint Overview</h3>

                    <p style={styles.mutedText}>
                        Complaint status distribution
                    </p>

                    {[
                        {
                            name: "Pending",
                            value: pending,
                            color: "#f59e0b"
                        },
                        {
                            name: "In Progress",
                            value: progress,
                            color: "#0ea5e9"
                        },
                        {
                            name: "Resolved",
                            value: resolved,
                            color: "#16a34a"
                        },
                        {
                            name: "Rejected",
                            value: rejected,
                            color: "#dc2626"
                        }
                    ].map(item => (
                        <div key={item.name} style={styles.barRow}>
                            <div style={styles.barLabel}>
                                <span>{item.name}</span>
                                <strong>{item.value}</strong>
                            </div>

                            <div style={styles.barBackground}>
                                <div style={{
                                    width: `${
                                        total
                                            ? item.value / total * 100
                                            : 0
                                    }%`,
                                    height: "100%",
                                    background: item.color,
                                    borderRadius: "10px"
                                }} />
                            </div>
                        </div>
                    ))}
                </section>

                {/* COMPLAINT MANAGEMENT TABLE */}

                <section style={styles.tableCard}>
                    <div style={styles.tableHeader}>
                        <div>
                            <h2>Complaint Management</h2>

                            <p style={styles.mutedText}>
                                Manage and monitor all user complaints.
                            </p>
                        </div>
                    </div>

                    {/* SEARCH AND FILTER */}

                    <div style={styles.filterRow}>
                        <input
                            type="text"
                            placeholder="🔍 Search complaints..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            style={styles.searchInput}
                        />

                        <select
                            value={filter}
                            onChange={e => {
                                setFilter(e.target.value);

                                const names = {
                                    ALL: "All Complaints",
                                    SUBMITTED: "Pending",
                                    IN_PROGRESS: "In Progress",
                                    RESOLVED: "Resolved",
                                    REJECTED: "Rejected"
                                };

                                setActivePage(names[e.target.value]);
                            }}
                            style={styles.filterSelect}
                        >
                            <option value="ALL">All Status</option>
                            <option value="SUBMITTED">Pending</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="RESOLVED">Resolved</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                    </div>

                    {loading && <p>Loading complaints...</p>}

                    {!loading && !error && filteredComplaints.length === 0 && (
                        <p style={{ padding: "20px" }}>
                            No complaints found.
                        </p>
                    )}

                    {!loading && filteredComplaints.length > 0 && (
                        <div style={styles.tableScroll}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        {[
                                            "ID",
                                            "Complaint",
                                            "Category",
                                            "Priority",
                                            "Status",
                                            "AI Summary",
                                            "Action"
                                        ].map(heading => (
                                            <th
                                                key={heading}
                                                style={styles.th}
                                            >
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredComplaints.map(c => {
                                        const status =
                                            normalizeStatus(c.status);

                                        const priority =
                                            (c.priority || "N/A").toUpperCase();

                                        return (
                                            <tr key={c.id}>
                                                <td style={styles.td}>
                                                    #{c.id}
                                                </td>

                                                <td style={styles.td}>
                                                    <strong>
                                                        {c.title || "Untitled"}
                                                    </strong>

                                                    <p style={styles.descriptionText}>
                                                        {(c.description || "").slice(0, 65)}
                                                    </p>
                                                </td>

                                                <td style={styles.td}>
                                                    {c.category || "N/A"}
                                                </td>

                                                <td style={styles.td}>
                                                    <span style={{
                                                        ...styles.priorityBadge,
                                                        background:
                                                            priority === "HIGH"
                                                                ? "#fee2e2"
                                                                : priority === "MEDIUM"
                                                                    ? "#fef3c7"
                                                                    : "#dcfce7",
                                                        color:
                                                            priority === "HIGH"
                                                                ? "#b91c1c"
                                                                : priority === "MEDIUM"
                                                                    ? "#92400e"
                                                                    : "#166534"
                                                    }}>
                                                        {priority}
                                                    </span>
                                                </td>

                                                <td style={styles.td}>
                                                    <span style={{
                                                        ...styles.statusBadge,
                                                        background:
                                                            status === "RESOLVED"
                                                                ? "#dcfce7"
                                                                : status === "IN_PROGRESS"
                                                                    ? "#dbeafe"
                                                                    : status === "REJECTED"
                                                                        ? "#fee2e2"
                                                                        : "#fef3c7",
                                                        color:
                                                            status === "RESOLVED"
                                                                ? "#166534"
                                                                : status === "IN_PROGRESS"
                                                                    ? "#1d4ed8"
                                                                    : status === "REJECTED"
                                                                        ? "#b91c1c"
                                                                        : "#92400e"
                                                    }}>
                                                        {displayStatus(status)}
                                                    </span>
                                                </td>

                                                <td style={styles.summaryCell}>
                                                    {c.aiSummary || "Not available"}
                                                </td>

                                                <td style={styles.td}>
                                                    <button
                                                        onClick={() => updateStatus(c.id)}
                                                        style={styles.updateButton}
                                                    >
                                                        Update
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <footer style={styles.footerText}>
                    © 2026 ResolveAI | AI-Based Complaint Management System
                </footer>

            </main>
        </div>
    );
}

// ================= MAIN APP =================

function AppContent() {
    const [isLoggedIn, setIsLoggedIn] = useState(
        Boolean(localStorage.getItem("token"))
    );

    const handleAuth = (data) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data));
        setIsLoggedIn(true);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsLoggedIn(false);
    };

    return (
        <Routes>
            <Route
                path="/"
                element={
                    <Navigate
                        to={isLoggedIn ? "/dashboard" : "/login"}
                        replace
                    />
                }
            />

            <Route
                path="/login"
                element={
                    isLoggedIn
                        ? <Navigate to="/dashboard" replace />
                        : <Auth mode="login" onAuth={handleAuth} />
                }
            />

            <Route
                path="/register"
                element={
                    isLoggedIn
                        ? <Navigate to="/dashboard" replace />
                        : <Auth mode="register" onAuth={handleAuth} />
                }
            />

            <Route
                path="/dashboard"
                element={
                    isLoggedIn
                        ? <Dashboard onLogout={handleLogout} />
                        : <Navigate to="/login" replace />
                }
            />

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}

// ================= ROOT =================

export default function App() {
    return <AppContent />;
}

// ================= ALL STYLES =================

const styles = {

    // AUTH

    container: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#eef2ff",
        padding: "20px",
        boxSizing: "border-box"
    },

    authCard: {
        background: "white",
        padding: "35px",
        borderRadius: "16px",
        boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
        width: "100%",
        maxWidth: "430px",
        boxSizing: "border-box"
    },

    logoAuth: {
        color: "#4338ca",
        textAlign: "center"
    },

    input: {
        width: "100%",
        padding: "13px",
        margin: "10px 0",
        border: "1px solid #cbd5e1",
        borderRadius: "7px",
        boxSizing: "border-box",
        fontSize: "14px"
    },

    authButton: {
        width: "100%",
        padding: "13px",
        background: "#4f46e5",
        color: "white",
        border: "none",
        borderRadius: "7px",
        cursor: "pointer",
        marginTop: "12px",
        fontWeight: "bold"
    },

    error: {
        color: "#b91c1c",
        background: "#fee2e2",
        padding: "12px",
        borderRadius: "7px"
    },

    success: {
        color: "#166534",
        background: "#dcfce7",
        padding: "12px",
        borderRadius: "7px"
    },

    mutedText: {
        color: "#64748b",
        fontSize: "13px"
    },

    // USER DASHBOARD

    dashboard: {
        minHeight: "100vh",
        background: "#f1f5f9"
    },

    userHeader: {
        background: "#172554",
        color: "white",
        padding: "20px 30px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px"
    },

    userMain: {
        maxWidth: "1000px",
        margin: "30px auto",
        padding: "0 18px"
    },

    userCard: {
        background: "white",
        padding: "25px",
        borderRadius: "12px",
        marginBottom: "22px",
        boxShadow: "0 3px 12px rgba(0,0,0,0.04)"
    },

    logout: {
        padding: "10px 16px",
        background: "#dc2626",
        color: "white",
        border: "none",
        borderRadius: "7px",
        cursor: "pointer",
        marginLeft: "15px"
    },

    complaint: {
        border: "1px solid #e2e8f0",
        padding: "17px",
        borderRadius: "9px",
        marginTop: "15px",
        background: "#f8fafc"
    },

    refreshButton: {
        padding: "11px 18px",
        background: "#4f46e5",
        color: "white",
        border: "none",
        borderRadius: "7px",
        cursor: "pointer"
    },

    // ADMIN LAYOUT

    adminLayout: {
        display: "flex",
        minHeight: "100vh",
        background: "#f4f6fb",
        fontFamily: "Arial, sans-serif"
    },

    sidebar: {
        width: "245px",
        minWidth: "245px",
        background: "#172554",
        color: "white",
        padding: "25px 15px",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box"
    },

    logo: {
        fontSize: "25px",
        marginBottom: "40px",
        paddingLeft: "10px"
    },

    sideLabel: {
        color: "#93a4c7",
        fontSize: "11px",
        letterSpacing: "2px",
        paddingLeft: "10px",
        marginBottom: "15px"
    },

    sideActive: {
        padding: "14px",
        background: "#3730a3",
        color: "white",
        border: "none",
        borderRadius: "8px",
        textAlign: "left",
        marginBottom: "10px",
        cursor: "pointer",
        fontSize: "14px"
    },

    sideButton: {
        padding: "14px",
        background: "transparent",
        color: "#dbeafe",
        border: "none",
        borderRadius: "8px",
        textAlign: "left",
        marginBottom: "8px",
        cursor: "pointer",
        fontSize: "14px"
    },

    sidebarBottom: {
        marginTop: "auto",
        paddingTop: "30px"
    },

    profileBox: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "12px 5px",
        fontSize: "13px"
    },

    avatar: {
        width: "38px",
        height: "38px",
        borderRadius: "50%",
        background: "#6366f1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: "bold"
    },

    profileRole: {
        color: "#a5b4fc",
        margin: "5px 0"
    },

    sideLogout: {
        width: "100%",
        padding: "12px",
        background: "#dc2626",
        color: "white",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        marginTop: "12px"
    },

    // ADMIN MAIN

    adminMain: {
        flex: 1,
        minWidth: 0,
        padding: "30px",
        boxSizing: "border-box"
    },

    adminTopbar: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "30px"
    },

    adminHeading: {
        fontSize: "27px",
        color: "#172554",
        margin: "0 0 8px"
    },

    // STATISTICS

    statsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "18px",
        marginBottom: "25px"
    },

    statCard: {
        background: "white",
        padding: "22px",
        borderRadius: "12px",
        boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
        border: "1px solid #e2e8f0"
    },

    statIcon: {
        width: "43px",
        height: "43px",
        borderRadius: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "21px",
        fontWeight: "bold"
    },

    statTitle: {
        color: "#64748b",
        fontSize: "14px",
        marginTop: "15px"
    },

    statValue: {
        color: "#172554",
        fontSize: "30px",
        margin: "5px 0"
    },

    // ANALYTICS

    analyticsCard: {
        background: "white",
        padding: "25px",
        borderRadius: "12px",
        marginBottom: "25px",
        border: "1px solid #e2e8f0"
    },

    barRow: {
        marginTop: "22px"
    },

    barLabel: {
        display: "flex",
        justifyContent: "space-between",
        marginBottom: "8px",
        fontSize: "14px"
    },

    barBackground: {
        height: "10px",
        background: "#e2e8f0",
        borderRadius: "10px",
        overflow: "hidden"
    },

    // COMPLAINT TABLE

    tableCard: {
        background: "white",
        padding: "25px",
        borderRadius: "12px",
        border: "1px solid #e2e8f0",
        marginBottom: "25px"
    },

    tableHeader: {
        marginBottom: "20px"
    },

    filterRow: {
        display: "flex",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "20px"
    },

    searchInput: {
        flex: 1,
        minWidth: "180px",
        padding: "12px",
        border: "1px solid #cbd5e1",
        borderRadius: "7px",
        fontSize: "14px"
    },

    filterSelect: {
        padding: "12px",
        border: "1px solid #cbd5e1",
        borderRadius: "7px",
        background: "white"
    },

    tableScroll: {
        width: "100%",
        overflowX: "auto"
    },

    table: {
        width: "100%",
        minWidth: "900px",
        borderCollapse: "collapse",
        textAlign: "left",
        fontSize: "13px"
    },

    th: {
        background: "#f1f5f9",
        color: "#475569",
        padding: "15px 12px",
        borderBottom: "1px solid #e2e8f0",
        whiteSpace: "nowrap"
    },

    td: {
        padding: "15px 12px",
        borderBottom: "1px solid #e2e8f0",
        color: "#334155",
        verticalAlign: "top"
    },

    descriptionText: {
        color: "#64748b",
        fontSize: "12px",
        maxWidth: "180px"
    },

    priorityBadge: {
        padding: "6px 10px",
        borderRadius: "20px",
        fontSize: "11px",
        fontWeight: "bold",
        whiteSpace: "nowrap"
    },

    statusBadge: {
        padding: "6px 10px",
        borderRadius: "20px",
        fontSize: "11px",
        fontWeight: "bold",
        whiteSpace: "nowrap"
    },

    summaryCell: {
        maxWidth: "180px",
        color: "#64748b",
        lineHeight: "1.5",
        padding: "15px 12px",
        borderBottom: "1px solid #e2e8f0"
    },

    updateButton: {
        padding: "8px 12px",
        background: "#4f46e5",
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer"
    },

    footerText: {
        textAlign: "center",
        color: "#94a3b8",
        fontSize: "12px",
        marginTop: "30px"
    }
};
