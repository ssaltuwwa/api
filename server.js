const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

// 1. Random User
app.get('/api/user', async (req, res) => {
    try {
        const response = await axios.get('https://randomuser.me/api/');
        const user = response.data.results[0];
        
        res.json({
            firstName: user.name.first,
            lastName: user.name.last,
            gender: user.gender,
            profilePicture: user.picture.large,
            age: user.dob.age,
            city: user.location.city,
            country: user.location.country
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});

// 2. Country Info
app.get('/api/country', async (req, res) => {
    const country = req.query.country;
    
    try {
        const response = await axios.get(`https://restcountries.com/v3.1/name/${country}`);
        const data = response.data[0];
        
        res.json({
            capital: data.capital?.[0] || 'N/A',
            language: data.languages ? Object.values(data.languages)[0] : 'N/A',
            currency: data.currencies ? Object.values(data.currencies)[0].name : 'N/A',
            currencyCode: data.currencies ? Object.keys(data.currencies)[0] : 'N/A',
            flag: data.flags?.png || ''
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch country data' });
    }
});

// 3. Exchange Rates
app.get('/api/exchange', async (req, res) => {
    const currency = req.query.currency || 'USD';
    
    try {
        const response = await axios.get(`https://api.exchangerate-api.com/v4/latest/${currency}`);
        const rates = response.data.rates;
        
        res.json({
            usdRate: rates.USD ? rates.USD.toFixed(2) : 'N/A',
            kztRate: rates.KZT ? rates.KZT.toFixed(2) : 'N/A'
        });
    } catch (error) {
        // Fallback API
        try {
            const fallback = await axios.get(`https://api.frankfurter.app/latest?from=${currency}`);
            const rates = fallback.data.rates;
            
            res.json({
                usdRate: rates.USD ? rates.USD.toFixed(2) : 'N/A',
                kztRate: rates.KZT ? rates.KZT.toFixed(2) : 'N/A'
            });
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch exchange rates' });
        }
    }
});

// 4. News
app.get('/api/news', async (req, res) => {
    const country = req.query.country;
    
    try {
        const apiKey = process.env.NEWS_API_KEY;
        const countryCode = getCountryCode(country);
        
        // Используем NewsAPI
        const response = await axios.get(`https://newsapi.org/v2/top-headlines?country=${countryCode}&pageSize=5&apiKey=${apiKey}`);
        
        const news = response.data.articles.map(article => ({
            title: article.title,
            description: article.description,
            url: article.url,
            source: article.source?.name
        }));
        
        res.json(news);
    } catch (error) {
        // Fallback: GNews API
        try {
            const gnewsKey = process.env.GNEWS_API_KEY;
            const response = await axios.get(`https://gnews.io/api/v4/search?q=${country}&lang=en&max=5&apikey=${gnewsKey}`);
            
            const news = response.data.articles.map(article => ({
                title: article.title,
                description: article.description,
                url: article.url,
                source: article.source?.name
            }));
            
            res.json(news);
        } catch (err) {
            res.status(500).json({ error: 'Failed to fetch news' });
        }
    }
});

// Вспомогательная функция
function getCountryCode(countryName) {
    const countries = {
        'United States': 'us',
        'United Kingdom': 'gb',
        'Germany': 'de',
        'France': 'fr',
        'Canada': 'ca',
        'Australia': 'au',
        'Japan': 'jp',
        'Kazakhstan': 'kz',
        'Russia': 'ru',
        'China': 'cn',
        'India': 'in'
    };
    
    return countries[countryName] || 'us';
}

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});