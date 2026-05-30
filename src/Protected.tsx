import type { ReactNode } from 'react'
import {Navigate, useLocation} from "react-router";

const ProtectedRoute = ({ children, isAuthenticated }: { children: ReactNode, isAuthenticated: boolean }) => {
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}

export default ProtectedRoute;