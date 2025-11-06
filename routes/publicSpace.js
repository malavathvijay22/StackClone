const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let uploadPath = 'public/uploads/';
        
        if (file.mimetype.startsWith('image/')) {
            uploadPath += 'images/';
        } else if (file.mimetype.startsWith('video/')) {
            uploadPath += 'videos/';
        }
        
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + extension);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image and video files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024,
        files: 10
    },
    fileFilter: fileFilter
});

router.post('/create', upload.fields([
    { name: 'images', maxCount: 5 },
    { name: 'videos', maxCount: 3 }
]), async (req, res) => {
    try {
        const userId = req.session.userId;
        if (!userId) {
            return res.status(401).json({
                error: 'Not authenticated'
            });
        }

        const user = await User.findById(userId).populate('friends');
        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        const friendCount = user.friends.length;
        const maxPostsPerDay = User.getPostingLimit(friendCount);

        if (maxPostsPerDay === 0) {
            return res.status(403).json({
                error: 'You need at least 1 friend to post in public space'
            });
        }

        const todaysPostCount = await Post.getTodaysPostCount(userId);
        
        if (todaysPostCount >= maxPostsPerDay) {
            return res.status(403).json({
                error: `Daily posting limit reached. You can post ${maxPostsPerDay} time(s) per day based on your ${friendCount} friends.`
            });
        }

        const { content, type = 'public', tags } = req.body;

        const media = {
            images: [],
            videos: []
        };

        if (req.files) {
            if (req.files['images']) {
                media.images = req.files['images'].map(file => ({
                    filename: file.filename,
                    originalName: file.originalname,
                    path: file.path,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }

            if (req.files['videos']) {
                media.videos = req.files['videos'].map(file => ({
                    filename: file.filename,
                    originalName: file.originalname,
                    path: file.path,
                    size: file.size,
                    mimetype: file.mimetype
                }));
            }
        }

        const post = new Post({
            user: userId,
            content: content.trim(),
            media: media,
            type: type,
            tags: tags ? tags.split(',').map(tag => tag.trim()) : []
        });

        await post.save();
        await post.populate('user', 'username email');

        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            post: post
        });

    } catch (error) {
        console.error('Create post error:', error);
        
        if (req.files) {
            Object.values(req.files).forEach(files => {
                files.forEach(file => {
                    if (fs.existsSync(file.path)) {
                        fs.unlinkSync(file.path);
                    }
                });
            });
        }
        
        res.status(500).json({
            error: 'Failed to create post',
            message: error.message
        });
    }
});

router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const posts = await Post.find({ 
            visibility: 'public',
            isActive: true 
        })
        .populate('user', 'username email')
        .populate('comments.user', 'username')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

        const postsWithCounts = posts.map(post => ({
            ...post,
            likeCount: post.likes.length,
            commentCount: post.comments.length
        }));

        const totalPosts = await Post.countDocuments({ 
            visibility: 'public',
            isActive: true 
        });

        res.json({
            success: true,
            posts: postsWithCounts,
            pagination: {
                current: page,
                pages: Math.ceil(totalPosts / limit),
                total: totalPosts
            }
        });

    } catch (error) {
        console.error('Get posts error:', error);
        res.status(500).json({
            error: 'Failed to fetch posts',
            message: error.message
        });
    }
});

router.post('/:postId/like', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { postId } = req.params;

        if (!userId) {
            return res.status(401).json({
                error: 'Not authenticated'
            });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({
                error: 'Post not found'
            });
        }

        const likeIndex = post.likes.indexOf(userId);
        
        if (likeIndex > -1) {
            post.likes.splice(likeIndex, 1);
        } else {
            post.likes.push(userId);
        }

        await post.save();

        res.json({
            success: true,
            liked: likeIndex === -1,
            likeCount: post.likes.length
        });

    } catch (error) {
        console.error('Like post error:', error);
        res.status(500).json({
            error: 'Failed to like post',
            message: error.message
        });
    }
});

router.post('/:postId/comment', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { postId } = req.params;
        const { content } = req.body;

        if (!userId) {
            return res.status(401).json({
                error: 'Not authenticated'
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                error: 'Comment content is required'
            });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({
                error: 'Post not found'
            });
        }

        const comment = {
            user: userId,
            content: content.trim()
        };

        post.comments.push(comment);
        await post.save();

        await post.populate('comments.user', 'username');

        const newComment = post.comments[post.comments.length - 1];

        res.status(201).json({
            success: true,
            message: 'Comment added successfully',
            comment: newComment
        });

    } catch (error) {
        console.error('Add comment error:', error);
        res.status(500).json({
            error: 'Failed to add comment',
            message: error.message
        });
    }
});

router.post('/:postId/share', async (req, res) => {
    try {
        const { postId } = req.params;

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({
                error: 'Post not found'
            });
        }

        post.shares += 1;
        await post.save();

        res.json({
            success: true,
            shareCount: post.shares
        });

    } catch (error) {
        console.error('Share post error:', error);
        res.status(500).json({
            error: 'Failed to share post',
            message: error.message
        });
    }
});

module.exports = router;