import mongoose from 'mongoose';

const roundSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  }
});

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  company: {
    type: String,
    required: [true, 'Please add a company name'],
    trim: true
  },
  role: {
    type: String,
    required: [true, 'Please add the job role/designation'],
    trim: true
  },
  package: {
    type: Number, // In LPA
    required: [true, 'Please specify the compensation package in LPA']
  },
  year: {
    type: Number,
    required: [true, 'Please specify the recruitment year'],
    min: [2000, 'Year must be after 2000'],
    max: [new Date().getFullYear(), 'Year cannot be in the future']
  },
  rounds: [roundSchema],
  questions: {
    type: [String],
    required: [true, 'Please list some questions asked during the rounds']
  },
  preparationTips: {
    type: String,
    required: [true, 'Please share preparation tips']
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: [true, 'Please select difficulty level']
  },
  outcome: {
    type: String,
    enum: ['selected', 'not-selected'],
    required: [true, 'Please select the outcome']
  },
  tags: [String],
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
  likesCount: {
    type: Number,
    default: 0
  },
  viewsCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Update likesCount automatically on save/update if required, but manual management in controller is fine.
// Create indexes for efficient searching
postSchema.index({ company: 1, role: 1 });
postSchema.index({ title: 'text', company: 'text', role: 'text', tags: 'text' });

const Post = mongoose.model('Post', postSchema);
export default Post;
