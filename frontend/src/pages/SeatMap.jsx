import { useState } from 'react';
import { Box, Typography, Card, CardContent, TextField, Chip } from '@mui/material';
import { format, addDays, startOfDay } from 'date-fns';
import SeatGrid from '../components/seats/SeatGrid';
import { FiberManualRecord } from '@mui/icons-material';

export default function SeatMap() {
    const today = startOfDay(new Date());
    const [selectedDate, setSelectedDate] = useState(format(today, 'yyyy-MM-dd'));

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h4" fontWeight={800}>Seat Map</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Interactive floor plan — click available seats to book
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip
                        icon={<FiberManualRecord sx={{ fontSize: 8, color: '#10B981' }} />}
                        label="Live"
                        size="small"
                        sx={{
                            bgcolor: 'rgba(16,185,129,0.1)',
                            color: '#10B981',
                            animation: 'pulse 2s infinite',
                            '@keyframes pulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.6 } },
                        }}
                    />
                    <TextField
                        type="date"
                        size="small"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        sx={{ width: 180 }}
                    />
                </Box>
            </Box>

            <Card>
                <CardContent>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                        Office Floor — {format(new Date(selectedDate), 'EEEE, MMM dd, yyyy')}
                    </Typography>
                    <SeatGrid
                        date={new Date(selectedDate)}
                        interactive={format(addDays(today, 1), 'yyyy-MM-dd') === selectedDate}
                    />
                </CardContent>
            </Card>
        </Box>
    );
}
