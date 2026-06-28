const shortid = require('shortid');
const URL = require('../models/modelurl');
async function handleGenerateNewShortUrl(req, res) {
    const body = req.body;

    if (!body.url) {
        return res.status(400).json({
            error: 'URL is required',
        });
    }

    // Check if URL already exists for this user
    const existingURL = await URL.findOne({
        redirectURL: body.url,
        createdBy: req.user._id,
    });

    if (existingURL) {
        return res.render('home', {
            id: existingURL.shortID,
        });
    }

    const shortID = shortid.generate();

    await URL.create({
        shortID,
        redirectURL: body.url,
        visitHistory: [],
        createdBy: req.user._id,
    });

    return res.render('home', {
        id: shortID,
    });
}
async function handleGetAnalytics(req, res) {
    const shortID = req.params.shortID;
    const result = await URL.findOne({ shortID });
    return res.json({
        totalClicks: result.visitHistory.length,
        analytics: result.visitHistory,
    });
}
module.exports={
    handleGenerateNewShortUrl,
    handleGetAnalytics
}