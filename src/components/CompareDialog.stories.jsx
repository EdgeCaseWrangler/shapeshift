import CompareDialog from './CompareDialog.jsx';

export default { title: 'Shapeshift/CompareDialog', component: CompareDialog };

// The real dialog cuts its "after" crop from a converted photo, which needs
// a real file. This story shows the empty, closed state so the component
// still renders; try the full compare in the app itself.
export const Closed = { args: { item: undefined, onClose: () => {} } };
