import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";
import { FaUser, FaTimes } from "react-icons/fa";

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();

    const toggleMenu = () => setIsOpen(!isOpen);
    const closeMenu = () => setIsOpen(false);

    // Close menu when route changes
    useEffect(() => {
        setIsOpen(false);
    }, [location]);

    return (
        <header className="navbar">
            <div className="navbar__container">
                {/* Brand Logo */}
                <div className="navbar__brand">
                    <Link to="/">
                        <img src="/logo.png" alt="CIVINET Logo" className="navbar__logo" />
                    </Link>
                </div>

                {/* Hamburger Menu (Mobile) */}
                <div
                    className={`navbar__toggle ${isOpen ? "open" : ""}`}
                    onClick={toggleMenu}
                    aria-label="Menu"
                    aria-expanded={isOpen}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </div>

                {/* Dark Overlay */}
                {isOpen && <div className="navbar__overlay show" onClick={closeMenu}></div>}

                {/* Nav Links */}
                <nav className={`navbar__menu ${isOpen ? "active" : ""}`} aria-label="Main navigation">
                    {/* Close Icon for Mobile */}
                    <button className="navbar__close" onClick={closeMenu} aria-label="Close Menu">
                        <FaTimes />
                    </button>

                    <ul>
                        <li className={location.pathname === "/" ? "active" : ""}>
                            <Link to="/">Home</Link>
                        </li>
                        <li className={location.pathname === "/about" ? "active" : ""}>
                            <Link to="/about">About</Link>
                        </li>
                        <li className={location.pathname === "/city-insights" ? "active" : ""}>
                            <Link to="/city-insights">City Insights</Link>
                        </li>
                        <li className={location.pathname === "/contact" ? "active" : ""}>
                            <Link to="/contact">Contact</Link>
                        </li>
                        <li className={location.pathname === "/login" ? "active" : ""}>
                            <Link to="/login" className="btn-login" aria-label="Login">
                                <FaUser />
                            </Link>
                        </li>
                    </ul>
                </nav>
            </div>
        </header>
    );
};

export default Navbar;
