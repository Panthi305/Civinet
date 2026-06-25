import React from "react";
import "./HeroSection.css";

const HeroSection = () => {
    return (
        <section className="hero">
            <div className="hero-overlay">
                <div className="hero-content">
                    <h1>Shaping Better Cities with CIVINET</h1>
                    <p>
                        Report • Collaborate • Transform — Your city, your voice.
                    </p>
                    <a href="/city-insights" className="hero-btn">
                        Learn More
                    </a>
                </div>
            </div>

            {/* Floating particles */}
            {[...Array(8)].map((_, i) => (
                <div key={i} className={`particle particle-${i + 1}`}></div>
            ))}
        </section>
    );
};

export default HeroSection;