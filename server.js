// Import required modules
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

// Create Express application
const app = express();
const PORT = 3000

// Middleware to parse JSON bodies
app.use(express.json());

// Connect to MongoDB Atlas using mongoDB Atlas
mongoose.connect('mongodb+srv://Rest-API:WacfPWbLn053Kjl9@cluster1.gyt5u3d.mongodb.net/?appName=Cluster1')

.then(() => {
    console.log('✅ SUCCESS: Connected to MongoDB Atlas');
    console.log(' Database:', mongoose.connection.name);
    console.log(' Host:', mongoose.connection.host);
    console.log('------------------------------------------------');
})
// Error handling for connection failure
.catch((error) => {
    console.log(' ERROR: MongoDB Connection Failed');
    console.log(' Please check:');
    console.log('   - MongoDB Atlas cluster is running');
    console.log('   - Database username and password in .env file');
    console.log('   - IP address is whitelisted in Atlas');
    console.log('   - Network connection is stable');
    console.log(' Error Details:', error.message);
    process.exit(1);
});
// Creating a Schema with title 
const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    }
}, {
    timestamps: true 
});

// Creating a model from the schema using mongoose.model()
const Post = mongoose.model('Post', postSchema);


//Creating a get route as '/getPosts' to display all available posts using find()
app.get('/getPosts', async (req, res) => {
    try {
        console.log('GET /getPosts - Fetching all posts');
        
        // Using find() mongodb command 
        const posts = await Post.find();
        
        console.log(`Found ${posts.length} posts`);
        res.json({
            success: true,
            message: 'All posts retrieved successfully',
            count: posts.length,
            data: posts
        });
    } catch (error) {
        console.log('Error in GET /getPosts:', error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve posts',
            details: error.message
        });
    }
});

// Creating a post route as '/addPosts' to add a post using save()
app.post('/addPosts', async (req, res) => {
    try {
        console.log('📝 POST /addPosts - Creating new post');
        const { title, content } = req.body;

        // Validation - Check if title and content are provided
        if (!title || !content) {
            return res.status(400).json({
                success: false,
                error: 'Title and content are required'
            });
        }

        // Create new post instance
        const newPost = new Post({
            title: title,
            content: content
        });

        // Saving the post 
        const savedPost = await newPost.save();
        
        console.log('✅ New post created with ID:', savedPost._id);
        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            data: savedPost
        });
    } catch (error) {
        console.log('Error in POST /addPosts:', error.message);
        res.status(400).json({
            success: false,
            error: 'Failed to create post',
            details: error.message
        });
    }
});

//Creating a delete route as '/delPosts' to delete a post using FindByIdAndDelete()
app.delete('/delPosts', async (req, res) => {
    try {
        console.log('🗑️ DELETE /delPosts - Deleting post');
        const { id } = req.body;

        // Validation - 
        if (!id) {
            return res.status(400).json({
                success: false,
                error: 'Post ID is required in request body'
            });
        }

        // Using FindByIdAndDelete()
        const deletedPost = await Post.findByIdAndDelete(id);

        if (!deletedPost) {
            console.log(' Post not found with ID:', id);
            return res.status(404).json({
                success: false,
                error: 'Post not found'
            });
        }

        console.log('✅ Post deleted successfully:', deletedPost._id);
        res.json({
            success: true,
            message: 'Post deleted successfully',
            data: deletedPost
        });
    } catch (error) {
        console.log('Error in DELETE /delPosts:', error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to delete post',
            details: error.message
        });
    }
});

// Creating a patch route as '/post/:id' 
app.patch('/post/:id', async (req, res) => {
    try {
        const postId = req.params.id;
        console.log('PATCH /post/:id - Updating post:', postId);
        
        const { title, content } = req.body;

        // Validation
        if (!title && !content) {
            return res.status(400).json({
                success: false,
                error: 'At least one field (title or content) is required for update'
            });
        }

        
        const updateData = {};
        if (title) updateData.title = title;
        if (content) updateData.content = content;

        // Find and update the post
        const updatedPost = await Post.findByIdAndUpdate(
            postId,
            updateData,
            { 
                new: true, //Validator
                runValidators: true 
            }
        );

        if (!updatedPost) {
            console.log('❌ Post not found with ID:', postId);
            return res.status(404).json({
                success: false,
                error: 'Post not found'
            });
        }

        console.log('✅ Post updated successfully:', updatedPost._id);
        res.json({
            success: true,
            message: 'Post updated successfully',
            data: updatedPost
        });
    } catch (error) {
        console.log('Error in PATCH /post/:id:', error.message);
        res.status(400).json({
            success: false,
            error: 'Failed to update post',
            details: error.message
        });
    }
});

// Root route - Welcome message
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Backend Assignment API is running!',
        endpoints: {
            'GET /getPosts': 'Get all posts',
            'POST /addPosts': 'Create a new post',
            'DELETE /delPosts': 'Delete a post by ID',
            'PATCH /post/:id': 'Update a post by ID'
        },
        timestamp: new Date().toISOString()
    });
});



// Global error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled Error:', error);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: error.message
    });
});

// Start the server
app.listen(PORT, () => {

    console.log(' BACKEND ASSIGNMENT - REST API WITH MONGODB');
    console.log(` Server is running on http://localhost:${PORT}`);
    console.log('   GET    /              - API Welcome');
    console.log('   GET    /getPosts      - Get all posts');
    console.log('   POST   /addPosts      - Create new post');
    console.log('   DELETE /delPosts      - Delete post by ID');
    console.log('   PATCH  /post/:id      - Update post by ID'); 
});