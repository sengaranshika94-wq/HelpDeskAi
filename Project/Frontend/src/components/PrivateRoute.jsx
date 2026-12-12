import { Navigate, useLocation } from "react-router-dom";
import useAuthStore from "../store/authStore";

const PrivateRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    // Login ke baad wapas isi page pe aao
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (requiredRole && user?.role !== requiredRole) {
    return (
      <Navigate
        to="/tickets"
        replace
      />
    );
  }

  return children;
};

export default PrivateRoute;
