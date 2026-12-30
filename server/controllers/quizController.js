const Quiz = require('../models/Quiz');

const sanitizeForStudent = (quizDoc) => {
  const quiz = quizDoc.toObject ? quizDoc.toObject() : quizDoc;
  return {
    ...quiz,
    questions: quiz.questions.map((q, i) => ({
      questionIndex: i,
      questionText: q.questionText,
      options: q.options,
    })),
  };
};

exports.createQuiz = async (req, res) => {
  const { title, subject, topic, description, questions, material } = req.body;

  if (!Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ error: 'At least one question is required' });
  }

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (!q.questionText || !Array.isArray(q.options) || q.options.length < 2) {
      return res.status(400).json({ error: `Question ${i + 1} is invalid` });
    }
    if (
      typeof q.correctOptionIndex !== 'number' ||
      q.correctOptionIndex < 0 ||
      q.correctOptionIndex >= q.options.length
    ) {
      return res.status(400).json({
        error: `Question ${i + 1}: correctOptionIndex must be within options range`,
      });
    }
  }

  const quiz = await Quiz.create({
    title,
    subject,
    topic,
    description,
    createdBy: req.user._id,
    questions,
    material: material || null,
  });

  res.status(201).json({ quiz });
};

exports.getQuizzes = async (req, res) => {
  const { subject, topic, search } = req.query;
  const filter = {};
  if (subject) filter.subject = subject;
  if (topic) filter.topic = topic;
  if (search) filter.title = { $regex: search, $options: 'i' };

  const quizzes = await Quiz.find(filter)
    .populate('createdBy', 'name email role')
    .sort({ createdAt: -1 });

  const data =
    req.user.role === 'student'
      ? quizzes.map(sanitizeForStudent)
      : quizzes;

  res.status(200).json({ count: data.length, quizzes: data });
};

exports.getQuizById = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).populate(
    'createdBy',
    'name email role'
  );
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  if (req.user.role === 'student') {
    return res.status(200).json({ quiz: sanitizeForStudent(quiz) });
  }
  res.status(200).json({ quiz });
};

exports.deleteQuiz = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  if (quiz.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'Only the creator can delete this quiz' });
  }

  await quiz.deleteOne();
  res.status(200).json({ message: 'Quiz deleted' });
};