// Main Weather Dashboard Script
const API_KEY = '3347d817f7170593dda1b7c4bf81e35a';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Debug mode
const DEBUG_MODE = true;

// Debug logging function
function debugLog(message, data = null) {
    if (DEBUG_MODE) {
        console.log(`🐛 DEBUG: ${message}`, data || '');
    }
}

// API Rate limiting and error handling
let apiCallCount = 0;
const MAX_API_CALLS = 60; // OpenWeatherMap free tier limit
const API_RESET_TIME = 60000; // 1 minute

// Reset API counter every minute
setInterval(() => {
    apiCallCount = 0;
    console.log('API counter reset');
}, API_RESET_TIME);

// Initialize when DOM is ready
$(document).ready(function() {
    console.log('Main Weather Script loaded');
    
    // Wait for jQuery weather functions to be available
    const waitForJQueryWeather = () => {
        if (typeof window.showJQueryLoading === 'function' && 
            typeof window.hideJQueryLoading === 'function' && 
            typeof window.showJQueryError === 'function' && 
            typeof window.hideJQueryError === 'function') {
            
            console.log('✅ jQuery weather functions loaded');
            initializeWeatherDashboard();
        } else {
            console.log('⏳ Waiting for jQuery weather functions...');
            setTimeout(waitForJQueryWeather, 100);
        }
    };
    
    const initializeWeatherDashboard = () => {
    // Listen for jQuery events from jquery-weather.js
    $(document).on('weatherSearch', function(event, location) {
        handleSearch(location);
    });
    
    $(document).on('weatherGeolocation', function() {
        handleGeolocation();
    });
    
    // Load default weather data on page load
    setTimeout(() => {
            console.log('Loading default weather data for New York...');
        fetchWeatherData('New York'); // Default location
    }, 2000);
    };
    
    // Start waiting for jQuery weather functions
    waitForJQueryWeather();
});

// Search Handler
function handleSearch(location) {
    if (!location) {
        if (typeof window.showJQueryError === 'function') {
            window.window.showJQueryError('Please enter a location');
        }
        return;
    }
    
    if (typeof window.hideJQueryError === 'function') {
        window.window.hideJQueryError();
    }
    
    if (typeof window.showJQueryLoading === 'function') {
        window.window.showJQueryLoading();
    }
    
    fetchWeatherData(location);
}

// Geolocation Handler
function handleGeolocation() {
    if (typeof window.hideJQueryError === 'function') {
        window.hideJQueryError();
    }
    
    if (typeof window.showJQueryLoading === 'function') {
        window.showJQueryLoading();
    }
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                fetchWeatherDataByCoords(lat, lon);
            },
            function(error) {
                if (typeof window.hideJQueryLoading === 'function') {
                    window.hideJQueryLoading();
                }
                console.error('Geolocation error:', error);
                if (typeof window.showJQueryError === 'function') {
                    window.showJQueryError('Unable to access your location. Please try searching manually.');
                } else {
                    alert('Unable to access your location. Please try searching manually.');
                }
            }
        );
    } else {
        if (typeof window.hideJQueryLoading === 'function') {
            window.hideJQueryLoading();
        }
        if (typeof window.showJQueryError === 'function') {
            window.showJQueryError('Geolocation is not supported by this browser.');
        } else {
            alert('Geolocation is not supported by this browser.');
        }
    }
}

// Fetch Weather Data by Location Name
function fetchWeatherData(location) {
    debugLog('Starting weather fetch', { location, apiCallCount });
    console.log(`🌤️ Fetching weather for: ${location}`);
    
    // Show loading indicator
    if (typeof window.showJQueryLoading === 'function') {
        debugLog('Showing loading indicator');
        window.showJQueryLoading();
    } else {
        debugLog('WARNING: showJQueryLoading function not available');
    }
    
    // Check API rate limiting
    if (apiCallCount >= MAX_API_CALLS) {
        debugLog('API rate limit exceeded');
        if (typeof window.hideJQueryLoading === 'function') {
            window.hideJQueryLoading();
        }
        if (typeof window.showJQueryError === 'function') {
            window.showJQueryError('API rate limit exceeded. Please wait a moment and try again.');
        }
        return;
    }
    
    apiCallCount++;
    debugLog('API call count incremented', { apiCallCount });
    
    const currentWeatherUrl = `${BASE_URL}/weather?q=${location}&appid=${API_KEY}&units=metric`;
    const forecastUrl = `${BASE_URL}/forecast?q=${location}&appid=${API_KEY}&units=metric`;
    
    debugLog('API URLs created', { currentWeatherUrl, forecastUrl });
    console.log(`🌐 API URLs:`, { currentWeatherUrl, forecastUrl });
    
    Promise.all([
        fetch(currentWeatherUrl),
        fetch(forecastUrl)
    ])
    .then(responses => {
        debugLog('API responses received', { responseCount: responses.length });
        return Promise.all(responses.map(response => {
            debugLog('Processing response', { status: response.status, ok: response.ok });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        }));
    })
    .then(([currentData, forecastData]) => {
        debugLog('Weather data processed successfully', { 
            location: currentData.name, 
            country: currentData.sys.country,
            forecastCount: forecastData.list ? forecastData.list.length : 0
        });
        
        if (typeof window.hideJQueryLoading === 'function') {
            window.hideJQueryLoading();
        } else {
            debugLog('WARNING: hideJQueryLoading function not available');
        }
        
        displayCurrentWeather(currentData);
        displayForecast(forecastData);
        
        // Clear input after successful search
        $('#locationInput').val('');
        
        debugLog('Weather display completed');
    })
    .catch(error => {
        debugLog('Error in weather fetch', { error: error.message, stack: error.stack });
        
        if (typeof window.hideJQueryLoading === 'function') {
            window.hideJQueryLoading();
        }
        console.error('Error fetching weather data:', error);
        
        // Provide more specific error messages
        let errorMessage = 'Unable to fetch weather data. ';
        if (error.message.includes('401')) {
            errorMessage += 'Invalid API key.';
        } else if (error.message.includes('404')) {
            errorMessage += 'Location not found. Please try a different city name.';
        } else if (error.message.includes('429')) {
            errorMessage += 'Too many requests. Please wait a moment and try again.';
        } else {
            errorMessage += 'Please check your internet connection and try again.';
        }
        
        if (typeof window.showJQueryError === 'function') {
            window.showJQueryError(errorMessage);
        } else {
            debugLog('WARNING: showJQueryError function not available, using alert');
            alert(errorMessage);
        }
    });
}

// Fetch Weather Data by Coordinates
function fetchWeatherDataByCoords(lat, lon) {
    const currentWeatherUrl = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const forecastUrl = `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    
    Promise.all([
        fetch(currentWeatherUrl),
        fetch(forecastUrl)
    ])
    .then(responses => {
        return Promise.all(responses.map(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        }));
    })
    .then(([currentData, forecastData]) => {
        if (typeof window.hideJQueryLoading === 'function') {
            window.hideJQueryLoading();
        }
        displayCurrentWeather(currentData);
        displayForecast(forecastData);
    })
    .catch(error => {
        if (typeof window.hideJQueryLoading === 'function') {
            window.hideJQueryLoading();
        }
        console.error('Error fetching weather data:', error);
        if (typeof window.showJQueryError === 'function') {
            window.showJQueryError('Unable to fetch weather data for your location');
        } else {
            alert('Error: Unable to fetch weather data for your location');
        }
    });
}

// Display Current Weather
function displayCurrentWeather(data) {
    const {
        name,
        main: { temp, humidity: humidityValue },
        weather: [weatherInfo],
        wind: { speed: windSpeedValue },
        visibility: visibilityValue
    } = data;
    
    // Prepare weather data for jQuery display
    const weatherData = {
        name: name,
        country: data.sys.country,
        temp: temp,
        description: weatherInfo.description.charAt(0).toUpperCase() + weatherInfo.description.slice(1),
        iconUrl: `https://openweathermap.org/img/wn/${weatherInfo.icon}@4x.png`,
        humidity: humidityValue,
        windSpeed: windSpeedValue,
        visibility: `${(visibilityValue / 1000).toFixed(1)} km`,
        timezone: data.timezone, // Include timezone offset from API
        coord: {
            lat: data.coord.lat,
            lon: data.coord.lon
        }
    };
    
    // Use jQuery display function with satellite if available
    if (typeof displayJQueryWeatherWithSatellite === 'function') {
        displayJQueryWeatherWithSatellite(weatherData);
    } else if (typeof displayJQueryWeather === 'function') {
        displayJQueryWeather(weatherData);
    } else {
        // Fallback to direct DOM manipulation
        $('#currentLocation').text(`${name}, ${data.sys.country}`);
        $('#currentTemp').text(Math.round(temp));
        $('#currentDescription').text(weatherData.description);
        $('#currentWeatherIcon').attr('src', weatherData.iconUrl).attr('alt', weatherInfo.description);
        $('#humidity').text(`${humidityValue}%`);
        $('#windSpeed').text(`${windSpeedValue} m/s`);
        $('#visibility').text(weatherData.visibility);
        $('#currentWeather').show();
        
        // Set background separately
        if (typeof setWeatherBackground === 'function') {
            setWeatherBackground(weatherData.description);
        }
    }
}

// Display 7-Day Forecast
function displayForecast(data) {
    console.log('📅 Displaying forecast...');
    
    // Store forecast data globally for toggle functionality
    window.currentForecastData = data;
    
    // Check which toggle is active
    const activeToggle = $('.toggle-btn.active').data('type');
    
    if (activeToggle === 'hourly') {
        // Use jQuery function for hourly display
        if (typeof window.displayHourlyForecast === 'function') {
            window.displayHourlyForecast(data);
        } else {
            // Fallback to daily display
            displayDailyForecastFallback(data);
        }
    } else {
        // Default to daily display
        displayDailyForecastFallback(data);
    }
    
    // Show forecast section
    $('#forecastSection').show();
    $('.forecast-section').show();
    
    console.log('✅ Forecast displayed successfully');
}

// Fallback daily forecast display (when jQuery functions not available)
function displayDailyForecastFallback(data) {
    console.log('📅 Displaying daily forecast (fallback)...');
    
    // Process forecast data to get daily averages
    const dailyForecasts = processForecastData(data);
    
    $('#forecastContainer').empty();
    
    // Display 7 days of forecast
    dailyForecasts.forEach((day, index) => {
        const date = new Date(day.date);
        const dayName = index === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
        const maxTemp = Math.round(day.maxTemp);
        const minTemp = Math.round(day.minTemp);
        const icon = day.icon;
        const description = day.description;
        const humidity = day.humidity;
        const windSpeed = Math.round(day.windSpeed);
        
        const forecastCard = `
            <div class="forecast-item ${index === 0 ? 'active' : ''}" data-index="${index}">
                <div class="forecast-day">${dayName}</div>
                <div class="forecast-date">${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                <div class="forecast-temp">
                    <span class="temp-high">${maxTemp}°</span>
                    <span class="temp-separator">/</span>
                    <span class="temp-low">${minTemp}°</span>
                </div>
                <img class="forecast-icon" src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}" title="${description}">
                <div class="forecast-description">${description}</div>
                <div class="forecast-details">
                    <div class="forecast-humidity">
                        <i class="fas fa-tint"></i>
                        <span>${humidity}%</span>
                    </div>
                    <div class="forecast-wind">
                        <i class="fas fa-wind"></i>
                        <span>${windSpeed} m/s</span>
                    </div>
                </div>
            </div>
        `;
        
        $('#forecastContainer').append(forecastCard);
    });
    
    // Add click handlers for forecast items
    $('.forecast-item').on('click', function() {
        const index = $(this).data('index');
        showDetailedForecast(dailyForecasts[index], index);
    });
    
    console.log('✅ Daily forecast displayed successfully');
}

// Process forecast data to get daily averages
function processForecastData(data) {
    const dailyData = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Group forecasts by day
    data.list.forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const dayKey = date.toDateString();
        
        if (!dailyData[dayKey]) {
            dailyData[dayKey] = {
                date: date,
                temps: [],
                icons: [],
                descriptions: [],
                humidities: [],
                windSpeeds: []
            };
        }
        
        dailyData[dayKey].temps.push(forecast.main.temp);
        dailyData[dayKey].icons.push(forecast.weather[0].icon);
        dailyData[dayKey].descriptions.push(forecast.weather[0].description);
        dailyData[dayKey].humidities.push(forecast.main.humidity);
        dailyData[dayKey].windSpeeds.push(forecast.wind.speed);
    });
    
    // Calculate daily averages and get most common weather
    const dailyForecasts = [];
    const sortedDays = Object.keys(dailyData).sort();
    
    // Get next 7 days including today
    for (let i = 0; i < Math.min(7, sortedDays.length); i++) {
        const dayKey = sortedDays[i];
        const dayData = dailyData[dayKey];
        
        dailyForecasts.push({
            date: dayData.date,
            maxTemp: Math.max(...dayData.temps),
            minTemp: Math.min(...dayData.temps),
            avgTemp: dayData.temps.reduce((a, b) => a + b, 0) / dayData.temps.length,
            icon: getMostCommon(dayData.icons),
            description: getMostCommon(dayData.descriptions),
            humidity: Math.round(dayData.humidities.reduce((a, b) => a + b, 0) / dayData.humidities.length),
            windSpeed: dayData.windSpeeds.reduce((a, b) => a + b, 0) / dayData.windSpeeds.length,
            hourlyData: dayData
        });
    }
    
    return dailyForecasts;
}

// Show detailed forecast for a specific day
function showDetailedForecast(dayData, dayIndex) {
    const dayName = dayIndex === 0 ? 'Today' : dayData.date.toLocaleDateString('en-US', { weekday: 'long' });
    const date = dayData.date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    const detailedForecast = `
        <div class="detailed-forecast-overlay">
            <div class="detailed-forecast-modal">
                <div class="modal-header">
                    <h3>${dayName}</h3>
                    <p class="forecast-date">${date}</p>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-content">
                    <div class="forecast-summary">
                        <div class="summary-temp">
                            <span class="temp-high">${Math.round(dayData.maxTemp)}°</span>
                            <span class="temp-separator">/</span>
                            <span class="temp-low">${Math.round(dayData.minTemp)}°</span>
                        </div>
                        <img class="summary-icon" src="https://openweathermap.org/img/wn/${dayData.icon}@4x.png" alt="${dayData.description}">
                        <div class="summary-description">${dayData.description}</div>
                    </div>
                    <div class="forecast-details-grid">
                        <div class="detail-item">
                            <i class="fas fa-thermometer-half"></i>
                            <span class="detail-label">Average</span>
                            <span class="detail-value">${Math.round(dayData.avgTemp)}°C</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-tint"></i>
                            <span class="detail-label">Humidity</span>
                            <span class="detail-value">${dayData.humidity}%</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-wind"></i>
                            <span class="detail-label">Wind Speed</span>
                            <span class="detail-value">${Math.round(dayData.windSpeed)} m/s</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove any existing modal
    $('.detailed-forecast-overlay').remove();
    
    // Add new modal
    $('body').append(detailedForecast);
    
    // Show modal
    $('.detailed-forecast-overlay').fadeIn(300);
    
    // Close modal handlers
    $('.close-modal, .detailed-forecast-overlay').on('click', function(e) {
        if (e.target === this) {
            $('.detailed-forecast-overlay').fadeOut(300, function() {
                $(this).remove();
            });
        }
    });
}

// Update Background from Weather
function updateBackgroundFromForecast(forecastData) {
    if (typeof setWeatherBackground !== 'function') return;
    
    const weatherConditions = forecastData.list.slice(0, 5).map(item => item.weather[0].main.toLowerCase());
    const mostCommonCondition = getMostCommon(weatherConditions);
    
    setWeatherBackground(mostCommonCondition);
}

// Helper function to get most common element in array
function getMostCommon(arr) {
    const frequency = {};
    let maxFreq = 0;
    let mostCommon = arr[0];
    
    arr.forEach(item => {
        frequency[item] = (frequency[item] || 0) + 1;
        if (frequency[item] > maxFreq) {
            maxFreq = frequency[item];
            mostCommon = item;
        }
    });
    
    return mostCommon;
}

// Export functions for global access
window.handleSearch = handleSearch;
window.handleGeolocation = handleGeolocation;
window.fetchWeatherData = fetchWeatherData;
window.fetchWeatherDataByCoords = fetchWeatherDataByCoords;
window.displayCurrentWeather = displayCurrentWeather;
window.displayForecast = displayForecast;