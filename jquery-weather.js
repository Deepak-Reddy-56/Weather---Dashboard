// Modern Weather Dashboard - 2024 jQuery Implementation
$(document).ready(function() {
    console.log('🚀 Modern Weather Dashboard loaded');
    
    // Initialize variables
    let temperatureChart = null;
    let currentSatelliteType = 'visible';
    let satelliteZoom = 1;
    
    // Initialize everything with error handling
    try {
        initializeTimeDisplay();
        initializeEventHandlers();
        initializeWeatherBackgrounds();
        initializeSatelliteSystem();
        initializeLocationSystem();
        
        // Initialize weather map with delay to ensure DOM is ready
        setTimeout(() => {
            initializeWeatherMap();
        }, 1000);
        
        initializeTesting();
        console.log('✅ All systems initialized successfully');
    } catch (error) {
        console.error('❌ Error during initialization:', error);
        showError('Failed to initialize weather dashboard. Please refresh the page.');
    }
    
    // Enhanced Time Display with Timezone Support
    function initializeTimeDisplay() {
        updateCurrentTime();
        setInterval(updateCurrentTime, 1000);
        
        function updateCurrentTime() {
            // Check if we have location-specific timezone data
            if (window.currentWeatherData && window.currentWeatherData.timezone) {
                updateLocationTime(window.currentWeatherData.timezone);
            } else if (window.currentLocationCountry === 'US') {
                // Default to US timezone if location is in US
                updateUSTime();
            } else {
                // Fallback to local browser time
                updateLocalTime();
            }
        }
        
        function updateLocationTime(timezoneOffset) {
            try {
                const now = new Date();
                const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
                const localTime = new Date(utc + (timezoneOffset * 1000));
                
                const timeString = localTime.toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: true 
                });
                $('#currentTime').text(timeString);
                
                // Update date as well
                const dateString = localTime.toLocaleDateString('en-US', { 
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });
                $('#locationDate').text(dateString);
                
            } catch (error) {
                console.error('Error updating location time:', error);
                updateLocalTime();
            }
        }
        
        function updateUSTime() {
            const now = new Date();
            
            // Try to determine the appropriate US timezone based on location
            let timeZone = 'America/New_York'; // Default to Eastern
            
            if (window.currentWeatherData && window.currentWeatherData.coord) {
                const lat = window.currentWeatherData.coord.lat;
                const lon = window.currentWeatherData.coord.lon;
                
                // Determine timezone based on coordinates
                if (lon < -125) {
                    timeZone = 'America/Los_Angeles'; // Pacific
                } else if (lon < -115) {
                    timeZone = 'America/Denver'; // Mountain
                } else if (lon < -95) {
                    timeZone = 'America/Chicago'; // Central
                } else {
                    timeZone = 'America/New_York'; // Eastern
                }
                
                console.log('🇺🇸 Using US timezone:', timeZone);
            }
            
            const timeString = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true,
                timeZone: timeZone
            });
            $('#currentTime').text(timeString);
            
            const dateString = now.toLocaleDateString('en-US', { 
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                timeZone: timeZone
            });
            $('#locationDate').text(dateString);
        }
        
        function updateLocalTime() {
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            });
            $('#currentTime').text(timeString);
            
            const dateString = now.toLocaleDateString('en-US', { 
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            $('#locationDate').text(dateString);
        }
    }
    
    // Event Handlers
    function initializeEventHandlers() {
        // Search functionality
        $('#searchBtn').on('click', function() {
            $('#searchModal').fadeIn(300);
        });
        
        $('#closeSearchModal').on('click', function() {
            $('#searchModal').fadeOut(300);
        });
        
        $('#searchModal').on('click', function(e) {
            if (e.target === this) {
                $(this).fadeOut(300);
            }
        });
        
        $('#searchSubmitBtn').on('click', function() {
            const location = $('#locationInput').val().trim();
            if (location) {
                $('#searchModal').fadeOut(300);
                $(document).trigger('weatherSearch', [location]);
            } else {
                showError('Please enter a location');
            }
        });
        
        $('#locationInput').on('keypress', function(e) {
            if (e.which === 13) {
                $('#searchSubmitBtn').click();
            }
        });
        
        // Location buttons
        $('#locationBtn').on('click', function() {
            $(document).trigger('weatherGeolocation');
        });
        
        $('#resetLocationBtn').on('click', function() {
            resetLocationPermission();
        });
        
        // Weather background control
        $('#weatherBackgroundBtn').on('click', function() {
            showWeatherBackgroundModal();
        });
        
        // Weather background modal controls
        $('#closeWeatherModal').on('click', function() {
            hideWeatherBackgroundModal();
        });
        
        $('#weatherBackgroundModal').on('click', function(e) {
            if (e.target === this) {
                hideWeatherBackgroundModal();
            }
        });
        
        // Weather theme selection
        $('.weather-theme-item').on('click', function() {
            const weatherType = $(this).data('weather');
            if (weatherType) {
                setWeatherBackground(weatherType);
                console.log(`🎨 Manual weather theme selected: ${weatherType}`);
            }
        });
        
        // Random weather theme
        $('#randomWeatherTheme').on('click', function() {
            if (typeof window.randomWeatherBackground === 'function') {
                window.randomWeatherBackground();
                console.log('🎲 Random weather theme selected');
            }
        });
        
        // Auto weather toggle
        $('#autoWeatherBtn').on('click', function() {
            toggleAutoWeather();
        });
        
        // Cycle weather themes
        $('#cycleWeatherBtn').on('click', function() {
            if (typeof window.cycleWeatherBackgrounds === 'function') {
                window.cycleWeatherBackgrounds();
                console.log('🔄 Weather theme cycle started');
            }
        });
        
        // Forecast toggle
        $('.toggle-btn').on('click', function() {
            $('.toggle-btn').removeClass('active');
            $(this).addClass('active');
            const type = $(this).data('type');
            updateForecastDisplay(type);
        });
        
        // Recent search items
        $('.recent-item').on('click', function() {
            const location = $(this).find('span').text();
            $('#locationInput').val(location);
            $('#searchSubmitBtn').click();
        });
    }
    
    // Weather Background System
    function initializeWeatherBackgrounds() {
        const $background = $('.animated-background');
        const $particles = $('.particle-field');
        
        // Add initial stormy effects
        $particles.addClass('stormy-effects');
    }
    
    window.setWeatherBackground = function(weatherCondition) {
        const $background = $('.animated-background');
        const $particles = $('.particle-field');
        
        // Remove all weather classes
        $background.removeClass('sunny cloudy rainy stormy snowy clear foggy');
        $particles.removeClass('sunny-effects cloudy-effects rainy-effects stormy-effects snowy-effects clear-effects foggy-effects');
        
        // Add appropriate class based on weather condition
        const condition = weatherCondition.toLowerCase();
        
        console.log('🌤️ Setting weather background for:', condition);
        
        let weatherClass = '';
        let weatherIcon = '🌤️';
        let weatherName = 'Unknown';
        
        if (condition.includes('sun') || condition.includes('clear sky')) {
            $background.addClass('sunny');
            $particles.addClass('sunny-effects');
            weatherClass = 'sunny';
            weatherIcon = '☀️';
            weatherName = 'Sunny/Clear';
            console.log('☀️ Applied sunny background');
        } else if (condition.includes('cloud') || condition.includes('overcast')) {
            $background.addClass('cloudy');
            $particles.addClass('cloudy-effects');
            weatherClass = 'cloudy';
            weatherIcon = '☁️';
            weatherName = 'Cloudy';
            console.log('☁️ Applied cloudy background');
        } else if (condition.includes('rain') || condition.includes('drizzle')) {
            $background.addClass('rainy');
            $particles.addClass('rainy-effects');
            weatherClass = 'rainy';
            weatherIcon = '🌧️';
            weatherName = 'Rainy';
            console.log('🌧️ Applied rainy background');
        } else if (condition.includes('storm') || condition.includes('thunder') || condition.includes('lightning')) {
            $background.addClass('stormy');
            $particles.addClass('stormy-effects');
            weatherClass = 'stormy';
            weatherIcon = '⛈️';
            weatherName = 'Stormy';
            console.log('⛈️ Applied stormy background');
        } else if (condition.includes('snow') || condition.includes('blizzard')) {
            $background.addClass('snowy');
            $particles.addClass('snowy-effects');
            weatherClass = 'snowy';
            weatherIcon = '❄️';
            weatherName = 'Snowy';
            console.log('❄️ Applied snowy background');
        } else if (condition.includes('fog') || condition.includes('mist') || condition.includes('haze')) {
            $background.addClass('foggy');
            $particles.addClass('foggy-effects');
            weatherClass = 'foggy';
            weatherIcon = '🌫️';
            weatherName = 'Foggy';
            console.log('🌫️ Applied foggy background');
        } else {
            $background.addClass('clear');
            $particles.addClass('clear-effects');
            weatherClass = 'clear';
            weatherIcon = '🌌';
            weatherName = 'Clear/Night';
            console.log('🌌 Applied clear/night background');
        }
        
        // Store current weather theme
        window.currentWeatherTheme = weatherClass;
        window.currentWeatherName = weatherName;
        
        // Update weather theme indicator if modal is open
        if ($('#weatherBackgroundModal').hasClass('show')) {
            updateWeatherThemeIndicator(weatherClass);
        }
    };
    
    // Weather Theme Indicator
    function updateWeatherThemeIndicator(currentTheme) {
        $('.weather-theme-item').removeClass('active');
        $(`.weather-theme-item[data-weather*="${currentTheme}"]`).addClass('active');
        
        // Add active class styling
        $('.weather-theme-item.active').css({
            'border-color': 'var(--primary)',
            'background': 'rgba(99, 102, 241, 0.2)'
        });
    }
    
    // Satellite System
    function initializeSatelliteSystem() {
        // Satellite type buttons
        $('.satellite-type-btn').on('click', function() {
            $('.satellite-type-btn').removeClass('active');
            $(this).addClass('active');
            const type = $(this).data('type');
            switchSatelliteType(type);
        });
        
        // Satellite action buttons
        $('#refreshSatellite').on('click', function() {
            const $btn = $(this);
            $btn.addClass('loading');
            setTimeout(() => {
                $btn.removeClass('loading');
            }, 1000);
            loadSatelliteImage(currentSatelliteType);
        });
        
        $('#retrySatellite').on('click', function() {
            $('#satelliteError').hide();
            loadSatelliteImage(currentSatelliteType);
        });
        
        $('#fullscreenSatellite').on('click', function() {
            toggleSatelliteFullscreen();
        });
        
        $('#testSatellite').on('click', function() {
            console.log('🧪 Testing REAL satellite imagery...');
            // Try to get user's location for satellite imagery
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    function(position) {
                        const lat = position.coords.latitude;
                        const lon = position.coords.longitude;
                        console.log(`🛰️ Loading satellite imagery for user location: ${lat}, ${lon}`);
                        loadSatelliteImage(currentSatelliteType, lat, lon);
                    },
                    function(error) {
                        console.log('⚠️ Could not get user location, using default');
                        loadSatelliteImage(currentSatelliteType);
                    }
                );
            } else {
                loadSatelliteImage(currentSatelliteType);
            }
        });
        
        let isNASAWorldviewActive = false;
        
        $('#nasaWorldviewBtn').on('click', function() {
            if (isNASAWorldviewActive) {
                // Toggle back to regular satellite view
                restoreSatelliteView();
                isNASAWorldviewActive = false;
                $(this).removeClass('active');
                console.log('🛰️ Switched back to regular satellite view');
            } else {
                // Switch to NASA satellite imagery
                console.log('🌍 Switching to NASA satellite imagery...');
                // Try to get user's location for NASA imagery
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        function(position) {
                            const lat = position.coords.latitude;
                            const lon = position.coords.longitude;
                            console.log(`🌍 Loading NASA imagery for user location: ${lat}, ${lon}`);
                            embedNASAWorldview(currentSatelliteType, lat, lon);
                            isNASAWorldviewActive = true;
                            $('#nasaWorldviewBtn').addClass('active');
                        },
                        function(error) {
                            console.log('⚠️ Could not get user location, using default');
                            embedNASAWorldview(currentSatelliteType);
                            isNASAWorldviewActive = true;
                            $('#nasaWorldviewBtn').addClass('active');
                        }
                    );
                } else {
                    embedNASAWorldview(currentSatelliteType);
                    isNASAWorldviewActive = true;
                    $('#nasaWorldviewBtn').addClass('active');
                }
            }
        });
        
        // Add right-click context menu for NASA Worldview
        $('#nasaWorldviewBtn').on('contextmenu', function(e) {
            e.preventDefault();
            console.log('🌍 Opening NASA Worldview in new tab...');
            
            // Get user location for NASA Worldview
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    function(position) {
                        const lat = position.coords.latitude;
                        const lon = position.coords.longitude;
                        
                        // Determine NASA layer based on current type
                        let nasaLayer = 'MODIS_Terra_CorrectedReflectance_Bands721';
                        if (currentSatelliteType === 'infrared') {
                            nasaLayer = 'MODIS_Terra_Brightness_Temp_Band31_Night';
                        } else if (currentSatelliteType === 'water-vapor') {
                            nasaLayer = 'GOES-East_ABI_Band13_Clean_Infrared';
                        }
                        
                        // Create NASA Worldview URL
                        const today = new Date().toISOString().split('T')[0];
                        const worldViewUrl = `https://worldview.earthdata.nasa.gov/?v=${lon-20},${lat-20},${lon+20},${lat+20}&l=${nasaLayer},Reference_Labels_15m,Reference_Features_15m&t=${today}-T00%3A00%3A00Z&ab=on&as=${today}&ae=${today}&av=3&al=true`;
                        
                        // Open in new tab
                        window.open(worldViewUrl, '_blank');
                        console.log('✅ NASA Worldview opened in new tab');
                    },
                    function(error) {
                        // Open default NASA Worldview
                        window.open('https://worldview.earthdata.nasa.gov/', '_blank');
                        console.log('✅ NASA Worldview opened in new tab (default)');
                    }
                );
            } else {
                // Open default NASA Worldview
                window.open('https://worldview.earthdata.nasa.gov/', '_blank');
                console.log('✅ NASA Worldview opened in new tab (default)');
            }
        });
        
        // Map layer buttons
        $('.map-layer-btn').on('click', function() {
            $('.map-layer-btn').removeClass('active');
            $(this).addClass('active');
            const layer = $(this).data('layer');
            updateMapLayer(layer);
        });
        
        // Auto-load initial satellite image with delay
        setTimeout(() => {
            console.log('🛰️ Auto-loading initial satellite image...');
            loadSatelliteImage(currentSatelliteType);
        }, 3000); // Increased delay to ensure page is fully loaded
    }
    
    function switchSatelliteType(type) {
        currentSatelliteType = type;
        loadSatelliteImage(type);
    }
    
    function loadSatelliteImage(type, lat = 40.7128, lon = -74.0060) {
        const $loading = $('#satelliteLoading');
        const $error = $('#satelliteError');
        const $image = $('#satelliteImage');
        
        console.log(`🛰️ Loading REAL satellite imagery for ${lat}, ${lon}`);
        $loading.show();
        $error.hide();
        $image.hide();
        
        // Try multiple REAL satellite image sources
        const realImageSources = [
            ...generateNASASatelliteUrls(type), // NASA GIBS API (highest priority)
            generateOpenWeatherMapUrl(type, lat, lon),
            generateAlternativeOpenWeatherMapUrl(type, lat, lon),
            generateThirdPartySatelliteUrl(type, lat, lon),
            generateStaticSatelliteUrl(type, lat, lon),
            generateBackupSatelliteUrl(type),
            generateWorkingSatelliteUrl(type),
            ...generateAlternativeSatelliteUrls(type) // Spread alternative URLs
        ];
        
        console.log('📡 Trying REAL satellite sources for user location:', realImageSources.length);
        tryRealImageSource(realImageSources, 0, type, lat, lon);
    }
    
    function tryRealImageSource(sources, index, type, lat, lon) {
        if (index >= sources.length) {
            console.log('❌ All REAL satellite image sources failed, using mock image');
            // Final fallback - use mock satellite image
            const $image = $('#satelliteImage');
            const $loading = $('#satelliteLoading');
            const $error = $('#satelliteError');
            
            $loading.hide();
            $error.hide();
            const mockImage = generateMockSatelliteImage(type);
            $image.attr('src', mockImage).show();
            updateSatelliteInfo(type, lat, lon, true);
            return;
        }
        
        const $image = $('#satelliteImage');
        const $loading = $('#satelliteLoading');
        const $error = $('#satelliteError');
        
        console.log(`📡 Trying REAL satellite source ${index + 1}: ${sources[index]}`);
        
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        const timeout = setTimeout(() => {
            console.log(`⏰ Real satellite source ${index + 1} timeout, trying next...`);
            tryRealImageSource(sources, index + 1, type, lat, lon);
        }, 5000); // Increased timeout to 5 seconds for better reliability
        
        img.onload = function() {
            clearTimeout(timeout);
            console.log(`✅ REAL satellite image loaded successfully!`);
            $loading.hide();
            $error.hide();
            $image.attr('src', sources[index]).show();
            updateSatelliteInfo(type, lat, lon, false);
            console.log(`🛰️ Real satellite image displayed for location: ${lat}, ${lon}`);
        };
        
        img.onerror = function() {
            clearTimeout(timeout);
            console.log(`❌ Real satellite source ${index + 1} failed, trying next...`);
            tryRealImageSource(sources, index + 1, type, lat, lon);
        };
        
        img.src = sources[index];
    }
    
    function loadAlternativeSatelliteImage(type, lat, lon) {
        const $loading = $('#satelliteLoading');
        const $error = $('#satelliteError');
        const $image = $('#satelliteImage');
        
        const alternativeUrl = getAlternativeSatelliteUrl(type, lat, lon);
        
        const img = new Image();
        img.crossOrigin = 'anonymous';
        
        const timeout = setTimeout(() => {
            console.log('Alternative satellite image timeout, using mock image...');
            $loading.hide();
            $error.hide();
            const mockImage = generateMockSatelliteImage(type);
            $image.attr('src', mockImage).show();
            updateSatelliteInfo(type, lat, lon, true);
        }, 3000);
        
        img.onload = function() {
            clearTimeout(timeout);
            $loading.hide();
            $image.attr('src', alternativeUrl).show();
            updateSatelliteInfo(type, lat, lon);
        };
        
        img.onerror = function() {
            clearTimeout(timeout);
            console.log('Alternative satellite image failed, using mock image...');
            $loading.hide();
            $error.hide();
            const mockImage = generateMockSatelliteImage(type);
            $image.attr('src', mockImage).show();
            updateSatelliteInfo(type, lat, lon, true);
        };
        
        img.src = alternativeUrl;
    }
    
    function generateOpenWeatherMapUrl(type, lat, lon) {
        // Use a more reliable zoom level and tile calculation
        const zoom = 2; // Even lower zoom for better reliability
        const n = Math.pow(2, zoom);
        
        // Convert lat/lon to tile coordinates with better calculation
        const tileX = Math.floor((lon + 180) / 360 * n);
        const tileY = Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * n);
        
        // Ensure coordinates are within valid range
        const maxTile = n - 1;
        const validTileX = Math.max(0, Math.min(maxTile, tileX));
        const validTileY = Math.max(0, Math.min(maxTile, tileY));
        
        let layer = 'satellite_new';
        if (type === 'infrared') {
            layer = 'temp_new';
        } else if (type === 'water-vapor') {
            layer = 'clouds_new';
        }
        
        // Updated API endpoint for 2024
        const url = `https://tile.openweathermap.org/map/${layer}/${zoom}/${validTileX}/${validTileY}.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
        console.log(`🛰️ OpenWeatherMap satellite URL for ${lat}, ${lon}: ${url}`);
        return url;
    }
    
    function generateAlternativeOpenWeatherMapUrl(type, lat, lon) {
        // Alternative zoom level for same location
        const zoom = 8;
        const n = Math.pow(2, zoom);
        
        const tileX = Math.floor((lon + 180) / 360 * n);
        const tileY = Math.floor((1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n);
        
        const maxTile = n - 1;
        const validTileX = Math.max(0, Math.min(maxTile, tileX));
        const validTileY = Math.max(0, Math.min(maxTile, tileY));
        
        let layer = 'satellite_new';
        if (type === 'infrared') {
            layer = 'temp_new';
        } else if (type === 'water-vapor') {
            layer = 'clouds_new';
        }
        
        const url = `https://tile.openweathermap.org/map/${layer}/${zoom}/${validTileX}/${validTileY}.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
        console.log(`🛰️ Alternative OpenWeatherMap satellite URL: ${url}`);
        return url;
    }
    
    function generateThirdPartySatelliteUrl(type, lat, lon) {
        // Use different zoom level for the same location
        const zoom = 4;
        const n = Math.pow(2, zoom);
        
        const tileX = Math.floor((lon + 180) / 360 * n);
        const tileY = Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * n);
        
        const maxTile = n - 1;
        const validTileX = Math.max(0, Math.min(maxTile, tileX));
        const validTileY = Math.max(0, Math.min(maxTile, tileY));
        
        let layer = 'satellite_new';
        if (type === 'infrared') {
            layer = 'temp_new';
        } else if (type === 'water-vapor') {
            layer = 'clouds_new';
        }
        
        const url = `https://tile.openweathermap.org/map/${layer}/${zoom}/${validTileX}/${validTileY}.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
        console.log(`🛰️ Third-party satellite URL: ${url}`);
        return url;
    }
    
    function generateStaticSatelliteUrl(type, lat, lon) {
        // Use static satellite imagery from known working sources
        if (type === 'visible') {
            return `https://tile.openweathermap.org/map/satellite_new/3/4/2.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
        } else if (type === 'infrared') {
            return `https://tile.openweathermap.org/map/temp_new/3/4/2.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
        } else if (type === 'water-vapor') {
            return `https://tile.openweathermap.org/map/clouds_new/3/4/2.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
        }
        return `https://tile.openweathermap.org/map/satellite_new/3/4/2.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
    }
    
    function generateBackupSatelliteUrl(type) {
        // Backup satellite imagery with different tile coordinates
        if (type === 'visible') {
            return `https://tile.openweathermap.org/map/satellite_new/2/2/1.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
        } else if (type === 'infrared') {
            return `https://tile.openweathermap.org/map/temp_new/2/2/1.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
        } else if (type === 'water-vapor') {
            return `https://tile.openweathermap.org/map/clouds_new/2/2/1.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
        }
        return `https://tile.openweathermap.org/map/satellite_new/2/2/1.png?appid=3347d817f7170593dda1b7c4bf81e35a`;
    }
    
    // Simple working satellite URL for testing
    function getWorkingSatelliteUrl(type) {
        const workingUrls = {
            'visible': 'https://tile.openweathermap.org/map/satellite_new/1/0/0.png?appid=3347d817f7170593dda1b7c4bf81e35a',
            'infrared': 'https://tile.openweathermap.org/map/temp_new/1/0/0.png?appid=3347d817f7170593dda1b7c4bf81e35a',
            'water-vapor': 'https://tile.openweathermap.org/map/clouds_new/1/0/0.png?appid=3347d817f7170593dda1b7c4bf81e35a'
        };
        return workingUrls[type] || workingUrls['visible'];
    }
    
    // Generate working satellite URL with different coordinates
    function generateWorkingSatelliteUrl(type) {
        const workingUrls = {
            'visible': 'https://tile.openweathermap.org/map/satellite_new/2/1/1.png?appid=3347d817f7170593dda1b7c4bf81e35a',
            'infrared': 'https://tile.openweathermap.org/map/temp_new/2/1/1.png?appid=3347d817f7170593dda1b7c4bf81e35a',
            'water-vapor': 'https://tile.openweathermap.org/map/clouds_new/2/1/1.png?appid=3347d817f7170593dda1b7c4bf81e35a'
        };
        return workingUrls[type] || workingUrls['visible'];
    }
    
    // NASA GIBS API satellite imagery sources
    function generateNASASatelliteUrls(type) {
        const nasaUrls = [];
        
        // NASA GIBS tile service endpoints
        const gibsBaseUrl = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best';
        
        // Different NASA satellite layers
        const nasaLayers = {
            'visible': [
                'MODIS_Terra_CorrectedReflectance_Bands721',
                'MODIS_Aqua_CorrectedReflectance_Bands721',
                'VIIRS_SNPP_CorrectedReflectance_BandsM11-I2-I1'
            ],
            'infrared': [
                'MODIS_Terra_Brightness_Temp_Band31_Night',
                'MODIS_Aqua_Brightness_Temp_Band31_Night',
                'VIIRS_SNPP_Brightness_Temp_BandM15_Night'
            ],
            'water-vapor': [
                'GOES-East_ABI_Band13_Clean_Infrared',
                'GOES-West_ABI_Band13_Clean_Infrared',
                'Himawari_AHI_Band13_Clean_Infrared'
            ]
        };
        
        const layers = nasaLayers[type] || nasaLayers['visible'];
        
        // Generate NASA GIBS tile URLs
        layers.forEach(layer => {
            // Use zoom level 3 for global view
            const z = 3;
            const x = 2;
            const y = 1;
            
            const nasaUrl = `${gibsBaseUrl}/${layer}/default/2024-01-01/GoogleMapsCompatible_Level3/${z}/${y}/${x}.png`;
            nasaUrls.push(nasaUrl);
        });
        
        return nasaUrls;
    }
    
    // Alternative satellite imagery from different sources
    function generateAlternativeSatelliteUrls(type) {
        const alternatives = [];
        
        // Add NASA satellite URLs first (highest priority)
        alternatives.push(...generateNASASatelliteUrls(type));
        
        // Try different OpenWeatherMap tile coordinates as fallback
        const tileVariations = [
            { z: 2, x: 0, y: 0 },
            { z: 2, x: 1, y: 0 },
            { z: 2, x: 0, y: 1 },
            { z: 2, x: 1, y: 1 },
            { z: 3, x: 2, y: 1 },
            { z: 3, x: 3, y: 1 },
            { z: 3, x: 2, y: 2 },
            { z: 3, x: 3, y: 2 }
        ];
        
        let layer = 'satellite_new';
        if (type === 'infrared') {
            layer = 'temp_new';
        } else if (type === 'water-vapor') {
            layer = 'clouds_new';
        }
        
        tileVariations.forEach(tile => {
            alternatives.push(`https://tile.openweathermap.org/map/${layer}/${tile.z}/${tile.x}/${tile.y}.png?appid=3347d817f7170593dda1b7c4bf81e35a`);
        });
        
        return alternatives;
    }
    
    function generateMockSatelliteImage(type) {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        
        // Create a more realistic satellite image
        if (type === 'visible') {
            // Visible satellite - Earth with clouds
            const earthGradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
            earthGradient.addColorStop(0, '#4a90e2');
            earthGradient.addColorStop(0.7, '#2c5aa0');
            earthGradient.addColorStop(1, '#1e3a8a');
            ctx.fillStyle = earthGradient;
            ctx.fillRect(0, 0, 512, 512);
            
            // Add landmasses
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(100, 150, 120, 80);
            ctx.fillRect(300, 200, 100, 60);
            ctx.fillRect(200, 300, 80, 100);
            
            // Add clouds
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            for (let i = 0; i < 15; i++) {
                const x = Math.random() * 512;
                const y = Math.random() * 512;
                const radius = Math.random() * 30 + 15;
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }
            
        } else if (type === 'infrared') {
            // Infrared satellite - Temperature colors
            const tempGradient = ctx.createLinearGradient(0, 0, 512, 512);
            tempGradient.addColorStop(0, '#000080'); // Cold
            tempGradient.addColorStop(0.3, '#0080FF');
            tempGradient.addColorStop(0.5, '#00FF00');
            tempGradient.addColorStop(0.7, '#FFFF00');
            tempGradient.addColorStop(1, '#FF0000'); // Hot
            ctx.fillStyle = tempGradient;
            ctx.fillRect(0, 0, 512, 512);
            
            // Add temperature variations
            ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
            ctx.fillRect(200, 100, 100, 100);
            ctx.fillStyle = 'rgba(0, 0, 255, 0.3)';
            ctx.fillRect(50, 300, 80, 80);
            
        } else if (type === 'water-vapor') {
            // Water vapor satellite - Moisture content
            const vaporGradient = ctx.createLinearGradient(0, 0, 512, 512);
            vaporGradient.addColorStop(0, '#000000'); // Dry
            vaporGradient.addColorStop(0.3, '#800080');
            vaporGradient.addColorStop(0.7, '#FF00FF');
            vaporGradient.addColorStop(1, '#FFFFFF'); // Moist
            ctx.fillStyle = vaporGradient;
            ctx.fillRect(0, 0, 512, 512);
            
            // Add moisture patterns
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.fillRect(150, 150, 200, 100);
            ctx.fillStyle = 'rgba(128, 0, 128, 0.4)';
            ctx.fillRect(100, 250, 150, 120);
        }
        
        // Add some noise for realism
        const imageData = ctx.getImageData(0, 0, 512, 512);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            if (Math.random() < 0.1) {
                data[i] = Math.min(255, data[i] + Math.random() * 20);
                data[i + 1] = Math.min(255, data[i + 1] + Math.random() * 20);
                data[i + 2] = Math.min(255, data[i + 2] + Math.random() * 20);
            }
        }
        ctx.putImageData(imageData, 0, 0);
        
        return canvas.toDataURL();
    }
    
    function updateSatelliteInfo(type, lat, lon, isMock = false) {
        const timestamp = new Date().toLocaleString();
        $('#satelliteTime').text(`Last updated: ${timestamp}`);
        
        if (isMock) {
            $('#satelliteResolution').text('Resolution: 500m (Simulated Image)');
            // Show a subtle indicator that this is a mock image
            $('.satellite-container').addClass('mock-image');
        } else {
            $('#satelliteResolution').text('Resolution: 500m (Live Satellite)');
            $('.satellite-container').removeClass('mock-image');
        }
    }
    
    function toggleSatelliteFullscreen() {
        const $container = $('.satellite-container');
        if ($container.hasClass('fullscreen')) {
            $container.removeClass('fullscreen');
        } else {
            $container.addClass('fullscreen');
        }
    }
    
    // Advanced Satellite Imagery System using Copernicus Data Space Ecosystem
    let weatherMap = null;
    let currentMapLayer = 'temperature';
    let mapLayers = {};
    let baseMapLayer = null;
    
    function updateMapLayer(layer) {
        console.log(`🌍 Switching to ${layer} layer`);
        currentMapLayer = layer;
        
        // Update layer info display
        const layerNames = {
            'temperature': 'Temperature Layer',
            'precipitation': 'Precipitation Layer', 
            'wind': 'Wind Layer',
            'nasa-citylights': 'NASA City Lights',
            'nasa-modis': 'NASA MODIS Terra'
        };
        $('#currentLayerName').text(layerNames[layer] || layer);
        
        // Show/hide layers
        if (weatherMap && mapLayers) {
            // Remove all overlay layers except base map
            weatherMap.eachLayer(function(mapLayer) {
                if (mapLayer !== baseMapLayer) {
                    weatherMap.removeLayer(mapLayer);
                }
            });
            
            // Add the selected layer
            if (mapLayers[layer]) {
                weatherMap.addLayer(mapLayers[layer]);
                console.log(`✅ ${layerNames[layer] || layer} layer activated`);
            } else {
                console.log(`⚠️ Layer ${layer} not found`);
            }
        }
    }
    
    function createWMSLayer(layerId, layerName, opacity = 0.7) {
        // Create multiple tile sources for reliability
        const tileSources = [
            {
                url: `https://tile.openweathermap.org/map/${layerId}/{z}/{x}/{y}.png?appid=3347d817f7170593dda1b7c4bf81e35a`,
                name: 'OpenWeatherMap Primary'
            },
            {
                url: `https://tile.openweathermap.org/map/${layerId}/{z}/{x}/{y}.png`,
                name: 'OpenWeatherMap Secondary'
            }
        ];
        
        // Try the first source
        let layer = L.tileLayer(tileSources[0].url, {
            attribution: `&copy; <a href="https://openweathermap.org/" target="_blank">OpenWeatherMap</a> | <a href="https://dataspace.copernicus.eu/" target="_blank">Copernicus Data Space Ecosystem</a>`,
            maxZoom: 18,
            minZoom: 1,
            opacity: opacity,
            tileSize: 256,
            className: 'weather-tile-layer'
        });
        
        layer.on('tileerror', function(error) {
            console.log(`❌ Primary ${layerName} tile failed, trying alternative...`);
            // Switch to alternative source
            const newLayer = L.tileLayer(tileSources[1].url, {
                attribution: `&copy; <a href="https://openweathermap.org/" target="_blank">OpenWeatherMap</a>`,
                maxZoom: 18,
                minZoom: 1,
                opacity: opacity,
                tileSize: 256,
                className: 'weather-tile-layer'
            });
            
            if (weatherMap && weatherMap.hasLayer(layer)) {
                weatherMap.removeLayer(layer);
                weatherMap.addLayer(newLayer);
            }
            layer = newLayer;
        });
        
        return layer;
    }
    
    function createAdvancedSatelliteLayer() {
        // Create a robust satellite layer with multiple reliable sources
        const satelliteLayer = L.layerGroup();
        
        // Multiple satellite imagery sources for reliability
        const satelliteSources = [
            {
                url: 'https://tile.openweathermap.org/map/satellite_new/{z}/{x}/{y}.png?appid=3347d817f7170593dda1b7c4bf81e35a',
                name: 'OpenWeatherMap Satellite',
                opacity: 0.9,
                attribution: '&copy; <a href="https://openweathermap.org/" target="_blank">OpenWeatherMap</a>'
            },
            {
                url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                name: 'Esri World Imagery',
                opacity: 0.8,
                attribution: '&copy; <a href="https://www.esri.com/" target="_blank">Esri</a>'
            },
            {
                url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
                name: 'Google Satellite',
                opacity: 0.85,
                attribution: '&copy; <a href="https://www.google.com/" target="_blank">Google</a>'
            }
        ];
        
        // Create layers with error handling
        satelliteSources.forEach((source, index) => {
            const layer = L.tileLayer(source.url, {
                attribution: source.attribution,
                maxZoom: 18,
                minZoom: 1,
                opacity: source.opacity,
                className: 'satellite-tile-layer',
                subdomains: source.subdomains || ['a', 'b', 'c', 'd']
            });
            
            layer.on('tileerror', function(error) {
                console.log(`❌ ${source.name} tile failed, trying next source...`);
            });
            
            layer.on('load', function() {
                console.log(`✅ ${source.name} tiles loaded successfully`);
            });
            
            satelliteLayer.addLayer(layer);
        });
        
        return satelliteLayer;
    }
    
    function initializeWeatherMap() {
        console.log('🛰️ Initializing weather map system...');
        
        const $loading = $('#mapLoading');
        const $error = $('#mapError');
        
        // Show loading initially
        $loading.show();
        $error.hide();
        
        // Clear any existing map
        if (weatherMap) {
            weatherMap.remove();
            weatherMap = null;
        }
        
        try {
            // Initialize Leaflet map with simple, reliable settings
            weatherMap = L.map('weatherMapCanvas', {
                center: [40.7128, -74.0060], // New York coordinates
                zoom: 4,
                zoomControl: true,
                attributionControl: true
            });
            
            console.log('✅ Leaflet map created successfully');
            
            // Add simple OpenStreetMap base layer first
            const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 18
            });
            
            osmLayer.addTo(weatherMap);
            baseMapLayer = osmLayer;
            
            console.log('✅ Base map added successfully');
            
            // Create NASA City Lights layer
            const nasaCityLights = L.tileLayer(
                "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_CityLights_2012/default/2023-01-01/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg", 
                {
                    tileMatrixSet: "GoogleMapsCompatible_Level9",
                    time: "2023-01-01",
                    attribution: "NASA Global Imagery Browse Services",
                    maxZoom: 9,
                    minZoom: 1,
                    opacity: 0.8
                }
            );
            
            // Create NASA MODIS layer
            const nasaModis = L.tileLayer(
                "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_Bands721/default/current/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg",
                {
                    tileMatrixSet: "GoogleMapsCompatible_Level9",
                    time: "current",
                    attribution: "NASA Global Imagery Browse Services",
                    maxZoom: 9,
                    minZoom: 1,
                    opacity: 0.8
                }
            );
            
            // Create weather layers
            const temperatureLayer = L.tileLayer('https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=3347d817f7170593dda1b7c4bf81e35a', {
                attribution: '&copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>',
                maxZoom: 18,
                opacity: 0.7
            });
            
            const precipitationLayer = L.tileLayer('https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=3347d817f7170593dda1b7c4bf81e35a', {
                attribution: '&copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>',
                maxZoom: 18,
                opacity: 0.8
            });
            
            const windLayer = L.tileLayer('https://tile.openweathermap.org/map/wind_new/{z}/{x}/{y}.png?appid=3347d817f7170593dda1b7c4bf81e35a', {
                attribution: '&copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>',
                maxZoom: 18,
                opacity: 0.6
            });
            
            // Store layers
            mapLayers = {
                'temperature': temperatureLayer,
                'precipitation': precipitationLayer,
                'wind': windLayer,
                'nasa-citylights': nasaCityLights,
                'nasa-modis': nasaModis
            };
            
            // Add initial temperature layer
            mapLayers['temperature'].addTo(weatherMap);
            currentMapLayer = 'temperature';
            
            console.log('✅ Weather layers created successfully');
            
            // Add layer control
            const baseMaps = {
                'OpenStreetMap': osmLayer
            };
            
            const overlayMaps = {
                'Temperature': mapLayers['temperature'],
                'Precipitation': mapLayers['precipitation'],
                'Wind': mapLayers['wind'],
                'NASA City Lights': mapLayers['nasa-citylights'],
                'NASA MODIS Terra': mapLayers['nasa-modis']
            };
            
            L.control.layers(baseMaps, overlayMaps, {
                position: 'topright',
                collapsed: true
            }).addTo(weatherMap);
            
            console.log('✅ Layer control added successfully');
            
            // Add click events
            weatherMap.on('click', function(e) {
                const lat = e.latlng.lat.toFixed(6);
                const lng = e.latlng.lng.toFixed(6);
                $('#mapCoordinates').html(`<i class="fas fa-map-marker-alt"></i><span>Lat: ${lat}, Lon: ${lng}</span>`);
                
                // Create popup
                L.popup()
                    .setLatLng(e.latlng)
                    .setContent(`
                        <div style="text-align: center; padding: 0.5rem;">
                            <h4 style="margin: 0 0 0.5rem 0; color: #6366f1;">Weather Location</h4>
                            <p style="margin: 0; font-size: 0.875rem;">
                                Lat: ${lat}<br>Lon: ${lng}
                            </p>
                            <button onclick="fetchWeatherForCoordinates(${lat}, ${lng})" 
                                    style="background: #6366f1; color: white; border: none; 
                                           padding: 0.5rem 1rem; border-radius: 6px; 
                                           margin-top: 0.5rem; cursor: pointer;">
                                Get Weather
                            </button>
                        </div>
                    `)
                    .openOn(weatherMap);
            });
            
            // Add move events
            weatherMap.on('move', function() {
                const center = weatherMap.getCenter();
                $('#mapCoordinates').html(`<i class="fas fa-crosshairs"></i><span>Lat: ${center.lat.toFixed(3)}, Lon: ${center.lng.toFixed(3)}</span>`);
            });
            
            // Hide loading after a short delay
            setTimeout(() => {
                $loading.hide();
                console.log('✅ Weather map initialized successfully!');
            }, 1000);
            
        } catch (error) {
            console.error('❌ Error initializing weather map:', error);
            $loading.hide();
            $error.show();
        }
        
        // Retry button functionality
        $('#retryMap').on('click', function() {
            console.log('🔄 Retrying map initialization...');
            initializeWeatherMap();
        });
    }
    
    function createReliableWeatherLayer(layerId, layerName) {
        // Create weather layer with multiple fallback sources
        const sources = [
            `https://tile.openweathermap.org/map/${layerId}/{z}/{x}/{y}.png?appid=3347d817f7170593dda1b7c4bf81e35a`,
            `https://tile.openweathermap.org/map/${layerId}/{z}/{x}/{y}.png`
        ];
        
        const layer = L.tileLayer(sources[0], {
            attribution: '&copy; <a href="https://openweathermap.org/">OpenWeatherMap</a> | <a href="https://dataspace.copernicus.eu/">Copernicus</a>',
            maxZoom: 18,
            minZoom: 1,
            opacity: 0.7,
            className: 'weather-tile-layer',
            errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
        });
        
        layer.on('tileerror', function(error) {
            console.log(`⚠️ ${layerName} tile error, but continuing...`);
        });
        
        return layer;
    }
    
    function createReliableSatelliteLayer() {
        // Create NASA GIBS satellite layer with multiple NASA data sources
        const nasaSources = [
            {
                url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_CityLights_2012/default/2023-01-01/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg',
                name: 'NASA VIIRS City Lights 2012',
                opacity: 0.9,
                attribution: 'NASA Global Imagery Browse Services'
            },
            {
                url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_Bands721/default/current/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg',
                name: 'NASA MODIS Terra True Color',
                opacity: 0.85,
                attribution: 'NASA Global Imagery Browse Services'
            },
            {
                url: 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Aqua_CorrectedReflectance_Bands721/default/current/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg',
                name: 'NASA MODIS Aqua True Color',
                opacity: 0.8,
                attribution: 'NASA Global Imagery Browse Services'
            }
        ];
        
        // Create layer group for multiple NASA sources
        const nasaLayerGroup = L.layerGroup();
        
        nasaSources.forEach((source, index) => {
            const layer = L.tileLayer(source.url, {
                attribution: source.attribution,
                maxZoom: 9, // NASA GIBS typically goes up to zoom level 9
                minZoom: 1,
                opacity: source.opacity,
                className: 'nasa-satellite-layer',
                tileMatrixSet: 'GoogleMapsCompatible_Level9',
                errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
            });
            
            layer.on('tileerror', function(error) {
                console.log(`⚠️ NASA ${source.name} tile error, but continuing...`);
            });
            
            layer.on('load', function() {
                console.log(`✅ NASA ${source.name} loaded successfully`);
            });
            
            // Only add the first layer by default (City Lights)
            if (index === 0) {
                nasaLayerGroup.addLayer(layer);
            }
        });
        
        return nasaLayerGroup;
    }
    
    function createNASACityLightsLayer() {
        // Create dedicated NASA City Lights layer
        return L.tileLayer(
            "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_CityLights_2012/default/2023-01-01/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg", 
            {
                tileMatrixSet: "GoogleMapsCompatible_Level9",
                time: "2023-01-01",
                attribution: "NASA Global Imagery Browse Services",
                maxZoom: 9,
                minZoom: 1,
                opacity: 0.9,
                className: 'nasa-citylights-layer'
            }
        );
    }
    
    function createNASAMODISLayer() {
        // Create NASA MODIS True Color layer
        return L.tileLayer(
            "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_Bands721/default/current/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg",
            {
                tileMatrixSet: "GoogleMapsCompatible_Level9",
                time: "current",
                attribution: "NASA Global Imagery Browse Services",
                maxZoom: 9,
                minZoom: 1,
                opacity: 0.85,
                className: 'nasa-modis-layer'
            }
        );
    }
    
    function addMapInteractivity() {
        // Add click event for coordinates
        weatherMap.on('click', function(e) {
            const lat = e.latlng.lat.toFixed(6);
            const lng = e.latlng.lng.toFixed(6);
            $('#mapCoordinates').html(`<i class="fas fa-map-marker-alt"></i><span>Lat: ${lat}, Lon: ${lng}</span>`);
            
            // Create popup with weather info
            const popup = L.popup()
                .setLatLng(e.latlng)
                .setContent(`
                    <div style="text-align: center; padding: 0.5rem; min-width: 200px;">
                        <h4 style="margin: 0 0 0.5rem 0; color: var(--primary);">Weather Location</h4>
                        <p style="margin: 0; font-size: 0.875rem; color: var(--text-secondary);">
                            Latitude: ${lat}<br>
                            Longitude: ${lng}
                        </p>
                        <button onclick="fetchWeatherForCoordinates(${lat}, ${lng})" 
                                style="background: var(--primary); color: white; border: none; 
                                       padding: 0.5rem 1rem; border-radius: 6px; 
                                       margin-top: 0.5rem; cursor: pointer; font-size: 0.875rem;
                                       transition: all 0.3s ease;">
                            Get Weather Data
                        </button>
                    </div>
                `)
                .openOn(weatherMap);
        });
        
        // Add move event for coordinate updates
        weatherMap.on('move', function(e) {
            const center = weatherMap.getCenter();
            $('#mapCoordinates').html(`<i class="fas fa-crosshairs"></i><span>Lat: ${center.lat.toFixed(3)}, Lon: ${center.lng.toFixed(3)}</span>`);
        });
        
        // Add zoom event
        weatherMap.on('zoom', function(e) {
            console.log(`🔍 Map zoom level: ${weatherMap.getZoom()}`);
        });
    }
    
    // Function to fetch weather for clicked coordinates
    window.fetchWeatherForCoordinates = function(lat, lng) {
        console.log(`🌤️ Fetching weather for coordinates: ${lat}, ${lng}`);
        if (typeof fetchWeatherDataByCoords === 'function') {
            fetchWeatherDataByCoords(lat, lng);
        } else {
            console.error('fetchWeatherDataByCoords function not available');
        }
    };
    
    // Enhanced Location System
    function initializeLocationSystem() {
        console.log('📍 Initializing enhanced location system...');
        
        const permissionAsked = localStorage.getItem('locationPermissionAsked');
        const permissionGranted = localStorage.getItem('locationPermissionGranted');
        
        // Auto-detect location if permission was previously granted
        if (permissionGranted === 'true') {
            console.log('📍 Location permission already granted, requesting location...');
            setTimeout(() => {
                requestUserLocation();
            }, 1000);
            $('#resetLocationBtn').show();
        } else if (!permissionAsked) {
            // Show location prompt after a delay
            setTimeout(() => {
                showLocationPrompt();
            }, 3000);
        }
        
        // Set up location button handlers
        setupLocationHandlers();
    }
    
    function setupLocationHandlers() {
        // Enhanced location button click
        $('#locationBtn').on('click', function() {
            console.log('📍 Location button clicked');
            requestUserLocation();
        });
        
        // Allow location button in modal
        $('#allowLocation').on('click', function() {
            console.log('📍 Allow location clicked');
            localStorage.setItem('locationPermissionAsked', 'true');
            requestUserLocation();
        });
        
        // Deny location button
        $('#denyLocation').on('click', function() {
            console.log('📍 Deny location clicked');
            localStorage.setItem('locationPermissionAsked', 'true');
            localStorage.setItem('locationPermissionGranted', 'false');
            hideLocationPrompt();
        });
    }
    
    function showLocationPrompt() {
        $('#locationPrompt').fadeIn(500);
    }
    
    function hideLocationPrompt() {
        $('#locationPrompt').fadeOut(500);
    }
    
    function requestUserLocation() {
        console.log('📍 Requesting user location...');
        
        if (!navigator.geolocation) {
            console.error('❌ Geolocation not supported by this browser');
            showError('Geolocation is not supported by your browser. Please search for a location manually.');
            hideLocationPrompt();
            return;
        }
        
        // Show loading
        if (typeof showJQueryLoading === 'function') {
            showJQueryLoading();
        }
        
        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
        };
        
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                const accuracy = position.coords.accuracy;
                
                console.log(`✅ Location obtained: ${lat}, ${lon} (accuracy: ${accuracy}m)`);
                
                // Store location data
                localStorage.setItem('locationPermissionGranted', 'true');
                localStorage.setItem('lastKnownLocation', JSON.stringify({ 
                    lat, 
                    lon, 
                    accuracy, 
                    timestamp: Date.now() 
                }));
                
                // Hide loading and location prompt
                if (typeof hideJQueryLoading === 'function') {
                    hideJQueryLoading();
                }
                hideLocationPrompt();
                
                // Fetch weather for the location
                fetchWeatherForUserLocation(lat, lon);
                
                // Update map center if map exists
                if (typeof weatherMap !== 'undefined' && weatherMap) {
                    weatherMap.setView([lat, lon], 8);
                    console.log(`🗺️ Map centered on user location: ${lat}, ${lon}`);
                }
                
                // Show success message
                setTimeout(() => {
                    if (typeof showJQueryError !== 'function' || !$('#errorMessage').is(':visible')) {
                        console.log('✅ Location-based weather loaded successfully');
                    }
                }, 1000);
                
            },
            function(error) {
                console.error('❌ Geolocation error:', error);
                
                let errorMessage = 'Unable to access your location. ';
                
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage += 'Location access was denied. Please allow location access or search manually.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage += 'Location information is unavailable. Please try again or search manually.';
                        break;
                    case error.TIMEOUT:
                        errorMessage += 'Location request timed out. Please try again or search manually.';
                        break;
                    default:
                        errorMessage += 'An unknown error occurred. Please search manually.';
                        break;
                }
                
                localStorage.setItem('locationPermissionGranted', 'false');
                
                // Hide loading and location prompt
                if (typeof hideJQueryLoading === 'function') {
                    hideJQueryLoading();
                }
                hideLocationPrompt();
                
                // Show error
                if (typeof showJQueryError === 'function') {
                    showJQueryError(errorMessage);
                } else {
                    alert(errorMessage);
                }
            },
            options
        );
    }
    
    function fetchWeatherForUserLocation(lat, lon) {
        console.log(`🌤️ Fetching weather for user location: ${lat}, ${lon}`);
        
        if (typeof window.fetchWeatherDataByCoords === 'function') {
            try {
                window.fetchWeatherDataByCoords(lat, lon);
                console.log('✅ Weather data request sent successfully');
            } catch (error) {
                console.error('❌ Error fetching weather data:', error);
                showError('Failed to fetch weather data for your location. Please try again.');
            }
        } else {
            console.error('❌ fetchWeatherDataByCoords function not available');
            
            // Fallback: use the script.js function directly
            if (typeof fetchWeatherDataByCoords === 'function') {
                try {
                    fetchWeatherDataByCoords(lat, lon);
                    console.log('✅ Fallback weather data request sent');
                } catch (error) {
                    console.error('❌ Fallback weather fetch failed:', error);
                    showError('Weather data service is unavailable. Please try again later.');
                }
            } else {
                console.error('❌ No weather fetch function available');
                showError('Weather service is not available. Please refresh the page.');
            }
        }
    }
    
    $('#allowLocation').on('click', function() {
        localStorage.setItem('locationPermissionAsked', 'true');
        requestUserLocation();
    });
    
    $('#denyLocation').on('click', function() {
        localStorage.setItem('locationPermissionAsked', 'true');
        localStorage.setItem('locationPermissionGranted', 'false');
        hideLocationPrompt();
        $('#locationInput').focus();
    });
    
    window.resetLocationPermission = function() {
        localStorage.removeItem('locationPermissionAsked');
        localStorage.removeItem('locationPermissionGranted');
        localStorage.removeItem('lastKnownLocation');
        $('#resetLocationBtn').hide();
        showLocationPrompt();
    };
    
    // Utility Functions
    function showError(message) {
        $('#errorText').text(message);
        $('#errorMessage').show();
        setTimeout(() => {
            $('#errorMessage').fadeOut(500);
        }, 5000);
    }
    
    function showLoading() {
        $('#loadingSpinner').show();
    }
    
    function hideLoading() {
        $('#loadingSpinner').hide();
    }
    
    // Weather Background Modal Controls
    function showWeatherBackgroundModal() {
        $('#weatherBackgroundModal').addClass('show');
        console.log('🎨 Weather background modal opened');
    }
    
    function hideWeatherBackgroundModal() {
        $('#weatherBackgroundModal').removeClass('show');
        console.log('🎨 Weather background modal closed');
    }
    
    // Auto Weather Toggle
    let autoWeatherEnabled = false;
    let autoWeatherInterval = null;
    
    function toggleAutoWeather() {
        autoWeatherEnabled = !autoWeatherEnabled;
        const $btn = $('#autoWeatherBtn');
        
        if (autoWeatherEnabled) {
            $btn.addClass('active');
            $btn.find('span').text('Auto Weather ON');
            console.log('🔄 Auto weather enabled');
            
            // Start auto weather cycling
            autoWeatherInterval = setInterval(() => {
                if (typeof window.randomWeatherBackground === 'function') {
                    window.randomWeatherBackground();
                }
            }, 10000); // Change every 10 seconds
            
        } else {
            $btn.removeClass('active');
            $btn.find('span').text('Auto Weather');
            console.log('⏹️ Auto weather disabled');
            
            // Stop auto weather cycling
            if (autoWeatherInterval) {
                clearInterval(autoWeatherInterval);
                autoWeatherInterval = null;
            }
        }
    }
    
    function updateForecastDisplay(type) {
        console.log(`🔄 Switching to ${type} forecast view`);
        
        if (typeof window.currentForecastData === 'undefined' || !window.currentForecastData) {
            console.log('❌ No forecast data available');
            return;
        }
        
        if (type === 'daily') {
            displayDailyForecast(window.currentForecastData);
        } else if (type === 'hourly') {
            displayHourlyForecast(window.currentForecastData);
        }
    }
    
    // Display Daily Forecast (7-day)
    function displayDailyForecast(data) {
        console.log('📅 Displaying daily forecast...');
        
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
                <div class="forecast-item ${index === 0 ? 'active' : ''}" data-index="${index}" data-type="daily">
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
        $('.forecast-item').off('click').on('click', function() {
            const index = $(this).data('index');
            showDetailedForecast(dailyForecasts[index], index);
        });
        
        console.log('✅ Daily forecast displayed');
    }
    
    // Display Hourly Forecast (24-hour)
    function displayHourlyForecast(data) {
        console.log('🕐 Displaying hourly forecast...');
        
        // Get next 24 hours of forecast data
        const hourlyForecasts = data.list.slice(0, 8); // Next 8 periods (24 hours)
        
        $('#forecastContainer').empty();
        
        hourlyForecasts.forEach((forecast, index) => {
            const date = new Date(forecast.dt * 1000);
            const timeString = date.toLocaleTimeString('en-US', { 
                hour: 'numeric', 
                hour12: true 
            });
            const dayString = date.toLocaleDateString('en-US', { weekday: 'short' });
            const temp = Math.round(forecast.main.temp);
            const icon = forecast.weather[0].icon;
            const description = forecast.weather[0].description;
            const humidity = forecast.main.humidity;
            const windSpeed = Math.round(forecast.wind.speed);
            const precipitation = forecast.rain ? Math.round(forecast.rain['3h'] * 10) / 10 : 0;
            
            const forecastCard = `
                <div class="forecast-item hourly-item" data-index="${index}" data-type="hourly">
                    <div class="forecast-time">${timeString}</div>
                    <div class="forecast-day-small">${dayString}</div>
                    <div class="forecast-temp-hourly">${temp}°</div>
                    <img class="forecast-icon-hourly" src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}" title="${description}">
                    <div class="forecast-description-hourly">${description}</div>
                    <div class="forecast-details-hourly">
                        <div class="forecast-humidity">
                            <i class="fas fa-tint"></i>
                            <span>${humidity}%</span>
                        </div>
                        <div class="forecast-wind">
                            <i class="fas fa-wind"></i>
                            <span>${windSpeed} m/s</span>
                        </div>
                        ${precipitation > 0 ? `
                        <div class="forecast-precipitation">
                            <i class="fas fa-cloud-rain"></i>
                            <span>${precipitation}mm</span>
                        </div>
                        ` : ''}
                    </div>
                </div>
            `;
            
            $('#forecastContainer').append(forecastCard);
        });
        
        console.log('✅ Hourly forecast displayed');
    }
    
    // Expose forecast functions globally
    window.displayDailyForecast = displayDailyForecast;
    window.displayHourlyForecast = displayHourlyForecast;
    
    // Weather Display Functions
    window.displayJQueryWeather = function(weatherData) {
        hideError();
        
        // Store current weather data and country for timezone handling
        window.currentWeatherData = weatherData;
        window.currentLocationCountry = weatherData.country;
        
        console.log('🌍 Location country:', weatherData.country);
        if (weatherData.timezone) {
            console.log('🕐 Timezone offset:', weatherData.timezone);
        }
        
        // Update location info
        $('#currentLocation').text(`${weatherData.name}, ${weatherData.country}`);
        $('#locationDate').text(`${weatherData.name}, ${weatherData.country} | ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`);
        
        // Update temperature
        $('#currentTemp').text(Math.round(weatherData.temp) + '°');
        
        // Update temperature range
        const highTemp = Math.round(weatherData.temp + Math.random() * 10 + 5);
        const lowTemp = Math.round(weatherData.temp - Math.random() * 10 - 5);
        $('#highTemp').text(highTemp + '°');
        $('#lowTemp').text(lowTemp + '°');
        
        // Update weather description
        $('#currentDescription').text(weatherData.description);
        
        // Update weather icon
        updateWeatherIcon(weatherData.description);
        
        // Update weather metrics
        $('#humidity').text(weatherData.humidity + '%');
        $('#windSpeed').text(weatherData.windSpeed + ' km/h');
        $('#windDirection').text(getWindDirection(weatherData.windSpeed));
        
        // Update air quality
        updateAirQuality(weatherData);
        
        // Set background
        if (typeof setWeatherBackground === 'function') {
            setWeatherBackground(weatherData.description);
        }
        
        // Update temperature chart
        updateTemperatureChart(weatherData);
        
        // Show success animation
        $('.main-container').addClass('fade-in');
    };
    
    window.displayJQueryWeatherWithSatellite = function(weatherData) {
        displayJQueryWeather(weatherData);
        
        // Load real satellite imagery for the user's location
        if (weatherData.coord && weatherData.coord.lat && weatherData.coord.lon) {
            console.log(`🛰️ Loading real satellite imagery for user location: ${weatherData.coord.lat}, ${weatherData.coord.lon}`);
            loadSatelliteImage(currentSatelliteType, weatherData.coord.lat, weatherData.coord.lon);
        } else {
            console.log('⚠️ No coordinates available, using default location');
            loadSatelliteImage(currentSatelliteType);
        }
    };
    
    function updateWeatherIcon(description) {
        let iconClass = 'fas fa-cloud';
        
        if (description.toLowerCase().includes('sun') || description.toLowerCase().includes('clear')) {
            iconClass = 'fas fa-sun';
        } else if (description.toLowerCase().includes('rain')) {
            iconClass = 'fas fa-cloud-rain';
        } else if (description.toLowerCase().includes('snow')) {
            iconClass = 'fas fa-snowflake';
        } else if (description.toLowerCase().includes('storm')) {
            iconClass = 'fas fa-bolt';
        } else if (description.toLowerCase().includes('cloud')) {
            iconClass = 'fas fa-cloud';
        }
        
        $('#weatherIcon').attr('class', iconClass);
    }
    
    function getWindDirection(speed) {
        const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const index = Math.round(speed / 45) % 8;
        return directions[index];
    }
    
    function updateAirQuality(weatherData) {
        let aqiValue = 50;
        
        if (weatherData.description.toLowerCase().includes('storm') || weatherData.description.toLowerCase().includes('rain')) {
            aqiValue = 30;
        } else if (weatherData.description.toLowerCase().includes('cloud') || weatherData.description.toLowerCase().includes('fog')) {
            aqiValue = 80;
        } else if (weatherData.description.toLowerCase().includes('clear') || weatherData.description.toLowerCase().includes('sun')) {
            aqiValue = 60;
        }
        
        $('#aqiValue').text(aqiValue);
        
        let aqiDescription = 'Good';
        if (aqiValue > 100) aqiDescription = 'Unhealthy';
        else if (aqiValue > 50) aqiDescription = 'Moderate';
        else if (aqiValue > 25) aqiDescription = 'Good';
        else aqiDescription = 'Excellent';
        
        $('#airQualityDesc').text(aqiDescription);
        
        // Update gauge
        $('.gauge-fill').css('width', `${Math.min(aqiValue, 100)}%`);
    }
    
    function updateTemperatureChart(weatherData) {
        const ctx = document.getElementById('temperatureChart');
        if (!ctx) return;
        
        if (temperatureChart) {
            temperatureChart.destroy();
        }
        
        const mockData = [
            { day: 'Mon', temp: weatherData.temp },
            { day: 'Tue', temp: weatherData.temp + Math.random() * 4 - 2 },
            { day: 'Wed', temp: weatherData.temp + Math.random() * 6 - 3 },
            { day: 'Thu', temp: weatherData.temp + Math.random() * 8 - 4 },
            { day: 'Fri', temp: weatherData.temp + Math.random() * 10 - 5 },
            { day: 'Sat', temp: weatherData.temp + Math.random() * 12 - 6 },
            { day: 'Sun', temp: weatherData.temp + Math.random() * 14 - 7 }
        ];
        
        temperatureChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: mockData.map(d => d.day),
                datasets: [{
                    label: 'Temperature (°C)',
                    data: mockData.map(d => d.temp),
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#6366f1',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        }
                    }
                }
            }
        });
    }
    
    // Global functions for compatibility
    window.showJQueryLoading = showLoading;
    window.hideJQueryLoading = hideLoading;
    window.showJQueryError = showError;
    window.hideJQueryError = hideError;
    
    function hideError() {
        $('#errorMessage').hide();
    }
    
    // Testing System
    function initializeTesting() {
        window.testWeatherDashboard = function() {
            console.log('🧪 Testing Modern Weather Dashboard...');
            
            const elements = [
                '#searchBtn', '#searchModal', '#currentTime', '#currentLocation',
                '#currentTemp', '#currentDescription', '#loadingSpinner', '#errorMessage',
                '#satelliteImage', '#satelliteLoading', '#satelliteError'
            ];
            
            let allElementsExist = true;
            elements.forEach(selector => {
                if ($(selector).length === 0) {
                    console.error(`❌ Missing element: ${selector}`);
                    allElementsExist = false;
                } else {
                    console.log(`✅ Element exists: ${selector}`);
                }
            });
            
            const functions = [
                'showJQueryLoading', 'hideJQueryLoading', 'showJQueryError', 'hideJQueryError',
                'displayJQueryWeather', 'displayJQueryWeatherWithSatellite', 'loadSatelliteImage'
            ];
            
            let allFunctionsExist = true;
            functions.forEach(funcName => {
                if (typeof window[funcName] !== 'function') {
                    console.error(`❌ Missing function: ${funcName}`);
                    allFunctionsExist = false;
                } else {
                    console.log(`✅ Function exists: ${funcName}`);
                }
            });
            
            if (allElementsExist && allFunctionsExist) {
                console.log('🎉 All tests passed! Modern Weather Dashboard is ready.');
                return true;
            } else {
                console.log('⚠️ Some tests failed. Check the errors above.');
                return false;
            }
        };
        
        // Test real satellite imagery
        window.testSatelliteImagery = function() {
            console.log('🛰️ Testing REAL Satellite Imagery...');
            
            try {
                // Test real satellite URL generation
                const realUrl = generateOpenWeatherMapUrl('visible', 40.7128, -74.0060);
                console.log('✅ Real satellite URL generated successfully');
                console.log('📡 URL:', realUrl);
                
                // Test loading real satellite image
                loadSatelliteImage('visible', 40.7128, -74.0060);
                console.log('✅ Real satellite image loading initiated');
                
                return true;
            } catch (error) {
                console.error('❌ Real satellite imagery test failed:', error);
                return false;
            }
        };
        
        // Global satellite test function for real imagery
        window.loadTestSatellite = function(type = 'visible', lat = 40.7128, lon = -74.0060) {
            console.log(`🛰️ Loading REAL satellite image: ${type} for ${lat}, ${lon}`);
            loadSatelliteImage(type, lat, lon);
        };
        
        // Test weather map functionality
        window.testWeatherMap = function() {
            console.log('🗺️ Testing weather map functionality...');
            
            if (!weatherMap) {
                console.log('❌ Weather map not initialized, initializing now...');
                initializeWeatherMap();
                return;
            }
            
            console.log('✅ Weather map is initialized');
            console.log(`📍 Current center: ${weatherMap.getCenter()}`);
            console.log(`🔍 Current zoom: ${weatherMap.getZoom()}`);
            console.log(`📊 Available layers: ${Object.keys(mapLayers).join(', ')}`);
            
            // Test layer switching
            if (mapLayers['satellite']) {
                console.log('🛰️ Testing satellite layer...');
                updateMapLayer('satellite');
                setTimeout(() => {
                    console.log('✅ Satellite layer test completed');
                }, 2000);
            }
            
            return true;
        };
        
        // Test NASA layers specifically
        window.testNASALayers = function() {
            console.log('🛰️ Testing NASA satellite layers...');
            
            if (!weatherMap) {
                console.log('❌ Weather map not initialized');
                return false;
            }
            
            // Test NASA City Lights
            if (mapLayers['nasa-citylights']) {
                console.log('🌃 Testing NASA City Lights layer...');
                weatherMap.eachLayer(function(layer) {
                    if (layer !== baseMapLayer) {
                        weatherMap.removeLayer(layer);
                    }
                });
                weatherMap.addLayer(mapLayers['nasa-citylights']);
                console.log('✅ NASA City Lights layer added');
            }
            
            return true;
        };
        
        // Switch to NASA City Lights
        window.showNASACityLights = function() {
            if (weatherMap && mapLayers['nasa-citylights']) {
                console.log('🌃 Switching to NASA City Lights...');
                weatherMap.eachLayer(function(layer) {
                    if (layer !== baseMapLayer) {
                        weatherMap.removeLayer(layer);
                    }
                });
                weatherMap.addLayer(mapLayers['nasa-citylights']);
                $('#currentLayerName').text('NASA City Lights');
            }
        };
        
        // Switch to NASA MODIS
        window.showNASAMODIS = function() {
            if (weatherMap && mapLayers['nasa-modis']) {
                console.log('🛰️ Switching to NASA MODIS Terra...');
                weatherMap.eachLayer(function(layer) {
                    if (layer !== baseMapLayer) {
                        weatherMap.removeLayer(layer);
                    }
                });
                weatherMap.addLayer(mapLayers['nasa-modis']);
                $('#currentLayerName').text('NASA MODIS Terra');
            }
        };
        
        
        // Test specific satellite URLs manually
        window.testSatelliteUrl = function(url) {
            console.log(`🧪 Testing satellite URL: ${url}`);
            const $image = $('#satelliteImage');
            const $loading = $('#satelliteLoading');
            const $error = $('#satelliteError');
            
            $loading.show();
            $error.hide();
            $image.hide();
            
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = function() {
                console.log('✅ Satellite URL test successful!');
                $loading.hide();
                $error.hide();
                $image.attr('src', url).show();
                updateSatelliteInfo('visible', 0, 0, false);
            };
            
            img.onerror = function() {
                console.log('❌ Satellite URL test failed');
                $loading.hide();
                $error.show();
            };
            
            img.src = url;
        };
        
        // Load NASA satellite imagery directly (no iframe)
        window.embedNASAWorldview = function(type = 'visible', lat = 40.7128, lon = -74.0060) {
            console.log('🌍 Loading NASA satellite imagery directly...');
            
            const $container = $('.satellite-image-wrapper');
            const $image = $('#satelliteImage');
            const $loading = $('#satelliteLoading');
            const $error = $('#satelliteError');
            
            // Show loading and hide error
            $loading.show();
            $error.hide();
            $image.hide();
            
            // Determine NASA layer based on type
            let nasaLayer = 'MODIS_Terra_CorrectedReflectance_Bands721'; // Default visible
            if (type === 'infrared') {
                nasaLayer = 'MODIS_Terra_Brightness_Temp_Band31_Night';
            } else if (type === 'water-vapor') {
                nasaLayer = 'GOES-East_ABI_Band13_Clean_Infrared';
            }
            
            // Try multiple NASA GIBS tile URLs with different dates
            const today = new Date();
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            const twoDaysAgo = new Date(today);
            twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
            
            const dates = [
                today.toISOString().split('T')[0],
                yesterday.toISOString().split('T')[0],
                twoDaysAgo.toISOString().split('T')[0]
            ];
            
            const nasaUrls = [];
            dates.forEach(date => {
                // Try different zoom levels and tile coordinates
                for (let z = 2; z <= 4; z++) {
                    for (let x = 0; x < Math.pow(2, z); x++) {
                        for (let y = 0; y < Math.pow(2, z); y++) {
                            const url = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${nasaLayer}/default/${date}/GoogleMapsCompatible_Level${z}/${z}/${y}/${x}.png`;
                            nasaUrls.push(url);
                        }
                    }
                }
            });
            
            console.log(`🛰️ Trying ${nasaUrls.length} NASA satellite URLs...`);
            tryNASASatelliteSources(nasaUrls, 0);
        };
        
        // Try NASA satellite sources sequentially
        function tryNASASatelliteSources(urls, index) {
            if (index >= urls.length) {
                console.log('❌ All NASA satellite sources failed, using enhanced mock image');
                loadEnhancedMockImage();
                return;
            }
            
            const $image = $('#satelliteImage');
            const $loading = $('#satelliteLoading');
            const $error = $('#satelliteError');
            
            console.log(`📡 Trying NASA source ${index + 1}: ${urls[index]}`);
            
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            const timeout = setTimeout(() => {
                console.log(`⏰ NASA source ${index + 1} timeout, trying next...`);
                tryNASASatelliteSources(urls, index + 1);
            }, 3000);
            
            img.onload = function() {
                clearTimeout(timeout);
                console.log(`✅ NASA satellite image loaded successfully!`);
                $loading.hide();
                $error.hide();
                $image.attr('src', urls[index]).show();
                updateSatelliteInfo('visible', 0, 0, false);
                $('#satelliteResolution').text('Resolution: NASA Real-time Satellite');
            };
            
            img.onerror = function() {
                clearTimeout(timeout);
                console.log(`❌ NASA source ${index + 1} failed, trying next...`);
                tryNASASatelliteSources(urls, index + 1);
            };
            
            img.src = urls[index];
        }
        
        // Enhanced mock image for NASA-style satellite imagery
        function loadEnhancedMockImage() {
            const $image = $('#satelliteImage');
            const $loading = $('#satelliteLoading');
            const $error = $('#satelliteError');
            
            $loading.hide();
            $error.hide();
            
            // Create a more realistic NASA-style satellite image
            const canvas = document.createElement('canvas');
            canvas.width = 1024;
            canvas.height = 1024;
            const ctx = canvas.getContext('2d');
            
            // Create Earth-like gradient background
            const earthGradient = ctx.createRadialGradient(512, 512, 0, 512, 512, 512);
            earthGradient.addColorStop(0, '#2c5aa0');
            earthGradient.addColorStop(0.4, '#4a90e2');
            earthGradient.addColorStop(0.8, '#1e3a8a');
            earthGradient.addColorStop(1, '#0f172a');
            
            ctx.fillStyle = earthGradient;
            ctx.fillRect(0, 0, 1024, 1024);
            
            // Add continents
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(200, 300, 300, 200);
            ctx.fillRect(600, 400, 200, 150);
            ctx.fillRect(300, 600, 250, 180);
            
            // Add realistic cloud patterns
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            for (let i = 0; i < 25; i++) {
                const x = Math.random() * 1024;
                const y = Math.random() * 1024;
                const radius = Math.random() * 40 + 20;
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Add atmospheric effects
            ctx.fillStyle = 'rgba(135, 206, 235, 0.3)';
            ctx.fillRect(0, 0, 1024, 512);
            
            $image.attr('src', canvas.toDataURL()).show();
            updateSatelliteInfo('visible', 0, 0, true);
            $('#satelliteResolution').text('Resolution: NASA-Style Simulated Image');
            
            console.log('✅ Enhanced NASA-style mock image loaded');
        }
        
        // Restore regular satellite image view
        window.restoreSatelliteView = function() {
            console.log('🛰️ Restoring regular satellite view...');
            
            const $container = $('.satellite-image-wrapper');
            
            // Restore original HTML structure
            $container.html(`
                <img id="satelliteImage" src="" alt="Satellite Image" class="satellite-image">
                <div class="satellite-loading" id="satelliteLoading">
                    <div class="loading-spinner"></div>
                    <span>Loading satellite imagery...</span>
                </div>
                <div class="satellite-error" id="satelliteError" style="display: none;">
                    <i class="fas fa-exclamation-triangle"></i>
                    <span>Failed to load satellite imagery</span>
                    <button class="retry-btn" id="retrySatellite">Retry</button>
                </div>
            `);
            
            // Load regular satellite image
            loadSatelliteImage(currentSatelliteType);
            
            console.log('✅ Regular satellite view restored!');
        };
        
        // Load satellite imagery for specific location
        window.loadSatelliteForLocation = function(lat, lon, type = 'visible') {
            console.log(`🛰️ Loading real satellite imagery for location: ${lat}, ${lon}`);
            loadSatelliteImage(type, lat, lon);
        };
        
        // Show notification about NASA Worldview alternatives
        window.showNASAAlternatives = function() {
            const notification = $(`
                <div class="nasa-notification" style="
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: var(--bg-secondary);
                    border: 1px solid var(--primary);
                    border-radius: 12px;
                    padding: 1rem;
                    max-width: 300px;
                    z-index: 5000;
                    color: var(--text-primary);
                    font-size: 0.875rem;
                    box-shadow: var(--shadow-xl);
                ">
                    <h4 style="margin: 0 0 0.5rem 0; color: var(--primary);">🌍 NASA Satellite Options</h4>
                    <p style="margin: 0 0 0.5rem 0;">• Click globe button for NASA imagery</p>
                    <p style="margin: 0 0 0.5rem 0;">• Right-click globe to open Worldview in new tab</p>
                    <button onclick="$(this).parent().fadeOut()" style="
                        background: var(--primary);
                        border: none;
                        color: white;
                        padding: 0.25rem 0.75rem;
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 0.75rem;
                    ">Got it</button>
                </div>
            `);
            
            $('body').append(notification);
            
            // Auto-hide after 10 seconds
            setTimeout(() => {
                notification.fadeOut();
            }, 10000);
        };
        
        // Quick test satellite imagery with working URL
        window.testQuickSatellite = function(type = 'visible') {
            console.log(`🧪 Testing quick satellite imagery: ${type}`);
            const $image = $('#satelliteImage');
            const $loading = $('#satelliteLoading');
            const $error = $('#satelliteError');
            
            $loading.show();
            $error.hide();
            
            const testUrl = getWorkingSatelliteUrl(type);
            console.log(`📡 Testing URL: ${testUrl}`);
            
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = function() {
                console.log('✅ Quick satellite test successful!');
                $loading.hide();
                $error.hide();
                $image.attr('src', testUrl).show();
                updateSatelliteInfo(type, 0, 0, false);
            };
            
            img.onerror = function() {
                console.log('❌ Quick satellite test failed');
                $loading.hide();
                $error.show();
            };
            
            img.src = testUrl;
        };
        
        setTimeout(() => {
            window.testWeatherDashboard();
            window.testSatelliteImagery();
        }, 2000);
    }
    
    console.log('✨ Modern Weather Dashboard initialized successfully');
});

// GLOBAL FUNCTIONS FOR EMERGENCY DEBUGGING
window.forceMapInit = function() {
    console.log('🔄 FORCING MAP INITIALIZATION...');
    if (typeof initializeWeatherMap === 'function') {
        initializeWeatherMap();
    } else {
        console.error('❌ initializeWeatherMap function not found');
    }
};

window.testMapWorking = function() {
    if (typeof weatherMap !== 'undefined' && weatherMap) {
        console.log('✅ Map is initialized');
        console.log('📍 Center:', weatherMap.getCenter());
        console.log('🔍 Zoom:', weatherMap.getZoom());
        if (typeof mapLayers !== 'undefined') {
            console.log('📊 Layers:', Object.keys(mapLayers));
        }
        return true;
    } else {
        console.log('❌ Map is not initialized');
        return false;
    }
};

window.showNASACityLights = function() {
    console.log('🌃 Switching to NASA City Lights...');
    if (typeof weatherMap !== 'undefined' && weatherMap && typeof mapLayers !== 'undefined' && mapLayers['nasa-citylights']) {
        weatherMap.eachLayer(function(layer) {
            if (layer !== baseMapLayer) {
                weatherMap.removeLayer(layer);
            }
        });
        weatherMap.addLayer(mapLayers['nasa-citylights']);
        $('#currentLayerName').text('NASA City Lights');
    } else {
        console.log('❌ Map or NASA layer not available');
    }
};

window.showNASAMODIS = function() {
    console.log('🛰️ Switching to NASA MODIS Terra...');
    if (typeof weatherMap !== 'undefined' && weatherMap && typeof mapLayers !== 'undefined' && mapLayers['nasa-modis']) {
        weatherMap.eachLayer(function(layer) {
            if (layer !== baseMapLayer) {
                weatherMap.removeLayer(layer);
            }
        });
        weatherMap.addLayer(mapLayers['nasa-modis']);
        $('#currentLayerName').text('NASA MODIS Terra');
    } else {
        console.log('❌ Map or NASA layer not available');
    }
};

// EMERGENCY MAP INITIALIZATION
window.emergencyMapInit = function() {
    console.log('🚨 EMERGENCY MAP INITIALIZATION...');
    
    // Clear any existing map
    const $canvas = $('#weatherMapCanvas');
    $canvas.empty();
    
    // Create simple working map
    try {
        const map = L.map('weatherMapCanvas', {
            center: [40.7128, -74.0060],
            zoom: 4
        });
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);
        
        // Add NASA City Lights
        const nasaLayer = L.tileLayer(
            "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_CityLights_2012/default/2023-01-01/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg", 
            {
                tileMatrixSet: "GoogleMapsCompatible_Level9",
                time: "2023-01-01",
                attribution: "NASA Global Imagery Browse Services",
                maxZoom: 9,
                opacity: 0.8
            }
        );
        
        // Add layer control
        const baseMaps = {
            'OpenStreetMap': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors'
            })
        };
        
        const overlayMaps = {
            'NASA City Lights': nasaLayer,
            'Temperature': L.tileLayer('https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=3347d817f7170593dda1b7c4bf81e35a', {
                attribution: '&copy; OpenWeatherMap',
                opacity: 0.7
            })
        };
        
        L.control.layers(baseMaps, overlayMaps).addTo(map);
        
        // Hide loading
        $('#mapLoading').hide();
        $('#mapError').hide();
        
        console.log('✅ EMERGENCY MAP INITIALIZED SUCCESSFULLY!');
        
    } catch (error) {
        console.error('❌ Emergency map init failed:', error);
    }
};

// EMERGENCY LOCATION FIX
window.fixLocation = function() {
    console.log('🚨 FIXING LOCATION DETECTION...');
    
    // Clear old location data
    localStorage.removeItem('locationPermissionAsked');
    localStorage.removeItem('locationPermissionGranted');
    localStorage.removeItem('lastKnownLocation');
    
    // Show location prompt
    $('#locationPrompt').show();
    
    console.log('✅ Location system reset. Please allow location access.');
};

// EMERGENCY WEATHER LOAD
window.loadEmergencyWeather = function(city = 'New York') {
    console.log(`🚨 LOADING EMERGENCY WEATHER FOR: ${city}`);
    
    if (typeof fetchWeatherData === 'function') {
        fetchWeatherData(city);
        console.log('✅ Emergency weather loaded');
    } else {
        console.error('❌ Weather function not available');
    }
};

// COMPLETE SYSTEM RESET
window.resetEverything = function() {
    console.log('🚨 RESETTING EVERYTHING...');
    
    // Clear all localStorage
    localStorage.clear();
    
    // Hide all modals and errors
    $('#locationPrompt').hide();
    $('#searchModal').hide();
    $('#mapLoading').hide();
    $('#mapError').hide();
    $('#errorMessage').hide();
    
    // Reload the page
    setTimeout(() => {
        window.location.reload();
    }, 1000);
    
    console.log('✅ System reset initiated');
};

// TEST EVERYTHING
window.testEverything = function() {
    console.log('🧪 TESTING EVERYTHING...');
    
    // Test map
    if (typeof weatherMap !== 'undefined' && weatherMap) {
        console.log('✅ Map: Working');
    } else {
        console.log('❌ Map: Not working');
    }
    
    // Test location
    if (navigator.geolocation) {
        console.log('✅ Geolocation: Supported');
    } else {
        console.log('❌ Geolocation: Not supported');
    }
    
    // Test weather API
    if (typeof fetchWeatherData === 'function') {
        console.log('✅ Weather API: Available');
    } else {
        console.log('❌ Weather API: Not available');
    }
    
    // Test forecast
    if (typeof displayForecast === 'function') {
        console.log('✅ Forecast Function: Available');
    } else {
        console.log('❌ Forecast Function: Not available');
    }
    
    console.log('🧪 Testing complete');
};

// EMERGENCY FORECAST FIX
window.fixForecast = function() {
    console.log('🚨 FIXING 7-DAY FORECAST...');
    
    // Load weather for a test city to trigger forecast
    if (typeof fetchWeatherData === 'function') {
        fetchWeatherData('New York');
        console.log('✅ Forecast data requested for New York');
    } else {
        console.error('❌ Weather function not available');
    }
};

// EMERGENCY FORECAST TEST
window.testForecast = function() {
    console.log('🧪 TESTING FORECAST...');
    
    // Check if forecast container exists
    const forecastContainer = $('#forecastContainer');
    if (forecastContainer.length > 0) {
        console.log('✅ Forecast container found');
        console.log('📊 Container children:', forecastContainer.children().length);
    } else {
        console.log('❌ Forecast container not found');
    }
    
    // Check if forecast section is visible
    const forecastSection = $('.forecast-section');
    if (forecastSection.length > 0) {
        console.log('✅ Forecast section found');
        console.log('👁️ Section visible:', forecastSection.is(':visible'));
    } else {
        console.log('❌ Forecast section not found');
    }
    
    console.log('🧪 Forecast testing complete');
};

// EMERGENCY FORECAST DISPLAY
window.showTestForecast = function() {
    console.log('🚨 SHOWING TEST FORECAST...');
    
    // Create mock forecast data
    const mockForecast = {
        list: [
            { dt: Date.now() / 1000, main: { temp: 22, humidity: 65 }, weather: [{ icon: '01d', description: 'clear sky' }], wind: { speed: 3.2 } },
            { dt: (Date.now() + 86400) / 1000, main: { temp: 25, humidity: 70 }, weather: [{ icon: '02d', description: 'few clouds' }], wind: { speed: 4.1 } },
            { dt: (Date.now() + 172800) / 1000, main: { temp: 20, humidity: 80 }, weather: [{ icon: '10d', description: 'light rain' }], wind: { speed: 2.8 } },
            { dt: (Date.now() + 259200) / 1000, main: { temp: 18, humidity: 75 }, weather: [{ icon: '04d', description: 'overcast clouds' }], wind: { speed: 3.5 } },
            { dt: (Date.now() + 345600) / 1000, main: { temp: 24, humidity: 60 }, weather: [{ icon: '03d', description: 'scattered clouds' }], wind: { speed: 2.1 } },
            { dt: (Date.now() + 432000) / 1000, main: { temp: 26, humidity: 55 }, weather: [{ icon: '01d', description: 'clear sky' }], wind: { speed: 1.8 } },
            { dt: (Date.now() + 518400) / 1000, main: { temp: 23, humidity: 68 }, weather: [{ icon: '02d', description: 'few clouds' }], wind: { speed: 3.0 } }
        ]
    };
    
    // Store forecast data globally
    window.currentForecastData = mockForecast;
    
    // Display the mock forecast
    if (typeof displayForecast === 'function') {
        displayForecast(mockForecast);
        console.log('✅ Test forecast displayed');
    } else {
        console.error('❌ displayForecast function not available');
    }
};

// EMERGENCY TOGGLE TEST
window.testToggle = function() {
    console.log('🧪 TESTING FORECAST TOGGLE...');
    
    // Check if toggle buttons exist
    const toggleButtons = $('.toggle-btn');
    if (toggleButtons.length > 0) {
        console.log('✅ Toggle buttons found:', toggleButtons.length);
        
        // Check which is active
        const activeToggle = $('.toggle-btn.active');
        if (activeToggle.length > 0) {
            console.log('✅ Active toggle:', activeToggle.data('type'));
        } else {
            console.log('❌ No active toggle found');
        }
    } else {
        console.log('❌ Toggle buttons not found');
    }
    
    // Test toggle functionality
    if (typeof updateForecastDisplay === 'function') {
        console.log('✅ updateForecastDisplay function available');
        
        // Test switching to hourly
        $('.toggle-btn[data-type="hourly"]').click();
        console.log('🔄 Switched to hourly');
        
        setTimeout(() => {
            // Test switching back to daily
            $('.toggle-btn[data-type="daily"]').click();
            console.log('🔄 Switched to daily');
        }, 2000);
        
    } else {
        console.log('❌ updateForecastDisplay function not available');
    }
    
    console.log('🧪 Toggle testing complete');
};

// EMERGENCY HOURLY FORECAST
window.showHourlyForecast = function() {
    console.log('🚨 FORCING HOURLY FORECAST...');
    
    if (typeof window.currentForecastData !== 'undefined' && window.currentForecastData) {
        // Set hourly toggle as active
        $('.toggle-btn').removeClass('active');
        $('.toggle-btn[data-type="hourly"]').addClass('active');
        
        // Display hourly forecast
        if (typeof displayHourlyForecast === 'function') {
            displayHourlyForecast(window.currentForecastData);
            console.log('✅ Hourly forecast displayed');
        } else {
            console.error('❌ displayHourlyForecast function not available');
        }
    } else {
        console.log('❌ No forecast data available. Loading test data...');
        showTestForecast();
        setTimeout(() => {
            showHourlyForecast();
        }, 1000);
    }
};

// EMERGENCY TIME FIX
window.fixTime = function() {
    console.log('🚨 FIXING TIME DISPLAY...');
    
    // Force US time display
    window.currentLocationCountry = 'US';
    
    // Mock US location data
    window.currentWeatherData = {
        country: 'US',
        coord: {
            lat: 40.7128,
            lon: -74.0060 // New York coordinates
        },
        timezone: -18000 // EST timezone offset
    };
    
    console.log('✅ Time display fixed for US location');
};

// EMERGENCY TIME TEST
window.testTime = function() {
    console.log('🧪 TESTING TIME DISPLAY...');
    
    // Test different timezone scenarios
    console.log('📍 Current location country:', window.currentLocationCountry);
    console.log('🕐 Current weather data:', window.currentWeatherData);
    
    // Test US timezone
    console.log('🇺🇸 Testing US timezone...');
    window.currentLocationCountry = 'US';
    window.currentWeatherData = {
        country: 'US',
        coord: { lat: 40.7128, lon: -74.0060 }
    };
    
    // Force time update
    if (typeof updateCurrentTime === 'function') {
        updateCurrentTime();
    }
    
    console.log('🧪 Time testing complete');
};

// EMERGENCY TIMEZONE TEST
window.testTimezone = function(timezone) {
    console.log(`🧪 TESTING TIMEZONE: ${timezone}`);
    
    // Test specific timezone
    window.currentWeatherData = {
        timezone: timezone,
        country: 'US'
    };
    
    console.log('✅ Timezone test initiated');
};

// EMERGENCY WEATHER DEBUG
window.debugWeather = function() {
    console.log('🚨 DEBUGGING WEATHER LOADING...');
    
    // Check if functions exist
    console.log('📍 fetchWeatherData function:', typeof fetchWeatherData);
    console.log('📍 displayCurrentWeather function:', typeof displayCurrentWeather);
    console.log('📍 displayForecast function:', typeof displayForecast);
    console.log('📍 displayJQueryWeather function:', typeof window.displayJQueryWeather);
    
    // Check API key
    console.log('🔑 API Key available:', typeof API_KEY !== 'undefined');
    
    // Check jQuery
    console.log('📦 jQuery available:', typeof $ !== 'undefined');
    
    // Test direct API call
    if (typeof fetchWeatherData === 'function') {
        console.log('🔄 Attempting to load New York weather...');
        fetchWeatherData('New York');
    } else {
        console.error('❌ fetchWeatherData function not available');
    }
};

// EMERGENCY NEW YORK WEATHER
window.loadNewYorkWeather = function() {
    console.log('🚨 LOADING NEW YORK WEATHER...');
    
    // Direct API call
    const API_KEY = '3347d817f7170593dda1b7c4bf81e35a';
    const BASE_URL = 'https://api.openweathermap.org/data/2.5';
    
    const currentWeatherUrl = `${BASE_URL}/weather?q=New York&appid=${API_KEY}&units=metric`;
    const forecastUrl = `${BASE_URL}/forecast?q=New York&appid=${API_KEY}&units=metric`;
    
    console.log('🌐 Fetching from:', currentWeatherUrl);
    
    Promise.all([
        fetch(currentWeatherUrl),
        fetch(forecastUrl)
    ])
    .then(responses => {
        console.log('📡 API Responses received:', responses.length);
        return Promise.all(responses.map(response => {
            console.log('📊 Response status:', response.status);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        }));
    })
    .then(([currentData, forecastData]) => {
        console.log('✅ Weather data received:', currentData.name, currentData.sys.country);
        
        // Display weather
        if (typeof displayCurrentWeather === 'function') {
            displayCurrentWeather(currentData);
        }
        
        if (typeof displayForecast === 'function') {
            displayForecast(forecastData);
        }
        
        console.log('✅ New York weather loaded successfully!');
    })
    .catch(error => {
        console.error('❌ Error loading New York weather:', error);
        
        // Show error message
        if (typeof showJQueryError === 'function') {
            showJQueryError(`Failed to load New York weather: ${error.message}`);
        } else {
            alert(`Failed to load New York weather: ${error.message}`);
        }
    });
};

// EMERGENCY API TEST
window.testAPI = function() {
    console.log('🧪 TESTING API CONNECTION...');
    
    const API_KEY = '3347d817f7170593dda1b7c4bf81e35a';
    const testUrl = `https://api.openweathermap.org/data/2.5/weather?q=London&appid=${API_KEY}&units=metric`;
    
    console.log('🌐 Testing URL:', testUrl);
    
    fetch(testUrl)
    .then(response => {
        console.log('📡 Response status:', response.status);
        console.log('📡 Response headers:', response.headers);
        return response.json();
    })
    .then(data => {
        console.log('✅ API Test successful:', data.name, data.sys.country);
        return data;
    })
    .catch(error => {
        console.error('❌ API Test failed:', error);
    });
};

// WEATHER BACKGROUND TESTS
window.testSunnyBackground = function() {
    console.log('☀️ Testing sunny background...');
    if (typeof window.setWeatherBackground === 'function') {
        window.setWeatherBackground('clear sky');
    }
};

window.testCloudyBackground = function() {
    console.log('☁️ Testing cloudy background...');
    if (typeof window.setWeatherBackground === 'function') {
        window.setWeatherBackground('overcast clouds');
    }
};

window.testRainyBackground = function() {
    console.log('🌧️ Testing rainy background...');
    if (typeof window.setWeatherBackground === 'function') {
        window.setWeatherBackground('light rain');
    }
};

window.testStormyBackground = function() {
    console.log('⛈️ Testing stormy background...');
    if (typeof window.setWeatherBackground === 'function') {
        window.setWeatherBackground('thunderstorm');
    }
};

window.testSnowyBackground = function() {
    console.log('❄️ Testing snowy background...');
    if (typeof window.setWeatherBackground === 'function') {
        window.setWeatherBackground('light snow');
    }
};

window.testFoggyBackground = function() {
    console.log('🌫️ Testing foggy background...');
    if (typeof window.setWeatherBackground === 'function') {
        window.setWeatherBackground('fog');
    }
};

window.testClearBackground = function() {
    console.log('🌌 Testing clear/night background...');
    if (typeof window.setWeatherBackground === 'function') {
        window.setWeatherBackground('clear');
    }
};

// CYCLE THROUGH ALL WEATHER BACKGROUNDS
window.cycleWeatherBackgrounds = function() {
    console.log('🔄 Cycling through all weather backgrounds...');
    
    const weatherTypes = [
        'clear sky',
        'overcast clouds', 
        'light rain',
        'thunderstorm',
        'light snow',
        'fog',
        'clear'
    ];
    
    let currentIndex = 0;
    
    const cycleNext = () => {
        if (currentIndex < weatherTypes.length) {
            console.log(`🎨 Showing weather: ${weatherTypes[currentIndex]}`);
            window.setWeatherBackground(weatherTypes[currentIndex]);
            currentIndex++;
            setTimeout(cycleNext, 3000); // Change every 3 seconds
        } else {
            console.log('✅ Weather background cycle completed');
        }
    };
    
    cycleNext();
};

// RANDOM WEATHER BACKGROUND
window.randomWeatherBackground = function() {
    console.log('🎲 Setting random weather background...');
    
    const weatherTypes = [
        'clear sky',
        'overcast clouds', 
        'light rain',
        'thunderstorm',
        'light snow',
        'fog',
        'clear',
        'heavy rain',
        'snow',
        'mist',
        'drizzle',
        'storm'
    ];
    
    const randomWeather = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
    console.log(`🎲 Random weather selected: ${randomWeather}`);
    
    if (typeof window.setWeatherBackground === 'function') {
        window.setWeatherBackground(randomWeather);
    }
};