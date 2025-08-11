
import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-400 py-6">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center px-6">
     
        <p className="text-sm mx-auto">
          © {new Date().getFullYear()} Stock Prediction. All rights reserved.
        </p>

     
      </div>
    </footer>
  );
};

export default Footer;
