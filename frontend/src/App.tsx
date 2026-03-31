import { ThemeProvider } from './components/ui';
import { Dashboard } from './components/layout';
import { MincoLight, MiLamp } from './components/lights';

export default function App() {
    return (
        <ThemeProvider defaultTheme="dark">
            <Dashboard title="에토 방 불은 공공재">
                <MincoLight />
                <MiLamp />
            </Dashboard>
        </ThemeProvider>
    );
}
