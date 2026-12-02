const { body } = require('express-validator');

exports.nameRule = (label = 'Name') =>
  body('name')
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage(`${label} must be between 20 and 60 characters`);

exports.emailRule = () =>
  body('email')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Enter a valid email address')
    .bail()
    .isLength({ max: 255 })
    .withMessage('Email cannot exceed 255 characters');

exports.addressRule = () =>
  body('address')
    .trim()
    .isLength({ min: 1, max: 400 })
    .withMessage('Address is required and cannot exceed 400 characters');

exports.passwordRule = (field = 'password') =>
  body(field)
    .isString()
    .withMessage('Password is required')
    .bail()
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8-16 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[^A-Za-z0-9]/)
    .withMessage('Password must contain at least one special character');
