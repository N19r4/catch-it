import './App.css';
import "primereact/resources/themes/lara-light-cyan/theme.css";
import 'primeicons/primeicons.css';

import { Client } from 'boardgame.io/react';
import { PrimeReactProvider } from 'primereact/api';

import { CatchIt } from './game';
import { Board } from './Board';

import { Menubar } from 'primereact/menubar';

const CatchItClient = Client({
  game: CatchIt,
  board: Board,
});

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
          <h1>Catch It!</h1>
          <CatchItClient />
        </div>
      </PrimeReactProvider>
    </div>
  );
}

export default App;
