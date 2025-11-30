import './styles/App.css';
import "primereact/resources/themes/lara-light-cyan/theme.css";
import 'primeicons/primeicons.css';

// import { Client } from 'boardgame.io/react';
import { Lobby } from 'boardgame.io/react';
import { Debug } from 'boardgame.io/debug';
import { PrimeReactProvider } from 'primereact/api';

import { CatchIt } from './game/game.js';
import { Board } from './components/Board';
import { Users } from './components/Users';
import { ReadyButton } from './components/ReadyButton';

import { Menubar } from 'primereact/menubar';
import { ProgressBar } from 'primereact/progressbar';

const gameComponents = {
  game: CatchIt,
  board: Board,
}

// const CatchItClient = Client(gameComponents);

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
    <div className="App">
      <PrimeReactProvider>
        <Menubar model={items} start={start} />
        <div style={{ textAlign: 'center', padding: '30px' }}>
          <ProgressBar value={50} style={{ margin: '10px 0' }}></ProgressBar>
          <div style={{ display: 'flex', justifyContent: 'space-between'}}>
            <Users />
            <ReadyButton />
          </div>
          {/* <CatchItClient /> */}

                  <Lobby gameServer="https://catchit-backend-517247682734.europe-central2.run.app/games/catch-it/matches" lobbyServer="https://catchit-backend-517247682734.europe-central2.run.app/games/catch-it/matches" gameComponents={[gameComponents]} />
        </div>
      </PrimeReactProvider>
    </div>
  );
}

export default App;
