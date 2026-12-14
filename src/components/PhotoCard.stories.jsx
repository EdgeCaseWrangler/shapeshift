import PhotoCard from './PhotoCard.jsx';
import { sampleItems } from '../stories-helpers.js';

export default {
  title: 'Shapeshift/PhotoCard',
  component: PhotoCard,
  decorators: [(Story) => <ul className="cards" style={{ maxWidth: 420 }}><Story /></ul>],
  args: { onDownload: () => {}, onRemove: () => {}, onCompare: () => {} },
};

export const Ready = { args: { item: sampleItems[0] } };
export const Working = { args: { item: sampleItems[1] } };
export const Waiting = { args: { item: sampleItems[2] } };
export const Skipped = { args: { item: sampleItems[3] } };
export const CouldNotConvert = { args: { item: sampleItems[4] } };
