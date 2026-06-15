import express from 'express';
import { getOrCreateChat, sendMessage, getMessages, getUserContacts } from '../controllers/chatController.js';

const router = express.Router();

router.get('/:user1Id/:user2Id', getOrCreateChat);

router.post('/:user1Id/:user2Id', sendMessage);

router.get('/user/:userId/contacts', getUserContacts);

router.get('/:user1Id/:user2Id/messages', getMessages);

export default router;
