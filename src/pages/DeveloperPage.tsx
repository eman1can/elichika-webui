import ProtectedRoute from "../Protected.tsx";
import Box from "@mui/material/Box";
import TitleBar from "../components/TitleBar.tsx";
import {useAuth} from "../auth.ts";
import {useNavigate} from "react-router";
import {useBuilderStore} from "../components/accountBuilder/store.ts";
import DeveloperPanel from "../components/DeveloperPanel.tsx";
import DeveloperModeIcon from "@mui/icons-material/DeveloperMode";

const DeveloperPage = () => {
    const navigate = useNavigate();
    const auth = useAuth();
    const locale = useBuilderStore(s => s.locale);
    const setLocale = useBuilderStore(s => s.setLocale);

    return (
        <ProtectedRoute mode='developer' loading={auth.loading} isAuthenticated={auth?.developer !== undefined}>
            <Box sx={{minHeight: '100vh', bgcolor: 'background.default'}}>
                <TitleBar
                    mode="developer"
                    locale={locale}
                    title="Developer Mode"
                    icon={<DeveloperModeIcon/>}
                    color="primary"
                    isMaintenanceMode={false}
                    onSwitchMode={(m) => navigate(`/${m}`, {replace: false})}
                    onLocaleChange={setLocale}
                    onLogout={() => {
                        auth.logout();
                        navigate('/login?mode=developer', {replace: true});
                    }}
                />
                <Box sx={{maxWidth: 1200, mx: 'auto', mt: 2}}>
                    <DeveloperPanel/>
                </Box>
            </Box>
        </ProtectedRoute>
    );
};

export default DeveloperPage;
