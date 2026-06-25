import React from "react";
import "./About.css";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import { useNavigate } from "react-router-dom";
import {
    FaHandshake,
    FaBalanceScale,
    FaLightbulb,
    FaChartLine,
    FaChevronRight, FaCheckCircle, FaUserAlt, FaFileAlt, FaBuilding,
} from "react-icons/fa";

const About = () => {
    const navigate = useNavigate();
    const steps = [
        {
            id: 1,
            title: "Citizen Reports",
            description: "Citizens identify issues or submit suggestions through our platform",
            icon: <FaUserAlt />,
            color: "#3b4cca"
        },
        {
            id: 2,
            title: "Smart Routing",
            description: "AI categorizes and routes requests to the appropriate government department",
            icon: <FaFileAlt />,
            color: "#28a745"
        },
        {
            id: 3,
            title: "Department Action",
            description: "Relevant department reviews, prioritizes, and takes action on the request",
            icon: <FaBuilding />,
            color: "#ff9900"
        },
        {
            id: 4,
            title: "Resolution & Feedback",
            description: "Citizens receive updates and can provide feedback on the resolution",
            icon: <FaCheckCircle />,
            color: "#20c997"
        }
    ];
    return (
        <>
            <Navbar />
            <div className="about-page">

                {/* Our Story */}
                <section className="about-section our-story">
                    <h2 className="section-title">Our Story</h2>
                    <p className="section-subtitle">
                        From concept to reality – how CiviNet is transforming urban governance
                    </p>

                    <div className="story-content">
                        <div className="story-image">
                            <img
                                src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                                alt="City collaboration"
                            />
                        </div>

                        <div className="story-text">
                            <h2>Building the Future of Civic Engagement</h2>
                            <p>
                                Founded in 2023, CivilVerse emerged from a simple idea: citizens should have
                                direct, meaningful ways to participate in shaping their cities. What began as a
                                small initiative has grown into a comprehensive platform connecting millions of
                                citizens with their local governments.
                            </p>
                            <p>
                                Our team of urban planners, technologists, and civic activists work tirelessly to
                                break down barriers between citizens and decision-makers. By combining cutting-edge
                                technology with deep understanding of urban governance, we're creating a new
                                standard for participatory democracy.
                            </p>
                        </div>
                    </div>
                </section>
                {/* Mission & Vision */}
                <section className="about-section about-mission-vision">
                    <div className="mission-vision-container">
                        <div className="mission-vision-content">
                            <div className="mission-vision-card animate-left">
                                <h2 className="section-title mission-title">Our Mission</h2>
                                <p className="mission-vision-description">
                                    To revolutionize civic engagement by providing transparent, real-time
                                    tools that empower citizens and institutions to collaboratively solve
                                    urban challenges.
                                </p>
                            </div>
                            <div className="mission-vision-card animate-right">
                                <h2 className="section-title vision-title">Our Vision</h2>
                                <p className="mission-vision-description">
                                    To create vibrant, inclusive cities where technology empowers every
                                    citizen to shape a sustainable, equitable, and thriving urban future
                                    through seamless collaboration and innovation.
                                </p>
                            </div>
                        </div>

                        <div className="mission-vision-image-container">
                            <div className="image-glass">
                                <img
                                    src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                                    alt="City collaboration"
                                    className="animated-image"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="how-it-works-section">
                    <h2 className="hsection-title">How CivilVerse Works</h2>
                    <p className="section-subtitle">
                        A streamlined process that ensures every citizen concern reaches the right department and gets resolved efficiently.
                    </p>

                    <div className="steps-wrapper">
                        {steps.map((step, index) => (
                            <div className="step-item" key={step.id}>
                                <div
                                    className="step-circle"
                                    style={{ "--circle-color": step.color }}
                                >
                                    {step.icon}
                                </div>
                                <h3 className="step-title">{step.title}</h3>
                                <p className="step-desc">{step.description}</p>
                                {index < steps.length - 1 && <div className="step-arrow">→</div>}
                            </div>
                        ))}
                    </div>
                </section>


                {/* Core Values */}
                <section className="core-section">
                    <h2 className="csection-title">Our Core Values</h2>
                    <p className="csection-subtitle">
                        The principles that guide everything we do
                    </p>
                    <div className="values-grid">
                        <div className="value-card">
                            <FaHandshake size={40} />
                            <h3>Collaboration</h3>
                            <p>We believe the best solutions come from bringing together diverse perspectives - citizens, officials, and experts working as partners.</p>
                        </div>
                        <div className="value-card">
                            <FaBalanceScale size={40} />
                            <h3>Transparency</h3>
                            <p>Open data and clear processes build trust. We make government actions and decisions visible to all stakeholders.</p>
                        </div>
                        <div className="value-card">
                            <FaLightbulb size={40} />
                            <h3>Innovation</h3>
                            <p>We continuously explore new technologies and approaches to solve urban challenges more effectively.</p>
                        </div>
                        <div className="value-card">
                            <FaChartLine size={40} />
                            <h3>Impact</h3>
                            <p>We measure success by tangible improvements in city services and quality of life for residents.</p>
                        </div>
                    </div>
                </section>

                {/* Call to Action */}
                <section className="about-cta">
                    <h2>Join the Civic Revolution</h2>
                    <p>
                        Whether you're a citizen wanting to make a difference, a government
                        official seeking better engagement, or an organization looking to
                        collaborate, we'd love to hear from you.
                    </p>
                    <button className="join-btn" onClick={() => navigate("/login")}>
                        Get Involved <FaChevronRight size={14} />
                    </button>
                </section>
            </div>
            <Footer />
        </>
    );
};

export default About;