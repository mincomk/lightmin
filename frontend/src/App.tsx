import { ThemeProvider } from './components/ui';
import { Dashboard } from './components/layout';
import { MincoLight, MiLamp } from './components/lights';

export default function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <Dashboard title="Lightmin Control Panel">
        <MincoLight />
        <MiLamp />
      </Dashboard>
    </ThemeProvider>
  );
}