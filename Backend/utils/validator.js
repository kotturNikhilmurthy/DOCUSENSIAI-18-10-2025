import Joi from 'joi';

/**
 * Validation schemas for different document types
 */

export const invoiceSchema = Joi.object({
  invoiceNumber: Joi.string().optional().allow('', null),
  amount: Joi.number().positive().optional().allow(null),
  vendor: Joi.string().optional().allow('', null),
  date: Joi.alternatives().try(Joi.date(), Joi.string()).optional().allow('', null),
  dueDate: Joi.alternatives().try(Joi.date(), Joi.string()).optional().allow('', null),
  currency: Joi.string().optional().allow('', null),
  taxAmount: Joi.number().min(0).optional().allow(null),
  totalAmount: Joi.number().min(0).optional().allow(null),
});

export const payslipSchema = Joi.object({
  employeeId: Joi.string().optional().allow('', null),
  name: Joi.string().optional().allow('', null),
  amount: Joi.number().positive().optional().allow(null),
  date: Joi.alternatives().try(Joi.date(), Joi.string()).optional().allow('', null),
});

export const employeeFormSchema = Joi.object({
  name: Joi.string().optional().allow('', null),
  employeeId: Joi.string().optional().allow('', null),
  email: Joi.string().email().optional().allow('', null),
  department: Joi.string().optional().allow('', null),
  designation: Joi.string().optional().allow('', null),
});

/**
 * Validate extracted fields based on document type
 */
export const validateDocument = (documentType, extractedFields) => {
  const errors = [];
  const warnings = [];

  try {
    let schema;
    let dataToValidate = {};

    switch (documentType) {
      case 'Invoice':
        schema = invoiceSchema;
        dataToValidate = {
          invoiceNumber: extractedFields.financeData?.invoiceNumber?.value,
          amount: extractedFields.financeData?.amount?.value ? 
            parseFloat(extractedFields.financeData.amount.value) : undefined,
          vendor: extractedFields.financeData?.vendor?.value,
          date: extractedFields.financeData?.date?.value,
          dueDate: extractedFields.financeData?.dueDate?.value,
          currency: extractedFields.financeData?.currency?.value,
          taxAmount: extractedFields.financeData?.taxAmount?.value ?
            parseFloat(extractedFields.financeData.taxAmount.value) : undefined,
        };
        break;

      case 'Payslip':
        schema = payslipSchema;
        dataToValidate = {
          employeeId: extractedFields.employeeInfo?.employeeId?.value,
          name: extractedFields.employeeInfo?.name?.value,
          amount: extractedFields.financeData?.amount?.value ?
            parseFloat(extractedFields.financeData.amount.value) : undefined,
          date: extractedFields.financeData?.date?.value,
        };
        break;

      case 'Employee Form':
        schema = employeeFormSchema;
        dataToValidate = {
          name: extractedFields.employeeInfo?.name?.value,
          employeeId: extractedFields.employeeInfo?.employeeId?.value,
          email: extractedFields.employeeInfo?.email?.value,
          department: extractedFields.employeeInfo?.department?.value,
          designation: extractedFields.employeeInfo?.designation?.value,
        };
        break;

      default:
        // For other document types, do basic validation
        return {
          isValid: true,
          errors: [],
          warnings: ['Document type not specifically validated'],
        };
    }

    // Perform validation
    const { error } = schema.validate(dataToValidate, { abortEarly: false });

    if (error) {
      error.details.forEach((detail) => {
        // Downgrade missing field errors to warnings instead of errors
        if (detail.type === 'any.required' || detail.message.includes('required')) {
          warnings.push(`Missing field: ${detail.path.join('.')}`);
        } else {
          errors.push({
            field: detail.path.join('.'),
            message: detail.message,
            severity: 'medium',
          });
        }
      });
    }

    // Check confidence levels and add warnings
    const allFields = { ...extractedFields.employeeInfo, ...extractedFields.financeData };
    Object.entries(allFields).forEach(([key, value]) => {
      if (value && value.confidence !== undefined) {
        if (value.confidence < 70) {
          warnings.push(`Low confidence (${value.confidence}%) for field: ${key}`);
        }
        // Warn about empty values with high confidence (likely extraction errors)
        if (!value.value && value.confidence > 50) {
          warnings.push(`Field ${key} has confidence but no value`);
        }
      }
    });

  } catch (err) {
    errors.push({
      field: 'validation',
      message: `Validation error: ${err.message}`,
      severity: 'high',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    validatedAt: new Date(),
  };
};

/**
 * Apply custom validation rules
 */
export const applyCustomRules = (extractedFields, rules) => {
  const errors = [];
  const warnings = [];

  rules.forEach((rule) => {
    if (!rule.isActive) return;

    const fieldValue = getFieldValue(extractedFields, rule.fieldName);

    if (!fieldValue) {
      if (rule.validationType === 'required') {
        errors.push({
          field: rule.fieldName,
          message: rule.validationConfig.errorMessage || `${rule.fieldName} is required`,
          severity: 'high',
        });
      }
      return;
    }

    switch (rule.validationType) {
      case 'pattern':
        if (rule.validationConfig.pattern) {
          const regex = new RegExp(rule.validationConfig.pattern);
          if (!regex.test(fieldValue)) {
            errors.push({
              field: rule.fieldName,
              message: rule.validationConfig.errorMessage || `${rule.fieldName} does not match required pattern`,
              severity: 'medium',
            });
          }
        }
        break;

      case 'range':
        const numValue = parseFloat(fieldValue);
        if (!isNaN(numValue)) {
          if (rule.validationConfig.min !== undefined && numValue < rule.validationConfig.min) {
            errors.push({
              field: rule.fieldName,
              message: `${rule.fieldName} must be at least ${rule.validationConfig.min}`,
              severity: 'medium',
            });
          }
          if (rule.validationConfig.max !== undefined && numValue > rule.validationConfig.max) {
            errors.push({
              field: rule.fieldName,
              message: `${rule.fieldName} must be at most ${rule.validationConfig.max}`,
              severity: 'medium',
            });
          }
        }
        break;

      case 'minLength':
        if (fieldValue.length < rule.validationConfig.minLength) {
          errors.push({
            field: rule.fieldName,
            message: `${rule.fieldName} must be at least ${rule.validationConfig.minLength} characters`,
            severity: 'low',
          });
        }
        break;

      case 'maxLength':
        if (fieldValue.length > rule.validationConfig.maxLength) {
          errors.push({
            field: rule.fieldName,
            message: `${rule.fieldName} must be at most ${rule.validationConfig.maxLength} characters`,
            severity: 'low',
          });
        }
        break;

      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(fieldValue)) {
          errors.push({
            field: rule.fieldName,
            message: `${rule.fieldName} must be a valid email`,
            severity: 'medium',
          });
        }
        break;
    }
  });

  return { errors, warnings };
};

/**
 * Helper function to get field value from extracted data
 */
const getFieldValue = (extractedFields, fieldName) => {
  // Check in employeeInfo
  if (extractedFields.employeeInfo && extractedFields.employeeInfo[fieldName]) {
    return extractedFields.employeeInfo[fieldName].value;
  }
  
  // Check in financeData
  if (extractedFields.financeData && extractedFields.financeData[fieldName]) {
    return extractedFields.financeData[fieldName].value;
  }
  
  return null;
};

export default {
  validateDocument,
  applyCustomRules,
  invoiceSchema,
  payslipSchema,
  employeeFormSchema,
};
