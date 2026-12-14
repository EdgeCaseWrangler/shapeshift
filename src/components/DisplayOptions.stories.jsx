import { useState } from 'react';
import DisplayOptions from './DisplayOptions.jsx';

export default { title: 'Shapeshift/DisplayOptions', component: DisplayOptions };

export const NoneOn = { args: { on: {}, toggle: () => {} } };
export const SomeOn = { args: { on: { calm: true, big: true }, toggle: () => {} } };
export const ClickToTry = {
  render: () => {
    const [on, setOn] = useState({});
    return <DisplayOptions on={on} toggle={(k) => setOn((o) => ({ ...o, [k]: !o[k] }))} />;
  },
};
