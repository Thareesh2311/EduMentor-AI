const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');

exports.submitAttempt = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const { answers } = req.body;
  if (!Array.isArray(answers)) {
    return res.status(400).json({ error: 'answers array is required' });
  }

  const graded = quiz.questions.map((q, i) => {
    const submitted = answers.find((a) => a.questionIndex === i);
    const selected = submitted ? submitted.selectedOptionIndex : -1;
    const isCorrect = selected === q.correctOptionIndex;
    return { questionIndex: i, selectedOptionIndex: selected, isCorrect };
  });

  const score = graded.filter((a) => a.isCorrect).length;
  const totalQuestions = quiz.questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);

  const attempt = await Attempt.create({
    quiz: quiz._id,
    student: req.user._id,
    answers: graded,
    score,
    totalQuestions,
    percentage,
  });

  const breakdown = quiz.questions.map((q, i) => ({
    questionIndex: i,
    questionText: q.questionText,
    options: q.options,
    correctOptionIndex: q.correctOptionIndex,
    selectedOptionIndex: graded[i].selectedOptionIndex,
    isCorrect: graded[i].isCorrect,
  }));

  res.status(201).json({ attempt, breakdown });
};

exports.getMyAttempts = async (req, res) => {
  const attempts = await Attempt.find({ student: req.user._id })
    .populate('quiz', 'title subject topic')
    .sort({ createdAt: -1 });

  res.status(200).json({ count: attempts.length, attempts });
};

exports.getQuizAttempts = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  if (quiz.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'Only the quiz creator can view attempts' });
  }

  const attempts = await Attempt.find({ quiz: quiz._id })
    .populate('student', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({ count: attempts.length, attempts });
};

exports.getMySummary = async (req, res) => {
  const attempts = await Attempt.find({ student: req.user._id }).populate(
    'quiz',
    'title subject topic'
  );

  const byTopic = {};
  for (const a of attempts) {
    if (!a.quiz) continue;
    const key = `${a.quiz.subject}::${a.quiz.topic}`;
    if (!byTopic[key]) {
      byTopic[key] = {
        subject: a.quiz.subject,
        topic: a.quiz.topic,
        attempts: 0,
        totalPercentage: 0,
      };
    }
    byTopic[key].attempts += 1;
    byTopic[key].totalPercentage += a.percentage;
  }

  const topics = Object.values(byTopic).map((t) => ({
    subject: t.subject,
    topic: t.topic,
    attempts: t.attempts,
    averagePercentage: Math.round(t.totalPercentage / t.attempts),
  }));

  const weakTopics = topics
    .filter((t) => t.averagePercentage < 60)
    .sort((a, b) => a.averagePercentage - b.averagePercentage);

  const recommendations = weakTopics.map((t) => ({
    subject: t.subject,
    topic: t.topic,
    message: `Review "${t.topic}" in ${t.subject} — average score ${t.averagePercentage}%`,
  }));

  res.status(200).json({
    totalAttempts: attempts.length,
    topics,
    weakTopics,
    recommendations,
  });
};