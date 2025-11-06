const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: [true, 'User reference is required'] 
    },
    content: { 
        type: String, 
        required: [true, 'Post content is required'],
        trim: true,
        maxlength: [1000, 'Post content cannot exceed 1000 characters']
    },
    media: {
        images: [{
            filename: String,
            originalName: String,
            path: String,
            size: Number,
            mimetype: String
        }],
        videos: [{
            filename: String,
            originalName: String,
            path: String,
            size: Number,
            mimetype: String,
            duration: Number
        }]
    },
    likes: [{ 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    }],
    shares: { 
        type: Number, 
        default: 0 
    },
    comments: [{
        user: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'User',
            required: true 
        },
        content: { 
            type: String, 
            required: [true, 'Comment content is required'],
            trim: true,
            maxlength: [500, 'Comment cannot exceed 500 characters']
        },
        createdAt: { 
            type: Date, 
            default: Date.now 
        },
        likes: [{ 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'User' 
        }]
    }],
    tags: [String],
    type: { 
        type: String, 
        enum: ['public', 'question'], 
        default: 'public' 
    },
    visibility: { 
        type: String, 
        enum: ['public', 'friends', 'private'], 
        default: 'public' 
    },
    isActive: { 
        type: Boolean, 
        default: true 
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    },
    updatedAt: { 
        type: Date, 
        default: Date.now 
    }
});

postSchema.index({ user: 1, createdAt: -1 });
postSchema.index({ type: 1, createdAt: -1 });

postSchema.virtual('likeCount').get(function() {
    return this.likes.length;
});

postSchema.virtual('commentCount').get(function() {
    return this.comments.length;
});

postSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

postSchema.statics.getTodaysPostCount = async function(userId) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return await this.countDocuments({
        user: userId,
        createdAt: {
            $gte: today,
            $lt: tomorrow
        }
    });
};

postSchema.methods.hasMedia = function() {
    return this.media.images.length > 0 || this.media.videos.length > 0;
};

module.exports = mongoose.model('Post', postSchema);