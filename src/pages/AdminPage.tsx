import ProtectedRoute from "../Protected.tsx";
import Box from "@mui/material/Box";
import TitleBar from "../components/TitleBar.tsx";
import { useState } from "react";
import { LS_ADMIN_KEY } from "./Login.tsx";
import { type AuthInfo, loadStoredAuth } from "../auth.ts";
import { useNavigate } from "react-router";
import AdminPanel from "../components/AdminPanel.tsx";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";

const AdminPage = () => {
    const navigate = useNavigate();
    const [auth, setAuth] = useState<{ admin?: AuthInfo }>(loadStoredAuth);

    return (
        <ProtectedRoute isAuthenticated={auth?.admin !== undefined}>
            <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
                <TitleBar
                    mode="admin"
                    title="Admin Mode"
                    icon={<AdminPanelSettingsIcon />}
                    color="secondary"
                    isMaintenanceMode={false}
                    onSwitchMode={(m) => navigate(`/${m}`, { replace: false })}
                    onLogout={() => {
                        setAuth(prev => ({ ...prev, admin: undefined }));
                        localStorage.removeItem(LS_ADMIN_KEY);
                        navigate("/login", { replace: true });
                    }}
                />
                <Box sx={{ maxWidth: 1200, mx: 'auto', mt: 2 }}>
                    <AdminPanel />
                </Box>
            </Box>
        </ProtectedRoute>
    );
};

export default AdminPage;
