const express = require('express');
const{handleGenerateNewShortUrl,handleGetAnalytics}=require('../controllers/controllerurl');
const router = express.Router();
router.post('/', handleGenerateNewShortUrl);
router.get('/analytics/:shortID', handleGetAnalytics);
module.exports = router