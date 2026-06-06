import {useState, useEffect, type ReactNode, type SetStateAction, type Dispatch} from 'react';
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
import InputAdornment from '@mui/material/InputAdornment';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import DeveloperIcon from '@mui/icons-material/DeveloperMode';
import WifiOffIcon from '@mui/icons-material/WifiOff';
import {Stack} from '@mui/material';
import {useNavigate} from 'react-router';
import {type AccountInfo, useAuth} from '../auth.ts';
import { useSearchParams } from 'react-router';

export type Mode = 'user' | 'admin' | 'developer';

const BASE = import.meta.env.VITE_ELICHIKA_SERVER_URL ?? '';

const LoggedInUserDisplay = ({user}: Readonly<{ user: AccountInfo }>): ReactNode => {
    return (
        <Stack direction="row" sx={{alignItems: 'center', justifyContent: 'space-between'}}>
            <img
                style={{maxWidth: '25%', maxHeight: '75px'}}
                alt={`${user.image_asset_path} image`}
                src={`${import.meta.env.VITE_ELICHIKA_SERVER_URL}/webui/image?image_asset_path=${encodeURIComponent(user.image_asset_path ?? '')}`}
            />
            <Stack direction="column"
                   sx={{ml: 2, width: '75%', alignItems: 'flex-start', justifyContent: 'center'}}>
                <Typography
                    color="text.primary">{user.user_id} - {user.name}</Typography>
                <Typography>Rank: {user.rank} - Exp: {user.exp}</Typography>
                <Typography variant="subtitle2" color="text.secondary" sx={{mr: 1}}>
                    Last Login: {new Date((user.last_login_at ?? 0) * 1000).toLocaleDateString()}
                </Typography>
            </Stack>
        </Stack>
    )
}

const AccountSelectDisplay = ({ userId, setUserId }: Readonly<{ userId: string, setUserId: Dispatch<SetStateAction<string>> }>) => {
    const [accounts, setAccounts] = useState<AccountInfo[]>([]);
    const [accountsLoading, setAccountsLoading] = useState(true);

    useEffect(() => {
        const fetchAccounts = async () => {
            try {
                const r = await fetch(`${import.meta.env.VITE_ELICHIKA_SERVER_URL}/webui/accounts`, {credentials: 'include'});
                const data: AccountInfo[] = await r.json().catch(() => []);
                const list = data ?? [];
                setAccounts(list);
                if (list.length > 0) {
                    setUserId(prev => prev || `${list[0].user_id}`);
                }
            } catch {
                setAccounts([]);
            } finally {
                setAccountsLoading(false);
            }
        }
        fetchAccounts().then(() => {});
    }, [setUserId]);

    return (
        <FormControl fullWidth>
            <InputLabel id="user-id-label">User</InputLabel>
            <Select
                labelId="user-id-label"
                value={userId}
                label="User"
                onChange={e => {
                    setUserId(`${e.target.value}`)
                }}
                disabled={accountsLoading}
                startAdornment={
                    accountsLoading
                        ? <InputAdornment position="start"><CircularProgress
                            size={16}/></InputAdornment>
                        : undefined
                }
            >
                {!accountsLoading && accounts.length === 0 && (
                    <MenuItem value="" disabled>No accounts found</MenuItem>
                )}
                {accounts.map(a => (
                    <MenuItem key={a.user_id} value={a.user_id}>
                        <Stack direction="row"
                               sx={{alignItems: 'center', justifyContent: 'space-between'}}>
                            <img
                                style={{maxWidth: '25%', maxHeight: '75px'}}
                                alt={`${a.image_asset_path} image`}
                                src={`${import.meta.env.VITE_ELICHIKA_SERVER_URL}/webui/image?image_asset_path=${encodeURIComponent(a.image_asset_path)}`}
                            />
                            <Stack direction="column"
                                   sx={{
                                       ml: 2,
                                       width: '75%',
                                       alignItems: 'center',
                                       justifyContent: 'space-between'
                                   }}>
                                <Typography
                                    color="text.primary">{a.user_id} - {a.name}</Typography>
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
    );
}

export default function LoginPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    useEffect(() => {
        if (searchParams.get('mode') === '') {
            setSearchParams(prev => ({ ...prev, mode: 'user' }));
        }
    }, [searchParams, setSearchParams]);

    const auth     = useAuth();

    const mode = searchParams.get('mode') as Mode ?? "user";

    const [userId, setUserId]       = useState<string>('');
    const [password, setPassword]   = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError]         = useState<string | null>(null);

    const isAuthenticated = auth.authenticated && auth[mode];

    const handleModeChange = (_: React.MouseEvent<HTMLElement>, next: Mode | null) => {
        if (!next) return;
        setSearchParams(prev => ({ ...prev, mode: next }));
        setPassword('');
        setError(null);
    };

    const handleSubmit = async () => {
        if (isAuthenticated) {
            navigate(`/${mode}`, {replace: true});
            return;
        }
        setError(null);
        setIsLoading(true);
        try {
            const username = mode === 'user' ? `${userId}` : mode;
            const formData = new FormData();
            formData.append('username', username ?? '');
            formData.append('password', password);

            const res = await fetch(`${BASE}/webui/login`, {
                method: 'POST',
                credentials: 'include',
                body: formData,
            });
            if (!res.ok) throw new Error(`Server error: ${res.status}`);
            const data: {error?: string | null} = await res.json();

            if (data.error) {
                setError(data.error);
            } else {
                navigate(`/${mode}`, {replace: true});
            }
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Unexpected error');
        } finally {
            setIsLoading(false);
        }
    };

    const canSubmit = !isLoading && !auth.loading && (mode === 'admin' || mode === 'developer' || !!userId);

    return (
        <Box sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', bgcolor: 'background.default'}}>
            <Paper elevation={3} sx={{p: 4, width: '50%', display: 'flex', flexDirection: 'column', gap: 3}}>
                <Typography variant="h5" align="center" sx={{fontWeight: 'bold'}}>
                    Elichika WebUI
                </Typography>

                {auth.online === false && (
                    <Alert severity="error" icon={<WifiOffIcon/>}>
                        Server is Offline — retrying&hellip;
                    </Alert>
                )}

                <Box sx={{display: 'flex', justifyContent: 'center'}}>
                    <ToggleButtonGroup value={mode} exclusive onChange={handleModeChange}
                        color={mode === 'admin' ? 'secondary' : 'primary'}>
                        <ToggleButton value="user" sx={{px: 3}}>
                            <PersonIcon sx={{mr: 1}} fontSize="small"/> User
                        </ToggleButton>
                        <ToggleButton value="admin" sx={{px: 3}}>
                            <AdminPanelSettingsIcon sx={{mr: 1}} fontSize="small"/> Admin
                        </ToggleButton>
                        <ToggleButton value="developer" sx={{px: 3}}>
                            <DeveloperIcon sx={{mr: 1}} fontSize="small"/> Developer
                        </ToggleButton>
                    </ToggleButtonGroup>
                </Box>

                {/* User picker — only shown for user mode when not yet logged in */}
                {!isAuthenticated && mode === 'user' && (
                    <AccountSelectDisplay userId={`${userId}`} setUserId={setUserId}/>
                )}

                {/* Logged-in user info display */}
                {isAuthenticated && mode === 'user' && auth.user && (
                    <LoggedInUserDisplay user={auth.user} />
                )}

                {/* Password field — only when not logged in */}
                {!isAuthenticated && (
                    <TextField
                        label={mode === 'user' ? 'Password' : `${mode?.charAt(0)?.toUpperCase() + mode?.slice(1)} Password`}
                        type="password" value={password}
                        onChange={e => setPassword(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && canSubmit) handleSubmit(); }}
                        fullWidth
                        helperText={mode === 'user'
                            ? 'For accounts with no password, just click Login.'
                            : 'Default is empty — just click Login.'}
                        autoComplete="current-password"
                    />
                )}

                {error && <Alert severity="error">{error}</Alert>}

                {auth.loading ? (
                    <Box sx={{display: 'flex', justifyContent: 'center'}}><CircularProgress/></Box>
                ) : (
                    <>
                        <Button variant="contained" color={mode === 'admin' ? 'secondary' : 'primary'}
                            onClick={handleSubmit} disabled={!canSubmit} fullWidth size="large">
                            {isLoading
                                ? <CircularProgress size={24} color="inherit"/>
                                : isAuthenticated ? 'Resume' : 'Login'}
                        </Button>
                        {isAuthenticated && (
                            <Button variant="outlined" color={mode === 'admin' ? 'secondary' : 'primary'}
                                onClick={auth.logout} disabled={isLoading} fullWidth size="large">
                                Logout
                            </Button>
                        )}
                    </>
                )}
            </Paper>
        </Box>
    );
}
