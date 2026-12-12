import Account from "./pages/Account";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./components/PrivateRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Tickets from "./pages/Tickets";
import TicketDetail from "./pages/TicketDetail";
import AdminPanel from "./pages/AdminPanel";
import CustomerChat from "./pages/CustomerChat";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/account" element={<Account />} />
        <Route
          path="/login"
          element={<Login />}
        />
        <Route
          path="/signup"
          element={<Signup />}
        />
        <Route
          path="/chat/:companyId"
          element={<CustomerChat />}
        />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }>
          <Route
            index
            element={
              <Navigate
                to="/tickets"
                replace
              />
            }
          />
          <Route
            path="tickets"
            element={<Tickets />}
          />
          <Route
            path="tickets/:id"
            element={<TicketDetail />}
          />
          <Route
            path="admin"
            element={
              <PrivateRoute requiredRole="admin">
                <AdminPanel />
              </PrivateRoute>
            }
          />
        </Route>

        {/* Redirect unknown routes to login */}
        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
