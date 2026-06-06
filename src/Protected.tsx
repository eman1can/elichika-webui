import type { ReactNode } from 'react'
import {Navigate, useLocation} from "react-router";

const ProtectedRoute = ({ mode, children, loading, isAuthenticated }: { children: ReactNode, mode: string, loading: boolean, isAuthenticated: boolean }) => {
    const location = useLocation();

    if (!loading && !isAuthenticated) {
        return <Navigate to={`/login?mode=${mode}`} state={{ from: location }} replace />;
    }

    return children;
}

export default ProtectedRoute;