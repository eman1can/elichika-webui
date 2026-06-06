import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import PersonIcon from '@mui/icons-material/Person';

import TitleBar from '../components/TitleBar';

const theme = createTheme();

function renderBar(overrides: Partial<React.ComponentProps<typeof TitleBar>> = {}) {
    const defaults = {
        mode: 'user',
        title: 'User Mode',
        icon: <PersonIcon />,
        color: 'primary' as const,
        isMaintenanceMode: false,
        onSwitchMode: vi.fn(),
        onLogout: vi.fn(),
    };
    return render(
        <ThemeProvider theme={theme}>
            <TitleBar {...defaults} {...overrides} />
        </ThemeProvider>,
    );
}

describe('TitleBar', () => {
    it('renders the app name and mode title', () => {
        renderBar();
        expect(screen.getByText('Elichika WebUI — User Mode')).toBeInTheDocument();
    });

    it('renders the Logout button without a userId', () => {
        renderBar({ userId: undefined });
        expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
    });

    it('renders the Logout button with userId when provided', () => {
        renderBar({ userId: 42 });
        expect(screen.getByRole('button', { name: /42.*Logout/i })).toBeInTheDocument();
    });

    it('calls onLogout when Logout is clicked', async () => {
        const onLogout = vi.fn();
        renderBar({ onLogout });
        await userEvent.click(screen.getByRole('button', { name: /Logout/i }));
        expect(onLogout).toHaveBeenCalledOnce();
    });

    it('does not show the Maintenance chip when isMaintenanceMode is false', () => {
        renderBar({ isMaintenanceMode: false });
        expect(screen.queryByText('Maintenance')).not.toBeInTheDocument();
    });

    it('shows the Maintenance chip when isMaintenanceMode is true', () => {
        renderBar({ isMaintenanceMode: true });
        expect(screen.getByText('Maintenance')).toBeInTheDocument();
    });

    it('renders mode selector with user, admin, developer options', async () => {
        renderBar();
        // Open the select to reveal options
        const combobox = screen.getByRole('combobox');
        await userEvent.click(combobox);
        expect(screen.getByRole('option', { name: /user/i })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: /admin/i })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: /developer/i })).toBeInTheDocument();
    });
});
