import { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import EventIcon from '@mui/icons-material/Event';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import BuildIcon from '@mui/icons-material/Build';

interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}

function TabPanel({ children, value, index }: TabPanelProps) {
    return (
        <div role="tabpanel" hidden={value !== index}>
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

function PlaceholderContent({ title, description }: { title: string; description: string }) {
    return (
        <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>{title}</Typography>
            <Typography color="text.secondary">{description}</Typography>
        </Paper>
    );
}

export default function DeveloperPanel() {
    const [tab, setTab] = useState(0);

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs
                    value={tab}
                    onChange={(_, v) => setTab(v)}
                    aria-label="developer mode tabs"
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    <Tab icon={<EventIcon />} iconPosition="start" label="Marathon Event Wizard" />
                    <Tab icon={<CalendarMonthIcon />} iconPosition="start" label="Mining Event Wizard" />
                    <Tab icon={<CalendarMonthIcon />} iconPosition="start" label="Gacha Wizard" />
                    <Tab icon={<BuildIcon />} iconPosition="start" label="Login Bonus Wizard" />
                </Tabs>
            </Box>

            <TabPanel value={tab} index={0}>
                <PlaceholderContent
                    title="Marathon Event Wizard"
                    description="A form to quickly develop and recreate marathon events."
                />
            </TabPanel>

            <TabPanel value={tab} index={1}>
                <PlaceholderContent
                    title="Mining Event Wizard"
                    description="A form to quickly develop and recreate mining events."
                />
            </TabPanel>

            <TabPanel value={tab} index={2}>
                <PlaceholderContent
                    title="Gacha Wizard"
                    description="A form to quickly recreate gacha banners."
                />
            </TabPanel>

            <TabPanel value={tab} index={3}>
                <PlaceholderContent
                    title="Login Bonus Wizard"
                    description="A form to quickly develop login bonus events."
                />
            </TabPanel>
        </Box>
    );
}
