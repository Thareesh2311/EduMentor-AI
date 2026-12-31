import { Route, Routes } from 'react-router-dom';
import StudentOverview from './StudentOverview';
import StudentMaterials from './StudentMaterials';
import StudentQuizzes from './StudentQuizzes';
import TakeQuiz from './TakeQuiz';
import StudentPerformance from './StudentPerformance';

export default function StudentDashboard() {
  return (
    <Routes>
      <Route index element={<StudentOverview />} />
      <Route path="materials" element={<StudentMaterials />} />
      <Route path="quizzes" element={<StudentQuizzes />} />
      <Route path="quizzes/:id" element={<TakeQuiz />} />
      <Route path="performance" element={<StudentPerformance />} />
    </Routes>
  );
}