import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Process from "./components/Process";
import ContactSection from "./components/ContactSection";
import Testimonial from "./components/Testimonial";
import Footer from "./components/Footer";
import RedemptionSection from "./components/RedemptionSection";

import Register from "./components/Register";
import Login from "./components/Login";
import ForgotPassword from "./components/ForgotPassword";
import BackToTop from "./components/BackToTop";

// ✅ pages
import Hero from "./components/Hero";
import AdminSuper from "./components/AdminSuper";
import AdminBasic from "./components/AdminBasic";

const Home = () => (
  <>
    <Hero />
    <RedemptionSection />
    <Process />
    <ContactSection />
    <Testimonial />
    <BackToTop />
  </>
);

const App = () => {
  return (
    <Router>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/superadmin" element={<AdminSuper />} />
        <Route path="/admin" element={<AdminBasic />} />
      </Routes>

      <Footer />
    </Router>
  );
};

export default App;
