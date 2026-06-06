import type { ReactNode } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import BuildIcon from '@mui/icons-material/Build';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import DeveloperModeIcon from '@mui/icons-material/DeveloperMode';
import type { SelectChangeEvent } from '@mui/material';

interface TitleBarProps {
    userId?: number;
    mode: string;
    locale: string;
    title: string;
    icon: ReactNode;
    color: 'primary' | 'secondary';
    isMaintenanceMode: boolean;
    onSwitchMode: (mode: string) => void;
    onLocaleChange: (locale: string) => void;
    onLogout: () => void;
}

export default function TitleBar({
    userId,
    mode,
    locale,
    title,
    icon,
    color,
    isMaintenanceMode,
    onSwitchMode,
    onLocaleChange,
    onLogout,
}: TitleBarProps) {
    const handleModeChange = (e: SelectChangeEvent) => {
        onSwitchMode(e.target.value);
    };

    const handleLocaleChange = (e: SelectChangeEvent) => {
        onLocaleChange(e.target.value);
    };

    return (
        <AppBar position="static" color={color}>
            <Toolbar sx={{ gap: 2 }}>
                {/* Mode icon + label */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1 }}>
                    {icon}
                    <Typography variant="h6" component="div">
                        Elichika WebUI — {title}
                    </Typography>
                </Box>

                {/* Maintenance indicator */}
                {isMaintenanceMode && (
                    <Chip
                        icon={<BuildIcon />}
                        label="Maintenance"
                        color="warning"
                        variant="filled"
                        size="small"
                    />
                )}

                {/* Locale selector */}
                <Select
                    value={locale}
                    onChange={handleLocaleChange}
                    size="small"
                    sx={{
                        color: 'inherit',
                        '.MuiOutlinedInput-notchedOutline': {
                            borderColor: 'rgba(255,255,255,0.5)',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'rgba(255,255,255,0.87)',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'white',
                        },
                        '.MuiSvgIcon-root': { color: 'inherit' },
                    }}
                >
                    <MenuItem value="en">EN</MenuItem>
                    <MenuItem value="zh">ZH</MenuItem>
                    <MenuItem value="ko">KO</MenuItem>
                    <MenuItem value="ja">JA</MenuItem>
                </Select>

                {/* Mode selector dropdown */}
                <Select
                    value={mode}
                    onChange={handleModeChange}
                    size="small"
                    sx={{
                        color: 'inherit',
                        '.MuiOutlinedInput-notchedOutline': {
                            borderColor: 'rgba(255,255,255,0.5)',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'rgba(255,255,255,0.87)',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'white',
                        },
                        '.MuiSvgIcon-root': { color: 'inherit' },
                    }}
                >
                    <MenuItem value="user">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PersonIcon fontSize="small" />
                            User
                        </Box>
                    </MenuItem>
                    <MenuItem value="admin">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AdminPanelSettingsIcon fontSize="small" />
                            Admin
                        </Box>
                    </MenuItem>
                    <MenuItem value="developer">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <DeveloperModeIcon fontSize="small" />
                            Developer
                        </Box>
                    </MenuItem>
                </Select>

                {/* Logout */}
                <Button color="inherit" variant="outlined" size="small" onClick={onLogout}>
                    {userId ? `${userId} — Logout` : 'Logout'}
                </Button>
            </Toolbar>
        </AppBar>
    );
}
