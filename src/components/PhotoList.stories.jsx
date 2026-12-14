import PhotoList from './PhotoList.jsx';
import { sampleItems } from '../stories-helpers.js';

export default {
  title: 'Shapeshift/PhotoList',
  component: PhotoList,
  args: { onDownload: () => {}, onRemove: () => {}, onCompare: () => {} },
};

export const Empty = { args: { items: [] } };
export const EveryStatus = { args: { items: sampleItems } };
