const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Attempt = require('../models/Attempt');

dotenv.config();

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/quiz_platform';
    await mongoose.connect(mongoUri);
    console.log('[Seeder] Connected to MongoDB');

    // Clear existing collections
    await User.deleteMany({});
    await Quiz.deleteMany({});
    await Question.deleteMany({});
    await Attempt.deleteMany({});
    console.log('[Seeder] Cleared previous database records');

    // 1. Create Admin & Students
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@quizplatform.com',
      password: 'Admin@123',
      role: 'admin',
      isActive: true,
    });

    const student1 = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Student@123',
      role: 'student',
      isActive: true,
    });

    const student2 = await User.create({
      name: 'Sarah Connor',
      email: 'sarah@example.com',
      password: 'Student@123',
      role: 'student',
      isActive: true,
    });

    const student3 = await User.create({
      name: 'Alex Mercer',
      email: 'alex@example.com',
      password: 'Student@123',
      role: 'student',
      isActive: true,
    });

    console.log('[Seeder] Created Users (1 Admin, 3 Students)');

    // 2. Create Quiz 1: JavaScript & React Mastery
    const quiz1 = await Quiz.create({
      title: 'Modern JavaScript & React Mastery',
      description: 'Test your knowledge on ES6+, React Hooks, State Management, and Asynchronous JS.',
      category: 'Web Development',
      difficulty: 'medium',
      duration: 10,
      passingPercentage: 50,
      negativeMarking: true,
      negativeMarksPerQuestion: 0.5,
      status: 'published',
      createdBy: admin._id,
    });

    const q1_questions = [
      {
        quizId: quiz1._id,
        questionText: 'What is the output of `typeof null` in JavaScript?',
        type: 'mcq-single',
        options: ['"null"', '"object"', '"undefined"', '"number"'],
        correctAnswers: ['"object"'],
        marks: 2,
        explanation: 'In JavaScript, typeof null returns "object", which is a historical bug in the language specification.',
        order: 0,
      },
      {
        quizId: quiz1._id,
        questionText: 'Which React Hook is primarily used to perform side effects in functional components?',
        type: 'mcq-single',
        options: ['useMemo', 'useState', 'useEffect', 'useCallback'],
        correctAnswers: ['useEffect'],
        marks: 2,
        explanation: 'useEffect serves the purpose of lifecycle methods like componentDidMount, componentDidUpdate, and componentWillUnmount.',
        order: 1,
      },
      {
        quizId: quiz1._id,
        questionText: 'Which of the following methods create a new array without mutating the original array? (Select all that apply)',
        type: 'mcq-multiple',
        options: ['map()', 'filter()', 'splice()', 'slice()'],
        correctAnswers: ['map()', 'filter()', 'slice()'],
        marks: 3,
        explanation: 'map, filter, and slice return fresh array instances. splice modifies the original array in place.',
        order: 2,
      },
      {
        quizId: quiz1._id,
        questionText: 'Is JavaScript single-threaded by default in browser environments?',
        type: 'true-false',
        options: ['True', 'False'],
        correctAnswers: ['True'],
        marks: 1,
        explanation: 'JavaScript runs on a single event loop thread in the browser main execution environment.',
        order: 3,
      },
      {
        quizId: quiz1._id,
        questionText: 'What does the Promise.all() method do when one of the passed promises rejects?',
        type: 'mcq-single',
        options: [
          'It waits for the others and ignores the rejected one',
          'It immediately rejects with the reason of the first rejected promise',
          'It converts the rejected promise into undefined',
          'It retries the rejected promise automatically'
        ],
        correctAnswers: ['It immediately rejects with the reason of the first rejected promise'],
        marks: 2,
        explanation: 'Promise.all is fail-fast: if any promise in the array rejects, the entire returned promise rejects immediately.',
        order: 4,
      },
    ];
    await Question.insertMany(q1_questions);
    const quiz1TotalMarks = q1_questions.reduce((sum, q) => sum + q.marks, 0);
    await Quiz.findByIdAndUpdate(quiz1._id, { totalMarks: quiz1TotalMarks });

    // 3. Create Quiz 2: Data Structures & Algorithms
    const quiz2 = await Quiz.create({
      title: 'Data Structures & Algorithms Core',
      description: 'Challenge your understanding of algorithm complexities, trees, graphs, and dynamic programming.',
      category: 'Computer Science',
      difficulty: 'hard',
      duration: 15,
      passingPercentage: 60,
      negativeMarking: false,
      negativeMarksPerQuestion: 0,
      status: 'published',
      createdBy: admin._id,
    });

    const q2_questions = [
      {
        quizId: quiz2._id,
        questionText: 'What is the average time complexity of searching an element in a balanced Binary Search Tree (AVL / Red-Black)?',
        type: 'mcq-single',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
        correctAnswers: ['O(log N)'],
        marks: 2,
        explanation: 'Balanced BSTs maintain a height of O(log N), guaranteeing logarithmic search time.',
        order: 0,
      },
      {
        quizId: quiz2._id,
        questionText: 'Which graph traversal algorithm uses a Queue data structure?',
        type: 'mcq-single',
        options: ['Breadth-First Search (BFS)', 'Depth-First Search (DFS)', 'Dijkstra with Priority Queue', 'Topological Sort with DFS'],
        correctAnswers: ['Breadth-First Search (BFS)'],
        marks: 2,
        explanation: 'BFS explores vertices level by level using a FIFO queue.',
        order: 1,
      },
      {
        quizId: quiz2._id,
        questionText: 'Which sorting algorithms exhibit a worst-case time complexity of O(N log N)? (Select all that apply)',
        type: 'mcq-multiple',
        options: ['Merge Sort', 'Heap Sort', 'Quick Sort', 'Bubble Sort'],
        correctAnswers: ['Merge Sort', 'Heap Sort'],
        marks: 3,
        explanation: 'Merge Sort and Heap Sort are always O(N log N) in the worst case. Quick Sort can degrade to O(N^2) without randomized pivoting.',
        order: 2,
      },
      {
        quizId: quiz2._id,
        questionText: 'A Stack follows the First-In, First-Out (FIFO) principle.',
        type: 'true-false',
        options: ['True', 'False'],
        correctAnswers: ['False'],
        marks: 1,
        explanation: 'A Stack follows the Last-In, First-Out (LIFO) principle. Queue follows FIFO.',
        order: 3,
      },
    ];
    await Question.insertMany(q2_questions);
    const quiz2TotalMarks = q2_questions.reduce((sum, q) => sum + q.marks, 0);
    await Quiz.findByIdAndUpdate(quiz2._id, { totalMarks: quiz2TotalMarks });

    // 4. Create Quiz 3: General Science & Space Exploration
    const quiz3 = await Quiz.create({
      title: 'General Science & Space Exploration',
      description: 'Explore the wonders of astronomy, physics, and planetary science.',
      category: 'Science',
      difficulty: 'easy',
      duration: 8,
      passingPercentage: 40,
      negativeMarking: false,
      negativeMarksPerQuestion: 0,
      status: 'published',
      createdBy: admin._id,
    });

    const q3_questions = [
      {
        quizId: quiz3._id,
        questionText: 'Which planet is known as the "Red Planet"?',
        type: 'mcq-single',
        options: ['Venus', 'Mars', 'Jupiter', 'Mercury'],
        correctAnswers: ['Mars'],
        marks: 1,
        explanation: 'Mars appears reddish because of the iron oxide (rust) pervasive on its surface.',
        order: 0,
      },
      {
        quizId: quiz3._id,
        questionText: 'What is the speed of light in a vacuum approximately?',
        type: 'mcq-single',
        options: ['300,000 km/s', '150,000 km/s', '1,000,000 km/s', '30,000 km/s'],
        correctAnswers: ['300,000 km/s'],
        marks: 2,
        explanation: 'Light travels at approximately 299,792 kilometers per second in a vacuum.',
        order: 1,
      },
      {
        quizId: quiz3._id,
        questionText: 'Which of the following are planets in our Solar System? (Select all that apply)',
        type: 'mcq-multiple',
        options: ['Saturn', 'Neptune', 'Proxima Centauri', 'Uranus'],
        correctAnswers: ['Saturn', 'Neptune', 'Uranus'],
        marks: 2,
        explanation: 'Saturn, Neptune, and Uranus are solar system planets. Proxima Centauri is the closest star to the Sun.',
        order: 2,
      },
    ];
    await Question.insertMany(q3_questions);
    const quiz3TotalMarks = q3_questions.reduce((sum, q) => sum + q.marks, 0);
    await Quiz.findByIdAndUpdate(quiz3._id, { totalMarks: quiz3TotalMarks });

    console.log('[Seeder] Created 3 Quizzes with Questions & Options');

    // 5. Seed Sample Completed Attempts for Leaderboards & Analytics
    const now = new Date();

    // Sarah's attempt on Quiz 1 (Score: 10 / 10)
    await Attempt.create({
      userId: student2._id,
      quizId: quiz1._id,
      startedAt: new Date(now.getTime() - 3600000),
      submittedAt: new Date(now.getTime() - 3300000),
      expiresAt: new Date(now.getTime() - 3000000),
      score: 10,
      totalMarks: 10,
      percentage: 100,
      timeTaken: 300, // 5 mins
      correctCount: 5,
      incorrectCount: 0,
      unattemptedCount: 0,
      passed: true,
      status: 'completed',
    });

    // John's attempt on Quiz 1 (Score: 8 / 10)
    await Attempt.create({
      userId: student1._id,
      quizId: quiz1._id,
      startedAt: new Date(now.getTime() - 7200000),
      submittedAt: new Date(now.getTime() - 6800000),
      expiresAt: new Date(now.getTime() - 6600000),
      score: 7.5,
      totalMarks: 10,
      percentage: 75,
      timeTaken: 400,
      correctCount: 4,
      incorrectCount: 1,
      unattemptedCount: 0,
      passed: true,
      status: 'completed',
    });

    // Alex's attempt on Quiz 2 (Score: 8 / 8)
    await Attempt.create({
      userId: student3._id,
      quizId: quiz2._id,
      startedAt: new Date(now.getTime() - 10800000),
      submittedAt: new Date(now.getTime() - 10200000),
      expiresAt: new Date(now.getTime() - 9900000),
      score: 8,
      totalMarks: 8,
      percentage: 100,
      timeTaken: 600,
      correctCount: 4,
      incorrectCount: 0,
      unattemptedCount: 0,
      passed: true,
      status: 'completed',
    });

    console.log('[Seeder] Database successfully seeded with sample demo data!');
    console.log('--------------------------------------------------');
    console.log('Demo Credentials:');
    console.log('  Admin:   admin@quizplatform.com / Admin@123');
    console.log('  Student: john@example.com / Student@123');
    console.log('  Student: sarah@example.com / Student@123');
    console.log('  Student: alex@example.com / Student@123');
    console.log('--------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('[Seeder] Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
