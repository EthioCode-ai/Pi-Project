
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { db } = require('./database');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = `uploads/drivers/${req.user.userId}`;
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept images and PDFs only
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only image files and PDFs are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

// Driver verification statuses
const VERIFICATION_STATUS = {
  PENDING: 'pending',
  UNDER_REVIEW: 'under_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  EXPIRED: 'expired'
};

class DriverVerificationService {
  // Submit driver application
  static async submitApplication(userId, applicationData) {
    const {
      firstName, lastName, dateOfBirth, ssn, email, phone, address,
      licenseNumber, licenseState, licenseValidUntil,
      vehicleMake, vehicleModel, vehicleYear, licensePlate, vehicleColor, vehicleVin,
      insuranceCompany, policyNumber, insuranceExpiryDate,
      registrationExpiryDate,
      bankName, routingNumber, accountNumber, accountHolderName,
      emergencyContactName, emergencyContactPhone,
      backgroundCheckConsent, termsAccepted, dataProcessingConsent
    } = applicationData;

    try {
      // Insert driver application
      const result = await db.query(`
        INSERT INTO driver_applications (
          user_id, first_name, last_name, date_of_birth, ssn, address,
          license_number, license_state, license_valid_until,
          vehicle_make, vehicle_model, vehicle_year, license_plate, vehicle_color, vehicle_vin,
          insurance_company, policy_number, insurance_expiry_date,
          registration_expiry_date,
          bank_name, routing_number, account_number, account_holder_name,
          emergency_contact_name, emergency_contact_phone,
          background_check_consent, terms_accepted, data_processing_consent,
          status, submitted_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
          $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28,
          $29, CURRENT_TIMESTAMP
        ) RETURNING id
      `, [
        userId, firstName, lastName, dateOfBirth, ssn, address,
        licenseNumber, licenseState, licenseValidUntil,
        vehicleMake, vehicleModel, vehicleYear, licensePlate, vehicleColor, vehicleVin,
        insuranceCompany, policyNumber, insuranceExpiryDate,
        registrationExpiryDate,
        bankName, routingNumber, accountNumber, accountHolderName,
        emergencyContactName, emergencyContactPhone,
        backgroundCheckConsent, termsAccepted, dataProcessingConsent,
        VERIFICATION_STATUS.PENDING
      ]);

      const applicationId = result.rows[0].id;

      // Update user type to driver
      await db.query(
        'UPDATE users SET user_type = $1 WHERE id = $2',
        ['driver', userId]
      );

      return { applicationId, status: VERIFICATION_STATUS.PENDING };
    } catch (error) {
      throw new Error(`Application submission failed: ${error.message}`);
    }
  }

  // Upload documents
  static async uploadDocument(userId, documentType, filePath) {
    try {
      const result = await db.query(`
        INSERT INTO driver_documents (user_id, document_type, file_path, uploaded_at)
        VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
        RETURNING id
      `, [userId, documentType, filePath]);

      return result.rows[0].id;
    } catch (error) {
      throw new Error(`Document upload failed: ${error.message}`);
    }
  }

  // Get verification status
  static async getVerificationStatus(userId) {
    try {
      const application = await db.query(
        'SELECT * FROM driver_applications WHERE user_id = $1 ORDER BY submitted_at DESC LIMIT 1',
        [userId]
      );

      const documents = await db.query(
        'SELECT document_type, file_path, uploaded_at FROM driver_documents WHERE user_id = $1',
        [userId]
      );

      return {
        application: application.rows[0] || null,
        documents: documents.rows,
        status: application.rows[0]?.status || 'not_submitted'
      };
    } catch (error) {
      throw new Error(`Failed to get verification status: ${error.message}`);
    }
  }

  // Background check simulation
  static async initiateBackgroundCheck(userId) {
    try {
      // In production, integrate with background check service
      // For now, simulate the process
      const checkId = `bgc_${Date.now()}_${userId}`;
      
      await db.query(`
        INSERT INTO background_checks (user_id, check_id, status, initiated_at)
        VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
      `, [userId, checkId, 'in_progress']);

      // Simulate background check completion (in production, this would be a webhook)
      setTimeout(async () => {
        const passed = Math.random() > 0.1; // 90% pass rate for simulation
        await db.query(`
          UPDATE background_checks 
          SET status = $1, completed_at = CURRENT_TIMESTAMP, passed = $2
          WHERE check_id = $3
        `, [passed ? 'completed' : 'failed', passed, checkId]);
      }, 30000); // 30 seconds simulation

      return { checkId, status: 'in_progress' };
    } catch (error) {
      throw new Error(`Background check initiation failed: ${error.message}`);
    }
  }

  // Vehicle inspection scheduling
  static async scheduleInspection(userId, preferredDate, preferredTime) {
    try {
      const inspectionId = `insp_${Date.now()}_${userId}`;
      
      await db.query(`
        INSERT INTO vehicle_inspections (user_id, inspection_id, preferred_date, preferred_time, status, scheduled_at)
        VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
      `, [userId, inspectionId, preferredDate, preferredTime, 'scheduled']);

      return { inspectionId, status: 'scheduled' };
    } catch (error) {
      throw new Error(`Inspection scheduling failed: ${error.message}`);
    }
  }

  // Update verification status (admin function)
  static async updateVerificationStatus(userId, status, reason = null) {
    try {
      await db.query(`
        UPDATE driver_applications 
        SET status = $1, review_reason = $2, reviewed_at = CURRENT_TIMESTAMP
        WHERE user_id = $3
      `, [status, reason, userId]);

      if (status === VERIFICATION_STATUS.APPROVED) {
        // Enable driver functionality
        await db.query(
          'UPDATE users SET driver_approved = true WHERE id = $1',
          [userId]
        );
      }

      return { status, reason };
    } catch (error) {
      throw new Error(`Status update failed: ${error.message}`);
    }
  }
}

module.exports = {
  DriverVerificationService,
  upload,
  VERIFICATION_STATUS
};
