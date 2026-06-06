import ProtectedRoute from "../Protected.tsx";
import UserPanel from "../components/UserPanel.tsx";
import Box from "@mui/material/Box";
import TitleBar from "../components/TitleBar.tsx";
import {useAuth} from "../auth.ts";
import {useNavigate} from "react-router";
import PersonIcon from "@mui/icons-material/Person";

const UserPage = () => {
    const navigate = useNavigate();
    const auth = useAuth();

    return (
        <ProtectedRoute mode='user' loading={auth.loading} isAuthenticated={auth?.user !== undefined}>
            <Box sx={{minHeight: '100vh', bgcolor: 'background.default'}}>
                <TitleBar
                    mode="user"
                    title="User Mode"
                    icon={<PersonIcon/>}
                    color="primary"
                    userId={auth.user?.user_id}
                    isMaintenanceMode={false}
                    onSwitchMode={(m) => navigate(`/${m}`, {replace: false})}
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
