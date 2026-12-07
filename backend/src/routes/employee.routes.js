const router = require('express').Router();
const ctrl = require('../controllers/employee.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadProfilePicture } = require('../middleware/upload');
const { employeeRules, eidParamRule, eidQueryRule, searchRules } = require('../validators');

// All employee routes require a valid JWT
router.use(auth);

router.get('/employees', ctrl.list);
// /search must come before /:eid, otherwise "search" would be treated as an id
router.get('/employees/search', searchRules, validate, ctrl.search);
router.post('/employees', uploadProfilePicture, employeeRules(true), validate, ctrl.create);
router.get('/employees/:eid', eidParamRule, validate, ctrl.getOne);
router.put('/employees/:eid', uploadProfilePicture, eidParamRule, employeeRules(false), validate, ctrl.update);
router.delete('/employees', eidQueryRule, validate, ctrl.remove);

module.exports = router;
