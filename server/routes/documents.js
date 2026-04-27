const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Document = require('../models/Document');
const User = require('../models/User');
const Bill = require('../models/Bill');
const Apartment = require('../models/Apartment');
const { processDocument, extractDateFromText } = require('../services/ocrService');
const { processGemini } = require('../services/gemini');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Multer Setup
// Multer Setup
const os = require('os');
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Use system temp directory for Vercel/Lambda compatibility
        // Local: /tmp or equivalent
        // Vercel: /tmp
        const dir = os.tmpdir();
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// @route   POST api/documents/upload
// @desc    Upload a document and process it
// @access  Private
router.post('/upload', auth, upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    const billType = req.body.billType || 'hausgeld';
    let buildingId = req.body.buildingId || null;
    let apartmentId = req.body.apartmentId || null;

    // For tenant users, auto-assign their registered apartment and building
    if (req.user.role === 'tenant') {
        try {
            const tenantApartment = await Apartment.findOne({ tenant: req.user.id }).populate('building');
            if (tenantApartment) {
                apartmentId = tenantApartment._id;
                buildingId = tenantApartment.building._id || tenantApartment.building;
            }
        } catch (lookupErr) {
            console.error('Error looking up tenant apartment:', lookupErr);
        }
    }

    // Check for duplicate document
    const existingDoc = await Document.findOne({
        tenant: req.user.id,
        documentName: req.file.originalname
    });

    if (existingDoc) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        return res.status(409).json({ message: 'Duplicate document: A file with this name already exists.' });
    }

    try {
        const { fullText, pages } = await processDocument(req.file.path);
        const extractedData = extractDateFromText(fullText);
        const user = await User.findById(req.user.id);

        let extractionText = fullText;
        if (!extractionText || extractionText.length < 100) {
            extractionText = pages.slice(0, 3).join('\n\n');
        }

        let geminiResult = null;
        let geminiErrorMsg = null;
        try {
            geminiResult = await processGemini(extractionText, billType);
        } catch (geminiError) {
            console.error("Gemini Unified Extraction Failed:", geminiError.message);
            geminiErrorMsg = geminiError.message;
            if (geminiErrorMsg.includes('429')) {
                geminiErrorMsg = 'AI-Service überlastet (Quota Exceeded). Bitte später erneut versuchen.';
            }
        }

        const newDoc = new Document({
            tenant: req.user.id,
            tenantName: user.username,
            documentName: req.file.originalname,
            date: extractedData.date || null,
            pages: pages.slice(0, 5),
            building: buildingId,
            apartment: apartmentId
        });
        const savedDoc = await newDoc.save();

        let savedBill = null;
        let responsePayload = {
            document: savedDoc,
            bill: null,
            message: "File uploaded successfully.",
            errors: []
        };

        if (geminiErrorMsg) {
            responsePayload.message = `Upload erfolgreich, aber Analyse fehlgeschlagen: ${geminiErrorMsg}`;
        } else if (geminiResult && geminiResult.errors_found && geminiResult.errors_found.length > 0) {
            responsePayload.message = "Errors found during audit. Please check details.";
            responsePayload.errors = geminiResult.errors_found;
        } else {
            responsePayload.message = "All clear - Document processed and audited successfully.";
        }

        const billData = geminiResult ? (geminiResult.abrechnung_database || geminiResult.abrechnung) : null;

        if (billData) {
            const billPayload = {
                document: savedDoc._id,
                tenant: req.user.id,
                abrechnung: billData,
                document_info: geminiResult.document_info,
                anomalies: geminiResult.errors_found || [],
                billType: billType,
                building: buildingId,
                apartment: apartmentId
            };

            try {
                const newBill = new Bill(billPayload);
                savedBill = await newBill.save();
                responsePayload.bill = savedBill;

                // Automatic Comparison — only compare with previous bill for SAME apartment + building
                const query = {
                    tenant: req.user.id,
                    _id: { $ne: savedBill._id },
                    billType: billType
                };

                // Filter by apartment (most specific) — don't compare Apartment A with Apartment B
                if (apartmentId) {
                    query.apartment = apartmentId;
                }
                // Also filter by building if set
                if (buildingId) {
                    query.building = buildingId;
                }

                const previousBill = await Bill.findOne(query).sort({ createdAt: -1 }).lean();

                if (previousBill && previousBill.abrechnung && billData) {
                    const yearOverYearAnalysis = [];
                    const currentAbrechnung = billData;
                    const previousAbrechnung = previousBill.abrechnung;

                    let fieldsToCompare;
                    if (billType === 'heizung') {
                        fieldsToCompare = ['heizkosten_gesamt', 'grundkosten', 'verbrauchskosten', 'warmwasserkosten', 'verbrauchseinheiten', 'final_balance'];
                    } else if (billType === 'energie') {
                        fieldsToCompare = ['brennstoffkosten', 'heizkosten_gesamt', 'warmwasserkosten', 'kaltwasserkosten', 'niederschlagswasser', 'co2_kostenanteil', 'ihr_kostenanteil', 'final_balance'];
                    } else if (billType === 'nebenkosten') {
                        fieldsToCompare = ['frischwasser', 'abwasser', 'muellgebuehren', 'hausmeister', 'heizkosten', 'summe_umlagefaehig_ohne_heizung', 'vorauszahlungen', 'final_balance'];
                    } else {
                        fieldsToCompare = ['betriebskosten_umlagefaehig', 'betriebskosten_nicht_umlagefaehig', 'heizkosten', 'advance_total', 'final_balance'];
                    }

                    for (const field of fieldsToCompare) {
                        let comparisonPrevValue = parseFloat(previousAbrechnung[field]) || 0;
                        const comparisonCurrValue = parseFloat(currentAbrechnung[field]) || 0;

                        if (Math.abs(comparisonPrevValue) < 0.01 && Math.abs(comparisonCurrValue) < 0.01) continue;

                        const isNewField = comparisonPrevValue === 0 && comparisonCurrValue > 0;
                        let deviationPercent = 0;
                        if (!isNewField && comparisonPrevValue !== 0) {
                            deviationPercent = ((comparisonCurrValue - comparisonPrevValue) / Math.abs(comparisonPrevValue)) * 100;
                        }
                        const flagged = !isNewField && Math.abs(deviationPercent) > 10;

                        yearOverYearAnalysis.push({
                            category: field.replace(/_/g, ' '),
                            previousYear: comparisonPrevValue,
                            currentYear: comparisonCurrValue,
                            deviationPercent: isNewField ? null : Math.round(deviationPercent * 100) / 100,
                            flagged
                        });
                    }

                    if (yearOverYearAnalysis.length > 0) {
                        savedBill = await Bill.findByIdAndUpdate(savedBill._id, { yearOverYearAnalysis }, { new: true });
                        responsePayload.bill = savedBill;
                    }
                }
            } catch (saveErr) {
                console.error("Error saving bill:", saveErr);
            }
        }


        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.json(responsePayload);
    } catch (err) {
        console.error('Upload Error:', err);
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        res.status(500).send('Server Error');
    }
});

router.get('/', auth, async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'admin' || req.user.role === 'property_manager') {
            if (req.query.buildingId) {
                query.building = req.query.buildingId;
            }
            if (req.query.tenant) query.tenant = req.query.tenant;
        } else {
            query = { tenant: req.user.id };
        }
        const docs = await Document.find(query).sort({ uploadDate: -1 }).lean();
        const docsWithBills = await Promise.all(docs.map(async (doc) => {
            const bill = await Bill.findOne({ document: doc._id }).lean();
            return { ...doc, bill };
        }));
        res.json(docsWithBills);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

router.get('/:id', auth, async (req, res) => {
    try {
        const doc = await Document.findById(req.params.id).lean();
        if (!doc) return res.status(404).json({ message: 'Document not found' });
        if (doc.tenant.toString() !== req.user.id && req.user.role === 'tenant') {
            return res.status(401).json({ message: 'Not authorized' });
        }
        const bill = await Bill.findOne({ document: doc._id }).lean();
        res.json({ ...doc, bill });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        const doc = await Document.findById(req.params.id);
        if (!doc) return res.status(404).json({ message: 'Document not found' });
        if (doc.tenant.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'property_manager') {
            return res.status(401).json({ message: 'Not authorized' });
        }
        await Bill.findOneAndDelete({ document: doc._id });
        await Document.findByIdAndDelete(req.params.id);
        res.json({ message: 'Document removed' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

router.post('/compare', auth, async (req, res) => {
    const { currentBillId, previousBillId } = req.body;
    try {
        const currentBill = await Bill.findById(currentBillId);
        const previousBill = await Bill.findById(previousBillId);
        if (!currentBill || !previousBill) return res.status(404).json({ message: 'Bills not found' });

        const currentBillType = currentBill.billType || 'hausgeld';
        const previousBillType = previousBill.billType || 'hausgeld';
        if (currentBillType !== previousBillType) {
            return res.status(400).json({ message: `Cannot compare ${currentBillType} with ${previousBillType}` });
        }

        const comparison = [];
        let fields = [];
        if (currentBillType === 'heizung') fields = ['heizkosten_gesamt', 'grundkosten', 'verbrauchskosten', 'warmwasserkosten', 'verbrauchseinheiten', 'final_balance'];
        else if (currentBillType === 'energie') fields = ['brennstoffkosten', 'heizkosten_gesamt', 'warmwasserkosten', 'kaltwasserkosten', 'niederschlagswasser', 'co2_kostenanteil', 'ihr_kostenanteil', 'final_balance'];
        else if (currentBillType === 'nebenkosten') fields = ['frischwasser', 'abwasser', 'muellgebuehren', 'hausmeister', 'heizkosten', 'summe_umlagefaehig_ohne_heizung', 'vorauszahlungen', 'final_balance'];
        else fields = ['betriebskosten_umlagefaehig', 'betriebskosten_nicht_umlagefaehig', 'heizkosten', 'advance_total', 'final_balance'];

        for (const field of fields) {
            const currentValue = currentBill.abrechnung?.[field] || 0;
            const previousValue = previousBill.abrechnung?.[field] || 0;
            let dev = 0;
            if (previousValue !== 0) dev = ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
            else if (currentValue !== 0) dev = 100;
            comparison.push({
                category: field.replace(/_/g, ' '),
                previousYear: previousValue,
                currentYear: currentValue,
                deviationPercent: Math.round(dev * 100) / 100,
                flagged: Math.abs(dev) > 10
            });
        }
        currentBill.yearOverYearAnalysis = comparison;
        await currentBill.save();
        res.json({ message: 'Comparison completed', comparison, flaggedCount: comparison.filter(c => c.flagged).length });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

router.delete('/:id/anomalies/:index', auth, async (req, res) => {
    try {
        const doc = await Document.findById(req.params.id).lean();
        if (!doc) return res.status(404).json({ message: 'Document not found' });

        // Authorization: only document owner, admin, or property_manager
        if (doc.tenant.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'property_manager') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const bill = await Bill.findOne({ document: req.params.id });
        const index = parseInt(req.params.index);
        if (!bill || !bill.anomalies[index]) return res.status(404).json({ message: 'Anomaly not found' });
        bill.anomalies.splice(index, 1);
        await bill.save();
        res.json({ ...doc, bill });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
