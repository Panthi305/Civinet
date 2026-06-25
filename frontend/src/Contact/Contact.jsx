import React from "react";
import "./Contact.css";
import { useState } from "react";
import { FaExclamationTriangle, FaBuilding, FaCar, FaShieldAlt, FaClock, FaPhone, FaEnvelope, FaMapMarkerAlt, FaChevronDown, FaChevronUp } from "react-icons/fa";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import axios from "axios";

const Contact = () => {
    const [activeTab, setActiveTab] = useState("contact");
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        department: "",
        subject: "",
        message: ""
    });
    const [successMsg, setSuccessMsg] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");
        try {
            const res = await axios.post("http://localhost:5000/api/contact", formData);
            if (res.data.success) {
                setSuccessMsg("Your message was sent! Check your email for confirmation.");
                setFormData({
                    firstName: "",
                    lastName: "",
                    email: "",
                    department: "",
                    subject: "",
                    message: ""
                });
            } else {
                setErrorMsg("Failed to send your message. Try again.");
            }
        } catch (error) {
            if (error.response) {
                // Server responded with non-2xx status
                console.error("Error response:", error.response);
                setErrorMsg(`Error ${error.response.status}: ${error.response.data.error || "Something went wrong"}`);
            } else if (error.request) {
                // Request made but no response
                console.error("No response received:", error.request);
                setErrorMsg("No response from server. Please check your network.");
            } else {
                // Something else happened
                console.error("Error setting up request:", error.message);
                setErrorMsg(`Error: ${error.message}`);
            }
        }
    };


    // FAQ Data
    const faqs = [
        { question: "How do I report a pothole or street issue?", answer: "You can report it via our online portal or by calling Public Works." },
        { question: "How do I get a building permit?", answer: "Visit the Building Department or apply through our e-permit system." },
        { question: "When is my trash pickup day?", answer: "Trash pickup days vary by neighborhood. Check the schedule on our website." },
        { question: "How can I attend city council meetings?", answer: "Meetings are held every Tuesday at City Hall. You can also join via live stream." },
        { question: "How do I pay my water bill?", answer: "Bills can be paid online, by mail, or in person at City Hall." },
        { question: "How do I register to vote?", answer: "Register online through the state portal or in person at the elections office." },
    ];
    const [activeFAQ, setActiveFAQ] = useState(null);

    const contacts = [
        {
            id: 1,
            icon: <FaExclamationTriangle />,
            title: "Emergency Services",
            number: "100",
            description: "Police, Fire, Medical emergencies",
            time: "24/7",
            color: "var(--emergency-bg)",
            iconColor: "var(--emergency-icon)",
        },
        {
            id: 2,
            icon: <FaBuilding />,
            title: "Municipal Helpline",
            number: "1916",
            description: "Civic issues, complaints, services",
            time: "6 AM - 10 PM",
            color: "var(--helpline-bg)",
            iconColor: "var(--helpline-icon)",
        },
        {
            id: 3,
            icon: <FaCar />,
            title: "Traffic Control",
            number: "103",
            description: "Traffic violations, road safety",
            time: "24/7",
            color: "var(--traffic-bg)",
            iconColor: "var(--traffic-icon)",
        },
        {
            id: 4,
            icon: <FaShieldAlt />,
            title: "Women Safety",
            number: "1091",
            description: "Women's safety and security",
            time: "24/7",
            color: "var(--safety-bg)",
            iconColor: "var(--safety-icon)",
        },
    ];

    const departments = [
        {
            name: "Public Works",
            description: "Responsible for city infrastructure maintenance",
            contact: "publicworks@city.gov",
            phone: "555-1234"
        },
        {
            name: "Parks & Recreation",
            description: "Manages public parks and recreational programs",
            contact: "parks@city.gov",
            phone: "555-5678"
        },
        {
            name: "Finance",
            description: "Handles city budgeting and financial services",
            contact: "finance@city.gov",
            phone: "555-9012"
        },
        {
            name: "Health & Safety",
            description: "Public health initiatives and safety programs",
            contact: "health@city.gov",
            phone: "555-3456"
        }
    ];

    const resources = [
        {
            title: "City Code & Ordinances",
            description: "Complete set of municipal laws and regulations",
            link: "#"
        },
        {
            title: "Permit Applications",
            description: "Forms for building, business, and event permits",
            link: "#"
        },
        {
            title: "Community Programs",
            description: "Information about local initiatives and services",
            link: "#"
        },
        {
            title: "Public Records",
            description: "Access to city documents and archives",
            link: "#"
        }
    ];

    return (
        <>
            <Navbar />
            <div className="contact-page-container">
                <div className="emergency-section">
                    <h2>Emergency & Essential Contacts</h2>
                    <p className="section-subtitle">Immediate assistance and critical city services</p>

                    <div className="contact-cards-grid">
                        {contacts.map((contact) => (
                            <div className="contact-card" key={contact.id} style={{ "--card-bg": contact.color, "--icon-color": contact.iconColor }}>
                                <div className="contact-icon">
                                    {contact.icon}
                                </div>
                                <h3>{contact.title}</h3>
                                <div className="contact-number">{contact.number}</div>
                                <p className="contact-description">{contact.description}</p>
                                <div className="contact-time">
                                    <FaClock /> {contact.time}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="contact-main-container">
                    <div className="contact-tabs">
                        <button
                            className={`contact-tab ${activeTab === "contact" ? "active" : ""}`}
                            onClick={() => setActiveTab("contact")}
                        >
                            Contact Form
                        </button>
                        <button
                            className={`contact-tab ${activeTab === "departments" ? "active" : ""}`}
                            onClick={() => setActiveTab("departments")}
                        >
                            Departments
                        </button>
                        <button
                            className={`contact-tab ${activeTab === "faq" ? "active" : ""}`}
                            onClick={() => setActiveTab("faq")}
                        >
                            FAQ
                        </button>
                        <button
                            className={`contact-tab ${activeTab === "resources" ? "active" : ""}`}
                            onClick={() => setActiveTab("resources")}
                        >
                            Resources
                        </button>
                    </div>

                    <div className="tab-content">
                        {/* Contact Form */}
                        {activeTab === "contact" && (
                            <div className="contact-form-section">
                                <div className="form-container">
                                    <h3>Send Us a Message</h3>
                                    <p className="form-subtitle">We typically respond within 24 hours during business days</p>

                                    <form onSubmit={handleSubmit}>
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label htmlFor="firstName">First Name</label>
                                                <input
                                                    type="text"
                                                    id="firstName"
                                                    name="firstName"
                                                    value={formData.firstName}
                                                    onChange={handleInputChange}
                                                    placeholder="First Name"
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="lastName">Last Name</label>
                                                <input
                                                    type="text"
                                                    id="lastName"
                                                    name="lastName"
                                                    value={formData.lastName}
                                                    onChange={handleInputChange}
                                                    placeholder="Last Name"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="email">Email Address</label>
                                            <input
                                                type="email"
                                                id="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                placeholder="Your email"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="department">Department</label>
                                            <select
                                                id="department"
                                                name="department"
                                                value={formData.department}
                                                onChange={handleInputChange}
                                                required
                                            >
                                                <option value="">Select a department</option>
                                                <option value="Public Works">Public Works</option>
                                                <option value="Parks & Recreation">Parks & Recreation</option>
                                                <option value="Finance">Finance</option>
                                                <option value="Health & Safety">Health & Safety</option>
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="subject">Subject</label>
                                            <input
                                                type="text"
                                                id="subject"
                                                name="subject"
                                                value={formData.subject}
                                                onChange={handleInputChange}
                                                placeholder="Brief description of your inquiry"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="message">Message</label>
                                            <textarea
                                                id="message"
                                                name="message"
                                                value={formData.message}
                                                onChange={handleInputChange}
                                                placeholder="Please provide details about your inquiry..."
                                                rows="5"
                                                required
                                            ></textarea>
                                        </div>

                                        <button type="submit" className="submit-button">Send Message</button>
                                        {successMsg && <div className="success-message">{successMsg}</div>}
                                        {errorMsg && <div className="error-message">{errorMsg}</div>}
                                    </form>
                                </div>

                                <div className="contact-info-container">
                                    <div className="contact-info-card">
                                        <h4>Contact Information</h4>

                                        <div className="contact-method">
                                            <div className="contact-icon">
                                                <FaPhone />
                                            </div>
                                            <div>
                                                <h5>Phone</h5>
                                                <p>+91 1800 123 4567 (Toll Free)</p>
                                            </div>
                                        </div>

                                        <div className="contact-method">
                                            <div className="contact-icon">
                                                <FaEnvelope />
                                            </div>
                                            <div>
                                                <h5>Email</h5>
                                                <p>info@cityservices.gov</p>
                                            </div>
                                        </div>

                                        <div className="contact-method">
                                            <div className="contact-icon">
                                                <FaMapMarkerAlt />
                                            </div>
                                            <div>
                                                <h5>Address</h5>
                                                <p>Ministry of Urban Development<br />New Delhi - 110001</p>
                                            </div>
                                        </div>

                                        <div className="office-hours">
                                            <h5>Office Hours</h5>
                                            <div className="hours-row">
                                                <span>Monday - Friday</span>
                                                <span>8:00 AM - 5:00 PM</span>
                                            </div>
                                            <div className="hours-row">
                                                <span>Saturday</span>
                                                <span>9:00 AM - 1:00 PM</span>
                                            </div>
                                            <div className="hours-row">
                                                <span>Sunday</span>
                                                <span>Closed</span>
                                            </div>
                                        </div>

                                        <p className="emergency-note">
                                            <FaExclamationTriangle /> For emergencies, please call 100.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Departments */}
                        {activeTab === "departments" && (
                            <div className="departments-section">
                                <h3>City Departments</h3>
                                <p className="section-description">Connect directly with the department that can best assist with your inquiry</p>

                                <div className="departments-grid">
                                    {departments.map((dept, index) => (
                                        <div className="department-card" key={index}>
                                            <h4>{dept.name}</h4>
                                            <p>{dept.description}</p>
                                            <div className="department-contact">
                                                <div>
                                                    <FaPhone /> {dept.phone}
                                                </div>
                                                <div>
                                                    <FaEnvelope /> {dept.contact}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* FAQ */}
                        {activeTab === "faq" && (
                            <div className="faq-section">
                                <h3>Frequently Asked Questions</h3>
                                <p className="section-description">Quick answers to common questions about city services</p>

                                <div className="faq-container">
                                    {faqs.map((faq, index) => (
                                        <div className={`faq-item ${activeFAQ === index ? "active" : ""}`} key={index}>
                                            <button
                                                className="faq-question"
                                                onClick={() => setActiveFAQ(activeFAQ === index ? null : index)}
                                            >
                                                <span>{faq.question}</span>
                                                {activeFAQ === index ? <FaChevronUp /> : <FaChevronDown />}
                                            </button>
                                            {activeFAQ === index && (
                                                <div className="faq-answer">
                                                    <p>{faq.answer}</p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Resources */}
                        {activeTab === "resources" && (
                            <div className="resources-section">
                                <h3>Public Resources</h3>
                                <p className="section-description">Access important documents and information for residents</p>

                                <div className="resources-grid">
                                    {resources.map((resource, index) => (
                                        <div className="resource-card" key={index}>
                                            <h4>{resource.title}</h4>
                                            <p>{resource.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default Contact;