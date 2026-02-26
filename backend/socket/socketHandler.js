const socketHandler = (io) => {
    io.on('connection', (socket) => {
        console.log(`🔌 Socket connected: ${socket.id}`);

        socket.on('join-booking-room', () => {
            socket.join('booking-room');
            console.log(`👤 Socket ${socket.id} joined booking-room`);
        });

        socket.on('leave-booking-room', () => {
            socket.leave('booking-room');
            console.log(`👤 Socket ${socket.id} left booking-room`);
        });

        socket.on('disconnect', () => {
            console.log(`🔌 Socket disconnected: ${socket.id}`);
        });
    });
};

module.exports = socketHandler;
