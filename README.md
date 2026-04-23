# UK Tax Calculator

A modern, responsive UK Tax Calculator built with HTML, CSS, and Next.js backend for accurate tax calculations.

## Features

- **Modern UI**: Clean, minimalistic design with gradient backgrounds and smooth animations
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Real-time Validation**: Input validation with helpful error messages
- **Currency Formatting**: Automatic formatting for pound sterling inputs and outputs
- **Multiple Tax Years**: Support for tax years 2022-2023 through 2026-2027
- **Pay Frequency Options**: Calculate for weekly, monthly, or yearly pay periods
- **Tax Code Support**: Handle different tax codes (L, BR, D0, D1) with optional number element
- **Comprehensive Results**: Shows tax deducted, NI contributions, net pay, and employer costs

## Input Fields

- **Tax Year**: Dropdown selection (2022-2023 to 2026-2027)
- **Pay Frequency**: Weekly, Monthly, or Yearly
- **Gross Salary**: Currency input with pound sign prefix
- **Letter in Tax Code**: L, BR, D0, or D1
- **Number element of Tax Code**: Optional field (default: 1257)

## Output Fields

- **Tax Deducted**: Amount of income tax deducted
- **Employee's NI**: Employee National Insurance contributions
- **Net Pay (Take home pay)**: After tax and NI deductions
- **Employer's NI**: Employer National Insurance contributions
- **Total Employer Cost**: Gross salary plus employer NI

## Getting Started

### Option 1: Static HTML (Quick Start)
1. Open `index.html` in your browser
2. The calculator will work with placeholder calculations

### Option 2: Next.js Development Server
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

### Option 3: Python HTTP Server (Current setup)
```bash
# Start Python server
npm run serve

# Open http://localhost:8080
```

## Project Structure

```
Sal-Tax-Calculator/
|-- index.html          # Main HTML file
|-- styles.css          # Modern CSS styling
|-- script.js           # Frontend JavaScript
|-- package.json        # Node.js dependencies
|-- pages/api/          # Next.js API routes
|   |-- calculate.js    # Tax calculation API
|-- README.md           # This file
```

## Tax Logic Implementation

The current implementation uses placeholder tax calculations. The actual tax logic needs to be implemented based on:

- UK tax bands and rates for each tax year
- National Insurance thresholds and rates
- Personal allowance calculations based on tax codes
- Scottish tax rates (if applicable)
- Welsh tax rates (if applicable)

## Security Considerations

- Input validation on both client and server side
- Sanitization of all user inputs
- Rate limiting for API endpoints
- Secure handling of financial data
- HTTPS in production

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Note

This calculator is designed for employee calculations only. Director's pay calculations may differ due to different rules and regulations.
