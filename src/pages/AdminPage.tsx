import ProtectedRoute from "../Protected.tsx";
import Box from "@mui/material/Box";
import TitleBar from "../components/TitleBar.tsx";
import {useAuth} from "../auth.ts";
import {useNavigate} from "react-router";
import {useBuilderStore} from "../components/accountBuilder/store.ts";
import AdminPanel from "../components/AdminPanel.tsx";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";

const AdminPage = () => {
    const navigate = useNavigate();
    const auth = useAuth();
    const locale = useBuilderStore(s => s.locale);
    const setLocale = useBuilderStore(s => s.setLocale);

    return (
        <ProtectedRoute mode='admin' loading={auth.loading} isAuthenticated={auth?.admin !== undefined}>
            <Box sx={{minHeight: '100vh', bgcolor: 'background.default'}}>
                <TitleBar
                    mode="admin"
                    locale={locale}
                    title="Admin Mode"
                    icon={<AdminPanelSettingsIcon/>}
                    color="secondary"
                    isMaintenanceMode={false}
                    onSwitchMode={(m) => navigate(`/${m}`, {replace: false})}
                    onLocaleChange={setLocale}
                    onLogout={() => {
                        auth.logout();
                        navigate('/login?mode=admin', {replace: true});
                    }}
                />
                <Box sx={{maxWidth: 1200, mx: 'auto', mt: 2}}>
                    <AdminPanel/>
                </Box>
            </Box>
        </ProtectedRoute>
    );
};

export default AdminPage;
