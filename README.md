Weather Dashboard
Submitted By:
Name	Reg No.	College Mail ID
Deepak Reddy	2460356	deepak.reddy@btech.christuniversity.in

Rishit Goyal	2460435	rishit.goyal@btech.christuniversity.in

Ranganatha Swamy
	2460490	ranganatha.swamy@btech.christuniversity.in




Course: UI/UX Design Fundamentals
Instructor Name: Narendra 
Institution: Christ University
Date of Submission: 26/09/2025
 
Abstract
This project is about creating a Weather Dashboard that displays current weather information and a 5-day forecast for different locations. The main goal of this project is to design a simple, responsive, and user-friendly weather application. Core technologies used are HTML, CSS, and JavaScript, with OpenWeather API integration for real-time data. The final outcome is a functional dashboard that provides users with essential weather insights in a visually structured format.
Scope of the Project
• Focused on front-end design with API integration 
• Displays current weather and 5-day forecast
• Implement a responsive design for usability across devices 
• Use modern front-end technologies for layout and styling
Tools & Technologies Used
Tool/Technology	Purpose
HTML5	Markup and content structure
CSS3	Styling and layout management
Java Script
VS Code	Fetching and displaying weather data
Code editor
Chrome DevTools
OpenWeather API	Testing and debugging
Real-time weather data source

HTML Structure Overview
• Semantic tags used: <header>, <main>, <section>, <footer>
• Sections include search bar, weather display, and forecast cards
• Organized with reusable elements for dynamic updates
CSS Styling Strategy
• External stylesheet for modular design
• Flexbox and Grid used for layout
• Media queries ensure responsiveness
• Hover effects and smooth transitions applied
Key Features
Feature	Description
Real-Time Data 	Fetches live weather data using API
Search Functionality	Allows searching weather by city name
5-Day Forecast	Displays upcoming weather conditions
Contact Form (non-functional)	Placeholder layout for inputs and button
User-Friendly Layout	Clean design for readability
Challenges Faced & Solutions
Challenge	Solution
API Key Security	Used environment/config handling
Responsive Layout Issues	Fixed using media queries
Typography scaling issue	Used relative units (em/rem) instead of px
Outcome
• Successfully created a working Weather Dashboard
• Integrated API data with a clean UI design
• Learned API handling, JSON parsing, and responsive design

Future Enhancements
• Add geolocation-based weather updates
• Provide multiple weather metrics (humidity, wind speed)
• Add theme customization (dark/light mode)
• Optimize performance for faster loading

Sample Code
Example JavaScript fetch function for weather data:
fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}`)
  .then(response => response.json())
  .then(data => displayWeather(data))
  .catch(error => console.error('Error:', error));

Weather Cards Grid  :
        <section class="weather-grid">
            <!-- Air Quality Card -->
            <div class="weather-card air-quality-card">
                <div class="card-header">
                    <div class="card-icon">
                        <i class="fas fa-wind"></i>
                    </div>
                    <div class="card-title">Air Quality</div>
                </div>
                <div class="card-content">
                    <div class="aqi-display">
                        <div class="aqi-value" id="aqiValue">85</div>
                        <div class="aqi-label" id="airQualityDesc">Good</div>
                    </div>
                    <div class="aqi-gauge">
                        <div class="gauge-fill" style="width: 85%"></div>
                    </div>
                </div>
            </div>

Conclusion
The Weather Dashboard project helped me strengthen my front-end development and API integration skills. I gained experience in responsive design, asynchronous data handling, and UI/UX design principles. The project outcome is a practical application useful for checking weather conditions in real-time.
Refreneces

L&T LMS : https://learn.lntedutech.com/Landing/MyCourses
OpenWeather API : https://openweathermap.org/api
Geeks For Geeks : https://www.geeksforgeeks.org
MDN : https://developer.mozilla.org/en-US

