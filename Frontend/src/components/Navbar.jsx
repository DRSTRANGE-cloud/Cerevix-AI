
import { useEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { motion as Motion } from "framer-motion"
import { useAuth } from "../features/auth/hooks/useAuth"
import { useToast } from "./toast.context"
import BrandWordmark from "./BrandWordmark"
import "./navbar.scss"

const NAV_ITEMS = [
    { path: "/", label: "Plans", icon: "P" },
    { path: "/dashboard", label: "Dashboard", icon: "D" },
    { path: "/ats", label: "ATS Engine", icon: "A" },
    { path: "/mock-interview", label: "Mock Interview", icon: "M" },
]

export default function Navbar() {
    const { user, checkingSession, handleLogout } = useAuth()
    const { showToast } = useToast()
    const { pathname } = useLocation()
    const navigate = useNavigate()

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)

    const profileRef = useRef(null)
    const triggerRef = useRef(null)

    const name = user?.username?.trim() || user?.name?.trim() || "User"
    const firstName = name.split(/\s+/)[0]

    const isActive = (path) =>
        path === "/" ? pathname === "/" : pathname.startsWith(path)

    useEffect(() => {
        if (!profileOpen) return

        const handlePointerDown = (event) => {
            if (!profileRef.current?.contains(event.target)) {
                setProfileOpen(false)
            }
        }

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setProfileOpen(false)
                triggerRef.current?.focus()
            }
        }

        document.addEventListener("pointerdown", handlePointerDown)
        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown)
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [profileOpen])

    const logout = async () => {
        setProfileOpen(false)

        try {
            await handleLogout()
            showToast("Logged out.", "success")
            navigate("/login")
        } catch (error) {
            showToast(error.message || "Unable to log out.", "error")
        }
    }

    return (
        <Motion.nav
            className="navbar"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
        >
            <div className="navbar__container">
                <div className="navbar__left">
                    <Link to="/" className="navbar__logo" aria-label="Cerevix AI home">
                        <BrandWordmark />
                    </Link>
                </div>

                <div className="navbar__nav" aria-label="Primary navigation">
                    {NAV_ITEMS.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`navbar__nav-item ${
                                isActive(item.path) ? "navbar__nav-item--active" : ""
                            }`}
                        >
                            <span className="navbar__nav-icon" aria-hidden="true">
                                {item.icon}
                            </span>
                            {item.label}
                        </Link>
                    ))}
                </div>

                <div className="navbar__right">
                    {checkingSession ? (
                        <span
                            className="navbar__auth-loading"
                            role="status"
                            aria-label="Checking session"
                        />
                    ) : user ? (
                        <div className="navbar__profile-wrapper" ref={profileRef}>
                            <button
                                ref={triggerRef}
                                type="button"
                                className={`navbar__profile-button ${
                                    profileOpen ? "navbar__profile-button--open" : ""
                                }`}
                                onClick={() => setProfileOpen((open) => !open)}
                                aria-expanded={profileOpen}
                                aria-haspopup="true"
                                aria-label={`Account menu for ${name}`}
                            >
                                <span className="navbar__profile-name">
                                    {firstName}
                                </span>
                                <span
                                    className={`navbar__profile-chevron ${
                                        profileOpen ? "navbar__profile-chevron--open" : ""
                                    }`}
                                    aria-hidden="true"
                                />
                            </button>

                            {profileOpen && (
                                <Motion.div
                                    className="navbar__profile-menu"
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.18 }}
                                >
                                    <div className="navbar__profile-header">
                                        <strong>{name}</strong>
                                        {user.email && <span>{user.email}</span>}
                                    </div>

                                    <Link
                                        className="navbar__profile-item"
                                        to="/dashboard"
                                        onClick={() => setProfileOpen(false)}
                                    >
                                        View my progress
                                    </Link>

                                    <Link
                                        className="navbar__profile-item"
                                        to="/ats"
                                        onClick={() => setProfileOpen(false)}
                                    >
                                        Scan a resume
                                    </Link>

                                    <button
                                        type="button"
                                        className="navbar__profile-item navbar__profile-item--danger"
                                        onClick={logout}
                                    >
                                        Sign out
                                    </button>
                                </Motion.div>
                            )}
                        </div>
                    ) : (
                        <Link className="navbar__nav-item" to="/login">
                            Login
                            <span className="navbar__get-started">Get started ↗</span>
                        </Link>
                    )}
                </div>

                <button
                    type="button"
                    className={`navbar__mobile-toggle ${
                        mobileMenuOpen ? "navbar__mobile-toggle--active" : ""
                    }`}
                    onClick={() => setMobileMenuOpen((open) => !open)}
                    aria-label="Toggle mobile menu"
                    aria-expanded={mobileMenuOpen}
                    aria-controls="navbar-mobile-menu"
                >
                    <span />
                    <span />
                    <span />
                </button>
            </div>

            {mobileMenuOpen && (
                <Motion.div
                    id="navbar-mobile-menu"
                    className="navbar__mobile-menu"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.2 }}
                >
                    <div className="navbar__mobile-nav">
                        {NAV_ITEMS.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`navbar__mobile-nav-item ${
                                    isActive(item.path)
                                        ? "navbar__mobile-nav-item--active"
                                        : ""
                                }`}
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                <span aria-hidden="true">{item.icon}</span>
                                {item.label}
                            </Link>
                        ))}
                    </div>
                </Motion.div>
            )}
        </Motion.nav>
    )
}
