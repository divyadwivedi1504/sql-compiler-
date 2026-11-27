const mongoose = require('mongoose');

// Every query a logged-in user runs is recorded here
const historySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sql: { type: String, required: true },
    success: { type: Boolean, default: true },
    error: { type: String, default: null },
    executionTime: { type: Number, default: 0 },
    statementCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('History', historySchema);
