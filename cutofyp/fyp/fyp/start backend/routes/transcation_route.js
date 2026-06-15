import express from 'express';
import { 
    createTransaction, 
    getAllTransactions, 
    getTransactionById, 
    confirmTransaction, 
    cancelTransaction,
    getTransactionsByUser
} from '../controllers/transactionController.js';
import { authorizeRoles } from '../middleware/role.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/', verifyToken, authorizeRoles('buyer'), createTransaction);
router.get('/', getAllTransactions);
router.get('/:id', getTransactionById);
router.get('/user/:userId/:role', getTransactionsByUser);
router.put('/:id/confirm', confirmTransaction);
router.put('/:id/cancel', cancelTransaction);

export default router;
