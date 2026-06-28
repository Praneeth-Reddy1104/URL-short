const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const { connectToMongoDB } = require('./connect');
const{ checkForAuthentication, restrictTo} = require('./middleware/authMiddleware');

const urlRoutes = require('./routes/routeurl');
const staticRoutes = require('./routes/staticRouter');
const UserRoutes = require('./routes/UserRoute');
const URL = require('./models/modelurl');

const app = express();
const port = 8001;

connectToMongoDB('mongodb://localhost:27017/short-url')
  .then(() => console.log('Connected to MongoDB'));

app.set('view engine', 'ejs');
app.set('views', path.resolve('./views'));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(checkForAuthentication);

app.use('/user', UserRoutes);
app.use('/', staticRoutes);

app.use(
  '/url',
  restrictTo(['NORMAL', 'ADMIN']),
  urlRoutes
);


// Redirect route
app.get('/:shortID', async (req, res) => {
  const shortID = req.params.shortID;

  const entry = await URL.findOneAndUpdate(
    { shortID },
    {
      $push: {
        visitHistory: {
          timestamp: Date.now(),
        },
      },
    },
    { new: true }
  );

  if (!entry) {
    return res.status(404).send('Short URL not found');
  }

  return res.redirect(entry.redirectURL);
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});