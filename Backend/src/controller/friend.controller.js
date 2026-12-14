import {
  sendFriendRequest,
  acceptFriendRequest,
  unFriendUser,
  searchFriend,
} from "../models/friend_Model.js";

const sendRequest = async (req, res) => {
  try {
    const senderId = req.user.userId;
    const { receiverId } = req.body;

    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: "Receiver ID is required",
      });
    }

    const result = await sendFriendRequest(senderId, receiverId);

    if (!result.success) {
      return res.status(400).json(result);
    }
    return res.status(201).json(result);
  } catch (error) {
    console.error("Friend request controller error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const acceptRequest = async (req, res) => {
  const receiverId = req.user.userId;
  const { requesterId } = req.body;
  try {
    if (!requesterId) {
      return res.status(400).json({
        success: false,
        message: "Receiver ID is required",
      });
    }
    const result = await acceptFriendRequest(requesterId, receiverId);
    if (!result.success) {
      return res.status(400).json(result);
    }
    return res.status(201).json(result);
  } catch (error) {
    console.error("Friend request controller error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const unFriend = async (req, res) => {
  const userId = req.user.userId;
  const { friendId } = req.body;
  try {
    if (!friendId) {
      return res.status(400).json({
        success: false,
        message: "Friend ID is required",
      });
    }
    if (userId === friendId) {
      return res.status(400).json({
        success: false,
        message: "You cannot unfriend yourself",
      });
    }
    const result = await unFriendUser(userId, friendId);
    if (!result.success) {
      return res.status(400).json(result);
    }
    return res.status(200).json(result);
  } catch (error) {
    console.error("Unfriend error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to unfriend user",
    });
  }
};

const findFriend = async (req, res) => {
  try {
    const loggedin_userId = req.user.userId;
    if (!loggedin_userId) {
      return res.status(400).json({
        success: false,
        message: "User Not Found!",
      });
    }
    const { user } = req.query;

    if (!user || !user.trim()) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }
    
    const users = await searchFriend(user.trim(), loggedin_userId);

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to search users",
    });
  }
};

export default { sendRequest, acceptRequest, unFriend, findFriend };
