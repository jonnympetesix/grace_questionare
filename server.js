const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname)); // Serve static files (HTML, CSS, JS)

// Create responses directory if it doesn't exist
const responsesDir = path.join(__dirname, 'responses');
if (!fs.existsSync(responsesDir)) {
    fs.mkdirSync(responsesDir);
}

// Route to serve the questionnaire
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'grace_questionnaire.html'));
});

// Route to handle form submissions
app.post('/api/submit-questionnaire', (req, res) => {
    try {
        const responses = req.body;
        
        // Create a timestamp for the filename
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `response_${timestamp}.json`;
        const filepath = path.join(responsesDir, filename);
        
        // Save the response to a JSON file
        fs.writeFileSync(filepath, JSON.stringify(responses, null, 2));
        
        console.log(`Response saved: ${filename}`);
        
        res.json({
            success: true,
            message: 'Response saved successfully',
            filename: filename
        });
    } catch (error) {
        console.error('Error saving response:', error);
        res.status(500).json({
            success: false,
            message: 'Error saving response',
            error: error.message
        });
    }
});

// Route to get all responses (for viewing/analyzing)
app.get('/api/responses', (req, res) => {
    try {
        const files = fs.readdirSync(responsesDir);
        const responses = [];
        
        files.forEach(file => {
            if (file.endsWith('.json')) {
                const filepath = path.join(responsesDir, file);
                const data = fs.readFileSync(filepath, 'utf8');
                responses.push({
                    filename: file,
                    data: JSON.parse(data)
                });
            }
        });
        
        res.json({
            success: true,
            count: responses.length,
            responses: responses
        });
    } catch (error) {
        console.error('Error reading responses:', error);
        res.status(500).json({
            success: false,
            message: 'Error reading responses',
            error: error.message
        });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log(`Questionnaire available at http://localhost:${PORT}`);
    console.log(`View all responses at http://localhost:${PORT}/api/responses`);
});

