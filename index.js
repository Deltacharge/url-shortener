const express = require('express');
const app = express();
const port = 3000;
app.use(express.json());    
const { nanoid } = require('nanoid');

const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/urlshortener', {}).then(() => {
    console.log('Connected to MongoDB');
}).catch((err) => {
    console.error('Error connecting to MongoDB:', err);
});

const urlSchema = new mongoose.Schema({
    shortUrl: { type: String, required: true },
    originalUrl: { type: String, required: true },
    access :{
        timestamp: { type: Date, default: Date.now },
        counter: { type: Number, default: 0 } // Add a counter field to track the number of times the short URL is accessed
    },
});

const Url = mongoose.model('Url', urlSchema);

//take a URL and return a short URL
app.post('/url', (req, res) => {

    const { originalUrl } = req.body;
    const shortId = nanoid(8);


    const newUrl = new Url({ shortUrl: shortId, originalUrl:originalUrl });
    
    newUrl.save().then(() => {
        res.status(201).send(`http://localhost:${port}/${shortId}`);
    }).catch((err) => {
        res.status(500).send('Error shortening URL');
    });
});

//GET request to get a URL FOR A LINK
app.get('/url/:shortUrl', async (req, res) => {
    const { shortUrl } = req.params;
    
    Url.findOne({ shortUrl }).then((url) => {
        if (url) {
            res.redirect(url.originalUrl);
        } else {
            res.status(404).send('URL not found');
        }
    });
});


app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});