import CssBaseline from '@mui/material/CssBaseline';
import {createTheme, ThemeProvider} from '@mui/material/styles';
import {Outlet} from "react-router";

const theme = createTheme({
    palette: {
        primary: {main: '#1976d2'},
        secondary: {main: '#7b1fa2'},
    },
    typography: {
        fontFamily: '"Literata", "Georgia", serif',
    },
});

export default function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline/>
            <Outlet />
        </ThemeProvider>
    );
}
