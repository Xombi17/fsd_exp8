const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 3
  },
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format']
  },
  age: {
    type: Number,
    min: 0,
    max: 120
  },
  hobbies: [String],
  bio: String,
  userId: {
    type: String,
    unique: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// --- All Indexes ---
userSchema.index({ name: 1 });                    // Single field
userSchema.index({ email: 1, age: -1 });          // Compound
userSchema.index({ hobbies: 1 });                 // Multikey
userSchema.index({ bio: 'text' });                // Text search
userSchema.index({ userId: 'hashed' });           // Hashed
userSchema.index({ createdAt: 1 }, { expireAfterSeconds: 3600 }); // TTL

module.exports = mongoose.model('User', userSchema);
