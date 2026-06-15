import express from 'express';
import { signUp, signIn, getUserById, getAllUsers, deleteUser, updateProfile, getAdminUser } from '../controllers/userController.js';
import { verifyToken } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/role.js';

const router = express.Router();

// POST: Sign Up
router.post('/signup', signUp);

// POST: Sign In
router.post('/signin', signIn);

// GET: Admin User
router.get('/admin', verifyToken, getAdminUser);

// GET: Get all users (Admin)
router.get('/', verifyToken, authorizeRoles('admin'), getAllUsers);

// GET: Get User by ID
router.get('/:id', verifyToken, getUserById);

// DELETE: Delete User (Admin)
router.delete('/:id', verifyToken, authorizeRoles('admin'), deleteUser);

// PUT: Update Profile
router.put('/:id', verifyToken, updateProfile);

export default router;
