import Category from '../models/Category.js';

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description, defaultPriority, slaHours, recommendedSpecialization, icon } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description?.trim() || '',
      defaultPriority: defaultPriority || 'Medium',
      slaHours: slaHours || 24,
      recommendedSpecialization: recommendedSpecialization || 'IT Technician',
      icon: icon || 'wrench',
    });

    res.status(201).json({ category });
  } catch (error) {
    next(error);
  }
};
