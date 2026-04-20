
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./components/DashBoard";
import Subjects from "./components/Subjects";
import Tasks from "./components/Tasks";
import Revision from "./components/Revision";
import AI_Tools from "./components/AI_Tools";
import NavBar from "./components/NavBar";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        <NavBar />

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/subjects" element={<Subjects />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/revision" element={<Revision />} />
          <Route path="/ai-tools" element={<AI_Tools />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;