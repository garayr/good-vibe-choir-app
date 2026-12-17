// Extends app.json. EXPO_BASE_URL is only set when building the web preview
// for GitHub Pages, which serves the site from /good-vibe-choir-app/.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
