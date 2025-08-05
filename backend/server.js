const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const PORT = 5000;
const Designer = require('./models/Designer');
const AssortmentPlan = require('./models/AssortmentPlan');
const Vendor = require('./models/Vendor');
const Manager = require('./models/Manager');
const BestSellingStyle = require('./models/BestSellingStyle');
const multer = require('multer');
const xlsx = require('xlsx');
const upload = multer({ dest: 'uploads/' });
const http = require('http');
const socketIo = require('socket.io');
const Techpack = require('./models/Techpack');
const LineSheet = require('./models/LineSheet');
const pdfParse = require('pdf-parse');
const fs = require('fs-extra');
const path = require('path');
const PantoneLibrary = require('./models/PantoneLibrary');
const { GridFSBucket } = require('mongodb');
const Pantone = require('./models/Pantone');
const PrintStrike = require('./models/PrintStrike');
const PreProduction = require('./models/PreProduction');

mongoose.connect('mongodb+srv://abhishek:brandpanel@cluster0.6yibpsr.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB Atlas connected!'))
.catch(err => console.error('MongoDB connection error:', err));

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: '*' } });

// Store techpacks/linesheets in-memory for demo (replace with DB in prod)
let techpacks = []; // or your current hardcoded structure
let linesheets = [];

io.on('connection', (socket) => {
  // Send current data on connect
  socket.emit('techpacks', techpacks);
  socket.emit('linesheets', linesheets);

  // Listen for new techpack uploads
  socket.on('upload_techpack', (data) => {
    techpacks.push(data);
    io.emit('techpacks', techpacks); // broadcast to all clients
  });

  // Listen for new linesheet uploads
  socket.on('upload_linesheet', (data) => {
    linesheets.push(data);
    io.emit('linesheets', linesheets);
  });

  // Real-time status update for techpacks
  socket.on('update_techpack_status', async ({ id, status }) => {
    try {
      await Techpack.updateOne({ _id: id }, { $set: { status } });
      const updatedTechpack = await Techpack.findById(id);
      io.emit('techpack_status_updated', { id, status, techpack: updatedTechpack });
    } catch (err) {
      console.error('Failed to update techpack status:', err);
    }
  });

  // Real-time status update for line sheets
  socket.on('update_linesheet_status', async ({ id, status }) => {
    try {
      await LineSheet.updateOne({ id: id }, { $set: { status } });
      const updatedLineSheet = await LineSheet.findOne({ id: id });
      io.emit('linesheet_status_updated', { id, status, linesheet: updatedLineSheet });
    } catch (err) {
      console.error('Failed to update linesheet status:', err);
    }
  });

  // Real-time comment added for techpacks
  socket.on('add_techpack_comment', async ({ techpackId, sender, message }) => {
    console.log('Received Socket.IO comment request:', { techpackId, sender, message });
    try {
      const techpack = await Techpack.findById(techpackId);
      if (techpack) {
        const newComment = { sender, message, time: new Date() };
        techpack.comments.push(newComment);
        await techpack.save();
        console.log('Comment saved to database successfully:', newComment);
        io.emit('techpack_comment_added', { techpackId, comment: newComment });
        console.log('Comment broadcasted to all clients');
      } else {
        console.error('Techpack not found with ID:', techpackId);
      }
    } catch (err) {
      console.error('Failed to add techpack comment:', err);
    }
  });

  // Real-time comment added for line sheets
  socket.on('add_linesheet_comment', async ({ linesheetId, sender, message }) => {
    console.log('Received Socket.IO comment request (linesheet):', { linesheetId, sender, message });
    try {
      const linesheet = await LineSheet.findOne({ id: linesheetId });
      if (linesheet) {
        const newComment = { sender, message, time: new Date() };
        linesheet.comments.push(newComment);
        await linesheet.save();
        console.log('Comment saved to database successfully (linesheet):', newComment);
        io.emit('linesheet_comment_added', { linesheetId, comment: newComment });
        console.log('Comment broadcasted to all clients (linesheet)');
      } else {
        console.error('LineSheet not found with ID:', linesheetId);
      }
    } catch (err) {
      console.error('Failed to add linesheet comment:', err);
    }
  });

  // ...same for linesheets
});

app.use(cors());
app.use(express.json());

// Get all designers from MongoDB
app.get('/api/designers', async (req, res) => {
  try {
    const designers = await Designer.find();
    res.json(designers);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch designers' });
  }
});

// Seed designers (run once)
app.get('/api/seed-designers', async (req, res) => {
  await Designer.deleteMany({});
  await Designer.insertMany([
    {
      name: 'Alex Designer',
      techPacks: 100,
      submittedOn: '10/02/2025',
      techPackDetails: Array.from({ length: 10 }, (_, i) => ({
        name: `FWD_AW25_MW_TST_1234`,
        description: 'Regular Fit Graphic Tshirt',
        category: 'Tshirt',
        colour: 'Beige',
        fit: 'Regular Fit 1581234',
        printTechnique: 'Pigment Print for Light base',
        status: 'PENDING',
        id: i + 1,
      })),
    },
    {
      name: 'Vivek Designer',
      techPacks: 200,
      submittedOn: '10/02/2025',
      techPackDetails: Array.from({ length: 10 }, (_, i) => ({
        name: `FWD_AW25_MW_TST_1234`,
        description: 'Regular Fit Graphic Tshirt',
        category: 'Tshirt',
        colour: 'Beige',
        fit: 'Regular Fit 1581234',
        printTechnique: 'Pigment Print for Light base',
        status: 'PENDING',
        id: i + 1,
      })),
    },
    {
      name: 'Abhi Designer',
      techPacks: 150,
      submittedOn: '11/02/2025',
      techPackDetails: Array.from({ length: 10 }, (_, i) => ({
        name: `FWD_AW25_MW_TST_1234`,
        description: 'Regular Fit Graphic Tshirt',
        category: 'Tshirt',
        colour: 'Beige',
        fit: 'Regular Fit 1581234',
        printTechnique: 'Pigment Print for Light base',
        status: 'PENDING',
        id: i + 1,
      })),
    },
    {
      name: 'Yusuf Designer',
      techPacks: 120,
      submittedOn: '12/02/2025',
      techPackDetails: Array.from({ length: 10 }, (_, i) => ({
        name: `FWD_AW25_MW_TST_1234`,
        description: 'Regular Fit Graphic Tshirt',
        category: 'Tshirt',
        colour: 'Beige',
        fit: 'Regular Fit 1581234',
        printTechnique: 'Pigment Print for Light base',
        status: 'PENDING',
        id: i + 1,
      })),
    },
    {
      name: 'Gautham Designer',
      techPacks: 180,
      submittedOn: '13/02/2025',
      techPackDetails: Array.from({ length: 10 }, (_, i) => ({
        name: `FWD_AW25_MW_TST_1234`,
        description: 'Regular Fit Graphic Tshirt',
        category: 'Tshirt',
        colour: 'Beige',
        fit: 'Regular Fit 1581234',
        printTechnique: 'Pigment Print for Light base',
        status: 'PENDING',
        id: i + 1,
      })),
    },
  ]);
  res.send('Designers seeded!');
});

// Get all assortment plans from MongoDB
app.get('/api/assortment-plans', async (req, res) => {
  try {
    const plans = await AssortmentPlan.find();
    res.json(plans);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch assortment plans' });
  }
});

// Seed assortment plans (run once)
app.get('/api/seed-assortment-plans', async (req, res) => {
  await AssortmentPlan.deleteMany({});
  res.send('Assortment plans cleared!');
});

// AOP Plans
app.get('/api/aop-plans', (req, res) => {
  res.json([
    { id: 1, name: 'Core Basics Refresh', season: 'SS 25', addedDate: '10/02/2025' },
    { id: 2, name: 'Core Basics Refresh', season: 'SS 25', addedDate: '10/02/2025' },
    { id: 3, name: 'Core Basics Refresh', season: 'SS 25', addedDate: '10/02/2025' },
  ]);
});

// Get all vendors from MongoDB
app.get('/api/vendors', async (req, res) => {
  try {
    const vendors = await Vendor.find();
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch vendors' });
  }
});

// Seed vendors (run once)
app.get('/api/seed-vendors', async (req, res) => {
  await Vendor.deleteMany({});
  await Vendor.insertMany([
    { id: 1, name: 'TexFab Ltd', totalPantones: 13, addedDate: '10/02/2025' },
    { id: 2, name: 'ThreadWorks', totalPantones: 4, addedDate: '22/03/2025' },
    { id: 3, name: 'Fabrica Textiles', totalPantones: 17, addedDate: '05/01/2025' },
    { id: 4, name: 'Stitch & Dye', totalPantones: 12, addedDate: '28/02/2025' },
    { id: 5, name: 'DyeCore India', totalPantones: 8, addedDate: '15/03/2025' },
  ]);
  res.send('Vendors seeded!');
});

// Get all managers from MongoDB
app.get('/api/managers', async (req, res) => {
  try {
    const managers = await Manager.find();
    res.json(managers);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch managers' });
  }
});

// Seed managers (run once)
app.get('/api/seed-managers', async (req, res) => {
  await Manager.deleteMany({});
  await Manager.insertMany([
    { name: 'Sridhar Sourcing manager', total: 32, date: '10/02/2025' },
    { name: 'Vivek Sourcing manager', total: 32, date: '10/02/2025' },
    { name: 'Ramesh Sourcing manager', total: 100, date: '18/04/2025' },
    { name: 'Rajesh Sourcing manager', total: 32, date: '10/02/2025' },
  ]);
  res.send('Managers seeded!');
});

// Best Selling Styles - Get from database
app.get('/api/best-selling-styles', async (req, res) => {
  try {
    const styles = await BestSellingStyle.find().sort({ uploadedDate: -1 });
    res.json(styles);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch best selling styles' });
  }
});

// Upload and parse Excel/PDF for Best Selling Styles
app.post('/api/best-selling-styles/upload', upload.single('file'), async (req, res) => {
  try {
    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const fileExtension = path.extname(originalName).toLowerCase();
    
    let styles = [];
    
    if (fileExtension === '.pdf') {
      // Handle PDF file
      console.log('Processing PDF file:', originalName);
      
      // Read PDF file
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      const pdfText = pdfData.text;
      
      console.log('Extracted PDF text length:', pdfText.length);
      console.log('PDF text preview:', pdfText.substring(0, 500));
      
      // Parse PDF text to extract style information
      // This is a basic implementation - you may need to adjust based on your PDF structure
      const lines = pdfText.split('\n').filter(line => line.trim());
      
      // Look for patterns that might indicate style information
      const extractedStyles = [];
      let currentStyle = {};
      
      for (const line of lines) {
        const trimmedLine = line.trim();
        
        // Look for style ID patterns (e.g., alphanumeric codes)
        const styleIdMatch = trimmedLine.match(/([A-Z]{2,4}_[A-Z]{2,4}_[A-Z]{2,4}_\d+)/i);
        if (styleIdMatch) {
          if (Object.keys(currentStyle).length > 0) {
            extractedStyles.push({ ...currentStyle });
          }
          currentStyle = { styleId: styleIdMatch[1] };
        }
        
        // Look for vendor information
        if (trimmedLine.toLowerCase().includes('vendor') || trimmedLine.toLowerCase().includes('supplier')) {
          const vendorMatch = trimmedLine.match(/vendor[:\s]+([^\n]+)/i) || trimmedLine.match(/supplier[:\s]+([^\n]+)/i);
          if (vendorMatch) {
            currentStyle.vendor = vendorMatch[1].trim();
          }
        }
        
        // Look for color information
        if (trimmedLine.toLowerCase().includes('color') || trimmedLine.toLowerCase().includes('colour')) {
          const colorMatch = trimmedLine.match(/color[:\s]+([^\n]+)/i) || trimmedLine.match(/colour[:\s]+([^\n]+)/i);
          if (colorMatch) {
            currentStyle.color = colorMatch[1].trim();
          }
        }
        
        // Look for fabric information
        if (trimmedLine.toLowerCase().includes('fabric') || trimmedLine.toLowerCase().includes('material')) {
          const fabricMatch = trimmedLine.match(/fabric[:\s]+([^\n]+)/i) || trimmedLine.match(/material[:\s]+([^\n]+)/i);
          if (fabricMatch) {
            currentStyle.fabricType = fabricMatch[1].trim();
          }
        }
        
        // Look for manager information
        if (trimmedLine.toLowerCase().includes('manager') || trimmedLine.toLowerCase().includes('assigned')) {
          const managerMatch = trimmedLine.match(/manager[:\s]+([^\n]+)/i) || trimmedLine.match(/assigned[:\s]+([^\n]+)/i);
          if (managerMatch) {
            currentStyle.manager = managerMatch[1].trim();
          }
        }
      }
      
      // Add the last style if it has content
      if (Object.keys(currentStyle).length > 0) {
        extractedStyles.push(currentStyle);
      }
      
      // If no structured data found, create a single entry with the PDF content
      if (extractedStyles.length === 0) {
        extractedStyles.push({
          styleId: `PDF_${Date.now()}`,
          vendor: 'Extracted from PDF',
          color: 'See PDF for details',
          fabricType: 'See PDF for details',
          manager: '-',
          pattern: 'See PDF for details',
          fabricContent: 'See PDF for details',
          gsm: 'See PDF for details',
          pdfContent: pdfText.substring(0, 1000) // Store first 1000 chars of PDF text
        });
      }
      
      styles = extractedStyles.map(style => ({
        ...style,
        fileName: filePath,
        originalFileName: originalName,
        fileType: 'PDF'
      }));
      
    } else {
      // Handle Excel/CSV file (existing logic)
      const workbook = xlsx.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows = xlsx.utils.sheet_to_json(sheet);
      
      console.log('Raw Excel Rows for Best Selling Styles:', rows);
      
      // Map rows to expected fields
      styles = rows.map(row => {
        const mappedRow = {};
        for (const key in row) {
          // Remove non-printable characters and then trim whitespace
          const cleanedKey = key.replace(/[^\\x20-\]/g, '').trim();
          console.log(`Processing key: '${key}', Cleaned key: '${cleanedKey}'`);
          
          switch (cleanedKey) {
            case 'Style ID':
            case 'StyleID':
            case 'Style':
              mappedRow.styleId = row[key] ? String(row[key]) : '';
              break;
            case 'Vendor':
            case 'Vendor Article No':
            case 'Supplier':
              mappedRow.vendor = row[key] ? String(row[key]) : '';
              break;
            case 'Manager':
            case 'Sourcing Manager':
              mappedRow.manager = row[key] ? String(row[key]) : '-';
              break;
            case 'Color':
            case 'Colour':
              mappedRow.color = row[key] ? String(row[key]) : '';
              break;
            case 'Fabric Type':
            case 'Fabric type':
            case 'Material':
              mappedRow.fabricType = row[key] ? String(row[key]) : '';
              break;
            case 'Pattern':
            case 'Fabric Patterns':
              mappedRow.pattern = row[key] ? String(row[key]) : '';
              break;
            case 'Fabric Content':
            case 'Fabric content':
            case 'Content':
              mappedRow.fabricContent = row[key] ? String(row[key]) : '';
              break;
            case 'GSM':
            case 'gsm':
            case 'Weight':
              mappedRow.gsm = row[key] ? String(row[key]) : '';
              break;
            case 'Target Cost':
            case 'Target cost':
              mappedRow.targetCost = row[key] ? String(row[key]) : '';
              break;
            default:
              // Try to map common variations
              if (cleanedKey.toLowerCase().includes('style')) {
                mappedRow.styleId = mappedRow.styleId || (row[key] ? String(row[key]) : '');
              } else if (cleanedKey.toLowerCase().includes('vendor')) {
                mappedRow.vendor = mappedRow.vendor || (row[key] ? String(row[key]) : '');
              } else if (cleanedKey.toLowerCase().includes('manager')) {
                mappedRow.manager = mappedRow.manager || (row[key] ? String(row[key]) : '-');
              } else if (cleanedKey.toLowerCase().includes('color')) {
                mappedRow.color = mappedRow.color || (row[key] ? String(row[key]) : '');
              } else if (cleanedKey.toLowerCase().includes('fabric') && cleanedKey.toLowerCase().includes('type')) {
                mappedRow.fabricType = mappedRow.fabricType || (row[key] ? String(row[key]) : '');
              } else if (cleanedKey.toLowerCase().includes('pattern')) {
                mappedRow.pattern = mappedRow.pattern || (row[key] ? String(row[key]) : '');
              } else if (cleanedKey.toLowerCase().includes('content')) {
                mappedRow.fabricContent = mappedRow.fabricContent || (row[key] ? String(row[key]) : '');
              } else if (cleanedKey.toLowerCase().includes('gsm')) {
                mappedRow.gsm = mappedRow.gsm || (row[key] ? String(row[key]) : '');
              } else if (cleanedKey.toLowerCase().includes('target cost')) {
                mappedRow.targetCost = mappedRow.targetCost || (row[key] ? String(row[key]) : '');
              }
              break;
          }
        }
        
        // Add file metadata
        mappedRow.fileName = filePath;
        mappedRow.originalFileName = originalName;
        mappedRow.fileType = fileExtension.toUpperCase().substring(1);
        
        return mappedRow;
      });
    }
    
    // Save all styles to database
    const savedStyles = await BestSellingStyle.insertMany(styles);
    
    res.json({ 
      success: true, 
      message: `Successfully uploaded ${savedStyles.length} styles from ${fileExtension.toUpperCase()} file`,
      styles: savedStyles 
    });
  } catch (err) {
    console.error('Error uploading best selling styles:', err);
    res.status(500).json({ error: 'Failed to upload and parse file', details: err.message });
  }
});

// Line Sheet Designers
app.get('/api/line-sheet-designers', (req, res) => {
  res.json([
    { name: 'Alex Designer', files: '01', date: '10/02/2025' },
    { name: 'Vivek Designer', files: '02', date: '10/02/2025' },
    { name: 'Ravi Designer', files: '05', date: '10/02/2025' },
  ]);
});

// Upload and parse Excel for Assortment Plan
app.post('/api/assortment-plans/upload', upload.single('file'), async (req, res) => {
  try {
    const filePath = req.file.path;
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(sheet);
    console.log('Raw Excel Rows:', rows);
    // Map rows to expected fields (adjust as needed)
    const details = rows.map(row => {
      const mappedRow = {};
      for (const key in row) {
        // Remove non-printable characters and then trim whitespace
        const cleanedKey = key.replace(/[^\x20-\x7E]/g, '').trim(); 
        console.log(`Processing key: '${key}', Cleaned key: '${cleanedKey}'`); // Log original and cleaned key
        switch (cleanedKey) {
          case 'Category':
            mappedRow.category = row[key] || '';
            break;
          case 'Range':
            mappedRow.range = row[key] || '';
            break;
          case 'MRP':
            mappedRow.mrp = row[key] ? String(row[key]) : '';
            break;
          case 'MIX':
            mappedRow.mix = row[key] ? String(row[key]) : '';
            break;
          case 'ASRP':
            mappedRow.asrp = row[key] ? String(row[key]) : '';
            break;
          case 'PP Segment': 
            mappedRow.ppSegment = row[key] || '';
            break;
          case 'Basic/Fashion':
            mappedRow.basicFashion = row[key] || '';
            break;
          case 'Discount':
            mappedRow.discount = row[key] ? String(row[key]) : '';
            break;
          case 'DEAPTH':
            mappedRow.depth = row[key] ? String(row[key]) : '';
            break;
          case 'QTY':
            mappedRow.qty = row[key] ? String(row[key]) : '';
            break;
          default:
            
            break;
        }
      }
      return mappedRow;
    });
    const plan = new AssortmentPlan({
      id: Date.now().toString(),
      season: req.body.season || '',
      addedDate: new Date().toLocaleDateString(),
      details
    });
    await plan.save();
    res.json({ success: true, plan });
  } catch (err) {
    res.status(500).json({ error: 'Failed to upload and parse file', details: err.message });
  }
});

// Get a single assortment plan by id
app.get('/api/assortment-plans/:id', async (req, res) => {
  try {
    const plan = await AssortmentPlan.findOne({ id: req.params.id });
    if (!plan) return res.status(404).json({ error: 'Plan not found' });
    res.json(plan);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch plan' });
  }
});

// Get all techpacks from MongoDB
app.get('/api/techpacks', async (req, res) => {
  try {
    const techpacks = await Techpack.find();
    res.json(techpacks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch techpacks' });
  }
});

// Upload a new techpack
app.post('/api/techpacks', async (req, res) => {
  try {
    const techpack = new Techpack(req.body);
    await techpack.save();
    const notification = {
      type: 'techpack_uploaded',
      brandManager: techpack.brandManager,
      name: techpack.name,
      _id: techpack._id,
      // ...any other fields you want
    };
    io.emit('notification', notification);
    res.status(201).json(techpack);
  } catch (err) {
    res.status(500).json({ error: 'Failed to upload techpack' });
  }
});

// Get comments for a techpack
app.get('/api/techpacks/:id/comments', async (req, res) => {
  try {
    const techpack = await Techpack.findById(req.params.id);
    if (!techpack) {
      return res.status(404).json({ error: 'Techpack not found' });
    }
    res.json(techpack.comments || []);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// Add a comment to a techpack
app.post('/api/techpacks/:id/comments', async (req, res) => {
  console.log('Received REST API comment request:', { id: req.params.id, body: req.body });
  try {
    const { sender, message } = req.body;
    const techpack = await Techpack.findById(req.params.id);
    if (!techpack) {
      console.error('Techpack not found with ID:', req.params.id);
      return res.status(404).json({ error: 'Techpack not found' });
    }
    
    const newComment = { sender, message, time: new Date() };
    techpack.comments.push(newComment);
    await techpack.save();
    console.log('Comment saved via REST API:', newComment);
    
    // Emit socket event for real-time updates
    io.emit('techpack_comment_added', { 
      techpackId: req.params.id, 
      comment: newComment 
    });
    console.log('Comment broadcasted via REST API');
    
    res.json(newComment);
  } catch (err) {
    console.error('Failed to add comment via REST API:', err);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Update techpack status
app.put('/api/techpacks/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const techpack = await Techpack.findById(req.params.id);
    if (!techpack) {
      return res.status(404).json({ error: 'Techpack not found' });
    }
    
    techpack.status = status;
    await techpack.save();
    
    // Emit socket event for real-time updates
    io.emit('techpack_status_updated', { 
      id: req.params.id, 
      status,
      techpack 
    });
    
    res.json(techpack);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Endpoint to fetch all techpacks with metadata and PDF link
app.get('/api/tech--packs', async (req, res) => {
  try {
    const techpacks = await Techpack.find({}, {
      pdfPath: 1, pdfOriginalName: 1, name: 1, description: 1, articletype: 1, colour: 1, fit: 1, gender: 1, printtechnique: 1, status: 1, brandManager: 1, styleId: 1, timestamp: 1, previewUrl: 1, totalPages: 1
    });
    const result = techpacks.map(tp => ({
      ...tp._doc,
      pdfUrl: tp.pdfPath ? `http://localhost:5000/${tp.pdfPath.replace(/\\/g, '/')}` : null
    }));
    res.json(result);
  } catch (err) {
    console.error(" Error fetching techpacks:", err);
    res.status(500).json({ error: 'Failed to retrieve techpacks' });
  }
});

// Get all line sheets (most recent first, limit 100)
app.get('/api/line-sheets', async (req, res) => {
  try {
    const lineSheets = await LineSheet.find().sort({ createdAt: -1 }).limit(100);
    res.json(lineSheets);
  } catch (err) {
    console.error('❌ Error fetching line sheets:', err);
    res.status(500).json({ error: 'Failed to fetch line sheets' });
  }
});

// Get a single line sheet by MongoDB _id
app.get('/api/line-sheets/:id', async (req, res) => {
  try {
    const ls = await LineSheet.findById(req.params.id);
    if (!ls) return res.status(404).json({ error: 'Line sheet not found' });

    // Ensure comments array exists
    if (!Array.isArray(ls.comments)) {
      ls.comments = [];
    }

    res.json({
      ...ls.toObject(),
      comments: ls.comments
    });
  } catch (error) {
    console.error('Error fetching line sheet:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get Line Sheet PDF (deprecated)
app.get('/api/line-sheets/:id/pdf', async (req, res) => {
  res.status(410).send('PDFs are no longer stored on disk. Please contact support if you need access.');
});

// Add a comment to a line sheet (REST API)
app.post('/api/line--sheets/:id/comments', async (req, res) => {
  console.log('Received REST API comment request (linesheet):', { id: req.params.id, body: req.body });
  try {
    const { sender, message } = req.body;
    const linesheet = await LineSheet.findOne({ id: req.params.id });
    if (!linesheet) {
      console.error('LineSheet not found with ID:', req.params.id);
      return res.status(404).json({ error: 'Line sheet not found' });
    }
    const newComment = { sender, message, time: new Date() };
    linesheet.comments.push(newComment);
    await linesheet.save();
    console.log('Comment saved via REST API (linesheet):', newComment);
    io.emit('linesheet_comment_added', { linesheetId: req.params.id, comment: newComment });
    console.log('Comment broadcasted via REST API (linesheet)');
    res.json(newComment);
  } catch (err) {
    console.error('Failed to add comment via REST API (linesheet):', err);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Get comments for a line sheet
app.get('/api/line--sheets/:id/comments', async (req, res) => {
  try {
    const linesheet = await LineSheet.findOne({ id: req.params.id });
    if (!linesheet) {
      return res.status(404).json({ error: 'Line sheet not found' });
    }
    res.json(linesheet.comments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// Endpoint to upload a line sheet (similar to techpacks)
app.post('/api/line--sheets/upload', upload.single('file'), async (req, res) => {
  try {
    const { id, season, description, articletype, gender, brandManager, styleId } = req.body; // Add fields as needed
    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const previewUrl = req.body.previewUrl; // Assuming frontend sends base64 preview

    const newLineSheet = new LineSheet({
      id: id || `LS_${Date.now()}`,
      season: season,
      name: originalName,
      description: description,
      articletype: articletype,
      gender: gender,
      brandManager: brandManager,
      status: 'SUBMITTED',
      timestamp: new Date(),
      pdfPath: filePath,
      pdfOriginalName: originalName,
      previewUrl: previewUrl, // Save the base64 preview
      totalPages: 1 // Assuming 1 page for now
    });

    await newLineSheet.save();
    io.emit('linesheet_uploaded', newLineSheet);
    res.status(201).json(newLineSheet);

  } catch (err) {
    console.error('Line Sheet upload error:', err);
    res.status(500).json({ error: 'Failed to upload line sheet', details: err.message });
  }
});

// Endpoint to fetch all line sheets with metadata and PDF link
app.get('/api/line--sheets', async (req, res) => {
  try {
    const linesheets = await LineSheet.find({}, {
      pdfPath: 1, pdfOriginalName: 1, name: 1, description: 1, articletype: 1, gender: 1, status: 1, brandManager: 1, timestamp: 1, previewUrl: 1, totalPages: 1, id: 1, season: 1, addedDate: 1, rowImages: 1 // <-- add rowImages
    });
    const result = linesheets.map(ls => ({
      ...ls._doc,
      pdfUrl: ls.pdfPath ? `http://localhost:5000/${ls.pdfPath.replace(/\\/g, '/')}` : null
    }));
    res.json(result);
  } catch (err) {
    console.error(" Error fetching line sheets:", err);
    res.status(500).json({ error: 'Failed to retrieve line sheets' });
  }
});

// Serve sample Excel file for Best Selling Styles
app.get('/api/best-selling-styles/sample', (req, res) => {
  try {
    // Create sample data
    const sampleData = [
      {
        'Style ID': '2308638',
        'Vendor Article No': 'AGIO-A8-E',
        'Sourcing Manager': 'John Manager',
        'Color': 'Fog blue',
        'Fabric type': 'Solid',
        'Fabric Patterns': 'Male',
        'Fabric content': '100% Cotton',
        'GSM': '300'
      },
      {
        'Style ID': '2308639',
        'Vendor Article No': 'AGIO-A9-F',
        'Sourcing Manager': 'Jane Manager',
        'Color': 'Navy',
        'Fabric type': 'Striped',
        'Fabric Patterns': 'Female',
        'Fabric content': '95% Cotton, 5% Spandex',
        'GSM': '280'
      },
      {
        'Style ID': '2308640',
        'Vendor Article No': 'AGIO-B1-G',
        'Sourcing Manager': 'Mike Manager',
        'Color': 'Black',
        'Fabric type': 'Solid',
        'Fabric Patterns': 'Unisex',
        'Fabric content': '100% Polyester',
        'GSM': '250'
      }
    ];

    // Create workbook and worksheet
    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(sampleData);
    
    // Add worksheet to workbook
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Best Selling Styles');
    
    // Set response headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="best-selling-styles-sample.xlsx"');
    
    // Write to buffer and send
    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    res.send(buffer);
  } catch (err) {
    console.error('Error generating sample file:', err);
    res.status(500).json({ error: 'Failed to generate sample file' });
  }
});

// Test endpoint to verify comment functionality
app.get('/api/test-comment/:techpackId', async (req, res) => {
  try {
    const techpack = await Techpack.findById(req.params.techpackId);
    if (!techpack) {
      return res.status(404).json({ error: 'Techpack not found' });
    }
    
    // Add a test comment
    const testComment = {
      sender: 'Test User',
      message: 'This is a test comment - ' + new Date().toISOString(),
      time: new Date()
    };
    
    techpack.comments.push(testComment);
    await techpack.save();
    
    // Emit socket event
    io.emit('techpack_comment_added', { 
      techpackId: req.params.techpackId, 
      comment: testComment 
    });
    
    res.json({ 
      success: true, 
      message: 'Test comment added',
      comment: testComment,
      totalComments: techpack.comments.length
    });
  } catch (err) {
    console.error('Test comment error:', err);
    res.status(500).json({ error: 'Failed to add test comment' });
  }
});

// Upload techpack endpoint
app.post('/api/tech--packs/upload', upload.single('file'), async (req, res) => {
  try {
    const { name, description, articletype, colour, fit, gender, printtechnique, brandManager, styleId } = req.body;
    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const previewUrl = req.body.previewUrl;

    const newTechpack = new Techpack({
      name: name || originalName,
      description: description || '',
      articletype: articletype || '',
      colour: colour || '',
      fit: fit || '',
      gender: gender || '',
      printtechnique: printtechnique || '',
      status: 'PENDING',
      brandManager: brandManager || 'Unknown',
      styleId: styleId || '',
      timestamp: new Date().toLocaleDateString(),
      pdfPath: filePath,
      pdfOriginalName: originalName,
      previewUrl: previewUrl,
      totalPages: 1
    });

    await newTechpack.save();
    
    // Emit Socket.IO event for real-time notification
    io.emit('techpack_uploaded', newTechpack);
    io.emit('notification', {
      type: 'techpack_uploaded',
      brandManager: newTechpack.brandManager,
      name: newTechpack.name,
      _id: newTechpack._id,
      // ...add any other fields as needed
    });
    
    res.status(201).json(newTechpack);

  } catch (err) {
    console.error('Techpack upload error:', err);
    res.status(500).json({ error: 'Failed to upload techpack', details: err.message });
  }
});

// Assign sourcing manager to selected best selling styles
app.post('/api/best-selling-styles/assign-manager', async (req, res) => {
  try {
    const { ids, manager } = req.body;
    if (!Array.isArray(ids) || !manager) {
      return res.status(400).json({ error: 'Invalid request' });
    }
    await BestSellingStyle.updateMany(
      { _id: { $in: ids } },
      { $set: { manager } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to assign sourcing manager' });
  }
});

app.get('/api/image/:id', (req, res) => {
  const imageId = req.params.id;
  const basePath = path.join(__dirname, 'uploads', imageId);
  if (fs.existsSync(basePath)) {
    return res.sendFile(basePath);
  }
  // Try common extensions
  const exts = ['.jpg', '.jpeg', '.png', '.webp'];
  for (const ext of exts) {
    const tryPath = basePath + ext;
    if (fs.existsSync(tryPath)) {
      return res.sendFile(tryPath);
    }
  }
  res.status(404).send('Image not found');
});

// Get all Pantone libraries from MongoDB
app.get('/api/pantone-libraries', async (req, res) => {
  try {
    const libraries = await PantoneLibrary.find();
    res.json(libraries);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch pantone libraries' });
  }
});

// Serve files from MongoDB GridFS by fileId (using 'attachments' bucket)
app.get('/api/file/:fileId', async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const bucket = new GridFSBucket(db, { bucketName: 'attachments' });
    let fileId;
    try {
      fileId = new mongoose.Types.ObjectId(req.params.fileId);
    } catch (err) {
      return res.status(400).send('Invalid file id');
    }
    const downloadStream = bucket.openDownloadStream(fileId);
    downloadStream.on('error', () => res.status(404).send('File not found'));
    downloadStream.pipe(res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all pantones
app.get('/api/pantones', async (req, res) => {
  try {
    const pantones = await Pantone.find();
    res.json(pantones);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch pantones' });
  }
});

// Get all pantones for a sourcing manager
app.get('/api/pantones/manager/:manager', async (req, res) => {
  try {
    const pantones = await Pantone.find({ manager: req.params.manager });
    res.json(pantones);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch pantones for manager' });
  }
});

// Get single pantone by id
app.get('/api/pantones/:id', async (req, res) => {
  try {
    const pantone = await Pantone.findById(req.params.id);
    if (!pantone) return res.status(404).json({ error: 'Not found' });
    res.json(pantone);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve pantone image (lab dip)
app.get('/api/pantones/:id/image', async (req, res) => {
  try {
    const pantone = await Pantone.findById(req.params.id);
    console.log('Pantone:', pantone ? pantone._id : 'not found', 'Image length:', pantone && pantone.image ? pantone.image.length : 'none');
    if (!pantone || !pantone.image) return res.status(404).send('Image not found');
    // If image is a data URL
    if (pantone.image.startsWith('data:image')) {
      const base64Data = pantone.image.split(',')[1];
      const mime = pantone.image.split(';')[0].split(':')[1];
      res.setHeader('Content-Type', mime);
      return res.end(Buffer.from(base64Data, 'base64'));
    }
    // If image is a raw base64 string (no data URL prefix)
    if (/^[A-Za-z0-9+/=]+$/.test(pantone.image.substring(0, 100))) {
      // Auto-detect JPEG or PNG
      let mime = 'image/jpeg';
      if (pantone.image.startsWith('iVBOR')) mime = 'image/png';
      res.setHeader('Content-Type', mime);
      return res.end(Buffer.from(pantone.image, 'base64'));
    }
    // If image is a file path, serve from uploads
    const imagePath = path.join(__dirname, 'uploads', pantone.image);
    if (fs.existsSync(imagePath)) {
      return res.sendFile(imagePath);
    }
    res.status(404).send('Image not found');
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PrintStrike endpoints
app.get('/api/printstrikes', async (req, res) => {
  try {
    const printstrikes = await PrintStrike.find();
    res.json(printstrikes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch print strikes' });
  }
});
app.get('/api/printstrikes/manager/:manager', async (req, res) => {
  try {
    const printstrikes = await PrintStrike.find({ manager: req.params.manager });
    res.json(printstrikes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch print strikes for manager' });
  }
});
app.get('/api/printstrikes/:id', async (req, res) => {
  try {
    const printstrike = await PrintStrike.findById(req.params.id);
    if (!printstrike) return res.status(404).json({ error: 'Not found' });
    res.json(printstrike);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/printstrikes/:id/image', async (req, res) => {
  try {
    const printstrike = await PrintStrike.findById(req.params.id);
    if (!printstrike || !printstrike.image) return res.status(404).send('Image not found');
    if (printstrike.image.startsWith('data:image')) {
      const base64Data = printstrike.image.split(',')[1];
      const mime = printstrike.image.split(';')[0].split(':')[1];
      res.setHeader('Content-Type', mime);
      return res.end(Buffer.from(base64Data, 'base64'));
    }
    if (/^[A-Za-z0-9+/=]+$/.test(printstrike.image.substring(0, 100))) {
      let mime = 'image/jpeg';
      if (printstrike.image.startsWith('iVBOR')) mime = 'image/png';
      res.setHeader('Content-Type', mime);
      return res.end(Buffer.from(printstrike.image, 'base64'));
    }
    const imagePath = path.join(__dirname, 'uploads', printstrike.image);
    if (fs.existsSync(imagePath)) {
      return res.sendFile(imagePath);
    }
    res.status(404).send('Image not found');
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// PreProduction endpoints
app.get('/api/preproductions', async (req, res) => {
  try {
    const preproductions = await PreProduction.find();
    res.json(preproductions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch preproductions' });
  }
});
app.get('/api/preproductions/manager/:manager', async (req, res) => {
  try {
    const preproductions = await PreProduction.find({ manager: req.params.manager });
    res.json(preproductions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch preproductions for manager' });
  }
});
app.get('/api/preproductions/:id', async (req, res) => {
  try {
    const preproduction = await PreProduction.findById(req.params.id);
    if (!preproduction) return res.status(404).json({ error: 'Not found' });
    res.json(preproduction);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get('/api/preproductions/:id/image', async (req, res) => {
  try {
    const preproduction = await PreProduction.findById(req.params.id);
    if (!preproduction || !preproduction.image) return res.status(404).send('Image not found');
    if (preproduction.image.startsWith('data:image')) {
      const base64Data = preproduction.image.split(',')[1];
      const mime = preproduction.image.split(';')[0].split(':')[1];
      res.setHeader('Content-Type', mime);
      return res.end(Buffer.from(base64Data, 'base64'));
    }
    if (/^[A-Za-z0-9+/=]+$/.test(preproduction.image.substring(0, 100))) {
      let mime = 'image/jpeg';
      if (preproduction.image.startsWith('iVBOR')) mime = 'image/png';
      res.setHeader('Content-Type', mime);
      return res.end(Buffer.from(preproduction.image, 'base64'));
    }
    const imagePath = path.join(__dirname, 'uploads', preproduction.image);
    if (fs.existsSync(imagePath)) {
      return res.sendFile(imagePath);
    }
    res.status(404).send('Image not found');
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
}); 