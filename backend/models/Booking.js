const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    seatNumber: { type: Number, required: true },
    type: { type: String, enum: ['assigned', 'floater'], required: true },
    status: { type: String, enum: ['active', 'released'], default: 'active' },
    bookedAt: { type: Date, default: Date.now },
    releasedAt: { type: Date, default: null }
}, { timestamps: true });

BookingSchema.index({ userId: 1, date: 1 }, { unique: true });
BookingSchema.index({ date: 1, status: 1 });

module.exports = mongoose.model('Booking', BookingSchema);
