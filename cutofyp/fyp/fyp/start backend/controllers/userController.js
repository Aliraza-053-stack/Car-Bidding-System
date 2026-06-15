import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user_model.js';

export const signUp = async (req, res) => {
  const { name, email, password, role, phone } = req.body; 

  try {
    const normalizedName = name?.trim();
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedPhone = phone?.trim();

    if (!normalizedName || !normalizedEmail || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    if (!['buyer', 'seller', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role provided' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      contactDetails: {
        phone: normalizedPhone || '',
      },
    }); 
    await newUser.save();

    const token = jwt.sign({ id: newUser._id, role: newUser.role }, 'your_secret_key', {
      expiresIn: '1h',
    });

    res.status(201).json({
      message: 'User created successfully!',
      token,
      user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const signIn = async (req, res) => {
  const { email, password, role } = req.body;

  try {
    const normalizedEmail = email?.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ error: 'No account found with this email' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Incorrect password' });
    }

    // Verify role if provided
    if (role && user.role !== role) {
      return res.status(400).json({ error: `You are registered as a ${user.role}, not a ${role}` });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, 'your_secret_key', {
      expiresIn: '1h',
    });

    res.status(200).json({
      message: 'Login successful!',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getUserById = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateProfile = async (req, res) => {
  const { id } = req.params;
  const requesterId = req.user?.id || req.user?._id;

  // Only allow user to update their own profile (or admin)
  if (requesterId?.toString() !== id.toString() && req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const { name, phone, city, country, profilePicture } = req.body;
    const updates = {};
    if (name) updates.name = name.trim();
    if (phone !== undefined) updates['contactDetails.phone'] = phone;
    if (city !== undefined) updates['contactDetails.city'] = city;
    if (country !== undefined) updates['contactDetails.country'] = country;
    // Allow base64 image (data URL)
    if (profilePicture !== undefined) updates.profilePicture = profilePicture;

    const updated = await User.findByIdAndUpdate(id, { $set: updates }, { new: true }).select('-password');
    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAdminUser = async (req, res) => {
  try {
    const admin = await User.findOne({ role: 'admin' }).select('-password');
    if (!admin) return res.status(404).json({ error: 'Admin not found' });
    res.status(200).json(admin);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
