import { Chip } from '@mui/material';

const statusConfig = {
    booked: { label: 'Booked ✓', color: 'success' },
    'not-booked': { label: 'Not Booked', color: 'error' },
    'off-day': { label: 'Off Day', color: 'default' },
    weekend: { label: 'Weekend', color: 'default' },
    holiday: { label: 'Holiday', color: 'warning' },
    active: { label: 'Active', color: 'success' },
    released: { label: 'Released', color: 'default' },
    assigned: { label: 'Assigned', color: 'info' },
    floater: { label: 'Floater', color: 'secondary' },
};

export default function StatusChip({ status, size = 'small', sx = {} }) {
    const config = statusConfig[status] || { label: status, color: 'default' };
    return (
        <Chip
            label={config.label}
            color={config.color}
            size={size}
            sx={{ fontWeight: 600, ...sx }}
        />
    );
}
