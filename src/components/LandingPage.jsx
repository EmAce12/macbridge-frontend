import React from "react";
import { Link, useNavigate } from "react-router-dom";

const LandingPage = () => {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background text-darkText">
      {/* Header */}
      <header className="bg-background border-b border-borderGray px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-white font-semibold text-lg">MacBridge</h1>
        <nav className="flex space-x-6 items-center text-sm text-white">
          <Link to="/docs" className="hover:text-purple-400 transition">Docs</Link>
          <Link to="/pricing" className="hover:text-purple-400 transition">Pricing</Link>
          <Link to="/blog" className="hover:text-purple-400 transition">Blog</Link>

          {!isLoggedIn ? (
            <>
              <Link to="/login" className="hover:text-purple-400 transition">Login</Link>
              <Link to="/register" className="ml-2 bg-primary hover:bg-purple-700 text-white px-4 py-2 rounded transition">
                Sign Up
              </Link>
            </>
          ) : (
            <>
              <Link to="/dashboard" className="hover:text-purple-400 transition">Dashboard</Link>
              <button onClick={handleLogout} className="ml-2 text-sm text-white hover:underline">Logout</button>
            </>
          )}
        </nav>
      </header>

      {/* Hero */}
      <main className="relative text-center px-4 mt-20 overflow-hidden bg-background text-white">
        {/* Glow effect */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary opacity-20 blur-3xl -z-20"></div>

        {/* Animated grid */}
        <div className="absolute inset-0 -z-10 grid grid-cols-12 gap-1 opacity-40 pointer-events-none">
          {Array.from({ length: 144 }).map((_, i) => (
            <div
              key={i}
              className={`aspect-square w-full ${
                i % 9 === 0 ? "bg-primary animate-grid-flicker" : "bg-borderGray"
              }`}
            ></div>
          ))}
        </div>

        <h2 className="text-4xl md:text-5xl font-bold mb-4">
          Build iOS Apps from Anywhere
        </h2>
        <p className="text-mutedText mb-8 max-w-xl mx-auto">
          MacBridge lets you build, test, and ship iOS apps — even from a Windows machine. All in the cloud.
        </p>
        <Link
          to={isLoggedIn ? "/dashboard" : "/register"}
          className="bg-primary text-white px-6 py-3 rounded-lg text-lg hover:bg-purple-700 transition inline-block"
        >
          {isLoggedIn ? "Go to Dashboard" : "Get Started Free"}
        </Link>

        {/* How It Works */}
        <section className="mt-24">
          <h3 className="text-3xl font-semibold mb-6">How It Works</h3>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
            {[
              {
                title: "1. Upload Your App",
                desc: "Upload a Flutter project or connect a GitHub repo — no Mac required.",
              },
              {
                title: "2. Build in the Cloud",
                desc: "MacBridge uses real Mac agents to compile your app securely.",
              },
              {
                title: "3. Download the .ipa",
                desc: "You’ll get a ready-to-test .ipa file or simulator build — in minutes.",
              },
            ].map((step, i) => (
              <div
                key={i}
                className="bg-[#1a1a1a] hover:bg-[#222] transition-colors rounded-lg p-6 border border-borderGray"
              >
                <h4 className="text-xl font-semibold mb-2">{step.title}</h4>
                <p className="text-mutedText">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
