const mongoose = require('mongoose');

const FloaterPoolSchema = new mongoose.Schema({
    date: { type: Date, required: true, unique: true },
    totalFloaters: { type: Number, default: 10 },
    bookedFloaters: { type: Number, default: 0 },
    availableFloaters: { type: Number, default: 10 }
});

module.exports = mongoose.model('FloaterPool', FloaterPoolSchema);
