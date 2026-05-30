import ProtectedRoute from "../Protected.tsx";
import Box from "@mui/material/Box";
import TitleBar from "../components/TitleBar.tsx";
import { useState } from "react";
import { LS_DEVELOPER_KEY } from "./Login.tsx";
import { type AuthInfo, loadStoredAuth } from "../auth.ts";
import { useNavigate } from "react-router";
import DeveloperPanel from "../components/DeveloperPanel.tsx";
import DeveloperModeIcon from "@mui/icons-material/DeveloperMode";

const DeveloperPage = () => {
    const navigate = useNavigate();
    const [auth, setAuth] = useState<{ developer?: AuthInfo }>(loadStoredAuth);

    return (
        <ProtectedRoute isAuthenticated={auth?.developer !== undefined}>
            <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
                <TitleBar
                    mode="developer"
                    title="Developer Mode"
                    icon={<DeveloperModeIcon />}
                    color="primary"
                    isMaintenanceMode={false}
                    onSwitchMode={(m) => navigate(`/${m}`, { replace: false })}
                    onLogout={() => {
                        setAuth(prev => ({ ...prev, developer: undefined }));
                        localStorage.removeItem(LS_DEVELOPER_KEY);
                        navigate("/login", { replace: true });
                    }}
                />
                <Box sx={{ maxWidth: 1200, mx: 'auto', mt: 2 }}>
                    <DeveloperPanel />
                </Box>
            </Box>
        </ProtectedRoute>
    );
};

export default DeveloperPage;
