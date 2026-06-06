import ProtectedRoute from "../Protected.tsx";
import UserPanel from "../components/UserPanel.tsx";
import Box from "@mui/material/Box";
import TitleBar from "../components/TitleBar.tsx";
import {useAuth} from "../auth.ts";
import {useNavigate} from "react-router";
import {useBuilderStore} from "../components/accountBuilder/store.ts";
import PersonIcon from "@mui/icons-material/Person";

const UserPage = () => {
    const navigate = useNavigate();
    const auth = useAuth();
    const locale = useBuilderStore(s => s.locale);
    const setLocale = useBuilderStore(s => s.setLocale);

    return (
        <ProtectedRoute mode='user' loading={auth.loading} isAuthenticated={auth?.user !== undefined}>
            <Box sx={{minHeight: '100vh', bgcolor: 'background.default'}}>
                <TitleBar
                    mode="user"
                    locale={locale}
                    title="User Mode"
                    icon={<PersonIcon/>}
                    color="primary"
                    userId={auth.user?.user_id}
                    isMaintenanceMode={false}
                    onSwitchMode={(m) => navigate(`/${m}`, {replace: false})}
                    onLocaleChange={setLocale}
                    onLogout={auth.logout}
                />
                <Box sx={{maxWidth: 1200, mx: 'auto', mt: 2}}>
                    <UserPanel/>
                </Box>
            </Box>
        </ProtectedRoute>
    );
};

export default UserPage;
