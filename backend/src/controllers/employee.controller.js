const Employee = require('../models/Employee');
const AppError = require('../utils/AppError');
const { removeFile } = require('../middleware/upload');

const FIELDS = ['first_name', 'last_name', 'email', 'position', 'salary', 'date_of_joining', 'department'];

function pick(body) {
  const out = {};
  FIELDS.forEach((f) => {
    if (body[f] !== undefined && body[f] !== '') out[f] = body[f];
  });
  return out;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Every query includes owner: req.user.id, so a user can only ever see or change their own employees.
// Another user's employee gives 404 (we don't reveal that it exists).
async function findOwned(eid, userId) {
  const emp = await Employee.findOne({ _id: eid, owner: userId });
  if (!emp) throw new AppError(404, 'Employee not found');
  return emp;
}

// GET /api/v1/emp/employees  -> 200
exports.list = async (req, res, next) => {
  try {
    const employees = await Employee.find({ owner: req.user.id }).sort({ created_at: -1 });
    res.status(200).json(employees);
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/emp/employees/search?department=&position=  -> 200 (array, may be empty)
exports.search = async (req, res, next) => {
  try {
    const filter = { owner: req.user.id };
    const { department, position } = req.query;
    if (department) filter.department = { $regex: escapeRegex(String(department)), $options: 'i' };
    if (position) filter.position = { $regex: escapeRegex(String(position)), $options: 'i' };

    const employees = await Employee.find(filter).sort({ created_at: -1 });
    res.status(200).json(employees);
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/emp/employees  -> 201 (multipart/form-data or JSON)
exports.create = async (req, res, next) => {
  try {
    const data = pick(req.body);
    data.owner = req.user.id;
    if (req.file) data.profile_picture = `/uploads/${req.file.filename}`;

    const employee = await Employee.create(data);
    res.status(201).json({ message: 'Employee created successfully.', employee_id: employee._id, employee });
  } catch (err) {
    if (req.file) removeFile(`/uploads/${req.file.filename}`);
    next(err);
  }
};

// GET /api/v1/emp/employees/:eid  -> 200
exports.getOne = async (req, res, next) => {
  try {
    const employee = await findOwned(req.params.eid, req.user.id);
    res.status(200).json(employee);
  } catch (err) {
    next(err);
  }
};

// PUT /api/v1/emp/employees/:eid  -> 200 (optionally replaces profile picture)
exports.update = async (req, res, next) => {
  try {
    const employee = await findOwned(req.params.eid, req.user.id);
    const oldPicture = employee.profile_picture;

    Object.assign(employee, pick(req.body));
    if (req.file) employee.profile_picture = `/uploads/${req.file.filename}`;
    if (!req.file && req.body.remove_picture === 'true') employee.profile_picture = null;

    await employee.save();
    if (oldPicture && oldPicture !== employee.profile_picture) removeFile(oldPicture);

    res.status(200).json({ message: 'Employee details updated successfully.', employee });
  } catch (err) {
    if (req.file) removeFile(`/uploads/${req.file.filename}`);
    next(err);
  }
};

// DELETE /api/v1/emp/employees?eid=xxx  -> 204
exports.remove = async (req, res, next) => {
  try {
    const employee = await findOwned(req.query.eid, req.user.id);
    await employee.deleteOne();
    removeFile(employee.profile_picture);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
