/** Storybook shows each piece of Shapeshift on its own, so you can check
    how a part looks in every state without uploading real photos. */
export default {
  stories: ['../src/**/*.stories.@(js|jsx)'],
  framework: { name: '@storybook/react-vite', options: {} },
  // No usage reports sent to Storybook's servers.
  core: { disableTelemetry: true },
};
