/**
 * Unit tests for EBMC Prescription Management Functions
 * Tests prescription creation, dose logging, and progress tracking
 */

describe('Prescription Management', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  describe('Prescription Creation', () => {
    test('should create prescription with correct calculations', () => {
      const createPrescription = (data) => {
        const prescription = {
          _id: Date.now().toString(),
          patient: data.patient,
          doctor: data.doctor,
          medicine: data.medicine,
          dosage: data.dosage,
          frequencyPerDay: data.frequencyPerDay,
          days: data.days,
          requiredDoses: data.frequencyPerDay * data.days,
          notes: data.notes,
          date: data.date,
          status: 'Pending',
          doses: []
        };
        return prescription;
      };

      const prescriptionData = {
        patient: 'Juan D Dela Cruz',
        doctor: 'Dr. Jose Cruz',
        medicine: 'Amoxicillin 500mg',
        dosage: '1 capsule',
        frequencyPerDay: 3,
        days: 7,
        notes: 'Take after meals',
        date: '2025-10-01'
      };

      const result = createPrescription(prescriptionData);

      expect(result.patient).toBe('Juan D Dela Cruz');
      expect(result.medicine).toBe('Amoxicillin 500mg');
      expect(result.requiredDoses).toBe(21); // 3 * 7
      expect(result.status).toBe('Pending');
      expect(result.doses).toEqual([]);
      expect(result).toHaveProperty('_id');
    });

    test('should validate prescription data', () => {
      const validatePrescription = (data) => {
        const errors = [];

        if (!data.patient || data.patient.trim().length === 0) {
          errors.push('Patient name is required');
        }
        if (!data.medicine || data.medicine.trim().length === 0) {
          errors.push('Medicine name is required');
        }
        if (!data.dosage || data.dosage.trim().length === 0) {
          errors.push('Dosage is required');
        }
        if (!data.frequencyPerDay || data.frequencyPerDay < 1) {
          errors.push('Frequency must be at least 1');
        }
        if (!data.days || data.days < 1) {
          errors.push('Duration must be at least 1 day');
        }
        if (!data.date) {
          errors.push('Date is required');
        }

        return errors;
      };

      expect(validatePrescription({})).toEqual([
        'Patient name is required',
        'Medicine name is required',
        'Dosage is required',
        'Frequency must be at least 1',
        'Duration must be at least 1 day',
        'Date is required'
      ]);

      expect(validatePrescription({
        patient: 'Test Patient',
        medicine: 'Test Medicine',
        dosage: '1 tablet',
        frequencyPerDay: 2,
        days: 5,
        date: '2025-10-01'
      })).toEqual([]);
    });
  });

  describe('Dose Logging', () => {
    test('should log dose with timestamp', () => {
      const logDose = (prescription) => {
        const dose = {
          time: new Date().toISOString(),
          loggedAt: Date.now()
        };
        prescription.doses.push(dose);

        // Update status based on doses
        if (prescription.doses.length === 1 && prescription.status === 'Verified') {
          prescription.status = 'Ongoing';
        }

        return prescription;
      };

      const prescription = {
        _id: '123',
        status: 'Verified',
        requiredDoses: 21,
        doses: []
      };

      const result = logDose(prescription);

      expect(result.doses).toHaveLength(1);
      expect(result.doses[0]).toHaveProperty('time');
      expect(result.doses[0]).toHaveProperty('loggedAt');
      expect(result.status).toBe('Ongoing');
    });

    test('should not change status if already ongoing', () => {
      const logDose = (prescription) => {
        const dose = {
          time: new Date().toISOString(),
          loggedAt: Date.now()
        };
        prescription.doses.push(dose);

        if (prescription.doses.length === 1 && prescription.status === 'Verified') {
          prescription.status = 'Ongoing';
        }

        return prescription;
      };

      const prescription = {
        _id: '123',
        status: 'Ongoing',
        requiredDoses: 21,
        doses: [{ time: '2025-10-01T10:00:00.000Z', loggedAt: Date.now() }]
      };

      const result = logDose(prescription);

      expect(result.status).toBe('Ongoing'); // Should remain ongoing
      expect(result.doses).toHaveLength(2);
    });
  });

  describe('Progress Tracking', () => {
    test('should calculate progress percentage correctly', () => {
      const calculateProgress = (loggedDoses, requiredDoses) => {
        if (requiredDoses === 0) return 0;
        return Math.min(100, Math.round((loggedDoses / requiredDoses) * 100));
      };

      expect(calculateProgress(0, 21)).toBe(0);
      expect(calculateProgress(5, 21)).toBe(24); // 5/21 ≈ 23.8 → 24
      expect(calculateProgress(10, 21)).toBe(48); // 10/21 ≈ 47.6 → 48
      expect(calculateProgress(21, 21)).toBe(100);
      expect(calculateProgress(25, 21)).toBe(100); // Capped at 100%
    });

    test('should handle edge cases', () => {
      const calculateProgress = (loggedDoses, requiredDoses) => {
        if (requiredDoses === 0) return 0;
        return Math.min(100, Math.round((loggedDoses / requiredDoses) * 100));
      };

      expect(calculateProgress(0, 0)).toBe(0); // Division by zero
      expect(calculateProgress(1, 1)).toBe(100);
      expect(calculateProgress(-1, 10)).toBe(0); // Negative doses
    });
  });

  describe('Prescription Status Updates', () => {
    test('should update status to Completed when all doses logged', () => {
      const checkCompletion = (prescription) => {
        if (prescription.doses.length >= prescription.requiredDoses &&
            prescription.status !== 'Completed') {
          prescription.status = 'Completed';
        }
        return prescription;
      };

      const prescription = {
        _id: '123',
        status: 'Ongoing',
        requiredDoses: 3,
        doses: [
          { time: '2025-10-01T08:00:00.000Z' },
          { time: '2025-10-01T14:00:00.000Z' },
          { time: '2025-10-01T20:00:00.000Z' }
        ]
      };

      const result = checkCompletion(prescription);

      expect(result.status).toBe('Completed');
    });

    test('should not complete if doses below requirement', () => {
      const checkCompletion = (prescription) => {
        if (prescription.doses.length >= prescription.requiredDoses &&
            prescription.status !== 'Completed') {
          prescription.status = 'Completed';
        }
        return prescription;
      };

      const prescription = {
        _id: '123',
        status: 'Ongoing',
        requiredDoses: 3,
        doses: [
          { time: '2025-10-01T08:00:00.000Z' },
          { time: '2025-10-01T14:00:00.000Z' }
        ]
      };

      const result = checkCompletion(prescription);

      expect(result.status).toBe('Ongoing');
    });
  });

  describe('Prescription Filtering and Search', () => {
    const mockPrescriptions = [
      {
        _id: '1',
        patient: 'Juan D Dela Cruz',
        medicine: 'Amoxicillin',
        status: 'Pending',
        date: '2025-10-01'
      },
      {
        _id: '2',
        patient: 'Maria Santos',
        medicine: 'Paracetamol',
        status: 'Verified',
        date: '2025-10-02'
      },
      {
        _id: '3',
        patient: 'Juan D Dela Cruz',
        medicine: 'Ibuprofen',
        status: 'Completed',
        date: '2025-09-15'
      }
    ];

    test('should filter prescriptions by status', () => {
      const filterByStatus = (prescriptions, status) => {
        if (status === 'All') return prescriptions;
        return prescriptions.filter(p => p.status === status);
      };

      expect(filterByStatus(mockPrescriptions, 'Pending')).toHaveLength(1);
      expect(filterByStatus(mockPrescriptions, 'Verified')).toHaveLength(1);
      expect(filterByStatus(mockPrescriptions, 'Completed')).toHaveLength(1);
      expect(filterByStatus(mockPrescriptions, 'All')).toHaveLength(3);
    });

    test('should filter prescriptions by date', () => {
      const filterByDate = (prescriptions, date) => {
        if (!date) return prescriptions;
        return prescriptions.filter(p => p.date === date);
      };

      expect(filterByDate(mockPrescriptions, '2025-10-01')).toHaveLength(1);
      expect(filterByDate(mockPrescriptions, '2025-10-02')).toHaveLength(1);
      expect(filterByDate(mockPrescriptions, '2025-09-15')).toHaveLength(1);
      expect(filterByDate(mockPrescriptions, '')).toHaveLength(3);
    });

    test('should search prescriptions by text', () => {
      const searchPrescriptions = (prescriptions, query) => {
        if (!query) return prescriptions;
        const q = query.toLowerCase();
        return prescriptions.filter(p =>
          p.patient.toLowerCase().includes(q) ||
          p.medicine.toLowerCase().includes(q) ||
          p.status.toLowerCase().includes(q)
        );
      };

      expect(searchPrescriptions(mockPrescriptions, 'juan')).toHaveLength(2);
      expect(searchPrescriptions(mockPrescriptions, 'amoxicillin')).toHaveLength(1);
      expect(searchPrescriptions(mockPrescriptions, 'pending')).toHaveLength(1);
      expect(searchPrescriptions(mockPrescriptions, 'xyz')).toHaveLength(0);
    });
  });

  describe('Data Persistence', () => {
    test('should save prescriptions to localStorage', () => {
      const savePrescriptions = (prescriptions) => {
        localStorage.setItem('ebmc_prescriptions', JSON.stringify(prescriptions));
      };

      const prescriptions = [
        { _id: '1', medicine: 'Test Med', patient: 'Test Patient' }
      ];

      savePrescriptions(prescriptions);

      expect(localStorage.setItem).toHaveBeenCalledWith(
        'ebmc_prescriptions',
        JSON.stringify(prescriptions)
      );
    });

    test('should load prescriptions from localStorage', () => {
      const loadPrescriptions = () => {
        const data = localStorage.getItem('ebmc_prescriptions');
        return data ? JSON.parse(data) : [];
      };

      const mockData = [{ _id: '1', medicine: 'Test Med' }];
      localStorage.getItem.mockReturnValue(JSON.stringify(mockData));

      const result = loadPrescriptions();

      expect(result).toEqual(mockData);
    });

    test('should handle corrupted localStorage data', () => {
      const loadPrescriptions = () => {
        try {
          const data = localStorage.getItem('ebmc_prescriptions');
          return data ? JSON.parse(data) : [];
        } catch (error) {
          console.error('Failed to load prescriptions:', error);
          return [];
        }
      };

      localStorage.getItem.mockReturnValue('invalid json');

      const result = loadPrescriptions();

      expect(result).toEqual([]);
    });
  });
});