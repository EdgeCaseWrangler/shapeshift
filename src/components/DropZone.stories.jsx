import DropZone from './DropZone.jsx';

export default { title: 'Shapeshift/DropZone', component: DropZone };

export const Default = { args: { onFiles: (files) => console.log('picked', files.length, 'files') } };
