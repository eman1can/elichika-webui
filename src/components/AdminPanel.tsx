import { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import SettingsIcon from '@mui/icons-material/Settings';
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

export default function AdminPanel() {
  const [tab, setTab] = useState(0);

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          aria-label="admin mode tabs"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab icon={<SettingsIcon />} iconPosition="start" label="Config Editor" />
          <Tab icon={<EventIcon />} iconPosition="start" label="Event Selector" />
          <Tab icon={<CalendarMonthIcon />} iconPosition="start" label="Event Scheduler" />
          <Tab icon={<BuildIcon />} iconPosition="start" label="Maintenance Mode" />
        </Tabs>
      </Box>

      <TabPanel value={tab} index={0}>
        <PlaceholderContent
          title="Config Editor"
          description="Update server runtime configuration. Some settings apply immediately; others require a server restart. You can always delete config.json to reset everything to defaults."
        />
      </TabPanel>

      <TabPanel value={tab} index={1}>
        <PlaceholderContent
          title="Event Selector"
          description="Select and immediately start an active event. The current event (if any) will be ended, rewards distributed, and the selected event started — even if it's the same event."
        />
      </TabPanel>

      <TabPanel value={tab} index={2}>
        <PlaceholderContent
          title="Event Scheduler"
          description="Schedule the next event to be picked up by the automatic event scheduler. Only one event can be scheduled at a time. If none is set, the server will choose automatically."
        />
      </TabPanel>

      <TabPanel value={tab} index={3}>
        <PlaceholderContent
          title="Maintenance Mode"
          description="Switch the server to maintenance mode so you can update elichika or perform other work. Once triggered, elichika will shut down and the maintenance server (alisa) will start. The admin webui will be temporarily unavailable during the transition."
        />
      </TabPanel>
    </Box>
  );
}
