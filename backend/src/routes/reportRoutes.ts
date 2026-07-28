import { Router } from 'express';
import { generatePdfIncidentReport, exportCsvIncidentsReport } from '../controllers/reportController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/pdf', authenticateToken, generatePdfIncidentReport);
router.post('/csv', authenticateToken, exportCsvIncidentsReport);

export default router;
