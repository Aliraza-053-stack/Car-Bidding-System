import Chat from '../models/chatModel.js';
import User from '../models/user_model.js';

export const getOrCreateChat = async (req, res) => {
    const { user1Id, user2Id } = req.params;

    try {
        const user1 = await User.findById(user1Id);
        const user2 = await User.findById(user2Id);

        if (!user1 || !user2) {
            return res.status(404).json({ error: 'One or both users not found' });
        }

        let chat = await Chat.findOne({
            participants: { $all: [user1Id, user2Id] },
        }).populate('participants', 'name email').populate('messages.sender', 'name email');

        if (!chat) {
            chat = new Chat({
                participants: [user1Id, user2Id],
                messages: [],
            });
            await chat.save();
            chat = await chat.populate('participants', 'name email').populate('messages.sender', 'name email');
        }

        res.status(200).json(chat);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const sendMessage = async (req, res) => {
    const { user1Id, user2Id } = req.params;
    const { senderId, message } = req.body;

    try {
        const chat = await Chat.findOne({
            participants: { $all: [user1Id, user2Id] },
        });

        if (!chat) {
            return res.status(404).json({ error: 'Chat room not found' });
        }

        chat.messages.push({ sender: senderId, message });
        await chat.save();

        const updatedChat = await Chat.findById(chat._id).populate('participants', 'name email').populate('messages.sender', 'name email');
        res.status(200).json(updatedChat);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getMessages = async (req, res) => {
    const { user1Id, user2Id } = req.params;

    try {
        const chat = await Chat.findOne({
            participants: { $all: [user1Id, user2Id] },
        }).populate('messages.sender', 'name email');

        if (!chat) {
            return res.status(404).json({ error: 'Chat room not found' });
        }

        res.status(200).json(chat.messages);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getUserContacts = async (req, res) => {
    try {
        const { userId } = req.params;
        const chats = await Chat.find({ participants: userId }).populate('participants', 'name email role');
        
        const contacts = [];
        chats.forEach(chat => {
            chat.participants.forEach(p => {
                if (p._id.toString() !== userId && !contacts.some(c => c._id.toString() === p._id.toString())) {
                    contacts.push(p);
                }
            });
        });

        res.status(200).json(contacts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
