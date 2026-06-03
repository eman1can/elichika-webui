import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import type { ReactNode } from 'react';

interface ActionButtonProps {
    icon: ReactNode;
    disabled?: boolean;
    label: string;
    onClick: () => void;
}

export default function ActionButton({ icon, label, disabled, onClick }: ActionButtonProps) {
    return (
        <Tooltip title={label} placement="top">
            <Card sx={{ width: 120, flexShrink: 0 }} elevation={2}>
                <CardActionArea
                    disabled={disabled}
                    onClick={onClick}
                    sx={{
                        p: 1.5,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1,
                        minHeight: 110,
                    }}
                >
                    <Box sx={{ fontSize: 40, color: 'primary.main', display: 'flex' }}>{icon}</Box>
                    <Typography variant="caption" align="center" sx={{ lineHeight: 1.2 }}>
                        {label}
                    </Typography>
                </CardActionArea>
            </Card>
        </Tooltip>
    );
}
