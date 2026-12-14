import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '../src/theme.css';

// Every story sits inside .app so the theme variables apply. The toolbar's
// "Display" menu flips the same Calm / Color-blind / High contrast classes.
export const globalTypes = {
  display: {
    description: 'Display option',
    toolbar: {
      title: 'Display',
      items: [
        { value: '', title: 'Glitterdeep' },
        { value: 'calm', title: 'Calm' },
        { value: 'cbs', title: 'Color-blind safe' },
        { value: 'hc', title: 'High contrast' },
        { value: 'big', title: 'Large text' },
      ],
      dynamicTitle: true,
    },
  },
};

export default {
  decorators: [
    (Story, ctx) => (
      <div className={`app ${ctx.globals.display || ''}`} style={{ padding: '1.5rem' }}>
        <Story />
      </div>
    ),
  ],
};
