import Post from '../models/Post.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { AppError, sendSuccess } from '../utils/responseHandler.js';

// @desc    Get all posts with filters, search, sorting, and pagination
// @route   GET /api/posts
// @access  Public
export const getPosts = async (req, res, next) => {
  
  try {
    const { 
      search, 
      company, 
      role, 
      year, 
      difficulty, 
      outcome, 
      tag, 
      sort, 
      page = 1, 
      limit = 10 
    } = req.query;

    const query = {};

    // 1. Search Query (Text search or regex)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { role: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    // 2. Exact Filters
    if (company) {
      query.company = { $regex: `^${company}$`, $options: 'i' };
    }
    if (role) {
      query.role = { $regex: role, $options: 'i' };
    }
    if (year) {
      query.year = parseInt(year);
    }
    if (difficulty) {
      query.difficulty = difficulty;
    }
    if (outcome) {
      query.outcome = outcome;
    }
    if (tag) {
      query.tags = tag;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Sorting
    let sortQuery = { createdAt: -1 }; // Default new first
    if (sort) {
      if (sort === 'popular') {
        sortQuery = { likesCount: -1, viewsCount: -1, createdAt: -1 };
      } else if (sort === 'package-desc') {
        sortQuery = { package: -1 };
      } else if (sort === 'package-asc') {
        sortQuery = { package: 1 };
      } else if (sort === 'oldest') {
        sortQuery = { createdAt: 1 };
      }
    }

    const posts = await Post.find(query)
      .populate('author', 'name avatar role bio')
      .sort(sortQuery)
      .skip(skip)
      .limit(parseInt(limit));
     
     console.log(JSON.stringify(posts[0], null, 2));        // Whole document
      console.log(posts[0]?.package); // Package field
      console.log(posts[0]?.year);    // Year field
      console.log("lllllllllll");

    const total = await Post.countDocuments(query);

    // Dynamic Search Suggestions (Bonus Feature)
    // If the query includes a search term, return top 5 company/role/tag matching suggestions
    let suggestions = [];
    if (search && search.length > 1) {
      const matchedPosts = await Post.find({
        $or: [
          { company: { $regex: search, $options: 'i' } },
          { role: { $regex: search, $options: 'i' } },
          { tags: { $regex: search, $options: 'i' } }
        ]
      }).limit(10);
      
      const set = new Set();
      matchedPosts.forEach(p => {
        if (p.company.toLowerCase().includes(search.toLowerCase())) set.add({ type: 'company', value: p.company });
        if (p.role.toLowerCase().includes(search.toLowerCase())) set.add({ type: 'role', value: p.role });
        p.tags.forEach(t => {
          if (t.toLowerCase().includes(search.toLowerCase())) set.add({ type: 'tag', value: t });
        });
      });
      suggestions = Array.from(set).slice(0, 5);
    }

    return res.status(200).json({
      success: true,
      count: posts.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      suggestions,
      data: posts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single post details, increments views and fetches related recommendations
// @route   GET /api/posts/:id
// @access  Public
export const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name avatar role bio');

    if (!post) {
      return next(new AppError('Interview experience post not found', 404));
    }

    // Increment view count
    post.viewsCount += 1;
    await post.save({ validateBeforeSave: false });

    // Fetch related posts (Bonus Feature: matching tags or same company)
    const relatedPosts = await Post.find({
      _id: { $ne: post._id },
      $or: [
        { company: post.company },
        { tags: { $in: post.tags } }
      ]
    })
    .select('title company role package difficulty outcome createdAt')
    .populate('author', 'name avatar')
    .limit(3);

    return res.status(200).json({
      success: true,
      data: post,
      related: relatedPosts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res, next) => {
  try {
    const { 
      title, 
      company, 
      role, 
      package: salaryPackage, 
      year, 
      difficulty, 
      outcome, 
      rounds, 
      questions, 
      preparationTips, 
      tags 
    } = req.body;

    if (!title || !company || !role || !salaryPackage || !year || !difficulty || !outcome || !rounds || !questions || !preparationTips) {
      return next(new AppError('Please fill all mandatory fields', 400));
    }

    const post = await Post.create({
      title,
      company,
      role,
      package: parseFloat(salaryPackage),
      year: parseInt(year),
      difficulty,
      outcome,
      rounds,
      questions: Array.isArray(questions) ? questions : [questions],
      preparationTips,
      tags: Array.isArray(tags) ? tags : [],
      author: req.user._id
    });

    sendSuccess(res, 'Interview experience shared successfully', post, 217);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private (Author/Admin only)
export const updatePost = async (req, res, next) => {
  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return next(new AppError('Post not found', 404));
    }

    // Make sure user is post owner or admin
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to update this experience', 403));
    }

    // Convert package and year if passed
    if (req.body.package) req.body.package = parseFloat(req.body.package);
    if (req.body.year) req.body.year = parseInt(req.body.year);

    post = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    sendSuccess(res, 'Interview experience updated successfully', post);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (Author/Admin/Moderator only)
export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return next(new AppError('Post not found', 404));
    }

    // Check privileges: owner, admin, or moderator
    if (
      post.author.toString() !== req.user._id.toString() && 
      req.user.role !== 'admin' && 
      req.user.role !== 'moderator'
    ) {
      return next(new AppError('Not authorized to delete this experience', 403));
    }

    await post.deleteOne();

    sendSuccess(res, 'Post deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle Like on a post
// @route   POST /api/posts/:id/like
// @access  Private
export const toggleLikePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return next(new AppError('Post not found', 404));
    }

    const userId = req.user._id;
    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      // Unlike
      post.likes = post.likes.filter(id => id.toString() !== userId.toString());
    } else {
      // Like
      post.likes.push(userId);

      // Create Notification for the author if they are not the liker
      if (post.author.toString() !== userId.toString()) {
        await Notification.create({
          user: post.author,
          message: `${req.user.name} liked your post: "${post.title}"`,
          type: 'like',
          relatedPost: post._id
        });
      }
    }

    post.likesCount = post.likes.length;
    await post.save({ validateBeforeSave: false });

    return res.status(200).json({
      success: true,
      likesCount: post.likesCount,
      isLiked: !isLiked
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get company stats (selection percentage, average difficulty, common tags, etc.)
// @route   GET /api/posts/company/:companyName/stats
// @access  Public
export const getCompanyStats = async (req, res, next) => {
  try {
    const { companyName } = req.params;

    // Fetch all posts for company
    const posts = await Post.find({ company: { $regex: `^${companyName}$`, $options: 'i' } });

    if (posts.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          totalPosts: 0,
          avgDifficulty: 'N/A',
          selectionRate: 0,
          mostCommonRoles: [],
          mostCommonTags: []
        }
      });
    }

    // Calculate selection rate
    const selectedCount = posts.filter(p => p.outcome === 'selected').length;
    const selectionRate = Math.round((selectedCount / posts.length) * 100);

    // Calculate difficulty levels
    let diffScore = 0;
    posts.forEach(p => {
      if (p.difficulty === 'easy') diffScore += 1;
      else if (p.difficulty === 'medium') diffScore += 2;
      else if (p.difficulty === 'hard') diffScore += 3;
    });
    const avgDiffScore = diffScore / posts.length;
    let avgDifficulty = 'Medium';
    if (avgDiffScore < 1.6) avgDifficulty = 'Easy';
    else if (avgDiffScore > 2.4) avgDifficulty = 'Hard';

    // Roles and tags aggregation
    const rolesMap = {};
    const tagsMap = {};
    posts.forEach(p => {
      rolesMap[p.role] = (rolesMap[p.role] || 0) + 1;
      p.tags.forEach(t => {
        tagsMap[t] = (tagsMap[t] || 0) + 1;
      });
    });

    const mostCommonRoles = Object.keys(rolesMap)
      .sort((a, b) => rolesMap[b] - rolesMap[a])
      .slice(0, 3);
    
    const mostCommonTags = Object.keys(tagsMap)
      .sort((a, b) => tagsMap[b] - tagsMap[a])
      .slice(0, 5);

    return res.status(200).json({
      success: true,
      data: {
        totalPosts: posts.length,
        avgDifficulty,
        selectionRate,
        mostCommonRoles,
        mostCommonTags,
        posts
      }
    });
  } catch (error) {
    next(error);
  }
};
