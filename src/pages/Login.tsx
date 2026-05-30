import {useState, useEffect} from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import InputAdornment from '@mui/material/InputAdornment';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import DeveloperIcon from '@mui/icons-material/DeveloperMode';
import {Stack} from "@mui/material";
import {useLocation, useNavigate} from "react-router";
import {type AccountInfo, type AuthInfo, loadStoredAuth} from "../auth.ts";

export type Mode = 'user' | 'admin' | 'developer';

export const LS_USER_KEY = 'webui_user_auth';
export const LS_ADMIN_KEY = 'webui_admin_auth';
export const LS_DEVELOPER_KEY = 'webui_developer_auth';

const LS_KEY_MAP: Record<Mode, string> = {
    user: LS_USER_KEY,
    admin: LS_ADMIN_KEY,
    developer: LS_DEVELOPER_KEY
}

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [auth, setAuth] = useState<{ user?: AuthInfo; admin?: AuthInfo, developer?: AuthInfo }>(loadStoredAuth);
    const [mode, setMode] = useState<Mode>('user');
    useEffect(() => {
        const last = location.state?.from?.pathname ?? '/user';
        console.log('From location', )
        setMode(last.slice(1))
    }, [location]);

    const [userId, setUserId] = useState<number>(-1);
    const [password, setPassword] = useState('');
    const [saveLogin, setSaveLogin] = useState(import.meta.env.VITE_DEFAULT_SAVE_LOGIN === 'true');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [accounts, setAccounts] = useState<AccountInfo[]>([]);
    const [accountsLoading, setAccountsLoading] = useState(true);
    useEffect(() => {
        fetch(`${import.meta.env.VITE_ELICHIKA_SERVER_URL}/webui/user/list_accounts`)
            .then(r => r.json())
            .then((data: { accounts: AccountInfo[] }) => {
                const list = data.accounts ?? [];
                setAccounts(list);
                if (list.length > 0 && userId === -1) {
                    setUserId(list[0].user_id);
                }
            })
            .catch(() => setAccounts([]))
            .finally(() => setAccountsLoading(false));
    }, [userId]);

    const handleModeChange = (_: React.MouseEvent<HTMLElement>, next: Mode | null) => {
        if (!next) return;
        setMode(next);
        setPassword('');
        setError(null);
    };

    const handleSubmit = async () => {
        if (auth[mode]) {
            navigate(`/${mode}`, { replace: true });
        } else {
            setError(null);
            setIsLoading(true);
            try {
                const formData = new FormData();
                formData.append('username', mode === 'user' ? `${userId}` : 'admin');
                formData.append('password', password);

                const res = await fetch(`${import.meta.env.VITE_ELICHIKA_SERVER_URL}/webui/login`, {
                    method: 'POST',
                    body: formData
                });
                if (!res.ok) throw new Error(`Server error: ${res.status}`);
                const data: { response?: string; error?: string } = await res.json();

                if (data.error) {
                    setError(data.error);
                } else if (data.response) {
                    console.log(accounts, userId, accounts.find(a => a.user_id === userId) )
                    localStorage.setItem(LS_KEY_MAP[mode], JSON.stringify({
                        sessionKey: data.response,
                        user: mode === 'user' ? accounts.find(a => a.user_id === userId) : undefined,
                        stayLoggedIn: saveLogin
                    }));
                    navigate(`/${mode}`, { replace: true });
                }
            } catch (e: unknown) {
                setError(e instanceof Error ? e.message : 'Unexpected error');
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem(LS_KEY_MAP[mode]);
        setAuth(prev => ({ ...prev, [mode]: undefined }));
    }

    const canSubmit = !isLoading && (mode === 'admin' || (!!userId && !accountsLoading));

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                bgcolor: 'background.default',
            }}
        >
            <Paper elevation={3} sx={{p: 4, width: '50%', display: 'flex', flexDirection: 'column', gap: 3}}>
                <Typography variant="h5" align="center" fontWeight="bold">
                    Elichika WebUI
                </Typography>

                <Box sx={{display: 'flex', justifyContent: 'center'}}>
                    <ToggleButtonGroup
                        value={mode}
                        exclusive
                        onChange={handleModeChange}
                        color={mode === 'admin' ? 'secondary' : 'primary'}
                    >
                        <ToggleButton value="user" sx={{px: 3}}>
                            <PersonIcon sx={{mr: 1}} fontSize="small"/>
                            User
                        </ToggleButton>
                        <ToggleButton value="admin" sx={{px: 3}}>
                            <AdminPanelSettingsIcon sx={{mr: 1}} fontSize="small"/>
                            Admin
                        </ToggleButton>
                        <ToggleButton value="developer" sx={{px: 3}}>
                            <DeveloperIcon sx={{mr: 1}} fontSize="small"/>
                            Developer
                        </ToggleButton>
                    </ToggleButtonGroup>
                </Box>

                {!auth[mode] && mode === 'user' && (
                    <FormControl fullWidth>
                        <InputLabel id="user-id-label">User</InputLabel>
                        <Select
                            labelId="user-id-label"
                            value={userId}
                            label="User"
                            onChange={e => setUserId(e.target.value)}
                            disabled={accountsLoading}
                            startAdornment={
                                accountsLoading
                                    ? <InputAdornment position="start"><CircularProgress size={16}/></InputAdornment>
                                    : undefined
                            }
                        >
                            {!accountsLoading && accounts.length === 0 && (
                                <MenuItem value="" disabled>No accounts found</MenuItem>
                            )}
                            {accounts.map(a => (
                                <MenuItem key={a.user_id} value={a.user_id}>
                                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                                        <img
                                            style={{maxWidth: '25%', maxHeight: '75px'}}
                                            alt={`${a.recommend_card_master_id} image`}
                                            src={`${import.meta.env.VITE_ELICHIKA_SERVER_URL}/webui/item/image?type=3&id=${a.recommend_card_master_id}`}
                                        />
                                        <Stack direction="column" alignItems="flex-start" justifyContent="center"
                                               sx={{ml: 2, width: '75%'}}>
                                            <Typography
                                                color="text.primary">{a.user_id} - {a.name.dot_under_text}</Typography>
                                            <Typography>Rank: {a.rank} - Exp: {a.exp}</Typography>
                                            <Typography variant="subtitle2" color="text.secondary" sx={{mr: 1}}>
                                                Last Login: {new Date(a.last_login_at * 1000).toLocaleDateString()}
                                            </Typography>
                                        </Stack>
                                    </Stack>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                )}
                {auth[mode] && mode === 'user' && (
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <img
                            style={{maxWidth: '25%', maxHeight: '75px'}}
                            alt={`${auth[mode].user?.recommend_card_master_id} image`}
                            src={`${import.meta.env.VITE_ELICHIKA_SERVER_URL}/webui/item/image?type=3&id=${auth[mode].user?.recommend_card_master_id}`}
                        />
                        <Stack direction="column" alignItems="flex-start" justifyContent="center"
                               sx={{ml: 2, width: '75%'}}>
                            <Typography
                                color="text.primary">{auth[mode].user?.user_id} - {auth[mode].user?.name.dot_under_text}</Typography>
                            <Typography>Rank: {auth[mode].user?.rank} - Exp: {auth[mode].user?.exp}</Typography>
                            <Typography variant="subtitle2" color="text.secondary" sx={{mr: 1}}>
                                Last Login: {new Date((auth[mode].user?.last_login_at ?? 0) * 1000).toLocaleDateString()}
                            </Typography>
                        </Stack>
                    </Stack>
                )}

                {!auth[mode] && (
                    <TextField
                        label={mode === 'user' ? 'Password' : `${mode.charAt(0).toUpperCase() + mode.slice(1)} Password`}
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === 'Enter' && canSubmit) handleSubmit();
                        }}
                        fullWidth
                        helperText={mode === 'user' ? undefined : 'Default is empty — just click Login.'}
                        autoComplete="current-password"
                    />
                )}

                {!auth[mode] && (
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={saveLogin}
                                onChange={e => setSaveLogin(e.target.checked)}
                                color={mode === 'admin' ? 'secondary' : 'primary'}
                            />
                        }
                        label="Save login info"
                    />
                )}

                {error && <Alert severity="error">{error}</Alert>}

                <Button
                    variant="contained"
                    color={mode === 'admin' ? 'secondary' : 'primary'}
                    onClick={handleSubmit}
                    disabled={!canSubmit}
                    fullWidth
                    size="large"
                >
                    {isLoading ? <CircularProgress size={24} color="inherit"/> : (auth[mode] ? 'Resume' : 'Login')}
                </Button>
                {auth[mode] && (
                    <Button
                        variant="contained"
                        color={mode === 'admin' ? 'secondary' : 'primary'}
                        onClick={handleLogout}
                        disabled={!canSubmit}
                        fullWidth
                        size="large"
                    >
                        Logout
                    </Button>
                )}
            </Paper>
        </Box>
    );
}
