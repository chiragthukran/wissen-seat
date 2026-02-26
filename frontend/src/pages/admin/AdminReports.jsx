import { useState } from 'react';
import {
    Box, Typography, Card, CardContent, TextField, Button, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Grid
} from '@mui/material';
import { Download } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { format, subDays, startOfDay } from 'date-fns';
import api from '../../api/axios';
import StatusChip from '../../components/common/StatusChip';

export default function AdminReports() {
    const today = format(new Date(), 'yyyy-MM-dd');
    const weekAgo = format(subDays(new Date(), 7), 'yyyy-MM-dd');
    const [startDate, setStartDate] = useState(weekAgo);
    const [endDate, setEndDate] = useState(today);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-bookings', startDate, endDate],
        queryFn: async () => {
            const { data } = await api.get(`/admin/bookings?date=`);
            return data;
        },
    });

    const handleExport = async (type) => {
        let sd = startDate, ed = endDate;
        if (type === 'today') { sd = today; ed = today; }
        if (type === 'week') { sd = weekAgo; ed = today; }

        try {
            const response = await api.get(`/admin/reports/export?startDate=${sd}&endDate=${ed}`, {
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `wissenseat-report-${sd}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch {
            // handle error
        }
    };

    return (
        <Box>
            <Typography variant="h4" fontWeight={800} sx={{ mb: 3 }}>Reports</Typography>

            {/* Export Controls */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Export Data</Typography>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} md={3}>
                            <TextField
                                fullWidth type="date" size="small" label="Start Date"
                                value={startDate} onChange={(e) => setStartDate(e.target.value)}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField
                                fullWidth type="date" size="small" label="End Date"
                                value={endDate} onChange={(e) => setEndDate(e.target.value)}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                <Button variant="contained" startIcon={<Download />} onClick={() => handleExport('today')} size="small">
                                    Today's Report
                                </Button>
                                <Button variant="outlined" startIcon={<Download />} onClick={() => handleExport('week')} size="small">
                                    This Week
                                </Button>
                                <Button variant="outlined" startIcon={<Download />} onClick={() => handleExport('custom')} size="small"
                                    sx={{ borderColor: '#7C3AED', color: '#A78BFA' }}
                                >
                                    Custom Range
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Preview Table */}
            <Card>
                <CardContent>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                        Recent Bookings Preview
                    </Typography>
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Employee</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Squad</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Seat</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {(data?.bookings || []).slice(0, 20).map(b => (
                                    <TableRow key={b._id}>
                                        <TableCell>{format(new Date(b.date), 'MMM dd')}</TableCell>
                                        <TableCell>{b.userId?.name || 'N/A'}</TableCell>
                                        <TableCell>{b.userId?.employeeId || 'N/A'}</TableCell>
                                        <TableCell><Chip label={b.userId?.squad} size="small" /></TableCell>
                                        <TableCell><Chip label={b.seatNumber} size="small" /></TableCell>
                                        <TableCell><StatusChip status={b.type} /></TableCell>
                                        <TableCell><StatusChip status={b.status} /></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </Box>
    );
}
