// Makes an existing user an admin.
// How to run: npm run make-admin -- asha@example.com
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/user.model');

async function makeAdmin() {
  const email = process.argv[2];
  if (!email) {
    console.log('Please give an email');
    return;
  }

  await mongoose.connect(process.env.MONGO_URI);

  const user = await User.findOne({ email: email });
  if (!user) {
    console.log('No user with this email');
  } else {
    user.role = 'admin';
    await user.save();
    console.log(email + ' is now an admin');
  }

  await mongoose.disconnect();
}

makeAdmin();