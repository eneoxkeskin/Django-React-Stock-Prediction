
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PublicRoute = () => {
  const accessToken = localStorage.getItem("accessToken");

  
  if (accessToken) {
    return <Navigate to="/dashboard" replace />;
  }

};

export default PublicRoute;
