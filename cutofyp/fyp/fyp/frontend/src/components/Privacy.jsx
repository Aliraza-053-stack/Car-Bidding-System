import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Eye, Lock, Server } from 'lucide-react';

const Privacy = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
        >
          <div className="bg-indigo-600 px-8 py-12 text-center text-white">
            <Shield className="w-16 h-16 mx-auto mb-4 opacity-80" />
            <h1 className="text-4xl font-extrabold mb-2">Privacy Policy</h1>
            <p className="text-indigo-100">Your data security is our top priority</p>
          </div>

          <div className="p-8 sm:p-12 space-y-12">
            <section>
              <div className="flex items-center mb-4">
                <div className="bg-indigo-50 p-2 rounded-lg mr-4">
                  <Eye className="w-6 h-6 text-indigo-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Information We Collect</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                We collect personal information that you provide to us directly, such as your name, email address, phone number, and payment information when you register an account, list a vehicle, or place a bid on the CAR BIDDING platform.
              </p>
            </section>

            <section>
              <div className="flex items-center mb-4">
                <div className="bg-indigo-50 p-2 rounded-lg mr-4">
                  <Lock className="w-6 h-6 text-indigo-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">How We Use Your Information</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Your information is used to facilitate the bidding process, manage your account, process secure payments through Stripe, and communicate important updates regarding your auctions. We also use data to improve our platform's security and user experience.
              </p>
            </section>

            <section>
              <div className="flex items-center mb-4">
                <div className="bg-indigo-50 p-2 rounded-lg mr-4">
                  <Server className="w-6 h-6 text-indigo-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Data Security</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                We implement industry-standard security measures to protect your data. All financial transactions are encrypted and processed through certified payment gateways. We do not store sensitive credit card information on our servers.
              </p>
            </section>
          </div>

          <div className="bg-gray-50 px-8 py-8 border-t border-gray-100">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-gray-500 text-sm">
                &copy; 2026 CAR BIDDING. All rights reserved.
              </p>
              <div className="flex gap-6 text-sm">
                <a href="/terms" className="text-indigo-600 hover:text-indigo-700 font-medium">Terms of Service</a>
                <a href="/contact" className="text-indigo-600 hover:text-indigo-700 font-medium">Contact Support</a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Privacy;
