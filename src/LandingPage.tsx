import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-cyan-100 flex flex-col">
      {/* Hero Section */}
      <header className="w-full bg-gradient-to-r from-blue-700 to-cyan-500 py-16 shadow-lg">
        <div className="max-w-4xl mx-auto px-6 flex flex-col items-center text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4 drop-shadow-lg">SMART Grievance System</h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-2xl">
            Empowering students and staff to file, track, and resolve complaints with AI-powered efficiency and transparency.
          </p>
          <Link
            to="/login"
            className="inline-block bg-white text-blue-700 font-bold px-10 py-4 rounded-xl text-xl shadow-lg hover:bg-blue-50 transition-all border-2 border-blue-700"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Features Section */}
      <section className="max-w-5xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="bg-white rounded-2xl shadow-md p-8 flex flex-col items-center text-center border-t-4 border-blue-600">
          <svg className="w-12 h-12 mb-4 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <h3 className="text-xl font-bold mb-2">AI-Powered Filing</h3>
          <p className="text-gray-600">Let our smart assistant guide you to file complaints quickly and accurately, ensuring all necessary details are captured.</p>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-8 flex flex-col items-center text-center border-t-4 border-cyan-500">
          <svg className="w-12 h-12 mb-4 text-cyan-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2a4 4 0 014-4h4m0 0V7m0 4l-4-4m0 0l-4 4" /></svg>
          <h3 className="text-xl font-bold mb-2">Transparent Tracking</h3>
          <p className="text-gray-600">Track the status of your complaints in real time and receive timely updates until resolution.</p>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-8 flex flex-col items-center text-center border-t-4 border-yellow-400">
          <svg className="w-12 h-12 mb-4 text-yellow-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zm0 0V4m0 8v8" /></svg>
          <h3 className="text-xl font-bold mb-2">Secure & Confidential</h3>
          <p className="text-gray-600">Your data is protected and only accessible to authorized staff, ensuring privacy and trust.</p>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="bg-white/80 py-12 flex flex-col items-center">
        <h2 className="text-3xl font-bold text-blue-700 mb-4">Ready to resolve your concerns?</h2>
        <p className="text-lg text-gray-700 mb-6 text-center max-w-2xl">
          Join the SMART Grievance System and experience a seamless, transparent, and supportive way to address issues in your institution.
        </p>
        <Link
          to="/login"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-10 py-4 rounded-xl text-xl shadow-lg transition-all"
        >
          Get Started
        </Link>
      </section>

      <footer className="mt-10 text-gray-500 text-sm text-center py-6 border-t border-gray-200">
        &copy; {new Date().getFullYear()} SMART Grievance System. All rights reserved.
      </footer>
    </div>
  );
}
