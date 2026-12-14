import { useState } from 'react';
import Settings from './Settings.jsx';

export default { title: 'Shapeshift/Settings', component: Settings };

export const Jpg90 = { args: { value: { format: 'jpg', quality: 90 }, onChange: () => {} } };
export const PngSliderOff = { args: { value: { format: 'png', quality: 90 }, onChange: () => {} } };
export const ClickToTry = {
  render: () => {
    const [value, setValue] = useState({ format: 'jpg', quality: 90 });
    return <Settings value={value} onChange={setValue} />;
  },
};
