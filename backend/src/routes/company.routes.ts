import { Router } from 'express';
import {
  createCompany,
  updateCompany,
  saveShareholders,
  getAllCompanies,
  getCompanyById,
} from '../controllers/company.controller';
import { validateCreateCompany, validateShareholders } from '../middleware/validation';

const router = Router();

router.get('/', getAllCompanies);
router.get('/:id', getCompanyById);
router.post('/', validateCreateCompany, createCompany);
router.put('/:id', validateCreateCompany, updateCompany);
router.post('/:id/shareholders', validateShareholders, saveShareholders);

export default router;
