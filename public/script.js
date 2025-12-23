document.addEventListener('DOMContentLoaded', function() {
    const API_BASE = 'http://localhost:3000/api';
    const refreshBtn = document.getElementById('fetch-user');
    
    // Обновить все данные
    async function fetchAllData() {
        try {
            // 1. Получить пользователя
            const userRes = await fetch(`${API_BASE}/user`);
            const user = await userRes.json();
            
            updateUserData(user);
            
            // 2. Получить данные страны
            const countryRes = await fetch(`${API_BASE}/country?country=${user.country}`);
            const country = await countryRes.json();
            
            updateCountryData(country);
            
            // 3. Получить курс валют
            const exchangeRes = await fetch(`${API_BASE}/exchange?currency=${country.currencyCode}`);
            const rates = await exchangeRes.json();
            
            updateExchangeRates(country.currencyCode, rates);
            
            // 4. Получить новости
            const newsRes = await fetch(`${API_BASE}/news?country=${user.country}`);
            const news = await newsRes.json();
            
            updateNews(news);
            
        } catch (error) {
            console.error('Error:', error);
            showError('Failed to load data. Please try again.');
        }
    }
    
    // Обновить данные пользователя
    function updateUserData(user) {
        document.getElementById('name').textContent = `${user.firstName} ${user.lastName}`;
        document.getElementById('gender').textContent = user.gender;
        document.getElementById('age').textContent = user.age;
        document.getElementById('location').textContent = user.city;
        document.getElementById('country').textContent = user.country;
        document.getElementById('avatar').src = user.profilePicture;
    }
    
    // Обновить данные страны
    function updateCountryData(country) {
        document.getElementById('capital').textContent = country.capital;
        document.getElementById('language').textContent = country.language;
        document.getElementById('currency').textContent = country.currency;
        document.getElementById('flag').src = country.flag;
    }
    
    // Обновить курсы валют
    function updateExchangeRates(currencyCode, rates) {
        document.getElementById('rate-usd').textContent = rates.usdRate;
        document.getElementById('rate-kzt').textContent = rates.kztRate;
    }
    
    // Обновить новости
    function updateNews(news) {
        const container = document.getElementById('news-container');
        container.innerHTML = '';
        
        document.getElementById('news-count').textContent = news.length;
        
        news.forEach(article => {
            const item = document.createElement('div');
            item.className = 'news-item';
            item.innerHTML = `
                <div class="news-icon">
                    <i class="fas fa-newspaper"></i>
                </div>
                <div>
                    <p class="news-title">${article.title}</p>
                    <p class="news-source">${article.source || 'Unknown source'}</p>
                    <a href="${article.url}" target="_blank" style="color: #007aff; font-size: 14px;">Read →</a>
                </div>
            `;
            container.appendChild(item);
        });
    }
    
    // Показать ошибку
    function showError(message) {
        alert(message); // В реальном проекте сделайте красивый toast
    }
    
    // Обновить время
    function updateTime() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        document.querySelector('.time').textContent = timeStr;
    }
    
    // Инициализация
    refreshBtn.addEventListener('click', fetchAllData);
    fetchAllData(); // Загрузить данные при старте
    
    // Обновлять время каждую минуту
    setInterval(updateTime, 60000);
    updateTime();
    
    // Обновлять данные каждые 30 секунд (опционально)
    // setInterval(fetchAllData, 30000);
});