import './App.css';
import { Client } from 'boardgame.io/react';
import { CatchIt } from './game';
import { Board } from './Board';

const CatchItClient = Client({
  game: CatchIt,
  board: Board,
});

function App() {
  return (
    <div className="App">
      <div style={{ textAlign: 'center', padding: '30px' }}>
        <h1>Catch It!</h1>
        <CatchItClient />
      </div>
    </div>
  );
}

export default App;
