import { useState } from 'react';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import InventoryIcon from '@mui/icons-material/Inventory';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import AccountBuilderPanel from './accountBuilder/AccountBuilderPanel';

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

export default function UserPanel() {
  const [tab, setTab] = useState(0);

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          aria-label="user mode tabs"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab icon={<BuildCircleIcon />} iconPosition="start" label="Account Builder" />
          <Tab icon={<InventoryIcon />} iconPosition="start" label="Resource Helper" />
          <Tab icon={<CardGiftcardIcon />} iconPosition="start" label="Add Present" />
          <Tab icon={<SwapHorizIcon />} iconPosition="start" label="Account Transfer" />
          <Tab icon={<RestartAltIcon />} iconPosition="start" label="Reset Progress" />
        </Tabs>
      </Box>

      <TabPanel value={tab} index={0}>
        <AccountBuilderPanel />
      </TabPanel>

      <TabPanel value={tab} index={1}>
        <PlaceholderContent
          title="Resource Helper"
          description="Quickly add common resources (Star Gems, game money, gacha tickets, accessories by rarity, etc.) to your account without needing to know internal item IDs."
        />
      </TabPanel>

      <TabPanel value={tab} index={2}>
        <PlaceholderContent
          title="Add Present"
          description="Advanced: add any item directly to your present box using its internal content type and ID. Requires knowledge of the game's item ID system. Added presents expire in 1 hour."
        />
      </TabPanel>

      <TabPanel value={tab} index={3}>
        <PlaceholderContent
          title="Account Transfer"
          description="Import account data from a .db or .json backup file. This will replace the current account's game data."
        />
      </TabPanel>

      <TabPanel value={tab} index={4}>
        <PlaceholderContent
          title="Reset Progress"
          description="Selectively reset story progress: main story, side stories, bond episodes, linkage stories, event stories, or DLP tower. Choose which aspects to wipe before confirming."
        />
      </TabPanel>
    </Box>
  );
}
