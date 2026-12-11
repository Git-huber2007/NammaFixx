const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const { user, token } = await authService.registerCitizen({ name, email, phone, password });

  res.cookie('token', token, authService.getCookieOptions());
  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: { user },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginUser({ email, password });

  res.cookie('token', token, authService.getCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: { user },
  });
});

const logout = asyncHandler(async (req, res) => {
  const cookieOpts = authService.getCookieOptions();
  res.clearCookie('token', {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: cookieOpts.sameSite,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: authService.sanitizeUser(req.user) },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await authService.changePassword(req.user._id, { currentPassword, newPassword });

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  changePassword,
};
