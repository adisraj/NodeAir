# NodeAir Flight Booking System

A modern, responsive flight booking web application built with vanilla JavaScript, HTML5, and CSS3.

## Project Structure

```
interface/
├── assets/
│   ├── css/
│   │   ├── base.css           # Base styles and CSS variables
│   │   ├── components/        # Component-specific styles
│   │   │   ├── buttons.css
│   │   │   ├── footer.css
│   │   │   └── header.css
│   │   ├── screens/           # Screen-specific styles
│   │   │   ├── booking.css
│   │   │   └── passenger.css
│   │   └── main.css           # Main CSS file importing all styles
│   └── js/
│       ├── modules/           # JavaScript modules
│       │   ├── booking.js     # Flight search and booking logic
│       │   └── passenger.js   # Passenger details form handling
│       ├── utils/             # Utility functions
│       │   ├── api.js         # API communication
│       │   └── dom.js         # DOM manipulation helpers
│       └── main.js            # Main JavaScript entry point
├── index.html                 # Main HTML file
└── README.md                  # This file
```

## Features

- **Flight Search**: Search for available flights by source, destination, and date
- **Flight Selection**: View and select from available flights
- **Passenger Details**: Enter passenger information and travel preferences
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern UI**: Clean and intuitive user interface
- **Form Validation**: Client-side form validation for better user experience

## Setup and Installation

1. **Clone the repository**
   ```bash
   git clone [repository-url]
   cd interface
   ```

2. **Install a local server** (if you don't have one)
   - For Node.js users:
     ```bash
     npm install -g live-server
     ```
   - For Python users:
     ```bash
     python -m http.server
     ```

3. **Start the development server**
   - Using live-server:
     ```bash
     live-server --port=3000
     ```
   - Using Python:
     ```bash
     python -m http.server 3000
     ```

4. **Open in browser**
   Visit `http://localhost:3000` in your web browser.

## Development

- **CSS**: Uses CSS Custom Properties for theming and variables
- **JavaScript**: Modular ES6+ JavaScript with modern features
- **No Build Step**: Works without a build step, but can be integrated with tools like Webpack or Vite if needed

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Google Fonts](https://fonts.google.com/) for the Inter font family
- [Normalize.css](https://necolas.github.io/normalize.css/) for CSS resets
