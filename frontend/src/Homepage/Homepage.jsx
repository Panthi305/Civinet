import React from "react";
import Navbar from "../Navbar/Navbar"
import Footer from "../Footer/Footer";
import HeroSection from "./HeroSection";
import QuickAccess from "./QuickAccess";
import CityNews from "./CityNews";
import PartnersSection from "./PartnersSection";

const Homepage = () => {
    return (
        <>
            <Navbar />
            <HeroSection />
            <QuickAccess />
            <CityNews />
            <PartnersSection />
            <Footer />
        </>
    );
};

export default Homepage;
