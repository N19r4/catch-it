import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import GamePage from "./pages/GamePage";
import { Menubar } from 'primereact/menubar';

function App() {

  const items = [
    {
      label: 'Home',
      icon: 'pi pi-home',
    },
    {
      label: 'GitHub',
      icon: 'pi pi-github',
      url: 'https://github.com/N19r4/catch-it',
    },
    {
      label: 'How to Play',
      icon: 'pi pi-question-circle',
    },
  ];

  const start = <img alt="logo" src="logo192.png" height="40" className="mr-2"></img>;


  return (
    <div>
      <Menubar model={items} start={start} />
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/game" element={<GamePage />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
