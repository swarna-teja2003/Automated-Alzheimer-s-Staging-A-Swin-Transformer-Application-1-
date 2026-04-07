const User = require('../models/User');

const createDemoAccounts = async () => {
  try {
    // Create demo doctor account
    const existingDoctor = await User.findOne({ email: 'doctor@healthcare.com' });
    if (!existingDoctor) {
      const doctorUser = new User({
        name: 'Dr. John Smith',
        email: 'doctor@healthcare.com',
        password: 'password123',
        role: 'doctor',
        phone: '+1-555-0123',
        specialization: 'Neurology',
        experience: 15,
        qualification: 'MD, PhD in Neurology',
        consultationFee: 200,
        isActive: true
      });
      await doctorUser.save();
      console.log('✅ Demo doctor account created');
    }

    // Create demo patient account
    const existingPatient = await User.findOne({ email: 'patient@healthcare.com' });
    if (!existingPatient) {
      const patientUser = new User({
        name: 'Jane Doe',
        email: 'patient@healthcare.com',
        password: 'password123',
        role: 'patient',
        phone: '+1-555-0124',
        dateOfBirth: new Date('1985-06-15'),
        gender: 'female',
        address: '123 Main Street, New York, NY 10001',
        emergencyContact: {
          name: 'John Doe',
          phone: '+1-555-0125',
          relation: 'Spouse'
        },
        isActive: true
      });
      await patientUser.save();
      console.log('✅ Demo patient account created');
    }

    console.log('📋 Demo accounts setup completed');
  } catch (error) {
    console.error('❌ Error creating demo accounts:', error);
  }
};

module.exports = createDemoAccounts;