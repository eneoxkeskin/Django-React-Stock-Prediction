
import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import axios from "axios";

export default function PrivateRoute() {
  const location = useLocation();
  const [authed, setAuthed] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      axios.defaults.headers.common.Authorization = `Bearer ${token}`;
      setAuthed(true);
    } else {
      delete axios.defaults.headers.common.Authorization;
      setAuthed(false);
    }
  }, []);

  if (authed === null) {

    return null;
  }

  return authed ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}
