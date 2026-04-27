const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const documentsRoute = require('../routes/documents');
const Document = require('../models/Document');
const Bill = require('../models/Bill');

// Mock Auth Middleware
jest.mock('../middleware/auth', () => (req, res, next) => {
    req.user = { id: '507f1f77bcf86cd799439011', role: 'tenant' };
    next();
});

const app = express();
app.use(express.json());
app.use('/api/documents', documentsRoute);

describe('DELETE /api/documents/:id', () => {
    let tenantId;
    let docId;
    let billId;

    beforeEach(async () => {
        tenantId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');
        docId = new mongoose.Types.ObjectId();

        // Create a dummy document
        await Document.create({
            _id: docId,
            tenant: tenantId,
            tenantName: 'TestUser',
            documentName: 'TestDoc.pdf',
            pages: ['Page 1 content']
        });

        // Create a dummy bill linked to the document
        const bill = await Bill.create({
            document: docId,
            tenant: tenantId,
            year: 2023,
            billType: 'heizung',
            abrechnung: {
                heizkosten_gesamt: 500
            }
        });
        billId = bill._id;
    });

    it('should delete keys (document and bill) successfully', async () => {
        const res = await request(app).delete(`/api/documents/${docId}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.message).toBe('Document removed');

        // Verify Deletion in DB
        const docInDb = await Document.findById(docId);
        expect(docInDb).toBeNull();

        const billInDb = await Bill.findById(billId);
        expect(billInDb).toBeNull();
    });

    it('should return 404 if document does not exist', async () => {
        const fakeId = new mongoose.Types.ObjectId();
        const res = await request(app).delete(`/api/documents/${fakeId}`);

        expect(res.statusCode).toBe(404);
    });
});
