
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const path = require('path');

const {
  answerStudyQuestion,
  makeNotes,
  makeQuiz
} = require('./services/assistant');

const Material = require('./models/Material');
const materialRoutes = require('./routes/materialRoutes');

const app = express();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (_q, file, cb) => {
    const allowed = ['.pdf', '.txt', '.md'].includes(
      path.extname(file.originalname).toLowerCase()
    );

    cb(
      allowed ? null : new Error('Upload a PDF, TXT or MD file.'),
      allowed
    );
  }
});

app.use(
  cors({
    origin:
      process.env.FRONTEND_ORIGIN === '*'
        ? true
        : (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',')
  })
);

app.use(express.json({ limit: '2mb' }));

// MongoDB Material CRUD Routes
app.use('/api/materials', materialRoutes);

// Health check
app.get('/api/health', (_q, res) => {
  res.json({
    status: 'ok',
    name: 'AI Study Assistant',
    mode: process.env.AI_API_KEY ? 'live-ai' : 'demo'
  });
});

// Upload study material and save in MongoDB
app.post('/api/materials/upload', upload.single('material'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      error: 'Choose a PDF, TXT or MD file.'
    });
  }

  try {
    const ext = path.extname(req.file.originalname).toLowerCase();

    let text =
      ext === '.pdf'
        ? (await pdfParse(req.file.buffer)).text
        : req.file.buffer.toString('utf8');

    text = text.replace(/\s+/g, ' ').trim();

    if (!text) {
      return res.status(400).json({
        error: 'No readable text found in this file.'
      });
    }

    if (text.length > 30000) {
      text = text.slice(0, 30000);
    }

    const savedMaterial = await Material.create({
      title: path.basename(req.file.originalname, ext),
      content: text,
      fileName: req.file.originalname
    });

    res.json({
      filename: req.file.originalname,
      text,
      characters: text.length,
      materialId: savedMaterial._id,
      message: 'Material uploaded and saved successfully'
    });
  } catch (error) {
    console.error('Material upload error:', error);

    res.status(400).json({
      error: 'Could not read or save this file. Try again.'
    });
  }
});

// Ask study question
app.post('/api/assistant/chat', async (req, res) => {
  const question = String(req.body.question || '').trim();
  const material = String(req.body.material || '').trim();

  if (!question) {
    return res.status(400).json({
      error: 'Please enter a question.'
    });
  }

  if (!material) {
    return res.status(400).json({
      error: 'Upload study material first.'
    });
  }

  try {
    res.json(await answerStudyQuestion(question, material));
  } catch (error) {
    res.status(502).json({
      error: 'AI service could not respond.'
    });
  }
});

// Generate notes
app.post('/api/study/notes', async (req, res) => {
  const topic = String(req.body.topic || '').trim();
  const material = String(req.body.material || '').trim();

  if (!topic || !material) {
    return res.status(400).json({
      error: 'Enter a title and upload study material first.'
    });
  }

  try {
    res.json(await makeNotes(topic, material));
  } catch (error) {
    res.status(502).json({
      error: 'Could not create notes.'
    });
  }
});

// Generate quiz
app.post('/api/study/quiz', async (req, res) => {
  const material = String(req.body.material || '').trim();

  if (!material) {
    return res.status(400).json({
      error: 'Upload study material first.'
    });
  }

  try {
    res.json(await makeQuiz(material));
  } catch (error) {
    res.status(502).json({
      error: 'Could not create quiz.'
    });
  }
});

// Error handler
app.use((error, _req, res, _next) => {
  res.status(400).json({
    error: error.message || 'Invalid request.'
  });
});

module.exports = app;
