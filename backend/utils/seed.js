import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load models
import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Bookmark from '../models/Bookmark.js';
import Notification from '../models/Notification.js';

// Setup __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend root
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/interviewhub';
  console.log(`Connecting to database: ${uri}`);
  await mongoose.connect(uri);
};

const sampleUsers = [
  {
    name: 'Satya Narayan',
    email: 'satya@interviewhub1.com',
    password: 'password123',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    bio: 'Platform Administrator. Prepped and cracked Amazon SDE.'
  },
  {
    name: 'Neha Sharma',
    email: 'neha@interviewhub1.com',
    password: 'password123',
    role: 'moderator',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    bio: 'Community Moderator. Always helping peers with system design.'
  },
  {
    name: 'Aman Verma',
    email: 'aman1@gmail.com',
    password: 'password123',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    bio: 'Final year CSE student. Cracked Google India SDE-1.'
  },
  {
    name: 'Priya Patel',
    email: 'priya@gmail.com',
    password: 'password123',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    bio: 'Interested in frontend engineering. Placed at Microsoft.'
  },
  {
    name: 'Rahul Sen',
    email: 'rahul@gmail.com',
    password: 'password123',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    bio: 'Backend Enthusiast. Love coding in Go and Node.js.'
  },
  {
    name: 'Ananya Roy',
    email: 'ananya@gmail.com',
    password: 'password123',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    bio: 'Algorithm fanatic. Placed at Uber.'
  },
  {
    name: 'Vikram Singh',
    email: 'vikram@gmail.com',
    password: 'password123',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    bio: 'Fullstack developer. Preparing for placement rounds.'
  },
  {
    name: 'Shreya Iyer',
    email: 'shreya@gmail.com',
    password: 'password123',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    bio: 'Competitive coder. Placed at Adobe.'
  },
  {
    name: 'Rohan Joshi',
    email: 'rohan@gmail.com',
    password: 'password123',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
    bio: 'Cracked Stripe SDE. Loves cloud-native design.'
  },
  {
    name: 'Kriti Kapoor',
    email: 'kriti@gmail.com',
    password: 'password123',
    role: 'student',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    bio: 'UI/UX engineer, turned full-stack developer. Placed at Meta.'
  }
];

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing collections
    console.log('Clearing database records...');
    await User.deleteMany();
    await Post.deleteMany();
    await Comment.deleteMany();
    await Bookmark.deleteMany();
    await Notification.deleteMany();

    // 1. Insert Users
    console.log('Inserting sample users...');
    const users = await User.create(sampleUsers);
    console.log(`Created ${users.length} users.`);

    const admin = users[0];
    const mod = users[1];
    const userAman = users[2];
    const userPriya = users[3];
    const userRahul = users[4];
    const userAnanya = users[5];
    const userVikram = users[6];
    const userShreya = users[7];
    const userRohan = users[8];
    const userKriti = users[9];

    // 2. Insert Posts (Interview Experiences)
    console.log('Inserting interview experiences...');

    const postsData = [
      {
        title: 'Google India SDE-1 Off-Campus Recruitment Experience',
        company: 'Google',
        role: 'Software Engineer (L3)',
        package: 35.5,
        year: 2026,
        difficulty: 'hard',
        outcome: 'selected',
        rounds: [
          {
            name: 'Round 1: Online Assessment (OA)',
            description: 'Two complex algorithmic questions. First was on DP on trees, second was a graph coloring problem. 90 minutes limit.'
          },
          {
            name: 'Round 2: Technical Interview 1',
            description: 'Focused on tree data structures. Asked to write clean code for finding the lowest common ancestor in a binary tree with parent pointers, followed by optimizations.'
          },
          {
            name: 'Round 3: Technical Interview 2',
            description: 'Design problem combined with DSA. Given a stream of numbers, design a system to find the top K frequent elements in real-time. Discussed heaps and hash maps combinations.'
          },
          {
            name: 'Round 4: Googleyness & Leadership',
            description: 'Behavioral round checking culture fit, handling conflicts in team projects, prioritization, and ethical decision making.'
          }
        ],
        questions: [
          'Find Lowest Common Ancestor (LCA) in binary tree with parent pointers in O(H) time and O(1) space.',
          'Design a data structure for a real-time leaderboard (Top K elements) supporting fast updates and reads.'
        ],
        preparationTips: 'Focus heavily on Leetcode Medium/Hard questions. Standard binary trees, heaps, graphs, and dynamic programming are critical. Practice explaining your thinking out loud while writing clean code on Google Doc.',
        tags: ['google', 'dsa', 'tree', 'heap', 'selected'],
        author: userAman._id,
        viewsCount: 154,
        likes: [userPriya._id, userRahul._id, userKriti._id]
      },
      {
        title: 'Microsoft SDE-1 On-Campus Placement Experience',
        company: 'Microsoft',
        role: 'Software Engineer',
        package: 28.0,
        year: 2025,
        difficulty: 'medium',
        outcome: 'selected',
        rounds: [
          {
            name: 'Round 1: Coding Test',
            description: 'Three coding tasks on Codility platform. Questions focused on Array manipulations, String parsing, and Greedy algorithm optimization. 120 minutes.'
          },
          {
            name: 'Round 2: Technical Round 1',
            description: 'Discussed project architectures in depth. Then asked to solve "LRU Cache design". Wrote double linked list + map code. Discussed thread safety.'
          },
          {
            name: 'Round 3: Technical Round 2',
            description: 'System design and databases. Design a URL shortening service (like Bitly). Handled scaling, caching, and DB schema design.'
          }
        ],
        questions: [
          'Design and implement an LRU Cache with get and put operations in O(1) time complexity.',
          'Design TinyURL system. Discuss database selection (SQL vs NoSQL) and hash generation mechanisms.'
        ],
        preparationTips: 'Ensure you know core OS, DBMS, and System Design concepts. Practice standard medium-level questions from Leetcode, specifically LinkedLists and Design problems.',
        tags: ['microsoft', 'lru-cache', 'system-design', 'selected'],
        author: userPriya._id,
        viewsCount: 120,
        likes: [userAman._id, userRahul._id]
      },
      {
        title: 'Meta London Software Engineer Placement Interview',
        company: 'Meta',
        role: 'Software Engineer',
        package: 42.0,
        year: 2026,
        difficulty: 'hard',
        outcome: 'selected',
        rounds: [
          {
            name: 'Round 1: Technical Screening',
            description: 'Two coding tasks on CoderPad. Question 1 was about checking valid Palindrome, Question 2 was about Finding k-closest elements in a sorted array.'
          },
          {
            name: 'Round 2: Technical Loop 1',
            description: 'Coding session. Wrote code for Binary Tree path sum and Range Sum query 2D (mutable). Optimized time complexity.'
          },
          {
            name: 'Round 3: Product Design',
            description: 'Design a News Feed system. Discussed feed generation algorithms (Push vs Pull models), caching layers, database sharding, and real-time updates.'
          }
        ],
        questions: [
          'Check if a string is a valid palindrome after removing at most one character.',
          'Design Instagram feed system. How do you handle celebrity posts with millions of followers?'
        ],
        preparationTips: 'Facebook/Meta focuses heavily on speed and accuracy. Solve Facebook tag questions on Leetcode. For system design, review Grokking the System Design Interview.',
        tags: ['meta', 'facebook', 'leetcode', 'system-design', 'selected'],
        author: userKriti._id,
        viewsCount: 210,
        likes: [userAman._id, userPriya._id, userRohan._id]
      },
      {
        title: 'Uber India Backend Developer Experience',
        company: 'Uber',
        role: 'Backend SDE-1',
        package: 38.0,
        year: 2026,
        difficulty: 'hard',
        outcome: 'selected',
        rounds: [
          {
            name: 'Round 1: Coding Assessment',
            description: 'Platform: HackerRank. 3 questions. DP on grids, Segment Trees, and a heavy simulation task.'
          },
          {
            name: 'Round 2: Technical Discussion 1',
            description: 'Asked to code a concurrency problem. Implement a thread-safe task runner which processes tasks in priority order.'
          },
          {
            name: 'Round 3: System Design',
            description: 'Design a ride-matching system (Uber dispatch). Discussed geospatial indexing (H3/S2 libraries), WebSockets, and low-latency matching.'
          }
        ],
        questions: [
          'Implement a thread-safe custom priority blocking queue in Java / C++.',
          'Explain how spatial indexing libraries (like S2 or H3 grid) help match drivers to riders in Uber.'
        ],
        preparationTips: 'Concurrences, low-level design, and system architecture are key for Uber. Practice writing clean, functional OOP codes during interviews.',
        tags: ['uber', 'backend', 'concurrency', 'system-design', 'selected'],
        author: userAnanya._id,
        viewsCount: 189,
        likes: [userRahul._id, userRohan._id]
      },
      {
        title: 'Amazon Web Services (AWS) Systems Engineer interview',
        company: 'Amazon',
        role: 'Systems Engineer',
        package: 22.0,
        year: 2025,
        difficulty: 'medium',
        outcome: 'selected',
        rounds: [
          {
            name: 'Round 1: Online Assessment',
            description: 'Two questions on coding and a work simulation scenario. Coding questions were on array subsegment sums.'
          },
          {
            name: 'Round 2: Technical Round (Networking & OS)',
            description: 'Deep dive into OS kernels, CPU scheduling, Virtual memory, page replacement, TCP handshake, DNS resolution process, and load balancing.'
          },
          {
            name: 'Round 3: Coding and Leadership',
            description: 'Solve "Merge K sorted lists" and discuss Amazon Leadership Principles in-depth. Be ready with STAR scenarios.'
          }
        ],
        questions: [
          'Explain what happens under the hood when you type "https://aws.amazon.com" in a web browser.',
          'Solve Merge K sorted lists using Min-Heap in O(N log K) time complexity.'
        ],
        preparationTips: 'Study Amazon Leadership Principles carefully. Make sure you have 2 stories for each principle. Master Operating System and Computer Networks basics.',
        tags: ['amazon', 'networking', 'os', 'leadership', 'selected'],
        author: admin._id,
        viewsCount: 95,
        likes: [userAman._id]
      },
      {
        title: 'Stripe Software Engineer Internship Experience',
        company: 'Stripe',
        role: 'Software Engineer Intern',
        package: 45.0,
        year: 2026,
        difficulty: 'hard',
        outcome: 'selected',
        rounds: [
          {
            name: 'Round 1: Practical Coding',
            description: 'Build a custom rate limiter library in Python/Ruby. Focus on writing production-ready, modular, and unit-tested code.'
          },
          {
            name: 'Round 2: Integration Interview',
            description: 'Given a API response format, parse logs and aggregate values. Tests your ability to work with JSON objects and clean code formatting.'
          }
        ],
        questions: [
          'Build a token bucket rate limiter in Python supporting variable refills and request charges.',
          'Parse a simulated transaction log file and calculate total volumes for different currencies.'
        ],
        preparationTips: 'Stripe cares about how you code, not just solving algorithmic brain teasers. Write clean variables names, add comments, and test edge cases. Do not rush to optimize before your code is correct.',
        tags: ['stripe', 'rate-limiter', 'clean-code', 'internship', 'selected'],
        author: userRohan._id,
        viewsCount: 250,
        likes: [userKriti._id, userAnanya._id, userAman._id]
      },
      {
        title: 'Netflix UI Engineer Interview (Senior placement)',
        company: 'Netflix',
        role: 'Frontend Engineer',
        package: 48.0,
        year: 2026,
        difficulty: 'hard',
        outcome: 'not-selected',
        rounds: [
          {
            name: 'Round 1: Technical Screening',
            description: 'Asked to build a UI widget in vanilla JavaScript. Had to implement dynamic autocomplete search dropdown with keyboard accessibility.'
          },
          {
            name: 'Round 2: Frontend Loop 1',
            description: 'Deep dive into rendering optimizations. Discussed React Fiber architecture, virtual DOM, repaints/reflows, and caching API payloads.'
          },
          {
            name: 'Round 3: System Design',
            description: 'Design a video streaming web portal layout. Handled offline viewing logic, service workers, video chunking, and lazy loading.'
          }
        ],
        questions: [
          'Build an accessible autocomplete input component from scratch supporting keyboard navigation.',
          'Explain how React virtual DOM works under the hood and discuss optimizing state updates.'
        ],
        preparationTips: 'Netflix expects extreme mastery in Javascript and browser rendering cycles. Brush up accessibility (WAI-ARIA) and optimization tips (debounce, throttle, lazy loading).',
        tags: ['netflix', 'frontend', 'accessibility', 'javascript', 'not-selected'],
        author: userVikram._id,
        viewsCount: 172,
        likes: [userPriya._id]
      },
      {
        title: 'Adobe Product SDE-1 On-Campus recruitment',
        company: 'Adobe',
        role: 'SDE-1 Product',
        package: 24.5,
        year: 2025,
        difficulty: 'medium',
        outcome: 'selected',
        rounds: [
          {
            name: 'Round 1: Cognitive & Coding test',
            description: 'Cognitive logical questions, followed by 2 coding questions on dynamic programming and backtracking.'
          },
          {
            name: 'Round 2: Tech Round 1',
            description: 'Focus on graphs. Asked to check if a graph is bipartite (bipartite coloring). Discussed BFS and DFS approaches.'
          },
          {
            name: 'Round 3: Tech Round 2',
            description: 'Asked questions about memory leak issues in C++, pointers vs references, smart pointers, database index trees (B+ trees).'
          }
        ],
        questions: [
          'Verify if a given undirected graph is bipartite (i.e. can be colored with two colors).',
          'What are smart pointers in C++? Explain the difference between shared_ptr, unique_ptr, and weak_ptr.'
        ],
        preparationTips: 'Be strong in core CSE fundamentals: OS memory allocations, C++ structures, DBMS indexings, and standard graphs algorithms.',
        tags: ['adobe', 'graphs', 'cpp', 'dbms', 'selected'],
        author: userShreya._id,
        viewsCount: 88,
        likes: [userRahul._id, userVikram._id]
      },
      {
        title: 'Nvidia Deep Learning Engineer Recruitment',
        company: 'Nvidia',
        role: 'Deep Learning Engineer',
        package: 32.0,
        year: 2026,
        difficulty: 'hard',
        outcome: 'not-selected',
        rounds: [
          {
            name: 'Round 1: Technical Screening',
            description: 'Coding questions on arrays and multidimensional matrices. Discussed cache coherency and memory architectures.'
          },
          {
            name: 'Round 2: Machine Learning Technical',
            description: 'Implement backpropagation for a multi-layer perceptron from scratch in Python. Deep dive into optimization algorithms (Adam vs SGD).'
          }
        ],
        questions: [
          'Write Python code to compute backpropagation gradients for a simple 3-layer feedforward neural network.',
          'Explain GPU architecture and the difference between shared memory, global memory, and registers in CUDA programming.'
        ],
        preparationTips: 'Brush up linear algebra, multivariable calculus, deep learning math, and basic computer architecture (caches, threads, CUDA).',
        tags: ['nvidia', 'machine-learning', 'python', 'gpu', 'not-selected'],
        author: userRahul._id,
        viewsCount: 140,
        likes: [userVikram._id]
      },
      {
        title: 'Apple SDE On-Campus Placement Experience',
        company: 'Apple',
        role: 'Software Engineer',
        package: 36.0,
        year: 2025,
        difficulty: 'hard',
        outcome: 'selected',
        rounds: [
          {
            name: 'Round 1: Screening Coding Test',
            description: 'Three coding problems on array queries and segment tree range edits. 90 minutes.'
          },
          {
            name: 'Round 2: Tech Round 1',
            description: 'Asked to write a function to reverse nodes of a linked list in k-groups. Also asked about process vs threads.'
          },
          {
            name: 'Round 3: Tech Round 2',
            description: 'Design a distributed rate limiter. Discussed sliding window log algorithm and scaling it across servers using Redis.'
          }
        ],
        questions: [
          'Reverse nodes of a singly linked list in k-groups.',
          'How do process and thread differ? What is a mutex, and how do you prevent deadlocks?'
        ],
        preparationTips: 'Apple values pixel-perfection and performance. Be prepared to discuss optimization, memory allocation, and OS concepts thoroughly.',
        tags: ['apple', 'linked-list', 'os', 'selected'],
        author: userVikram._id,
        viewsCount: 165,
        likes: [userKriti._id, userAnanya._id]
      }
    ];

    const posts = await Post.create(postsData);
    console.log(`Created ${posts.length} interview posts.`);

    // Update posts likes count
    for (const post of posts) {
      post.likesCount = post.likes.length;
      await post.save();
    }

    // 3. Sync User Bookmarks list
    console.log('Syncing user bookmarks...');
    userAman.bookmarks.push(posts[0]._id, posts[2]._id); // Google, Meta
    await userAman.save();
    userPriya.bookmarks.push(posts[1]._id, posts[5]._id); // Microsoft, Stripe
    await userPriya.save();
    userKriti.bookmarks.push(posts[2]._id, posts[5]._id); // Meta, Stripe
    await userKriti.save();

    await Bookmark.create([
      { user: userAman._id, post: posts[0]._id },
      { user: userAman._id, post: posts[2]._id },
      { user: userPriya._id, post: posts[1]._id },
      { user: userPriya._id, post: posts[5]._id },
      { user: userKriti._id, post: posts[2]._id },
      { user: userKriti._id, post: posts[5]._id }
    ]);

    // 4. Create Discussion Threads (Comments & Replies)
    console.log('Creating discussion comments...');
    
    // Comments on Google Post
    const googleComment = await Comment.create({
      user: userPriya._id,
      post: posts[0]._id,
      text: 'This is super helpful! How did you prepare for the DP on tree question in the OA? Did you practice from a specific list?',
      replies: [
        {
          user: userAman._id,
          text: 'Thanks Priya! Yes, I solved tree-DP questions from Leetcode (problems tagged DP + Tree) and some from CSES problem set (Tree Algorithms). Codeforces div2 C/D questions are also great.'
        },
        {
          user: userPriya._id,
          text: 'Awesome, thank you Aman! Good luck with your SDE onboarding!'
        }
      ]
    });

    // Comments on Meta Post
    const metaComment1 = await Comment.create({
      user: userRahul._id,
      post: posts[2]._id,
      text: 'Did they ask any questions about operating systems or network sockets? Or was it strictly coding and product design?',
      replies: [
        {
          user: userKriti._id,
          text: 'No networking questions for SDE-1 role. It was strictly coding and product design. Meta interviews focus heavily on algorithms and your architecture skills.'
        }
      ]
    });

    const metaComment2 = await Comment.create({
      user: mod._id,
      post: posts[2]._id,
      text: 'Great details shared! Tagging this as featured. All SDE-1 applicants should review the Product Design notes here.'
    });

    // Comments on Stripe Post
    const stripeComment = await Comment.create({
      user: userAman._id,
      post: posts[5]._id,
      text: 'Stripe practical coding rounds are indeed very unique. Did you write tests for the rate limiter during the interview?',
      replies: [
        {
          user: userRohan._id,
          text: 'Yes Aman! I wrote 4-5 test cases checking bucket capacity refills, variable token consumption, and edge cases with empty tokens. Writing test cases yields major points in Stripe audits.'
        }
      ]
    });

    console.log('Database seeding successfully finished!');
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    mongoose.connection.close();
    process.exit(1);
  }
};

seedData();
export { seedData };