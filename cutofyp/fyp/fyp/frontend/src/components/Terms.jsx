import React from 'react';
import { motion } from 'framer-motion';
import { FileText, ShieldCheck, AlertCircle } from 'lucide-react';

const Terms = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
        >
          <div className="bg-blue-600 px-8 py-12 text-center text-white">
            <FileText className="w-16 h-16 mx-auto mb-4 opacity-80" />
            <h1 className="text-4xl font-extrabold mb-2">Terms & Conditions</h1>
            <p className="text-blue-100">Last updated: March 2026</p>
          </div>

          <div className="p-8 sm:p-12 space-y-10">
            <section>
              <div className="flex items-center mb-4">
                <div className="bg-blue-50 p-2 rounded-lg mr-4">
                  <ShieldCheck className="w-6 h-6 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">1. Acceptance of Terms</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Welcome to CAR BIDDING. By accessing or using our application, you agree to comply with and be bound by these terms and conditions. These terms govern your use of the CAR BIDDING platform, including all features, functionalities, and services provided.
              </p>
            </section>

            <section>
              <div className="flex items-center mb-4">
                <div className="bg-blue-50 p-2 rounded-lg mr-4">
                  <ShieldCheck className="w-6 h-6 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">2. User Responsibilities</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Users are responsible for providing accurate and truthful information when creating vehicle listings or placing bids. You must maintain the security of your account credentials. Misuse of the platform, including fraudulent listings or shill bidding, will result in immediate account termination.
              </p>
            </section>

            <section>
              <div className="flex items-center mb-4">
                <div className="bg-blue-50 p-2 rounded-lg mr-4">
                  <ShieldCheck className="w-6 h-6 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">3. Bidding & Auction Rules</h2>
              </div>
              <p className="text-gray-600 leading-relaxed">
                All bids placed on CAR BIDDING are considered legally binding contracts. If you are the winning bidder, you are obligated to complete the transaction. We use a secure escrow system where funds are held until vehicle receipt is confirmed by the buyer.
              </p>
            </section>

            <section className="bg-orange-50 border border-orange-100 rounded-2xl p-6">
              <div className="flex items-center mb-3">
                <AlertCircle className="w-5 h-5 text-orange-600 mr-2" />
                <h3 className="font-bold text-orange-900">Important Notice</h3>
              </div>
              <p className="text-sm text-orange-800">
                CAR BIDDING reserves the right to modify these terms at any time. Continued use of the platform after such modifications signifies your acceptance of the updated terms.
              </p>
            </section>
          </div>

          <div className="bg-gray-50 px-8 py-6 border-t border-gray-100 text-center">
            <p className="text-gray-500 text-sm">
              Questions about our terms? Contact us at <span className="text-blue-600 font-medium">legal@carbidding.com</span>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Terms;
