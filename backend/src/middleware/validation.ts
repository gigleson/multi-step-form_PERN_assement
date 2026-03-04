import { Request, Response, NextFunction } from 'express';
import { body, param, validationResult } from 'express-validator';

const handleValidationErrors = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: (e as any).path, message: e.msg })),
    });
    return;
  }
  next();
};

export const validateCreateCompany = [
  body('company_name')
    .trim()
    .notEmpty().withMessage('Company name is required')
    .isLength({ max: 255 }).withMessage('Must be ≤ 255 characters'),
  body('num_shareholders')
    .isInt({ min: 1, max: 100 })
    .withMessage('Must be between 1 and 100'),
  body('total_capital')
    .isFloat({ min: 0 })
    .withMessage('Must be a non-negative number'),
  handleValidationErrors,
];

export const validateShareholders = [
  param('id').isInt({ min: 1 }).withMessage('Invalid company ID'),
  body('shareholders')
    .isArray({ min: 1 }).withMessage('Shareholders must be a non-empty array'),
  body('shareholders.*.first_name')
    .trim().notEmpty().withMessage('First name is required')
    .isLength({ max: 100 }).withMessage('Must be ≤ 100 characters'),
  body('shareholders.*.last_name')
    .trim().notEmpty().withMessage('Last name is required')
    .isLength({ max: 100 }).withMessage('Must be ≤ 100 characters'),
  body('shareholders.*.nationality')
    .trim().notEmpty().withMessage('Nationality is required')
    .isLength({ max: 100 }).withMessage('Must be ≤ 100 characters'),
  handleValidationErrors,
];
