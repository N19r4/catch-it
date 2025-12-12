import "./styles/App.css";
import "./styles/App.css";
import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";
import "primeicons/primeicons.css";

import { PrimeReactProvider } from "primereact/api";

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import GamePage from "./pages/GamePage";
import HomePage from "./pages/HomePage";
import LobbyPage from "./pages/LobbyPage";
import { Menubar } from "primereact/menubar";

function App() {
  const items = [
    {
      label: "Home",
      icon: "pi pi-home",
      url: "/",
    },
    {
      label: "GitHub",
      icon: "pi pi-github",
      url: "https://github.com/N19r4/catch-it",
    },
  ];

  const start = (
    <img alt="logo" src="logo192.png" height="40" className="mr-2"></img>
  );
  const start = (
    <img alt="logo" src="logo192.png" height="40" className="mr-2"></img>
  );

  return (
    <div className="App">
      <PrimeReactProvider>
        <Menubar
          model={items}
          start={start}
          end={
            <h2 style={{ marginRight: "20px", color: "#06b6d4" }}>Catch It!</h2>
          }
        />
        <Router>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/game" element={<GamePage />} />
            <Route path="/lobby" element={<LobbyPage />} />
          </Routes>
        </Router>
      </PrimeReactProvider>
    </div>
  );
}

export default App;
