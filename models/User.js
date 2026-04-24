const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    minlength: [3, 'Name must be at least 3 characters'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    match: [/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/, 'Please use a valid email']
  },
  age: {
    type: Number,
    min: [0, 'Age must be positive'],
    max: [120, 'Age must be realistic']
  },
  hobbies: [String],
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  userId: {
    type: String,
    unique: true,
    required: false
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: '1y' // TTL index: auto-delete after 1 year
  }
}, {
  timestamps: true
});

// Indexes (as per README)
// 1. Single field: name
userSchema.index({ name: 1 });

// 2. Compound: email + age  
userSchema.index({ email: 1, age: 1 });

// 3. Multikey: hobbies array
userSchema.index({ hobbies: 1 });

// 4. Text index on bio
userSchema.index({ bio: 'text' });

// 5. Hashed unique userId
userSchema.index({ userId: 'hashed' });

// 6. TTL on createdAt (already configured with expires)

userSchema.pre('save', function(next) {
  if (!this.userId) {
    this.userId = uuidv4();
  }
  next();
});

module.exports = mongoose.model('User', userSchema);

