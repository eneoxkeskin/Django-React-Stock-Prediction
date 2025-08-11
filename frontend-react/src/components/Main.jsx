
import React from "react";
import { useNavigate } from "react-router-dom";

export default function Main() {
  const navigate = useNavigate();

  return (
    <main className="min-h-[calc(100vh-72px)] bg-gray-900 flex items-center justify-center px-4">
      <section className="w-full max-w-4xl text-center bg-gray-800/90 rounded-2xl shadow-lg p-8 md:p-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-100">
          Stock Prediction App
        </h1>

        <p className="mt-4 text-gray-300 leading-relaxed md:text-lg">
          This stock prediction application utilizes machine learning techniques,
          specifically employing Keras, TensorFlow, and LSTM models, integrated
          within the Django framework. It forecasts future stock prices by
          analyzing 100-day and 200-day moving averages, essential indicators
          widely used by stock analysts to inform trading and investment decisions.
        </p>

        <div className="mt-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="inline-block px-5 py-2 rounded-md bg-cyan-500 hover:bg-cyan-600 text-white font-medium transition"
          >
            Explore Now
          </button>
        </div>
      </section>
    </main>
  );
}
