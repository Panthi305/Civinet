import React from "react";
import "./PartnersSection.css";

const partners = [
    { name: "WHO", logo: "https://th.bing.com/th/id/OIP.Cwahpu8LIoJZ-MwUbgsmewHaEK" },
    { name: "Tata Group", logo: "https://th.bing.com/th/id/OIP.qLfV9-PrqUwDgnDiP3JWVgHaEK?w=273&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3" },
    { name: "Infosys", logo: "https://www.itvoice.in/wp-content/uploads/2018/12/infosys-logo.jpg" },
    { name: "Reliance Foundation", logo: "https://www.thestatesman.com/wp-content/uploads/2020/08/Reliance_Foundation_ed.jpg" },
    { name: "State Bank of India", logo: "https://iconape.com/wp-content/png_logo_vector/state-bank-of-india-logo.png" }
];

const PartnersSection = () => {
    return (
        <section className="partners-section">
            <div className="partners-container">
                {/* Title */}
                <h2 className="partners-title">Our Partners</h2>
                <p className="partners-subtitle">
                    Collaborating with leading institutions to build a better digital future for our city
                </p>

                {/* Partner logos */}
                <div className="partners-grid">
                    {partners.map((partner, index) => (
                        <div className="partner-card" key={index}>
                            <img src={partner.logo} alt={partner.name} />
                            <p className="partner-name">{partner.name}</p>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                {/* <p className="partners-footer">
                    Interested in partnering with us? <a href="/contact">Get in touch</a>
                </p> */}
            </div>
        </section>
    );
};

export default PartnersSection;
