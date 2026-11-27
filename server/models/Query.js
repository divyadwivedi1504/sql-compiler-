const mongoose = require('mongoose');

// A saved SQL snippet belonging to a user
const querySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    sql: { type: String, required: true },
    description: { type: String, default: '', maxlength: 500 },
    isFavorite: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Query', querySchema);
