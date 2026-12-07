const { body, query, param } = require('express-validator');

// Password rule (frontend uses the same rule): 8+ chars, at least one letter and one number
const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;

const signupRules = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters')
    .matches(/^[A-Za-z0-9_]+$/).withMessage('Username may contain only letters, numbers and underscores'),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Email is not valid').toLowerCase(),
  body('password')
    .isString().withMessage('Password is required')
    .matches(PASSWORD_RULE).withMessage('Password must be at least 8 characters and include a letter and a number'),
];

const loginRules = [
  body('password').isString().notEmpty().withMessage('Password is required'),
  body().custom((value) => {
    if (!value || (!value.username && !value.email)) throw new Error('Username or email is required');
    return true;
  }),
  body('email').optional({ values: 'falsy' }).trim().isEmail().withMessage('Email is not valid'),
  body('username').optional({ values: 'falsy' }).trim().isLength({ max: 100 }),
];

// isCreate = true requires all fields; on update every field is optional
function employeeRules(isCreate) {
  const req = (chain, label) =>
    isCreate ? chain.notEmpty().withMessage(`${label} is required`) : chain.optional({ values: 'falsy' });
  return [
    req(body('first_name').trim(), 'First name').isLength({ max: 50 }).withMessage('First name is too long'),
    req(body('last_name').trim(), 'Last name').isLength({ max: 50 }).withMessage('Last name is too long'),
    req(body('email').trim(), 'Email').isEmail().withMessage('Email is not valid').toLowerCase(),
    req(body('position').trim(), 'Position').isLength({ max: 60 }).withMessage('Position is too long'),
    req(body('department').trim(), 'Department').isLength({ max: 60 }).withMessage('Department is too long'),
    req(body('salary'), 'Salary').isFloat({ min: 0, max: 10000000 }).withMessage('Salary must be a positive number').toFloat(),
    req(body('date_of_joining'), 'Date of joining').isISO8601().withMessage('Date of joining must be a valid date (YYYY-MM-DD)').toDate(),
  ];
}

const eidParamRule = [param('eid').isMongoId().withMessage('Invalid employee id')];
const eidQueryRule = [query('eid').isMongoId().withMessage('Query parameter eid must be a valid employee id')];

const searchRules = [
  query('department').optional().isString().trim().isLength({ max: 60 }).withMessage('Department is too long'),
  query('position').optional().isString().trim().isLength({ max: 60 }).withMessage('Position is too long'),
  query().custom((q) => {
    if (!q.department && !q.position) throw new Error('Provide department and/or position to search');
    return true;
  }),
];

module.exports = { signupRules, loginRules, employeeRules, eidParamRule, eidQueryRule, searchRules, PASSWORD_RULE };
