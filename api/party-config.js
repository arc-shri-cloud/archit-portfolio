// Gives the Bollywood Emoji Quiz game room the Firebase web settings it needs.
// The values are set in Vercel → archit-portfolio → Settings → Environment Variables
// (see party-games/README.md). Firebase web settings are designed to be public; access is
// controlled by the database rules in the README.
module.exports = (req, res) => {
  const cfg = {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    databaseURL: process.env.FIREBASE_DATABASE_URL,
    projectId: process.env.FIREBASE_PROJECT_ID,
    appId: process.env.FIREBASE_APP_ID
  };
  if (!cfg.apiKey || !cfg.databaseURL) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ configured: false }));
    return;
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.end(JSON.stringify(cfg));
};
