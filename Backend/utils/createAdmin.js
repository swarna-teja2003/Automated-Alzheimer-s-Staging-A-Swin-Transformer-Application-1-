const User = require('../models/User');

const createDefaultAdmin = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    
    if (!existingAdmin) {
      const adminUser = new User({
        name: 'System Administrator',
        email: 'admin@healthcare.com',
        password: 'admin123456', // This will be hashed by the pre-save middleware
        role: 'admin',
        phone: '+1-555-0000',
        isActive: true
      });

      await adminUser.save();
      console.log('✅ Default admin account created successfully');
      console.log('📧 Email: admin@healthcare.com');
      console.log('🔑 Password: admin123456');
    } else {
      console.log('ℹ️  Admin account already exists');
    }
  } catch (error) {
    console.error('❌ Error creating default admin:', error);
  }
};

module.exports = createDefaultAdmin;